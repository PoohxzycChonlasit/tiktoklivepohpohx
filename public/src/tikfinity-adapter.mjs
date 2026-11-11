import { normalizeLiveEvent, sanitizeChatText } from './event-normalizer.mjs';

export const TIKFINITY_POLICY = Object.freeze({
  host: '127.0.0.1',
  defaultPort: 21213,
  maxReconnects: 8,
  baseDelayMs: 500,
  maxDelayMs: 8000,
  streakIdleMs: 4000,
  maxOpenStreaks: 32,
  maxAcknowledgements: 32,
  identity: 'tf:g:{user}:{giftId}:{groupId} when it fits the event id limit, otherwise a stable hash of that tuple',
  streak: 'in-progress giftType 1 frames coalesce on that identity; one final frame is submitted',
  fallback: 'an idle streak, or the oldest streak past the open-streak cap, is submitted once',
  overload: 'a gift the director does not queue is kept in a bounded acknowledgement ring and counted',
});

const KNOWN_IGNORED = new Set(['like', 'member', 'roomuser', 'share', 'subscribe', 'follow', 'streamend', 'connected', 'disconnected']);

function token(value, fallback) {
  const cleaned = String(value ?? '').replace(/[^A-Za-z0-9:_-]/g, '').slice(0, 48);
  return cleaned || fallback;
}

function fnv(value) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

export function tikfinityUrl(port = TIKFINITY_POLICY.defaultPort) {
  const number = Number(port);
  if (!Number.isInteger(number) || number < 1 || number > 65535) {
    throw new TypeError('TikFinity port must be an integer from 1 to 65535');
  }
  return `ws://${TIKFINITY_POLICY.host}:${number}/`;
}

function viewerFrom(data) {
  const user = data.user && typeof data.user === 'object' ? data.user : {};
  const providerUserId = user.userId ?? user.id ?? data.userId ?? data.user_id ?? null;
  const displayName = user.nickname || user.uniqueId || data.nickname || data.uniqueId || 'Viewer';
  return {
    providerUserId: providerUserId == null ? null : String(providerUserId).slice(0, 128),
    displayName: String(displayName),
  };
}

function repeatCountOf(data) {
  const value = Number(data.repeatCount ?? data.repeat_count ?? 1);
  if (!Number.isInteger(value) || value < 1) return null;
  return Math.min(10000, value);
}

function rawGiftId(data) {
  const value = data?.giftId ?? data?.gift_id ?? data?.gift?.gift_id ?? data?.gift?.id;
  if (value == null || value === '') return null;
  return value;
}

function giftIdentity(data) {
  const viewer = viewerFrom(data);
  const giftId = rawGiftId(data) ?? 'unknown';
  const group = data.groupId ?? data.group_id ?? data.msgId ?? data.msg_id ?? 'single';
  const parts = [token(viewer.providerUserId || viewer.displayName, 'user'), token(giftId, 'gift'), token(group, 'group')];
  const readable = `tf:g:${parts.join(':')}`;
  return {
    eventId: readable.length <= 96 ? readable : `tf:g:${fnv(readable)}`,
    giftId: `tiktok:${token(giftId, 'gift')}`,
    group: parts.join(':'),
    msgId: token(data.msgId ?? data.msg_id ?? '', ''),
    viewer,
  };
}

function isStreakFrame(data) {
  const giftType = Number(data.giftType ?? data.gift_type ?? data.gift?.gift_type);
  if (Number.isInteger(giftType) && giftType !== 1) return false;
  return data.repeatEnd !== true && data.repeatEnd !== 1 && data.repeat_end !== 1 && data.repeat_end !== true;
}

function chatIdentity(data) {
  const viewer = viewerFrom(data);
  const msg = token(data.msgId ?? data.msg_id ?? '', '');
  const readable = msg
    ? `tf:c:${msg}`
    : `tf:c:${fnv(`${viewer.providerUserId || viewer.displayName}:${data.createTime || ''}:${data.comment || data.text || ''}`)}`;
  return { eventId: readable.slice(0, 96), viewer };
}

/**
 * Local TikFinity socket. It stays closed until the owner enables it and the show is running.
 * Gift prices are never copied into the event contract.
 */
export class TikFinityAdapter {
  #listeners = new Set();
  #createSocket;
  #now;
  #setTimer;
  #clearTimer;
  #enabled = false;
  #session = false;
  #socket = null;
  #reconnects = 0;
  #attempts = 0;
  #reconnectTimer = null;
  #streakTimer = null;
  #streaks = new Map();
  #seenFrames = new Set();
  #seenOrder = [];
  #submitted = new Set();
  #submittedOrder = [];
  #queued = new Map();
  #acks = [];
  #recent = [];
  #audit = [];
  #failure = null;
  #state = 'disabled';
  #port;

  constructor({
    createSocket = (url) => new WebSocket(url),
    now = () => Date.now(),
    setTimer = (fn, ms) => setTimeout(fn, ms),
    clearTimer = (id) => clearTimeout(id),
    port = TIKFINITY_POLICY.defaultPort,
  } = {}) {
    this.#createSocket = createSocket;
    this.#now = now;
    this.#setTimer = setTimer;
    this.#clearTimer = clearTimer;
    this.#port = port;
    this.stats = {
      received: 0, coalesced: 0, submitted: 0, queued: 0, played: 0,
      rejected: 0, cancelled: 0, ignored: 0, fallbackAcks: 0, reconnects: 0,
    };
  }

  get enabled() { return this.#enabled; }
  get state() { return this.#state; }
  get url() {
    try { return tikfinityUrl(this.#port); } catch { return ''; }
  }

  subscribe(listener) {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  setPort(port) {
    if (Number(port) === Number(this.#port)) return;
    this.#port = port;
    if (this.#session && this.#enabled) {
      this.#attempts = 0;
      this.#reconnects = 0;
      this.#closeSocket();
      this.#open();
    }
  }

  setEnabled(enabled) {
    const next = Boolean(enabled);
    if (next === this.#enabled) {
      if (next && this.#session && !this.#socket && this.#state !== 'reconnecting' && this.#state !== 'failed') this.#open();
      return;
    }
    this.#enabled = next;
    if (!next) {
      this.#closeSocket();
      this.#cancelStreaks('disabled');
      this.#state = 'disabled';
      return;
    }
    this.#attempts = 0;
    this.#reconnects = 0;
    if (!this.#session) {
      this.#state = 'armed';
      return;
    }
    this.#open();
  }

  start() {
    this.#session = true;
    if (!this.#enabled) {
      this.#state = 'disabled';
      return;
    }
    if (this.#socket || this.#state === 'reconnecting') return;
    if (this.#state === 'failed' || this.#state === 'stopped' || this.#attempts >= TIKFINITY_POLICY.maxReconnects) {
      this.#attempts = 0;
      this.#reconnects = 0;
    }
    this.#open();
  }

  stop() {
    this.#session = false;
    this.#closeSocket();
    this.#cancelStreaks('stopped');
    this.#state = this.#enabled ? 'stopped' : 'disabled';
  }

  /** Advance idle-streak fallback without waiting for a real timer. */
  poll(now = this.#now()) {
    if (!this.#session || !this.#enabled) return;
    for (const [key, streak] of [...this.#streaks]) {
      if (now - streak.updatedAt >= TIKFINITY_POLICY.streakIdleMs) this.#finalize(key, 'fallback-idle');
    }
    this.#armStreakTimer();
  }

  noteAdmission(event, result) {
    if (!event?.eventId) return;
    if (result?.accepted) {
      this.stats.queued += 1;
      this.#queued.set(event.eventId, {
        sequence: result.sequence ?? null,
        type: event.type,
        giftId: event.giftId || null,
        count: event.count ?? null,
      });
      if (event.type === 'gift') {
        this.#auditGift({
          eventId: event.eventId, giftId: event.giftId, count: event.count,
          phase: 'queued', reason: 'accepted', played: false,
        });
      }
      return;
    }
    if (event.type !== 'gift') return;
    const reason = result?.reason || 'unqueued';
    this.stats.rejected += 1;
    this.stats.fallbackAcks += 1;
    this.#rememberAck({ giftId: event.giftId, count: event.count, reason, eventId: event.eventId });
    this.#remember({ outcome: 'acknowledged', reason, giftId: event.giftId, count: event.count });
    this.#auditGift({
      eventId: event.eventId, giftId: event.giftId, count: event.count,
      phase: 'acknowledged', reason, played: false,
    });
  }

  notePlayed({ eventId } = {}) {
    const meta = eventId ? this.#queued.get(eventId) : null;
    if (!meta) return;
    this.#queued.delete(eventId);
    this.stats.played += 1;
    if (meta.type !== 'gift') return;
    this.#remember({ outcome: 'played', reason: 'playback-started', giftId: meta.giftId, count: meta.count, played: true });
    this.#auditGift({
      eventId, giftId: meta.giftId, count: meta.count,
      phase: 'played', reason: 'playback-started', played: true,
    });
  }

  noteQueueCleared(eventIds) {
    for (const eventId of eventIds || []) {
      const meta = this.#queued.get(eventId);
      if (!meta) continue;
      this.#queued.delete(eventId);
      this.stats.cancelled += 1;
      this.#remember({ outcome: 'cancelled', reason: 'queue-cleared', giftId: meta.giftId, count: meta.count });
      if (meta.type === 'gift') {
        this.#auditGift({
          eventId, giftId: meta.giftId, count: meta.count,
          phase: 'cancelled', reason: 'queue-cleared', played: false,
        });
      }
    }
  }

  diagnostics() {
    return {
      enabled: this.#enabled,
      state: this.#state,
      url: this.url,
      reconnects: this.#reconnects,
      attempts: this.#attempts,
      maxAttempts: TIKFINITY_POLICY.maxReconnects,
      failure: this.#failure ? { reason: this.#failure.reason } : null,
      stats: { ...this.stats },
      acknowledgements: this.#acks.map((item) => ({ ...item, played: false })),
      recent: this.#recent.map((item) => ({ ...item })),
      audit: this.#audit.map((item) => ({ ...item })),
    };
  }

  handleMessage(raw) {
    this.stats.received += 1;
    let message = raw;
    if (typeof raw === 'string') {
      try { message = JSON.parse(raw); } catch {
        this.#reject('malformed-json');
        return;
      }
    }
    if (!message || typeof message !== 'object' || Array.isArray(message)) {
      this.#reject('malformed-payload');
      return;
    }
    const name = String(message.event || message.type || '').trim().toLowerCase();
    const data = message.data && typeof message.data === 'object' && !Array.isArray(message.data) ? message.data : message;
    if (!this.#session || !this.#enabled) {
      if (name === 'gift') {
        const identity = giftIdentity(data);
        this.#reject('inactive', { giftId: identity.giftId, eventId: identity.eventId, count: repeatCountOf(data) || 1 });
      } else {
        this.stats.rejected += 1;
        this.#remember({ outcome: 'rejected', reason: 'inactive' });
      }
      return;
    }
    if (name === 'gift') this.#onGift(data);
    else if (name === 'chat') this.#onChat(data);
    else {
      this.stats.ignored += 1;
      this.#remember({ outcome: 'ignored', reason: KNOWN_IGNORED.has(name) ? name : 'unsupported-event' });
    }
  }

  #onGift(data) {
    const count = repeatCountOf(data);
    const identity = giftIdentity(data);
    if (!count || !data || typeof data !== 'object' || rawGiftId(data) == null) {
      this.#reject('bad-gift', { giftId: identity.giftId, eventId: identity.eventId, count: count || 1 });
      return;
    }
    const frameId = identity.msgId || `${identity.eventId}:${count}:${data.repeatEnd === true}`;
    if (this.#seen(frameId)) {
      this.#reject('duplicate-frame', { giftId: identity.giftId, eventId: identity.eventId, count });
      return;
    }
    const giftName = String(data.giftName || data.gift_name || data.describe || 'TikTok gift').trim().slice(0, 80) || 'TikTok gift';
    if (!isStreakFrame(data)) {
      this.#rememberStreak(identity, { count, giftName, viewer: identity.viewer });
      this.#finalize(identity.group, 'streak-final');
      return;
    }
    if (this.#streaks.size >= TIKFINITY_POLICY.maxOpenStreaks && !this.#streaks.has(identity.group)) {
      const oldest = [...this.#streaks.entries()].sort((a, b) => a[1].updatedAt - b[1].updatedAt)[0];
      if (oldest) this.#finalize(oldest[0], 'fallback-capacity');
    }
    this.#rememberStreak(identity, { count, giftName, viewer: identity.viewer });
    this.stats.coalesced += 1;
    this.#remember({ outcome: 'coalesced', reason: 'streak-open', eventId: identity.eventId, giftId: identity.giftId, count });
    this.#armStreakTimer();
  }

  #rememberStreak(identity, { count, giftName, viewer }) {
    const current = this.#streaks.get(identity.group);
    this.#streaks.set(identity.group, {
      eventId: identity.eventId,
      giftId: identity.giftId,
      giftName: current?.giftName || giftName,
      viewer,
      count: Math.max(current?.count || 0, count),
      updatedAt: this.#now(),
    });
  }

  #finalize(key, reason) {
    const streak = this.#streaks.get(key);
    if (!streak) return;
    this.#streaks.delete(key);
    if (this.#submitted.has(streak.eventId)) {
      this.#reject('duplicate-event', { giftId: streak.giftId, eventId: streak.eventId, count: streak.count });
      return;
    }
    let event;
    try {
      event = normalizeLiveEvent({
        type: 'gift',
        eventId: streak.eventId,
        timestampMs: Math.max(0, this.#now()),
        viewer: streak.viewer,
        giftId: streak.giftId,
        giftName: streak.giftName,
        count: streak.count,
        streakFinal: true,
      });
    } catch {
      this.#reject('invalid-gift', { eventId: streak.eventId, giftId: streak.giftId, count: streak.count });
      return;
    }
    this.#rememberSubmitted(event.eventId);
    this.stats.submitted += 1;
    this.#remember({ outcome: 'submitted', reason, giftId: event.giftId, count: event.count });
    this.#auditGift({
      eventId: event.eventId, giftId: event.giftId, count: event.count,
      phase: 'submitted', reason, played: false,
    });
    for (const listener of this.#listeners) listener({ event, meta: { reason } });
    this.#armStreakTimer();
  }

  #onChat(data) {
    const identity = chatIdentity(data);
    const frameId = identity.eventId;
    if (this.#seen(frameId)) {
      this.stats.rejected += 1;
      this.#remember({ outcome: 'rejected', reason: 'duplicate-frame', eventId: identity.eventId });
      return;
    }
    const safe = sanitizeChatText(data.comment ?? data.text ?? '');
    if (!safe.speakable) {
      this.stats.rejected += 1;
      this.#remember({ outcome: 'rejected', reason: safe.filtered ? 'chat-filtered' : 'empty-chat', eventId: identity.eventId });
      return;
    }
    let event;
    try {
      event = normalizeLiveEvent({
        type: 'chat',
        eventId: identity.eventId,
        timestampMs: Math.max(0, this.#now()),
        viewer: identity.viewer,
        text: safe.text,
      });
    } catch {
      this.#reject('invalid-chat', { eventId: identity.eventId });
      return;
    }
    this.stats.submitted += 1;
    this.#remember({ outcome: 'submitted', reason: 'chat', eventId: event.eventId });
    for (const listener of this.#listeners) listener({ event, meta: { reason: 'chat' } });
  }

  #seen(frameId) {
    if (!frameId) return false;
    if (this.#seenFrames.has(frameId)) return true;
    this.#seenFrames.add(frameId);
    this.#seenOrder.push(frameId);
    if (this.#seenOrder.length > 4096) this.#seenFrames.delete(this.#seenOrder.shift());
    return false;
  }

  #reject(reason, ack) {
    this.stats.rejected += 1;
    if (ack?.giftId) {
      this.stats.fallbackAcks += 1;
      this.#rememberAck({ giftId: ack.giftId, count: ack.count, reason, eventId: ack.eventId });
      this.#auditGift({
        eventId: ack.eventId, giftId: ack.giftId, count: ack.count,
        phase: 'rejected', reason, played: false,
      });
    }
    this.#remember({ outcome: 'rejected', reason, giftId: ack?.giftId, count: ack?.count });
  }

  #remember(entry) {
    const stored = { outcome: entry.outcome || 'noted', reason: entry.reason || '', played: entry.played === true };
    if (entry.giftId) stored.giftId = entry.giftId;
    if (entry.count != null) stored.count = entry.count;
    this.#recent.push(stored);
    if (this.#recent.length > TIKFINITY_POLICY.maxAcknowledgements) this.#recent.shift();
  }

  #rememberAck(entry) {
    this.#acks.push({
      giftId: entry.giftId,
      count: entry.count ?? null,
      reason: entry.reason,
      played: false,
      source: 'tikfinity',
      ref: fnv(String(entry.eventId || entry.giftId || entry.reason || '')),
    });
    if (this.#acks.length > TIKFINITY_POLICY.maxAcknowledgements) this.#acks.shift();
  }

  #auditGift(entry) {
    this.#audit.push({
      ref: fnv(String(entry.eventId || entry.giftId || entry.reason || '')),
      source: 'tikfinity',
      giftId: entry.giftId || 'tiktok:unknown',
      count: entry.count ?? null,
      phase: entry.phase,
      reason: entry.reason || entry.phase,
      played: entry.played === true && entry.phase === 'played',
    });
    if (this.#audit.length > TIKFINITY_POLICY.maxAcknowledgements) this.#audit.shift();
  }

  #rememberSubmitted(eventId) {
    this.#submitted.add(eventId);
    this.#submittedOrder.push(eventId);
    if (this.#submittedOrder.length > 4096) this.#submitted.delete(this.#submittedOrder.shift());
  }

  #fail(reason) {
    this.#failure = { reason };
  }

  #cancelStreaks(reason) {
    for (const streak of this.#streaks.values()) {
      this.stats.cancelled += 1;
      this.stats.fallbackAcks += 1;
      this.#remember({ outcome: 'cancelled', reason, giftId: streak.giftId, count: streak.count });
      this.#rememberAck({ eventId: streak.eventId, giftId: streak.giftId, count: streak.count, reason });
      this.#auditGift({
        eventId: streak.eventId, giftId: streak.giftId, count: streak.count,
        phase: 'cancelled', reason, played: false,
      });
    }
    this.#streaks.clear();
    this.#clearStreakTimer();
  }

  #armStreakTimer() {
    this.#clearStreakTimer();
    if (!this.#session || !this.#streaks.size) return;
    this.#streakTimer = this.#setTimer(() => this.poll(this.#now()), TIKFINITY_POLICY.streakIdleMs);
  }

  #clearStreakTimer() {
    if (this.#streakTimer != null) this.#clearTimer(this.#streakTimer);
    this.#streakTimer = null;
  }

  #open() {
    if (!this.#session || !this.#enabled) return;
    this.#clearReconnect();
    let url;
    try { url = tikfinityUrl(this.#port); } catch {
      this.#state = 'rejected';
      this.#fail('bad-port');
      this.#reject('bad-port');
      return;
    }
    if (this.#attempts >= TIKFINITY_POLICY.maxReconnects) {
      this.#state = 'failed';
      this.#fail('reconnect-limit');
      this.#remember({ outcome: 'rejected', reason: 'reconnect-limit' });
      return;
    }
    this.#state = 'connecting';
    let socket;
    try {
      socket = this.#createSocket(url);
    } catch {
      this.#attempts += 1;
      this.#scheduleReconnect();
      return;
    }
    this.#attempts += 1;
    this.#socket = socket;
    const onOpen = () => {
      if (this.#socket !== socket) return;
      this.#reconnects = 0;
      this.#attempts = 0;
      this.#failure = null;
      this.#state = 'open';
    };
    const onError = () => {
      this.#fail('socket-error');
      try { socket.close(); } catch { /* The close handler still runs below. */ }
      onClose();
    };
    const onMessage = (event) => {
      if (this.#socket !== socket) return;
      this.handleMessage(event?.data);
    };
    const onClose = () => {
      if (this.#socket !== socket) return;
      this.#socket = null;
      this.#scheduleReconnect();
    };
    if (typeof socket.addEventListener === 'function') {
      socket.addEventListener('open', onOpen);
      socket.addEventListener('message', onMessage);
      socket.addEventListener('close', onClose);
      socket.addEventListener('error', onError);
    } else {
      socket.onopen = onOpen;
      socket.onmessage = onMessage;
      socket.onclose = onClose;
      socket.onerror = onError;
    }
  }

  #scheduleReconnect() {
    if (!this.#session || !this.#enabled) return;
    if (!this.#failure) this.#fail('socket-closed');
    if (this.#attempts >= TIKFINITY_POLICY.maxReconnects) {
      this.#state = 'failed';
      this.#fail('reconnect-limit');
      this.#remember({ outcome: 'rejected', reason: 'reconnect-limit' });
      return;
    }
    const delay = Math.min(TIKFINITY_POLICY.maxDelayMs, TIKFINITY_POLICY.baseDelayMs * (2 ** this.#reconnects));
    this.#reconnects += 1;
    this.stats.reconnects += 1;
    this.#state = 'reconnecting';
    this.#reconnectTimer = this.#setTimer(() => this.#open(), delay);
  }

  #clearReconnect() {
    if (this.#reconnectTimer != null) this.#clearTimer(this.#reconnectTimer);
    this.#reconnectTimer = null;
  }

  #closeSocket() {
    this.#clearReconnect();
    const socket = this.#socket;
    this.#socket = null;
    try { socket?.close(); } catch { /* The socket can already be gone. */ }
  }
}
