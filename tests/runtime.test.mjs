import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { AudioDirector } from '../public/src/audio-director.mjs';
import { normalizeLiveEvent } from '../public/src/event-normalizer.mjs';
import { MockEventSource } from '../public/src/mock-event-source.mjs';
import { selectProgramOverlayId, selectProgramOutput } from '../public/src/audio-routing.mjs';
import { createSnapshotApplier } from '../public/src/snapshot-apply.mjs';
import { GAME_RULES, MAX_CHARACTERS, MAX_PENDING_EVENTS, QUEUE_POLICY, WorldDirector, characterCount, spotlightIds } from '../public/src/world-director.mjs';

function connect(source, director) {
  source.start();
  return source.subscribe(({ event, error }) => error ? director.rejectInvalid(error) : director.ingest(event));
}

test('v0.3 cast stays at 20 and autonomous world activity still runs', () => {
  const director = new WorldDirector({ random:() => 0.25 });
  assert.equal(MAX_CHARACTERS, 20);
  assert.equal(director.project().characters.length, 20);
  assert.equal(characterCount(director.project().characters), 20);
  assert.equal(spotlightIds(director.project()).length, 3);
  director.start();
  for (let i = 0; i < 76; i += 1) director.advance(0.1);
  const projection = director.project();
  assert.equal(projection.state, 'running');
  assert.equal(projection.worldCount, 1);
  assert.equal(projection.current.source, 'world');
  assert.ok(projection.current.actors.length >= 1 && projection.current.actors.length <= 4);
});

test('normalized mock Gifts use explicit mock IDs and never carry price fields', () => {
  const source = new MockEventSource();
  const director = new WorldDirector();
  connect(source, director); director.start();
  const emitted = source.emitGift('chaos', 'พลอย');
  assert.equal(emitted.accepted, true);
  assert.equal(emitted.event.giftId, 'mock:chaos');
  assert.equal(emitted.event.giftName, 'Mock Chaos Drop');
  assert.equal('coins' in emitted.event, false);
  assert.equal('diamonds' in emitted.event, false);
  director.advance(0.1);
  const projection = director.project();
  assert.equal(projection.giftCount, 1);
  assert.equal(projection.chaosCount, 1);
  assert.equal(projection.current.type, 'chaos');
  assert.ok(spotlightIds(projection).length >= 1 && spotlightIds(projection).length <= 4);
  assert.deepEqual(GAME_RULES.mockGiftIds, ['mock:ping','mock:solo','mock:party','mock:chaos']);
});

test('duplicate event IDs trigger once and unknown Gift IDs cannot choose an effect', () => {
  const source = new MockEventSource();
  const director = new WorldDirector();
  connect(source, director); director.start();
  const first = source.emitGift('ping', 'ผู้ชม');
  const duplicate = director.ingest(first.event);
  assert.equal(duplicate.reason, 'duplicate');
  assert.equal(director.project().giftCount, 1);
  const unknown = director.ingest({
    type:'gift', eventId:'mock:unknown', timestampMs:Date.now(), viewer:{ providerUserId:null, displayName:'ผู้ชม' },
    giftId:'provider:unmapped', giftName:'Unknown', count:1, streakFinal:true,
  });
  assert.equal(unknown.reason, 'unknown-gift');
  assert.equal(director.project().stats.unknownGift, 1);
  assert.equal(director.project().pendingCount, 1);
  assert.equal(director.project().giftCount, 1);
});

test('event normalizer enforces lengths, required streak flag, and no money metadata', () => {
  const base = { type:'chat', eventId:'chat:1', timestampMs:1, viewer:{ providerUserId:null, displayName:'<Ploy>' }, text:'DANCE' };
  const normalized = normalizeLiveEvent(base);
  assert.equal(normalized.viewer.displayName, 'Ploy');
  assert.equal(normalized.text, 'DANCE');
  assert.equal(normalizeLiveEvent({ ...base, text:'x'.repeat(121) }).text.length, 120);
  assert.throws(() => normalizeLiveEvent({ ...base, coins:20 }), /price and revenue/);
  assert.throws(() => normalizeLiveEvent({ ...base, type:'gift', giftId:'mock:ping', giftName:'Mock Hello', count:1 }), /streakFinal/);
});

test('Gift events are scheduled ahead of Chat without bypassing the Director', () => {
  const source = new MockEventSource();
  const director = new WorldDirector();
  connect(source, director); director.start();
  source.emitChat('DANCE', 'ผู้ชม A');
  source.emitGift('ping', 'ผู้ชม B');
  assert.equal(director.project().current, null);
  assert.equal(director.project().pendingCount, 2);
  director.advance(0.1);
  assert.equal(director.project().current.source, 'gift');
  for (let i = 0; i < 49; i += 1) director.advance(0.1);
  assert.equal(director.project().current.source, 'chat');
  assert.equal(director.project().current.type, 'dance');
});

test('100 synthetic events stay within the queue cap and do not throw', () => {
  const source = new MockEventSource();
  const director = new WorldDirector({ random:() => 0.2 });
  connect(source, director); director.start();
  assert.doesNotThrow(() => source.emitBurst(100));
  const burst = director.project();
  assert.equal(burst.stats.received, 100);
  assert.equal(burst.stats.queueCapacity, MAX_PENDING_EVENTS);
  assert.equal(burst.stats.queueDepth, 80);
  assert.equal(burst.stats.accepted, 90);
  assert.equal(burst.stats.dropped, 20);
  assert.equal(burst.stats.overflowRejected, 10);
  assert.equal(burst.stats.displaced, 10);
  assert.equal(burst.stats.dropped, burst.stats.overflowRejected + burst.stats.displaced);
  assert.equal(burst.giftCount, 50);
  const queuedGifts = director.queueSnapshot().filter((item) => item.gift);
  assert.equal(queuedGifts.length, 50);
  assert.deepEqual(queuedGifts.map((item) => item.sequence), [...queuedGifts].sort((a, b) => a.sequence - b.sequence).map((item) => item.sequence));
  assert.equal(burst.characters.length, 20);
  for (let i = 0; i < 50; i += 1) assert.doesNotThrow(() => director.advance(0.1));
  assert.ok(director.project().stats.queueDepth <= MAX_PENDING_EVENTS);
});

test('Pause freezes world time; manual Stop clears scheduled work', () => {
  const source = new MockEventSource();
  const director = new WorldDirector();
  const unsubscribe = connect(source, director); director.start();
  source.emitGift('party', 'ผู้ชม'); source.emitChat('JOIN', 'ผู้ชม');
  assert.equal(director.pause(), true);
  const pausedAt = director.project().sceneTime;
  for (let i = 0; i < 30; i += 1) director.advance(0.1);
  assert.equal(director.project().sceneTime, pausedAt);
  assert.equal(director.project().pendingCount, 2);
  source.stop(); unsubscribe();
  assert.equal(director.stop(), true);
  assert.equal(director.project().state, 'stopped');
  assert.equal(director.project().pendingCount, 0);
  assert.equal(director.project().current, null);
});

test('viewer takeovers reuse slots and never grow beyond 20 characters', () => {
  const source = new MockEventSource();
  const director = new WorldDirector({ random:() => 0.4 });
  connect(source, director); director.start();
  for (let i = 0; i < 25; i += 1) source.emitChat('JOIN', `Viewer ${i + 1}`);
  for (let i = 0; i < 240; i += 1) director.advance(0.1);
  const characters = director.project().characters;
  assert.equal(characters.length, 20);
  assert.equal(new Set(characters.map((character) => character.id)).size, 20);
  assert.equal(characters.filter((character) => character.user).length, 20);
});

test('AudioDirector Stop cancels speech, clears its timer, mutes, and closes Web Audio', async () => {
  const audio = new AudioDirector();
  let speechStopped = false; let audioClosed = false; let gainTarget = null;
  audio.stopVoice = () => { speechStopped = true; };
  audio.timer = setInterval(() => {}, 1000);
  audio.enabled = true;
  audio.master = { gain:{ setTargetAtTime:(value) => { gainTarget = value; } } };
  audio.ac = { state:'running', currentTime:1, close:() => { audioClosed = true; return Promise.resolve(); } };
  audio.stop();
  await Promise.resolve();
  assert.equal(speechStopped, true);
  assert.equal(audio.timer, null);
  assert.equal(audio.enabled, false);
  assert.equal(gainTarget, 0);
  assert.equal(audio.ac, null);
  assert.equal(audioClosed, true);
});

function mockGift(id) {
  return {
    type:'gift', eventId:`gift-${id}`, timestampMs:id + 1,
    viewer:{ providerUserId:null, displayName:`Viewer ${id}` },
    giftId:'mock:ping', giftName:'Mock Hello Show', count:1, streakFinal:true,
  };
}

test('accepted gifts are acknowledged in order and are never the overflow victim', () => {
  assert.equal(QUEUE_POLICY.capacity, 80);
  assert.match(QUEUE_POLICY.deduplication, /queue-full events may retry/);
  assert.match(QUEUE_POLICY.acknowledgment, /dequeue reports playback-started/);
  assert.match(QUEUE_POLICY.overflow, /accepted gift/);
  assert.match(QUEUE_POLICY.displacement, /non-gift/);
  const director = new WorldDirector({ random:() => 0.2 });
  director.start();
  const first = director.ingest(mockGift(1));
  const duplicate = director.ingest(mockGift(1));
  const second = director.ingest({ ...mockGift(2), type:'chat', text:'JOIN' });
  assert.equal(duplicate.reason, 'duplicate');
  assert.equal(duplicate.accepted, false);
  assert.equal(second.sequence, first.sequence + 1);
  const priorities = director.queueSnapshot().map((item) => item.priority);
  assert.deepEqual(priorities, [QUEUE_POLICY.priorities.gift, QUEUE_POLICY.priorities.chat]);
  for (let i = 3; i <= 81; i += 1) director.ingest(mockGift(i));
  const blocked = director.ingest(mockGift(82));
  assert.equal(blocked.accepted, false);
  assert.equal(blocked.reason, 'queue-full');
  const full = director.project();
  assert.equal(full.giftCount, 80);
  assert.equal(full.stats.overflowRejected, 1);
  assert.equal(full.stats.displaced, 1);
  assert.equal(director.queueSnapshot().filter((item) => !item.gift).length, 0);
  assert.equal(director.queueSnapshot().filter((item) => item.gift).length, 80);
  director.advance(0.1);
  assert.equal(director.project().stats.lastProcessedSequence, first.sequence);
  assert.equal(director.project().giftCount, 80);
  const pending = director.project().pendingCount;
  assert.equal(director.stop(), true);
  assert.equal(director.project().pendingCount, 0);
  assert.equal(director.project().current, null);
  assert.equal(director.project().stats.cancelled, pending);
  assert.equal(director.project().stats.cancelledGifts, pending);
});

test('a queue-full Gift can retry with its same event ID after capacity frees', () => {
  const director = new WorldDirector({ random:() => 0.2 });
  director.start();
  for (let id = 1; id <= MAX_PENDING_EVENTS; id += 1) {
    assert.equal(director.ingest(mockGift(id)).accepted, true);
  }
  const retryEvent = { ...mockGift(81), eventId:'gift-retry' };
  const refused = director.ingest(retryEvent);
  assert.equal(refused.accepted, false);
  assert.equal(refused.reason, 'queue-full');
  director.advance(0.1);
  const retried = director.ingest(retryEvent);
  assert.equal(retried.accepted, true);
  assert.equal(retried.eventId, 'gift-retry');
  assert.equal(director.queueSnapshot().filter((item) => item.eventId === 'gift-retry').length, 1);
  assert.equal(director.giftCount, MAX_PENDING_EVENTS + 1);
});

test('overlay snapshots replace state and do not replay gift counts or speech', () => {
  const applier = createSnapshotApplier();
  const base = {
    protocol:'no-chill-world/v1', state:'running', giftCount:4, cue:{ id:7, text:'line', urgent:true },
    characters:[], current:null, subtitle:'line',
  };
  const joined = applier.apply({ kind:'projection', sessionId:'session-1', revision:4, audioRoute:'overlay', projection:base });
  assert.equal(joined.applied, true);
  assert.equal(joined.speak, false);
  assert.equal(joined.projection.giftCount, 4);
  const replay = applier.apply({ kind:'projection', sessionId:'session-1', revision:4, audioRoute:'overlay', projection:{ ...base, giftCount:99 } });
  assert.equal(replay.applied, false);
  assert.equal(replay.speak, false);
  assert.equal(replay.projection.giftCount, 4);
  const nextLine = applier.apply({
    kind:'projection', sessionId:'session-1', revision:5, audioRoute:'overlay',
    projection:{ ...base, giftCount:5, cue:{ id:8, text:'next', urgent:true } },
  });
  assert.equal(nextLine.speak, true);
  assert.equal(nextLine.projection.giftCount, 5);
  const sameLine = applier.apply({
    kind:'projection', sessionId:'session-1', revision:6, audioRoute:'overlay',
    projection:{ ...base, giftCount:5, cue:{ id:8, text:'next', urgent:true } },
  });
  assert.equal(sameLine.speak, false);
  const consoleCue = applier.apply({
    kind:'projection', sessionId:'session-1', revision:7, audioRoute:'console',
    projection:{ ...base, giftCount:5, cue:{ id:9, text:'route handoff', urgent:true } },
  });
  assert.equal(consoleCue.speak, false);
  const handedOff = applier.apply({
    kind:'projection', sessionId:'session-1', revision:8, audioRoute:'overlay',
    projection:{ ...base, giftCount:5, cue:{ id:9, text:'route handoff', urgent:true } },
  });
  assert.equal(handedOff.speak, false);
  const restarted = createSnapshotApplier();
  const standby = restarted.apply({
    kind:'projection', sessionId:'session-1', revision:1, audioRoute:'overlay',
    projection:{ ...base, state:'stopped', cue:null },
  });
  assert.equal(standby.speak, false);
  const started = restarted.apply({
    kind:'projection', sessionId:'session-1', revision:2, audioRoute:'overlay', projection:base,
  });
  assert.equal(started.speak, true);
  assert.equal(selectProgramOutput([{ id:'overlay-1', audioUnlocked:false, ageMs:100 }]), 'console');
  assert.equal(selectProgramOutput([{ id:'overlay-1', audioUnlocked:true, ageMs:1000 }]), 'overlay');
  assert.equal(selectProgramOverlayId([{ id:'overlay-1', audioUnlocked:true, ageMs:1000 }]), 'overlay-1');
  assert.equal(selectProgramOutput([{ id:'overlay-1', audioUnlocked:true, ageMs:4000 }]), 'console');
  const duplicateOutputs = [
    { id:'overlay-1', audioUnlocked:true, ageMs:100 },
    { id:'overlay-2', audioUnlocked:true, ageMs:200 },
  ];
  assert.equal(selectProgramOutput(duplicateOutputs), 'console');
  assert.equal(selectProgramOverlayId(duplicateOutputs), null);
});

test('DJ speech stays on the selected program output and the same cue plays once', () => {
  const audio = new AudioDirector();
  const spoken = [];
  globalThis.speechSynthesis = {
    speaking:false, pending:false, cancel() {}, getVoices() { return []; },
    speak(utterance) { spoken.push(utterance.text); },
  };
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  audio.setProgramLocal(false);
  assert.equal(audio.say('อย่าซ้อนเสียง', true, 4), false);
  audio.setProgramLocal(true);
  assert.equal(audio.say('บรรทัดนี้', true, 4), true);
  assert.equal(audio.say('บรรทัดนี้', true, 4), false);
  assert.deepEqual(spoken, ['บรรทัดนี้']);
  delete globalThis.speechSynthesis;
  delete globalThis.SpeechSynthesisUtterance;
});

test('public overlay has only stage elements; transport and audio controls live in console', async () => {
  const [overlay, consolePage] = await Promise.all([
    readFile(new URL('../public/overlay/index.html', import.meta.url), 'utf8'),
    readFile(new URL('../public/console/index.html', import.meta.url), 'utf8'),
  ]);
  assert.match(overlay, /aspect-ratio|overlay-frame/);
  assert.doesNotMatch(overlay, /<button\b|<input\b|startBtn|pauseBtn|stopBtn|musicToggle|voiceToggle|viewerName|commentForm/i);
  assert.match(consolePage, /id="startBtn"/);
  assert.match(consolePage, /id="pauseBtn"/);
  assert.match(consolePage, /id="stopBtn"/);
  assert.match(consolePage, /id="musicToggle"/);
  assert.match(consolePage, /id="voiceToggle"/);
  const [stage, consoleApp, css] = await Promise.all([
    readFile(new URL('../public/src/stage-renderer.mjs', import.meta.url), 'utf8'),
    readFile(new URL('../public/src/console-app.mjs', import.meta.url), 'utf8'),
    readFile(new URL('../public/styles.css', import.meta.url), 'utf8'),
  ]);
  assert.match(stage, /createLoopbackSubscriber/);
  assert.match(stage, /envelope\.audioTargetId !== subscriber\.id/);
  assert.match(consoleApp, /createLoopbackPublisher/);
  assert.match(consoleApp, /selectProgramOverlayId/);
  assert.match(css, /\.overlay-page \.overlay-frame\{width:min\(100vw,calc\(100vh \* 9 \/ 16\)\);height:min\(100vh,calc\(100vw \* 16 \/ 9\)\);max-width:none/);
  assert.match(css, /--broadcast-scale/);
  const publicProjection = new WorldDirector().projectStage();
  assert.equal('logs' in publicProjection, false);
  assert.equal('stats' in publicProjection, false);
  assert.equal('pendingCount' in publicProjection, false);
});

test('mock Gift puts one DEMO spotlight on stage and the club is drawn, not pasted', async () => {
  const source = new MockEventSource();
  const director = new WorldDirector({ random:() => 0.2 });
  connect(source, director);
  director.start();
  for (let i = 0; i < 5; i += 1) director.advance(0.1);
  assert.equal(director.project().characters.length, MAX_CHARACTERS);
  assert.equal(director.project().current?.demo, undefined);
  source.emitGift('solo', 'คุณพลอย');
  director.advance(0.1);
  const projection = director.projectStage();
  const gifter = projection.characters.find((character) => character.user === 'คุณพลอย');
  assert.equal(projection.current.source, 'gift');
  assert.equal(projection.current.demo, true);
  assert.equal(projection.current.actors[0], gifter.id);
  assert.equal(spotlightIds(projection)[0], gifter.id);
  assert.ok(spotlightIds(projection).length >= 1 && spotlightIds(projection).length <= 4);
  assert.equal(projection.characters.length, MAX_CHARACTERS);
  assert.equal(director.stop(), true);
  assert.equal(director.project().current, null);
  const [stage, overlay] = await Promise.all([
    readFile(new URL('../public/src/stage-renderer.mjs', import.meta.url), 'utf8'),
    readFile(new URL('../public/overlay/index.html', import.meta.url), 'utf8'),
  ]);
  assert.match(stage, /createClubStage/);
  assert.match(stage, /setProfileBadge/);
  assert.match(stage, /'DEMO'/);
  assert.doesNotMatch(stage, /no-chill-club-approved-concept/);
  assert.doesNotMatch(overlay, /<button\b|<input\b|<img\b/i);
  const manifest = JSON.parse(await readFile(new URL('../public/assets/club/manifest.json', import.meta.url), 'utf8'));
  assert.equal(manifest.format, 'no-chill-layer/v1');
  assert.equal(manifest.hero.id, 'orange-hoodie');
  assert.equal(manifest.hero.parts.filter((part) => part.slot === 'profile').length, 1);
  for (const id of ['body', 'hoodie', 'eyes', 'arm-left', 'arm-right', 'foot-left', 'foot-right', 'badge-ring']) {
    assert.equal(manifest.hero.parts.some((part) => part.id === id), true);
  }
});
