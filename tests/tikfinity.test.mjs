import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AudioDirector } from '../public/src/audio-director.mjs';
import { sanitizeChatText } from '../public/src/event-normalizer.mjs';
import { MockEventSource } from '../public/src/mock-event-source.mjs';
import { TIKFINITY_POLICY, TikFinityAdapter, tikfinityUrl } from '../public/src/tikfinity-adapter.mjs';
import { MAX_CHARACTERS, WorldDirector } from '../public/src/world-director.mjs';

function harness(port = 21213) {
  const sockets = [];
  const timers = [];
  let clock = 1_000_000;
  let timerId = 1;
  const adapter = new TikFinityAdapter({
    port,
    now: () => clock,
    createSocket(url) {
      const socket = {
        url,
        closed: false,
        listeners: new Map(),
        addEventListener(type, fn) {
          const list = this.listeners.get(type) || [];
          list.push(fn);
          this.listeners.set(type, list);
        },
        emit(type, event) {
          for (const fn of this.listeners.get(type) || []) fn(event);
        },
        close() {
          if (this.closed) return;
          this.closed = true;
          this.emit('close', {});
        },
      };
      sockets.push(socket);
      return socket;
    },
    setTimer(fn, ms) {
      const id = timerId;
      timerId += 1;
      timers.push({ id, fn, ms, cleared: false, fired: false });
      return id;
    },
    clearTimer(id) {
      const timer = timers.find((item) => item.id === id);
      if (timer) timer.cleared = true;
    },
  });
  return {
    adapter,
    sockets,
    timers,
    at(ms) { clock = ms; },
    advance(ms) { clock += ms; },
    fireNext() {
      const timer = timers.find((item) => !item.cleared && !item.fired);
      if (!timer) return null;
      timer.fired = true;
      timer.fn();
      return timer;
    },
  };
}

function arm(box) {
  box.adapter.setEnabled(true);
  box.adapter.start();
  box.sockets[0].emit('open', {});
  return box;
}

function wire(adapter, director) {
  const events = [];
  adapter.subscribe(({ event, meta }) => {
    events.push({ event, meta });
    adapter.noteAdmission(event, director.ingest(event));
  });
  director.subscribePlayed((played) => adapter.notePlayed(played));
  return events;
}

function giftFrame(overrides = {}) {
  return {
    event: 'gift',
    data: {
      giftId: 5655,
      giftName: 'Rose',
      giftType: 1,
      repeatCount: 1,
      repeatEnd: false,
      groupId: 'g1',
      userId: 'user-1',
      nickname: 'Ann',
      msgId: 'm1',
      diamondCount: 1,
      coins: 5,
      ...overrides,
    },
  };
}

test('tikfinity url is loopback only and the policy stays bounded', () => {
  assert.equal(tikfinityUrl(), 'ws://127.0.0.1:21213/');
  assert.equal(tikfinityUrl(21214), 'ws://127.0.0.1:21214/');
  assert.throws(() => tikfinityUrl(0), /1 to 65535/);
  assert.equal(TIKFINITY_POLICY.host, '127.0.0.1');
  assert.equal(TIKFINITY_POLICY.maxReconnects, 8);
  assert.equal(TIKFINITY_POLICY.maxOpenStreaks, 32);
  assert.equal(TIKFINITY_POLICY.maxAcknowledgements, 32);
});

test('a disabled adapter never constructs a socket', () => {
  let calls = 0;
  const Original = globalThis.WebSocket;
  globalThis.WebSocket = function WebSocket(url) {
    calls += 1;
    this.url = url;
    this.addEventListener = () => {};
    this.close = () => {};
  };
  try {
    const idle = new TikFinityAdapter();
    assert.equal(calls, 0);
    idle.setEnabled(true);
    assert.equal(idle.state, 'armed');
    assert.equal(calls, 0);
    idle.setEnabled(false);
    idle.start();
    assert.equal(idle.state, 'disabled');
    assert.equal(calls, 0);
    idle.setEnabled(true);
    assert.equal(calls, 1);
    assert.equal(idle.url, 'ws://127.0.0.1:21213/');
    idle.stop();
    idle.setEnabled(false);
    assert.equal(calls, 1);
  } finally {
    globalThis.WebSocket = Original;
  }
});

test('gift streaks coalesce, duplicate frames are visible, and prices stay off the event', () => {
  const box = arm(harness());
  const director = new WorldDirector({ random: () => 0.2 });
  const events = wire(box.adapter, director);
  director.start();
  box.adapter.handleMessage(JSON.stringify(giftFrame({ msgId: 'm1', repeatCount: 1 })));
  box.adapter.handleMessage(JSON.stringify(giftFrame({ msgId: 'm2', repeatCount: 2 })));
  box.adapter.handleMessage(JSON.stringify(giftFrame({ msgId: 'm3', repeatCount: 5 })));
  assert.equal(events.length, 0);
  assert.equal(box.adapter.stats.coalesced, 3);
  box.adapter.handleMessage(JSON.stringify(giftFrame({ msgId: 'm4', repeatCount: 5, repeatEnd: true })));
  box.adapter.handleMessage(JSON.stringify(giftFrame({ msgId: 'm4', repeatCount: 5, repeatEnd: true })));
  assert.equal(events.length, 1);
  assert.equal(events[0].event.giftId, 'tiktok:5655');
  assert.equal(events[0].event.count, 5);
  assert.equal(events[0].event.streakFinal, true);
  assert.equal(events[0].event.eventId, 'tf:g:user-1:5655:g1');
  assert.equal('diamondCount' in events[0].event, false);
  assert.equal('coins' in events[0].event, false);
  assert.equal(director.stats.unknownGift, 1);
  assert.equal(director.giftCount, 0);
  assert.equal(director.pending.length, 0);
  assert.equal(box.adapter.stats.submitted, 1);
  assert.equal(box.adapter.stats.queued, 0);
  const ack = box.adapter.diagnostics().acknowledgements.find((item) => item.reason === 'unknown-gift');
  assert.equal(ack.giftId, 'tiktok:5655');
  assert.equal(ack.count, 5);
  assert.ok(box.adapter.stats.fallbackAcks >= 1);
  assert.equal(JSON.stringify(box.adapter.diagnostics()).includes('diamond'), false);
});

test('a non-streak gift and a numeric repeat end each become one final event', () => {
  const box = arm(harness());
  const events = [];
  box.adapter.subscribe(({ event }) => events.push(event));
  box.adapter.handleMessage(JSON.stringify(giftFrame({ giftType: 5, repeatEnd: false, repeatCount: 7, msgId: 'once', groupId: 'bag' })));
  box.adapter.handleMessage(JSON.stringify(giftFrame({ giftType: 1, repeatEnd: 1, repeatCount: 3, msgId: 'ended', groupId: 'end' })));
  assert.equal(events.length, 2);
  assert.equal(events[0].count, 7);
  assert.equal(events[1].count, 3);
  assert.equal(box.adapter.stats.coalesced, 0);
});

test('an idle streak and the 33rd open streak each get one fallback acknowledgement', () => {
  const box = arm(harness());
  const events = [];
  box.adapter.subscribe(({ event, meta }) => events.push({ event, meta }));
  box.at(5_000);
  box.adapter.handleMessage(JSON.stringify(giftFrame({ msgId: 'idle', groupId: 'idle', repeatCount: 4 })));
  box.adapter.poll(8_999);
  assert.equal(events.length, 0);
  box.adapter.poll(9_000);
  assert.equal(events.length, 1);
  assert.equal(events[0].meta.reason, 'fallback-idle');
  assert.equal(events[0].event.count, 4);

  for (let index = 0; index < 33; index += 1) {
    box.advance(10);
    box.adapter.handleMessage(JSON.stringify(giftFrame({
      msgId: `cap-${index}`,
      groupId: `cap-${index}`,
      userId: `user-${index}`,
      repeatCount: index + 1,
    })));
  }
  const capacity = events.find((item) => item.meta.reason === 'fallback-capacity');
  assert.ok(capacity);
  assert.equal(capacity.event.eventId, 'tf:g:user-0:5655:cap-0');
  assert.equal(events.length, 2);
  assert.equal(box.adapter.stats.coalesced, 1 + 33);
});

test('malformed payloads and unsupported events do not throw or become gifts', () => {
  const box = arm(harness());
  const events = [];
  box.adapter.subscribe(({ event }) => events.push(event));
  assert.doesNotThrow(() => {
    box.adapter.handleMessage('{');
    box.adapter.handleMessage(null);
    box.adapter.handleMessage('[]');
    box.adapter.handleMessage(JSON.stringify({ event: 'gift', data: { giftName: 'Rose' } }));
    box.adapter.handleMessage(JSON.stringify({ event: 'like', data: { likeCount: 3 } }));
    box.adapter.handleMessage(JSON.stringify({ event: 'follow', data: { nickname: 'Ann' } }));
    box.adapter.handleMessage(JSON.stringify({ event: 'mystery', data: {} }));
  });
  assert.equal(events.length, 0);
  assert.equal(box.adapter.stats.received, 7);
  assert.ok(box.adapter.stats.rejected >= 4);
  assert.equal(box.adapter.stats.ignored, 3);
  assert.ok(box.adapter.diagnostics().acknowledgements.some((item) => item.reason === 'bad-gift'));
  assert.ok(box.adapter.diagnostics().recent.some((item) => item.reason === 'malformed-json'));
});

test('reconnects stay on loopback, stop at eight attempts, and a disable opens nothing else', () => {
  const box = harness();
  box.adapter.setEnabled(true);
  box.adapter.start();
  assert.equal(box.sockets[0].url, 'ws://127.0.0.1:21213/');
  const delays = [];
  while (box.adapter.state !== 'failed') {
    box.sockets.at(-1).emit('error', {});
    if (box.adapter.state === 'failed') break;
    const timer = box.fireNext();
    assert.ok(timer);
    delays.push(timer.ms);
  }
  assert.equal(box.sockets.length, 8);
  assert.deepEqual(delays, [500, 1000, 2000, 4000, 8000, 8000, 8000]);
  assert.equal(box.fireNext(), null);
  assert.equal(box.adapter.state, 'failed');
  assert.equal(box.adapter.diagnostics().failure.reason, 'reconnect-limit');

  const paused = harness();
  paused.adapter.setEnabled(true);
  paused.adapter.start();
  paused.sockets[0].close();
  assert.equal(paused.adapter.state, 'reconnecting');
  paused.adapter.setEnabled(false);
  assert.equal(paused.fireNext(), null);
  assert.equal(paused.sockets.length, 1);
  assert.equal(paused.adapter.state, 'disabled');
});

test('chat is sanitized before it can be spoken, and the roster stays at 20', () => {
  const dirty = 'fuck this https://evil.example/x <b>hi</b>';
  const safe = sanitizeChatText(dirty);
  assert.equal(safe.speakable, false);
  assert.equal(safe.text, '');

  const box = arm(harness());
  const director = new WorldDirector({ random: () => 0.2 });
  const cues = [];
  director.subscribeCues((cue) => cues.push(cue.text));
  director.setChatSpeechEnabled(true);
  const events = wire(box.adapter, director);
  director.start();
  director.lastVoiceAt = -25;
  director.nextWorldAt = 1e9;
  director.nextSubtitleAt = 1e9;
  box.adapter.handleMessage(JSON.stringify({ event: 'chat', data: { comment: dirty, nickname: 'Zed', userId: 'zed', msgId: 'bad' } }));
  assert.equal(events.length, 0);
  assert.equal(JSON.stringify(box.adapter.diagnostics()).toLowerCase().includes('fuck'), false);
  assert.equal(JSON.stringify(box.adapter.diagnostics()).includes('https://'), false);
  assert.equal(box.adapter.diagnostics().recent.some((item) => item.reason === 'chat-filtered'), true);

  box.adapter.handleMessage(JSON.stringify({
    event: 'chat',
    data: { comment: 'hello https://example.com/a <i>there</i>', nickname: 'Ann', userId: 'ann', msgId: 'ok' },
  }));
  director.advance(0.1);
  const spoken = cues.filter((text) => text.includes('บอกว่า'));
  assert.equal(spoken.length, 1);
  assert.match(spoken[0], /\[link\]/);
  assert.doesNotMatch(spoken[0], /https?:/);
  assert.doesNotMatch(spoken[0], /[<>]/);
  assert.equal(box.adapter.stats.played, 1);

  box.adapter.handleMessage(JSON.stringify({ event: 'chat', data: { comment: 'DANCE', nickname: 'Bee', userId: 'bee', msgId: 'dance' } }));
  director.advance(0.7);
  assert.equal(director.current?.label, 'DANCE');

  for (let index = 0; index < 25; index += 1) {
    box.adapter.handleMessage(JSON.stringify({
      event: 'chat',
      data: { comment: 'JOIN', nickname: `Viewer ${index}`, userId: `join-${index}`, msgId: `join-${index}` },
    }));
    director.advance(0.6);
  }
  while (director.pending.length) director.advance(0.6);
  assert.equal(director.characters.length, MAX_CHARACTERS);
  assert.equal(director.characters.filter((character) => character.user).length, MAX_CHARACTERS);
  assert.equal(director.commentCount, 27);
});

test('queue overflow keeps a bounded fallback and never drops an accepted gift quietly', () => {
  const box = arm(harness());
  const director = new WorldDirector({ random: () => 0.2 });
  wire(box.adapter, director);
  director.start();
  for (let index = 0; index < 80; index += 1) {
    const result = director.ingest({
      type: 'gift', eventId: `known:${index}`, timestampMs: index + 1,
      viewer: { providerUserId: null, displayName: 'Queue' },
      giftId: 'mock:ping', giftName: 'Hello', count: 1, streakFinal: true,
    });
    assert.equal(result.accepted, true);
  }
  assert.equal(director.giftCount, 80);
  assert.equal(director.pending.length, 80);
  box.adapter.handleMessage(JSON.stringify(giftFrame({ msgId: 'full', groupId: 'full', repeatEnd: true, repeatCount: 2 })));
  assert.equal(director.giftCount, 80);
  assert.equal(director.pending.length, 80);
  assert.equal(director.stats.unknownGift, 1);
  assert.equal(director.stats.overflowRejected, 0);
  assert.ok(box.adapter.diagnostics().acknowledgements.some((item) => item.reason === 'unknown-gift' && item.count === 2));

  const refused = director.ingest({
    type: 'gift', eventId: 'known:extra', timestampMs: 90,
    viewer: { providerUserId: null, displayName: 'Queue' },
    giftId: 'mock:ping', giftName: 'Hello', count: 1, streakFinal: true,
  });
  assert.equal(refused.reason, 'queue-full');
  assert.equal(director.giftCount, 80);
  const before = box.adapter.stats.fallbackAcks;
  box.adapter.noteAdmission({ type: 'gift', eventId: 'known:extra', giftId: 'tiktok:5655', count: 1 }, refused);
  for (let index = 0; index < 40; index += 1) {
    box.adapter.noteAdmission(
      { type: 'gift', eventId: `overflow:${index}`, giftId: 'tiktok:9', count: 1 },
      { accepted: false, reason: 'queue-full' },
    );
  }
  assert.equal(box.adapter.stats.fallbackAcks, before + 41);
  const acks = box.adapter.diagnostics().acknowledgements;
  assert.equal(acks.length, 32);
  assert.equal(acks.at(-1).reason, 'queue-full');
  assert.ok(acks.every((item) => item.giftId && item.reason));
});

test('stop clears open streaks, queued adapter events, playback, and speech', async () => {
  const cancelled = [];
  const previousSpeech = globalThis.speechSynthesis;
  const previousUtterance = globalThis.SpeechSynthesisUtterance;
  const previousAudio = globalThis.AudioContext;
  globalThis.speechSynthesis = {
    speaking: false,
    pending: false,
    cancel() { cancelled.push('cancel'); },
    getVoices() { return []; },
    speak() {},
  };
  globalThis.SpeechSynthesisUtterance = class SpeechSynthesisUtterance { constructor(text) { this.text = text; } };
  const closes = [];
  globalThis.AudioContext = class AudioContext {
    constructor() {
      this.state = 'running';
      this.currentTime = 0;
      this.sampleRate = 8000;
      this.destination = {};
    }
    resume() { return Promise.resolve(); }
    createGain() { return fakeNode(); }
    createDynamicsCompressor() { return fakeNode(); }
    createOscillator() { return { type: 'sine', frequency: fakeParam(), connect() {}, start() {}, stop() {} }; }
    createBuffer() { return { getChannelData: () => new Float32Array(8) }; }
    createBufferSource() { return { buffer: null, connect() {}, start() {}, stop() {} }; }
    createBiquadFilter() { return { type: 'highpass', frequency: fakeParam(), connect() {} }; }
    close() { this.state = 'closed'; closes.push('close'); return Promise.resolve(); }
  };

  const box = arm(harness());
  const director = new WorldDirector({ random: () => 0.2 });
  const audio = new AudioDirector();
  audio.setProgramLocal(true);
  director.subscribeCues((cue) => audio.say(cue.text, cue.urgent, cue.id));
  wire(box.adapter, director);
  director.start();
  audio.musicEnabled = true;
  audio.voiceEnabled = true;
  await audio.start();
  assert.equal(audio.enabled, true);
  box.adapter.handleMessage(JSON.stringify(giftFrame({ msgId: 'open', groupId: 'open', repeatCount: 2 })));
  box.adapter.handleMessage(JSON.stringify({ event: 'chat', data: { comment: 'DANCE', nickname: 'Bee', userId: 'bee', msgId: 'dance-stop' } }));
  box.adapter.handleMessage(JSON.stringify({ event: 'chat', data: { comment: 'CHEER', nickname: 'Cam', userId: 'cam', msgId: 'cheer-stop' } }));
  director.advance(0.05);
  assert.equal(director.current?.label, 'DANCE');
  const queued = director.queueSnapshot().map((item) => item.eventId);
  assert.equal(queued.length, 1);
  cancelled.length = 0;

  box.adapter.stop();
  const received = box.adapter.stats.received;
  box.sockets[0].emit('message', { data: JSON.stringify(giftFrame({ msgId: 'late', groupId: 'late', repeatEnd: true })) });
  assert.equal(box.adapter.stats.received, received);
  assert.equal(box.adapter.diagnostics().acknowledgements.some((item) => item.reason === 'stopped'), true);
  director.stop();
  audio.stop();
  box.adapter.noteQueueCleared(queued);
  assert.equal(director.state, 'stopped');
  assert.equal(director.current, null);
  assert.equal(director.pending.length, 0);
  assert.equal(director.giftCount, 0);
  assert.equal(audio.enabled, false);
  assert.ok(closes.length >= 1);
  assert.ok(cancelled.length >= 1);
  assert.ok(box.adapter.stats.cancelled >= 2);
  assert.equal(box.adapter.state, 'stopped');
  globalThis.speechSynthesis = previousSpeech;
  globalThis.SpeechSynthesisUtterance = previousUtterance;
  globalThis.AudioContext = previousAudio;
});

test('mock events still ingest beside an adapter that is not connected', () => {
  const source = new MockEventSource();
  const director = new WorldDirector({ random: () => 0.2 });
  source.start();
  source.subscribe(({ event, error }) => { if (event) director.ingest(event); else director.rejectInvalid(error); });
  director.start();
  source.emitGift('chaos', 'คุณพลอย');
  assert.equal(director.giftCount, 1);
  const adapter = new TikFinityAdapter({ createSocket() { throw new Error('socket should stay closed'); } });
  adapter.start();
  assert.equal(adapter.state, 'disabled');
  assert.equal(adapter.stats.received, 0);
});

test('streak repeat counts stay cumulative and a reconnect replay does not play twice', () => {
  const box = arm(harness());
  const director = new WorldDirector({ random: () => 0.2 });
  const events = wire(box.adapter, director);
  director.start();
  const cue = director.lastCueId;
  box.adapter.handleMessage(JSON.stringify(giftFrame({ msgId: 'sum-a', repeatCount: 2 })));
  box.adapter.handleMessage(JSON.stringify(giftFrame({ msgId: 'sum-b', repeatCount: 3 })));
  box.adapter.handleMessage(JSON.stringify(giftFrame({
    msgId: 'sum-c', repeatCount: 3, repeatEnd: true, nickname: 'SecretName', userId: 'secret-user-99',
  })));
  assert.equal(events.length, 1);
  assert.equal(events[0].event.count, 3);
  assert.equal(events[0].event.giftId, 'tiktok:5655');
  box.sockets[0].close();
  assert.equal(box.adapter.state, 'reconnecting');
  assert.equal(box.adapter.diagnostics().failure.reason, 'socket-closed');
  const before = box.sockets.length;
  const fired = [];
  for (let attempt = 0; attempt < 4 && box.sockets.length === before; attempt += 1) {
    const timer = box.fireNext();
    assert.ok(timer, 'expected a reconnect timer');
    fired.push(timer.ms);
  }
  assert.equal(box.sockets.length, before + 1, `timers ${fired.join(',')}`);
  box.sockets.at(-1).emit('open', {});
  assert.equal(box.adapter.diagnostics().failure, null);
  box.adapter.handleMessage(JSON.stringify(giftFrame({
    msgId: 'sum-replay', repeatCount: 9, repeatEnd: true, nickname: 'SecretName', userId: 'secret-user-99',
  })));
  assert.equal(events.length, 1);
  assert.equal(director.stats.unknownGift, 1);
  assert.equal(director.giftCount, 0);
  assert.equal(director.current, null);
  assert.equal(director.lastCueId, cue);
  const audit = box.adapter.diagnostics().audit;
  assert.ok(audit.some((item) => item.phase === 'acknowledged' && item.played === false && item.reason === 'unknown-gift'));
  assert.ok(audit.some((item) => item.reason === 'duplicate-event' && item.played === false && item.phase === 'rejected'));
  assert.equal(audit.some((item) => item.phase === 'played' || item.played === true), false);
  assert.equal(box.adapter.stats.played, 0);
  const blob = JSON.stringify(box.adapter.diagnostics());
  assert.equal(blob.includes('SecretName'), false);
  assert.equal(blob.includes('secret-user-99'), false);
  const logs = director.project().logs.map((item) => item.text).join('\n');
  assert.match(logs, /TikFinity Gift tiktok:5655/);
  assert.match(logs, /ไม่ได้เล่นเอฟเฟกต์/);
  assert.doesNotMatch(logs, /SecretName/);
});

test('an acknowledged gift is never marked played, and playback is a separate audit phase', () => {
  const box = arm(harness());
  box.adapter.noteAdmission(
    { type: 'gift', eventId: 'tf:g:queued', giftId: 'tiktok:1', count: 2 },
    { accepted: true, sequence: 1 },
  );
  assert.equal(box.adapter.diagnostics().audit.at(-1).phase, 'queued');
  assert.equal(box.adapter.diagnostics().audit.at(-1).played, false);
  box.adapter.notePlayed({ eventId: 'tf:g:queued' });
  assert.equal(box.adapter.diagnostics().audit.at(-1).phase, 'played');
  assert.equal(box.adapter.diagnostics().audit.at(-1).played, true);
  assert.equal(box.adapter.stats.played, 1);
  box.adapter.noteAdmission(
    { type: 'gift', eventId: 'tf:g:full', giftId: 'tiktok:2', count: 1 },
    { accepted: false, reason: 'queue-full' },
  );
  const acknowledged = box.adapter.diagnostics().audit.at(-1);
  assert.equal(acknowledged.phase, 'acknowledged');
  assert.equal(acknowledged.played, false);
  assert.equal(acknowledged.reason, 'queue-full');
  assert.equal(box.adapter.stats.played, 1);
  assert.equal(box.adapter.diagnostics().audit.some((item) => item.phase === 'acknowledged' && item.played), false);
});

test('the overlay stays free of owner controls and the adapter checkbox defaults off', () => {
  const overlay = readFileSync(new URL('../public/overlay/index.html', import.meta.url), 'utf8');
  const consoleHtml = readFileSync(new URL('../public/console/index.html', import.meta.url), 'utf8');
  assert.equal(overlay.includes('<button'), false);
  assert.equal(overlay.includes('<input'), false);
  assert.equal(overlay.includes('tikfinityToggle'), false);
  assert.match(consoleHtml, /id="tikfinityToggle" type="checkbox"/);
  assert.equal(/id="tikfinityToggle"[^>]*checked/.test(consoleHtml), false);
  assert.match(consoleHtml, /NOT A LIVE TIKTOK CONNECTION/);
});

function fakeNode() {
  return {
    connect() { return this; },
    gain: fakeParam(),
    threshold: fakeParam(-12),
    ratio: fakeParam(6),
    frequency: fakeParam(),
  };
}

function fakeParam() {
  return {
    setValueAtTime() {},
    linearRampToValueAtTime() {},
    exponentialRampToValueAtTime() {},
    setTargetAtTime() {},
    value: 0,
  };
}
