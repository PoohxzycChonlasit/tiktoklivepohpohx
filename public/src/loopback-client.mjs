const SNAPSHOT_PATH = '/loopback/v1/snapshot';

function makeId(prefix) {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Console-side publisher. Posts the latest snapshot and coalesces bursts. */
export function createLoopbackPublisher({ baseUrl = '', fetchImpl = globalThis.fetch, onOverlays = () => {}, sessionId = makeId('session') } = {}) {
  let revision = 0;
  let latest = null;
  let sending = false;
  let dirty = false;
  let overlays = [];

  async function flush() {
    if (sending || !latest) return;
    sending = true;
    const body = latest;
    try {
      const response = await fetchImpl(`${baseUrl}${SNAPSHOT_PATH}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
        keepalive: true,
        cache: 'no-store',
      });
      if (response.ok) {
        const payload = await response.json();
        overlays = Array.isArray(payload.overlays) ? payload.overlays : [];
        onOverlays(overlays);
      } else onOverlays([]);
    } catch {
      onOverlays([]);
    } finally {
      sending = false;
      if (dirty) {
        dirty = false;
        void flush();
      }
    }
  }

  return {
    sessionId,
    get revision() { return revision; },
    get overlays() { return overlays; },
    publish(projection, audio, audioRoute, audioTargetId = null) {
      revision += 1;
      latest = { kind: 'projection', sessionId, revision, audioRoute, audioTargetId, audio, projection };
      if (sending) dirty = true;
      else void flush();
      return latest;
    },
  };
}

/** Overlay-side subscriber. Long-polls the latest snapshot; it does not replay a journal. */
export function createLoopbackSubscriber({ baseUrl = '', fetchImpl = globalThis.fetch, onEnvelope, onStatus = () => {}, id = makeId('overlay') } = {}) {
  let stopped = false;
  let after = 0;
  let sessionId = '';
  let ackRevision = 0;
  let cueId = 0;
  let audioUnlocked = false;
  let waitTimer = null;

  async function poll() {
    if (stopped) return;
    const params = new URLSearchParams({
      after: String(after),
      role: 'overlay',
      id,
      ack: String(ackRevision),
      cue: String(cueId),
      audio: audioUnlocked ? '1' : '0',
      session: sessionId,
    });
    try {
      const response = await fetchImpl(`${baseUrl}${SNAPSHOT_PATH}?${params}`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`loopback ${response.status}`);
      const payload = await response.json();
      onStatus({ connected: true });
      const envelope = payload.envelope;
      const newer = envelope && (envelope.sessionId !== sessionId || envelope.revision > after);
      if (newer) {
        sessionId = envelope.sessionId;
        after = envelope.revision;
        onEnvelope(envelope);
      }
    } catch {
      onStatus({ connected: false });
      await new Promise((resolve) => { waitTimer = setTimeout(resolve, 400); });
    }
    if (!stopped) void poll();
  }

  return {
    id,
    start() { void poll(); },
    stop() {
      stopped = true;
      if (waitTimer) clearTimeout(waitTimer);
    },
    noteApplied({ revision = 0, cueId: nextCue = 0, audioUnlocked: unlocked = false, sessionId: nextSession = '' } = {}) {
      ackRevision = revision;
      cueId = nextCue;
      audioUnlocked = Boolean(unlocked);
      if (nextSession) sessionId = nextSession;
    },
  };
}
