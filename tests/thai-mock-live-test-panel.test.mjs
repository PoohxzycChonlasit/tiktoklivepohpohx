import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MockEventSource } from '../public/src/mock-event-source.mjs';
import { WorldDirector } from '../public/src/world-director.mjs';
import { createWorldPhysics, createSlidingDoorPanels, sweptCircleClear, sweptCircleClearAgainstSolids } from '../public/src/world-physics.mjs';
import { createPhysicsStandingClubConfig } from '../experiments/standing-club-100-physics-entrance-04/preview/physics-config.mjs';
import { resolveOwnerTestCommand, submitOwnerTestCommand } from '../experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-test-panel.mjs';
import { createOwnerEventRecord, markOwnerEventUnsupported, observeOwnerEventLifecycle, recordOwnerGatewayOutcome } from '../experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-event-lifecycle.mjs';

const registeredBar = JSON.parse(readFileSync(new URL('../experiments/asset-registration-02/asset-manifest.json', import.meta.url), 'utf8')).objects.bar;
const advanceDirector = (director, count = 1) => { for (let index = 0; index < count; index += 1) director.advance(0.1); };

function mockLab() {
  const source = new MockEventSource();
  const director = new WorldDirector({ random:() => 0.25 });
  const receipts = new Map();
  let sequence = 0;
  source.start();
  source.subscribe(({ event, error }) => {
    if (error) director.rejectInvalid(error);
    else if (event) receipts.set(event.eventId, director.ingest(event));
  });
  director.start();
  const sendComment = text => {
    sequence += 1;
    const gateway = source.emit({
      type:'chat', eventId:`mock:thai-lab:${sequence}`, timestampMs:sequence,
      viewer:{ providerUserId:'mock:viewer:minoz', displayName:'MinoZ' }, text,
    });
    return { gatewayAccepted:gateway.accepted, eventId:gateway.event?.eventId || null,
      directorReceipt:gateway.event ? receipts.get(gateway.event.eventId) || null : null,
      reason:gateway.reason || null };
  };
  return { source, director, receipts, sendComment };
}

function entranceMockLab() {
  const config = createPhysicsStandingClubConfig(registeredBar, { actorCount:19, balconyGuestsEnabled:false });
  const source = new MockEventSource();
  const director = new WorldDirector({ random:() => 0.25, barLayout:config.layout, actorCapacity:20 });
  const receipts = new Map();
  let sequence = 0;
  director.configureAutonomy(config);
  source.start();
  source.subscribe(({ event, error }) => {
    if (error) director.rejectInvalid(error);
    else if (event) receipts.set(event.eventId, director.ingest(event));
  });
  director.start();
  for (const actor of director.characters.filter(item => item.autonomy && item.id !== 3)) actor.autonomy.remaining = 1000;
  const sendComment = (text, kind = 'join') => {
    sequence += 1;
    const gateway = source.emit({ type:'chat', eventId:`mock:06c:${sequence}`, timestampMs:sequence,
      viewer:{ providerUserId:'mock:viewer:minoz', displayName:'MinoZ' }, text });
    return { gatewayAccepted:gateway.accepted, eventId:gateway.event?.eventId || null,
      directorReceipt:gateway.event ? receipts.get(gateway.event.eventId) || null : null,
      actorIdentity:'id:mock:viewer:minoz', actorName:'MinoZ', kind, reason:gateway.reason || null };
  };
  return { source, director, config, receipts, sendComment };
}

test('Thai and English dance inputs map explicitly to the existing Director DANCE comment', () => {
  assert.deepEqual(resolveOwnerTestCommand('dance'), { supported:true, directorText:'DANCE', action:'dance', alias:'dance' });
  assert.deepEqual(resolveOwnerTestCommand('  เต้นหน่อย  '), { supported:true, directorText:'DANCE', action:'dance', alias:'เต้นหน่อย' });
  for (const input of ['dance', 'เต้นหน่อย']) {
    const { director, sendComment } = mockLab();
    let mappedText = null;
    const sent = submitOwnerTestCommand(input, text => { mappedText = text; return sendComment(text); });
    assert.equal(mappedText, 'DANCE');
    assert.equal(sent.outcome.directorReceipt.accepted, true);
    director.advance(0.1);
    const snapshot = director.project();
    const viewer = snapshot.characters.find(actor => actor.identityKey === 'id:mock:viewer:minoz');
    assert.ok(viewer, 'command resolves to the same stable mock viewer');
    assert.equal(snapshot.current.label, 'DANCE');
    assert.equal(snapshot.current.actors[0], viewer.id);
  }
});

test('JOIN control reaches the existing mock gateway and creates one viewer actor', () => {
  const { director, sendComment } = mockLab();
  const sent = submitOwnerTestCommand('join', sendComment);
  assert.equal(sent.outcome.directorReceipt.accepted, true);
  director.advance(0.1);
  const snapshot = director.project();
  assert.equal(snapshot.characters.filter(actor => actor.identityKey === 'id:mock:viewer:minoz').length, 1);
  assert.equal(snapshot.current.label, 'JOIN');
});

test('ordinary mock COMMENT remains chat and does not become a gameplay command', () => {
  const { director, sendComment } = mockLab();
  const sent = sendComment('คืนนี้สนุกมาก');
  assert.equal(sent.gatewayAccepted, true);
  assert.equal(sent.directorReceipt.accepted, true);
  director.advance(0.1);
  assert.equal(director.project().current.type, 'chat');
  assert.equal(director.project().current.text, 'คืนนี้สนุกมาก');
});

test('unsupported command is labeled locally and never dispatched to the Director', () => {
  const { director, sendComment } = mockLab();
  const before = director.project();
  let dispatches = 0;
  const result = submitOwnerTestCommand('moonwalk please', text => { dispatches += 1; return sendComment(text); });
  assert.equal(result.supported, false);
  assert.equal(result.status, 'UNSUPPORTED');
  assert.equal(dispatches, 0);
  const after = director.project();
  assert.equal(after.stats.received, before.stats.received);
  assert.equal(after.commentCount, before.commentCount);
  assert.equal(after.pendingCount, before.pendingCount);
});

function eventLifecycleHarness(kind, input, dispatch) {
  const { source, director, receipts, sendComment } = mockLab();
  const before = director.project();
  let outcome;
  if (kind === 'gift') {
    const gateway = source.emit({ type:'gift', eventId:'mock:thai-lab:gift:1', timestampMs:1,
      viewer:{ providerUserId:'mock:viewer:minoz', displayName:'MinoZ' },
      giftId:'mock:solo', giftName:'Mock Solo Dance', count:1, streakFinal:true });
    outcome = { gatewayAccepted:gateway.accepted, eventId:gateway.event.eventId,
      actorIdentity:'id:mock:viewer:minoz', actorName:'MinoZ', kind,
      directorReceipt:receipts.get(gateway.event.eventId) };
  } else {
    const sent = sendComment(dispatch);
    outcome = { ...sent, actorIdentity:'id:mock:viewer:minoz', actorName:'MinoZ', kind };
  }
  const record = createOwnerEventRecord({ input, kind, before:'before', actorIdentity:'id:mock:viewer:minoz', actorName:'MinoZ', now:1000 });
  recordOwnerGatewayOutcome(record, outcome, 1001);
  return { director, record, outcome };
}

function captureStarted(director, eventId, sequence) {
  const snapshot = director.project();
  const actor = snapshot.characters.find(item => item.identityKey === 'id:mock:viewer:minoz');
  return { sequence, sceneTime:snapshot.sceneTime, actorIdentity:actor?.identityKey || null,
    current:snapshot.current ? { ...snapshot.current, actors:[...snapshot.current.actors] } : null,
    actor:actor ? { ...actor, position:{...actor.position}, action:actor.action ? {...actor.action} : null } : null };
}

function observeDirector(director, record, started, now = 1002) {
  const snapshot = director.project();
  const actor = snapshot.characters.find(item => item.identityKey === record.actorIdentity) || null;
  return observeOwnerEventLifecycle(record, { sceneTime:snapshot.sceneTime, current:snapshot.current,
    actor, bar:snapshot.bar, entranceDoor:snapshot.entranceDoor, started,
    queued:director.queueSnapshot().some(item => item.eventId === record.eventId) }, now);
}

function trackCommand(director, sendComment, text, kind, now) {
  const outcome = sendComment(text, kind);
  const record = createOwnerEventRecord({ input:text, kind, before:'20 actors', actorIdentity:outcome.actorIdentity,
    actorName:outcome.actorName, now });
  recordOwnerGatewayOutcome(record, outcome, now + 1);
  advanceDirector(director);
  const started = captureStarted(director, outcome.eventId, outcome.directorReceipt.sequence);
  observeDirector(director, record, started, now + 2);
  return { outcome, record, started };
}

function finishTrackedCommand(director, record, started, now, predicate = () => true, maximumSteps = 1200) {
  for (let tick = 0; tick < maximumSteps; tick += 1) {
    advanceDirector(director);
    observeDirector(director, record, started, now + tick + 1);
    if (['COMPLETED','REJECTED','TIMEOUT'].includes(record.status) && predicate(director.project())) break;
  }
}

test('gateway admission is QUEUED, not COMPLETED; the actual Director DANCE window reaches ACTIVE then COMPLETED', () => {
  const { director, record, outcome } = eventLifecycleHarness('dance', 'DANCE', 'DANCE');
  assert.equal(record.status, 'QUEUED');
  assert.notEqual(record.status, 'COMPLETED');
  director.advance(0.1);
  const started = captureStarted(director, outcome.eventId, outcome.directorReceipt.sequence);
  observeDirector(director, record, started);
  assert.equal(record.status, 'ACTIVE');
  const end = started.actor.specialUntil;
  while (director.project().sceneTime < end + 0.2) director.advance(0.1);
  observeDirector(director, record, started, 6200);
  assert.equal(record.status, 'COMPLETED');
  assert.deepEqual(record.timeline.map(item => item.state), ['RECEIVED','QUEUED','ACTIVE','COMPLETED']);
});

test('JOIN completes only after its Director welcome action is no longer current', () => {
  const { director, record, outcome } = eventLifecycleHarness('join', 'JOIN', 'JOIN');
  director.advance(0.1);
  const started = captureStarted(director, outcome.eventId, outcome.directorReceipt.sequence);
  observeDirector(director, record, started);
  assert.equal(record.status, 'ACTIVE');
  while (director.project().sceneTime <= started.current.endsAt + 0.1) director.advance(0.1);
  observeDirector(director, record, started, 1700);
  assert.equal(record.status, 'COMPLETED');
  assert.match(record.result, /JOIN welcome action completed/);
});

test('owner JOIN preflight rejection truthfully records that no gateway event was sent', () => {
  const record = createOwnerEventRecord({ input:'JOIN', kind:'join', before:'20 actors',
    actorIdentity:'id:mock-viewer:minoz', actorName:'MinoZ', now:1000 });
  recordOwnerGatewayOutcome(record, { gatewayAccepted:false, preflightRejected:true, reason:'entrance-occupied' }, 1001);
  assert.equal(record.status, 'REJECTED');
  assert.equal(record.gatewayAcceptance, 'NOT SENT');
  assert.equal(record.directorAcceptance, 'NOT SENT');
  assert.equal(record.eventId, null);
  assert.match(record.result, /JOIN not sent.*entrance-occupied/);
});

test('20-actor entrance contract rejects a real occupied JOIN, retries the same viewer, and closes safely after entry', () => {
  const { director, config, sendComment } = entranceMockLab();
  const world = createWorldPhysics(config.layout, config.worldPhysics);
  const openingNpc = director.requestEntrance(3, 'in', 'fixture:opening-entry');
  assert.equal(openingNpc.accepted, true);

  const blockedOutcome = sendComment('JOIN');
  const blockedRecord = createOwnerEventRecord({ input:'JOIN · blocked reservation', kind:'join', before:'20 physical actors',
    actorIdentity:blockedOutcome.actorIdentity, actorName:blockedOutcome.actorName, now:1000 });
  recordOwnerGatewayOutcome(blockedRecord, blockedOutcome, 1001);
  director.advance(0.1);
  const blockedStarted = captureStarted(director, blockedOutcome.eventId, blockedOutcome.directorReceipt.sequence);
  observeDirector(director, blockedRecord, blockedStarted, 1002);
  const blockedViewer = director.project().characters.find(actor => actor.identityKey === blockedOutcome.actorIdentity);
  assert.equal(blockedOutcome.gatewayAccepted, true);
  assert.equal(blockedOutcome.directorReceipt.accepted, true);
  assert.equal(blockedRecord.status, 'REJECTED');
  assert.match(blockedRecord.result, /entrance occupied/);
  assert.equal(blockedViewer.lastEntranceResult.direction, 'in');
  assert.equal(blockedViewer.lastEntranceResult.reason, 'occupied');
  assert.equal(director.project().current.label, 'JOIN REJECTED');

  for (let tick = 0; tick < 1200; tick += 1) {
    advanceDirector(director);
    const opening = director.project().characters.find(actor => actor.id === 3);
    if (opening.action?.state === 'resumed' && director.project().entranceDoor.reservedBy === null) break;
    if (tick === 1199) assert.fail('Opening NPC did not release the entrance reservation');
  }

  const retryOutcome = sendComment('JOIN');
  const retryRecord = createOwnerEventRecord({ input:'JOIN · retry same viewer', kind:'join', before:'viewer remains outside',
    actorIdentity:retryOutcome.actorIdentity, actorName:retryOutcome.actorName, now:2000 });
  recordOwnerGatewayOutcome(retryRecord, retryOutcome, 2001);
  director.advance(0.1);
  const retryStarted = captureStarted(director, retryOutcome.eventId, retryOutcome.directorReceipt.sequence);
  observeOwnerEventLifecycle(retryRecord, {
    sceneTime:director.project().sceneTime,current:director.project().current,
    actor:director.project().characters.find(actor => actor.identityKey === retryOutcome.actorIdentity),
    started:retryStarted,queued:false,
  }, 2002);
  const viewerId = retryStarted.actor.id;
  let viewer = director.project().characters.find(actor => actor.id === viewerId);
  const start = { ...viewer.position };
  const doorStates = new Set([director.project().entranceDoor.state]);
  let supportChecks = 0;
  let collisionChecks = 0;
  let completed = false;
  for (let tick = 0; tick < 1200; tick += 1) {
    advanceDirector(director);
    const snapshot = director.project();
    viewer = snapshot.characters.find(actor => actor.id === viewerId);
    doorStates.add(snapshot.entranceDoor.state);
    const radius = config.worldPhysics.viewerRadius;
    assert.ok(config.groundSupportAt(viewer.position, radius), `viewer lost floor support at tick ${tick}`);
    assert.equal(sweptCircleClear(world, viewer.position, viewer.position, radius), true, `viewer intersected a world solid at tick ${tick}`);
    assert.equal(sweptCircleClearAgainstSolids(viewer.position, viewer.position, radius,
      createSlidingDoorPanels(config.entranceDoor, snapshot.entranceDoor.openFraction)), true, `viewer intersected a door panel at tick ${tick}`);
    supportChecks += 1;
    collisionChecks += 1;
    if (viewer.lastEntranceResult?.eventId === retryOutcome.eventId && viewer.lastEntranceResult.state === 'completed'
      && viewer.action?.state === 'resumed' && snapshot.entranceDoor.state === 'CLOSED'
      && snapshot.entranceDoor.reservedBy === null) { completed = true; break; }
  }
  const finalState = director.project();
  observeDirector(director, retryRecord, retryStarted, 10000);
  assert.equal(completed, true, 'Director entry completed and door safely closed after the sensor cleared');
  assert.equal(retryRecord.status, 'COMPLETED');
  assert.match(retryRecord.result, /entrance completed and actor resumed/);
  assert.equal(finalState.characters.filter(actor => actor.identityKey === retryOutcome.actorIdentity).length, 1);
  assert.equal(finalState.characters.length, 20);
  assert.deepEqual(viewer.position, config.entranceDoor.insideClearTarget);
  assert.notDeepEqual(viewer.position, start);
  assert.ok(doorStates.has('OPEN') && doorStates.has('CLOSING') && doorStates.has('CLOSED'), `observed door states: ${[...doorStates].join(', ')}`);
  assert.ok(supportChecks > 10 && collisionChecks === supportChecks);
});

test('one mock viewer completes JOIN → BAR → EXIT through the gateway with real reservations and stable capacity', () => {
  const { director, config, sendComment } = entranceMockLab();
  const identity = 'id:mock:viewer:minoz';
  const join = trackCommand(director, sendComment, 'JOIN', 'join', 1000);
  finishTrackedCommand(director, join.record, join.started, 1100,
    snapshot => snapshot.entranceDoor.state === 'CLOSED' && snapshot.entranceDoor.reservedBy === null);
  let snapshot = director.project();
  let viewer = snapshot.characters.find(actor => actor.identityKey === identity);
  assert.equal(join.record.status, 'COMPLETED');
  assert.equal(viewer.lastEntranceResult.direction, 'in');
  assert.equal(viewer.action.state, 'resumed');
  assert.equal(snapshot.characters.length, 20);

  const bar = trackCommand(director, sendComment, 'BAR', 'bar', 5000);
  finishTrackedCommand(director, bar.record, bar.started, 5100,
    state => state.bar.occupantId === null);
  snapshot = director.project();
  viewer = snapshot.characters.find(actor => actor.identityKey === identity);
  assert.equal(bar.record.status, 'COMPLETED', bar.record.result);
  assert.equal(viewer.lastBarResult.eventId, bar.outcome.eventId);
  assert.equal(viewer.lastBarResult.state, 'completed');
  assert.equal(viewer.action.state, 'resumed');
  assert.equal(snapshot.bar.occupantId, null, 'BAR slot is released after the Director interaction');
  assert.deepEqual(bar.record.timeline.map(item => item.state), ['RECEIVED','QUEUED','ACTIVE','COMPLETED']);

  const exit = trackCommand(director, sendComment, 'EXIT', 'exit', 10000);
  finishTrackedCommand(director, exit.record, exit.started, 10100,
    state => state.entranceDoor.state === 'CLOSED' && state.entranceDoor.reservedBy === null);
  snapshot = director.project();
  viewer = snapshot.characters.find(actor => actor.identityKey === identity);
  assert.equal(exit.record.status, 'COMPLETED', exit.record.result);
  assert.equal(viewer.lastEntranceResult.eventId, exit.outcome.eventId);
  assert.equal(viewer.lastEntranceResult.direction, 'out');
  assert.equal(viewer.lastEntranceResult.state, 'completed');
  assert.deepEqual(viewer.position, config.entranceDoor.outsideApproach);
  assert.equal(viewer.action.state, 'resumed');
  assert.equal(snapshot.characters.length, 20);
  assert.equal(snapshot.characters.filter(actor => actor.identityKey === identity).length, 1);
  assert.equal(snapshot.characters.filter(actor => actor.user).length, 1,
    'EXIT leaves the stable viewer actor outside; Reset owns scenario cleanup');
  assert.equal(snapshot.entranceDoor.reservedBy, null);
  assert.deepEqual(exit.record.timeline.map(item => item.state), ['RECEIVED','QUEUED','ACTIVE','COMPLETED']);
});

test('the same mock viewer can EXIT and re-JOIN without Reset using the same actor slot', () => {
  const { director, config, sendComment } = entranceMockLab();
  const identity = 'id:mock:viewer:minoz';
  const world = createWorldPhysics(config.layout, config.worldPhysics);
  const trace = { doorStates:new Set(), supportChecks:0, worldChecks:0, panelChecks:0 };
  const playedEvents = new Map();
  director.subscribePlayed(receipt => playedEvents.set(receipt.eventId, receipt));
  const actorFor = snapshot => snapshot.characters.find(actor => actor.identityKey === identity);
  const advanceUntil = (command, predicate, startTime, maximumSteps = 1200) => {
    for (let tick = 0; tick < maximumSteps; tick += 1) {
      advanceDirector(director);
      const snapshot = director.project();
      const actor = actorFor(snapshot);
      trace.doorStates.add(snapshot.entranceDoor.state);
      if (actor) {
        const radius = config.worldPhysics.viewerRadius;
        assert.ok(config.groundSupportAt(actor.position, radius), `${command} lost floor support at tick ${tick}`);
        assert.equal(sweptCircleClear(world, actor.position, actor.position, radius), true, `${command} intersected a world solid at tick ${tick}`);
        assert.equal(sweptCircleClearAgainstSolids(actor.position, actor.position, radius,
          createSlidingDoorPanels(config.entranceDoor, snapshot.entranceDoor.openFraction)), true,
        `${command} intersected a door panel at tick ${tick}`);
        trace.supportChecks += 1;
        trace.worldChecks += 1;
        trace.panelChecks += 1;
      }
      observeDirector(director, command.record, command.started, startTime + tick + 1);
      if (['COMPLETED','REJECTED','TIMEOUT'].includes(command.record.status) && predicate(snapshot, actor)) return snapshot;
    }
    return director.project();
  };

  const firstJoin = trackCommand(director, sendComment, 'JOIN', 'join', 1000);
  let snapshot = advanceUntil(firstJoin, (state, actor) => actor?.lastEntranceResult?.eventId === firstJoin.outcome.eventId
    && actor.lastEntranceResult.direction === 'in' && actor.lastEntranceResult.state === 'completed'
    && actor.action?.state === 'resumed' && state.entranceDoor.reservedBy === null, 1100);
  assert.equal(firstJoin.record.status, 'COMPLETED', firstJoin.record.result);
  assert.deepEqual(firstJoin.record.timeline.map(item => item.state), ['RECEIVED','QUEUED','ACTIVE','COMPLETED']);
  const actorId = actorFor(snapshot)?.id;
  assert.ok(Number.isInteger(actorId));
  assert.equal(snapshot.characters.filter(actor => actor.identityKey === identity).length, 1);

  const exit = trackCommand(director, sendComment, 'EXIT', 'exit', 3000);
  snapshot = advanceUntil(exit, (state, actor) => actor?.lastEntranceResult?.eventId === exit.outcome.eventId
    && actor.lastEntranceResult.direction === 'out' && actor.lastEntranceResult.state === 'completed'
    && actor.action?.state === 'resumed' && actor.position.x === config.entranceDoor.outsideApproach.x
    && actor.position.y === config.entranceDoor.outsideApproach.y && state.entranceDoor.reservedBy === null, 3100);
  assert.equal(exit.record.status, 'COMPLETED', exit.record.result);
  assert.deepEqual(exit.record.timeline.map(item => item.state), ['RECEIVED','QUEUED','ACTIVE','COMPLETED']);
  assert.equal(actorFor(snapshot)?.id, actorId, 'EXIT preserves the viewer identity in its original actor slot');
  assert.equal(snapshot.characters.filter(actor => actor.identityKey === identity).length, 1);
  assert.equal(snapshot.characters.filter(actor => actor.user).length, 1);
  assert.equal(snapshot.characters.length, 20);
  assert.equal(snapshot.entranceDoor.reservedBy, null);
  assert.equal(snapshot.entranceDoor.state, 'OPEN', 'the door remains open while the outside viewer occupies its proximity sensor');

  const rejoinOutcome = sendComment('JOIN');
  const rejoinRecord = createOwnerEventRecord({ input:'JOIN · re-entry', kind:'join', before:'same viewer outside after EXIT',
    actorIdentity:rejoinOutcome.actorIdentity, actorName:rejoinOutcome.actorName, now:5000 });
  recordOwnerGatewayOutcome(rejoinRecord, rejoinOutcome, 5001);
  let rejoinStarted = null;
  for (let tick = 0; tick < 1200; tick += 1) {
    advanceDirector(director);
    snapshot = director.project();
    const actor = actorFor(snapshot);
    trace.doorStates.add(snapshot.entranceDoor.state);
    if (actor) {
      const radius = config.worldPhysics.viewerRadius;
      assert.ok(config.groundSupportAt(actor.position, radius), `re-entry lost floor support at tick ${tick}`);
      assert.equal(sweptCircleClear(world, actor.position, actor.position, radius), true, `re-entry intersected a world solid at tick ${tick}`);
      assert.equal(sweptCircleClearAgainstSolids(actor.position, actor.position, radius,
        createSlidingDoorPanels(config.entranceDoor, snapshot.entranceDoor.openFraction)), true,
      `re-entry intersected a door panel at tick ${tick}`);
      trace.supportChecks += 1;
      trace.worldChecks += 1;
      trace.panelChecks += 1;
    }
    if (playedEvents.has(rejoinOutcome.eventId)) {
      rejoinStarted = captureStarted(director, rejoinOutcome.eventId, rejoinOutcome.directorReceipt.sequence);
      observeDirector(director, rejoinRecord, rejoinStarted, 5100 + tick);
      break;
    }
  }
  assert.ok(rejoinStarted, 'queued re-entry must wait until the matching Director action actually starts');
  const rejoin = { outcome:rejoinOutcome, record:rejoinRecord, started:rejoinStarted };
  snapshot = advanceUntil(rejoin, (state, actor) => actor?.lastEntranceResult?.eventId === rejoin.outcome.eventId
    && actor.lastEntranceResult.direction === 'in' && actor.lastEntranceResult.state === 'completed'
    && actor.action?.state === 'resumed' && actor.position.x === config.entranceDoor.insideClearTarget.x
    && actor.position.y === config.entranceDoor.insideClearTarget.y && state.entranceDoor.reservedBy === null, 5100);
  assert.equal(rejoin.outcome.gatewayAccepted, true);
  assert.equal(rejoin.outcome.directorReceipt.accepted, true);
  assert.equal(rejoin.record.status, 'COMPLETED', JSON.stringify({ result:rejoin.record.result,timeline:rejoin.record.timeline,
    started:rejoin.started,current:snapshot.current,actor:actorFor(snapshot),door:snapshot.entranceDoor }));
  assert.deepEqual(rejoin.record.timeline.map(item => item.state), ['RECEIVED','QUEUED','ACTIVE','COMPLETED']);
  assert.equal(actorFor(snapshot)?.id, actorId, 'same provider ID reuses the original actor slot after EXIT');
  assert.equal(snapshot.characters.filter(actor => actor.identityKey === identity).length, 1);
  assert.equal(snapshot.characters.filter(actor => actor.user).length, 1);
  assert.equal(snapshot.characters.length, 20);
  assert.equal(snapshot.bar.occupantId, null);
  assert.equal(snapshot.entranceDoor.reservedBy, null);
  assert.ok(trace.supportChecks > 20 && trace.supportChecks === trace.worldChecks && trace.supportChecks === trace.panelChecks);
  assert.ok(trace.doorStates.has('OPEN'));
});

test('COMMENT reports a real speech reaction and waits until the Director speech window ends', () => {
  const { director, record, outcome } = eventLifecycleHarness('comment', 'COMMENT · คืนนี้สนุกมาก', 'คืนนี้สนุกมาก');
  director.advance(0.1);
  const started = captureStarted(director, outcome.eventId, outcome.directorReceipt.sequence);
  observeDirector(director, record, started);
  assert.equal(record.status, 'ACTIVE');
  assert.ok(started.actor.speechUntil > started.sceneTime);
  while (director.project().sceneTime < started.actor.speechUntil + 0.1) director.advance(0.1);
  observeDirector(director, record, started, 5000);
  assert.equal(record.status, 'COMPLETED');
  assert.equal(record.reaction, 'GAMEPLAY REACTION · speech bubble/subtitle');
});

test('mock GIFT stays active for the Director gift-show duration before completion', () => {
  const { director, record, outcome } = eventLifecycleHarness('gift', 'GIFT · Solo Dance');
  assert.equal(record.status, 'QUEUED');
  director.advance(0.1);
  const started = captureStarted(director, outcome.eventId, outcome.directorReceipt.sequence);
  observeDirector(director, record, started);
  assert.equal(record.status, 'ACTIVE');
  const end = Math.max(started.current.endsAt, started.actor.specialUntil);
  while (director.project().sceneTime < end + 0.1) director.advance(0.1);
  observeDirector(director, record, started, 9000);
  assert.equal(record.status, 'COMPLETED');
  assert.match(record.result, /GIFT completed/);
});

test('an admitted event with no queue or playback becomes TIMEOUT rather than false completion', () => {
  const record = createOwnerEventRecord({ input:'DANCE', kind:'dance', before:'before', actorIdentity:'id:mock:viewer:minoz', actorName:'MinoZ',
    now:1000, monotonicNow:1000, timeoutMs:500 });
  recordOwnerGatewayOutcome(record, { gatewayAccepted:true, eventId:'mock:timeout', directorReceipt:{accepted:true,sequence:1} }, 1001, 1001);
  observeOwnerEventLifecycle(record, { queued:false, started:null, sceneTime:0 }, 1500, 1500);
  assert.equal(record.status, 'TIMEOUT');
  assert.match(record.result, /TIMEOUT/);
});

test('unsupported command records UNSUPPORTED and never obtains gateway acceptance', () => {
  const record = createOwnerEventRecord({ input:'moonwalk', kind:'command', before:'before', actorIdentity:'id:mock:viewer:minoz', actorName:'MinoZ', now:1000 });
  markOwnerEventUnsupported(record, 1001);
  assert.equal(record.status, 'UNSUPPORTED');
  assert.equal(record.gatewayAcceptance, 'NOT SENT');
  assert.deepEqual(record.timeline.map(item => item.state), ['RECEIVED','UNSUPPORTED']);
});

test('mock GIFT control uses the preexisting Solo Dance gift contract', () => {
  const { source, director, receipts } = mockLab();
  const gateway = source.emitGift('solo', 'MinoZ');
  assert.equal(gateway.accepted, true);
  assert.equal(gateway.event.giftId, 'mock:solo');
  assert.equal(receipts.get(gateway.event.eventId).accepted, true);
  director.advance(0.1);
  assert.equal(director.project().giftCount, 1);
  assert.equal(director.project().current.source, 'gift');
  assert.equal(director.project().current.type, 'solo');
});
