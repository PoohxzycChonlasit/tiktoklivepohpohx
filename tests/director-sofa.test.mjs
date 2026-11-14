import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WorldDirector } from '../public/src/world-director.mjs';
import { MockEventSource } from '../public/src/mock-event-source.mjs';
import { poseFor, FRAMES } from '../experiments/full-2d-isometric-club-01/avatar-renderer.mjs';
import { createLivingClubConfig } from '../experiments/full-environment-asset-rebuild-01/autonomy-config.mjs';
import { seedSceneActors } from '../experiments/full-2d-isometric-club-01/scene-geometry.mjs';

const manifest = JSON.parse(readFileSync(new URL('../experiments/asset-registration-02/asset-manifest.json', import.meta.url), 'utf8'));
const bar = manifest.objects.bar;
const sofa = manifest.objects.vipSofa;
const livingConfig = createLivingClubConfig(bar, sofa);

function fixture(options = {}) {
  const director = new WorldDirector({
    random:() => 0.37,
    barLayout:options.layout || livingConfig.layout,
    sofaLayout:options.sofaLayout || livingConfig.sofaLayout,
  });
  if (options.autonomy !== false) {
    seedSceneActors(director);
    director.configureAutonomy(livingConfig);
  }
  const source = new MockEventSource();
  source.subscribe(({ event, error }) => {
    if (event) director.ingest(event);
    if (error) director.rejectInvalid(error);
  });
  director.start(); source.start();
  return { director, source };
}

function comment(source, text, id, name = id) {
  return source.emit({
    type:'chat', eventId:`sofa:${id}:${text}`, timestampMs:Date.now(),
    viewer:{ providerUserId:id, displayName:name, avatarRef:'assets/mock-portrait-v1.png' }, text,
  });
}

function step(director, count = 1) {
  for (let index = 0; index < count; index += 1) director.advance(0.1);
}

test('mock JOIN → vip reserves one sofa seat, moves through Director coordinates, sits, stands, exits and resumes the same avatar actor', () => {
  const { director, source } = fixture();
  const viewer = { id:'viewer-a', name:'Viewer A' };
  assert.equal(comment(source, 'JOIN', viewer.id, viewer.name).accepted, true);
  step(director);
  const joined = director.project().characters.find(actor => actor.user === viewer.name);
  const identity = joined.identityKey, actorId = joined.id, start = { ...joined.position };
  assert.equal(joined.avatarRef, 'assets/mock-portrait-v1.png');
  assert.equal(comment(source, 'vip', viewer.id, viewer.name).accepted, true);
  const duplicate = comment(source, 'vip', viewer.id, viewer.name);
  assert.equal(director.ingest(duplicate.event).reason, 'duplicate');

  const states = new Set(), positions = [];
  let enteredSeat = false, finished = false;
  for (let tick = 0; tick < 300; tick += 1) {
    step(director);
    const snapshot = director.project();
    const actor = snapshot.characters.find(item => item.id === actorId);
    assert.equal(snapshot.characters.filter(item => item.identityKey === identity).length, 1);
    positions.push({ ...actor.position });
    if (actor.action?.objectId === 'vip-sofa') {
      states.add(actor.action.state);
      if (actor.action.state === 'sitting') {
        enteredSeat = true;
        assert.deepEqual(actor.position, snapshot.sofa.seatAnchor);
        assert.equal(snapshot.sofa.occupantId, actorId);
        assert.equal(poseFor(actor, snapshot.sceneTime), 'sofa');
      }
      if (actor.action.state === 'resumed') {
        finished = true;
        assert.deepEqual(actor.position, livingConfig.sofaLayout.resumeAnchor);
        assert.equal(snapshot.sofa.occupantId, null);
        break;
      }
    }
  }
  assert.ok(enteredSeat, 'actor must reach the registered seat anchor');
  assert.ok(finished, 'the lifecycle must stand, exit and resume');
  for (const state of ['requested','navigating','sitting','standing','completed','resumed']) assert.ok(states.has(state), `missing ${state}`);
  assert.ok(positions.some(position => position.x !== start.x || position.y !== start.y), 'Director coordinates changed during navigation');
  assert.equal(director.project().characters.filter(actor => actor.user === viewer.name).length, 1);
  assert.equal(FRAMES.sofa.neck.length, 2, 'viewer profile head uses the seated frame neck anchor');
});

test('the VIP seat is occupied before movement and a second valid viewer fails safely without disturbing the reservation', () => {
  const { director, source } = fixture();
  comment(source, 'JOIN', 'seat-owner', 'Seat Owner'); step(director);
  comment(source, 'vip', 'seat-owner', 'Seat Owner');
  for (let tick = 0; tick < 20 && director.project().sofa.occupantId === null; tick += 1) step(director);
  const owner = director.project().characters.find(actor => actor.user === 'Seat Owner');
  assert.equal(owner.action.state, 'requested');
  assert.equal(director.project().sofa.occupantId, owner.id);
  step(director);
  assert.equal(director.project().characters.find(actor => actor.id === owner.id).action.state, 'navigating');

  comment(source, 'JOIN', 'seat-waiter', 'Seat Waiter');
  for (let tick = 0; tick < 20 && !director.project().characters.some(actor => actor.user === 'Seat Waiter'); tick += 1) step(director);
  comment(source, 'vip', 'seat-waiter', 'Seat Waiter');
  for (let tick = 0; tick < 20 && director.project().characters.find(actor => actor.user === 'Seat Waiter')?.lastSofaResult?.reason !== 'occupied'; tick += 1) step(director);
  const snapshot = director.project();
  const waiter = snapshot.characters.find(actor => actor.user === 'Seat Waiter');
  assert.notEqual(waiter.id, owner.id);
  assert.equal(waiter.lastSofaResult.reason, 'occupied');
  assert.equal(snapshot.sofa.occupantId, owner.id);
  assert.equal(snapshot.characters.filter(actor => actor.user === 'Seat Owner').length, 1);
});

test('cancelling a seated viewer stands and walks out before releasing the sofa', () => {
  const { director, source } = fixture();
  comment(source, 'JOIN', 'cancel-viewer', 'Cancel Viewer'); step(director);
  comment(source, 'vip', 'cancel-viewer', 'Cancel Viewer');
  let actor = null;
  for (let tick = 0; tick < 160; tick += 1) {
    step(director);
    actor = director.project().characters.find(item => item.user === 'Cancel Viewer');
    if (actor.action?.state === 'sitting') break;
  }
  assert.equal(actor.action.state, 'sitting');
  const seatedPosition = { ...actor.position };
  assert.equal(director.cancelSofa(actor.id, 'owner-cancel'), true);
  assert.equal(director.project().sofa.occupantId, actor.id, 'seat remains reserved while the actor stands and exits');
  let sawWalkingOut = false, movedOut = false;
  for (let tick = 0; tick < 140; tick += 1) {
    step(director);
    const snapshot = director.project();
    actor = snapshot.characters.find(item => item.user === 'Cancel Viewer');
    if (actor.action?.phase === 'exit' && actor.action.state === 'navigating') {
      sawWalkingOut = true;
      movedOut ||= Math.hypot(actor.position.x - seatedPosition.x, actor.position.y - seatedPosition.y) > 1e-6;
    }
    if (actor.action?.state === 'resumed') break;
  }
  assert.ok(sawWalkingOut);
  assert.ok(movedOut, 'the actor leaves through Director-owned movement');
  assert.equal(actor.action.state, 'resumed');
  assert.equal(actor.lastSofaResult.reason, 'owner-cancel');
  assert.equal(director.project().sofa.occupantId, null);
  assert.deepEqual(actor.position, livingConfig.sofaLayout.resumeAnchor);
});

test('an unreachable walk-up cancels without reserving or moving through the blocked barrier', () => {
  const wall = Array.from({ length:16 }, (_, y) => ({ x:5, y }));
  const layout = { ...livingConfig.layout, blocked:[...livingConfig.layout.blocked, ...wall] };
  const { director, source } = fixture({ layout, autonomy:false });
  comment(source, 'vip', 'trapped-viewer', 'Trapped Viewer'); step(director);
  const snapshot = director.project();
  const actor = snapshot.characters.find(item => item.user === 'Trapped Viewer');
  assert.equal(actor.lastSofaResult.reason, 'unreachable');
  assert.equal(snapshot.sofa.occupantId, null);
  assert.equal(actor.position.x, 6);
  assert.equal(actor.position.y, 8);
});

test('a navigation timeout cancels before entering the seat and releases the reservation', () => {
  const sofaLayout = { ...livingConfig.sofaLayout, navigationTimeoutSeconds:0.05 };
  const { director, source } = fixture({ sofaLayout, autonomy:false });
  comment(source, 'vip', 'timeout-viewer', 'Timeout Viewer');
  let actor = null;
  for (let tick = 0; tick < 12; tick += 1) {
    step(director);
    actor = director.project().characters.find(item => item.user === 'Timeout Viewer');
    if (actor?.lastSofaResult?.reason === 'timeout') break;
  }
  assert.equal(actor.lastSofaResult.reason, 'timeout');
  assert.equal(director.project().sofa.occupantId, null);
  assert.notDeepEqual(actor.position, livingConfig.sofaLayout.seatAnchor);
});

test('one autonomous NPC uses the same reservation and sit action with no viewers', () => {
  const { director } = fixture();
  const states = new Set();
  let result = null;
  for (let tick = 0; tick < 2600; tick += 1) {
    step(director);
    const snapshot = director.project();
    const maya = snapshot.characters.find(actor => actor.id === 1);
    if (maya.action?.objectId === 'vip-sofa') states.add(maya.action.state);
    if (maya.lastSofaResult?.state === 'completed') { result = maya.lastSofaResult; break; }
  }
  assert.equal(director.project().characters.some(actor => actor.user), false);
  assert.ok(states.has('sitting'), 'Maya uses the same seated action contract');
  assert.equal(result?.state, 'completed');
  assert.equal(director.project().sofa.occupantId, null);
  assert.deepEqual(director.project().characters.find(actor => actor.id === 1).position, livingConfig.sofaLayout.autonomousResumeAnchor);
});

test('a completed viewer clears the sofa approach so autonomous Maya can reuse the same seat', () => {
  const { director, source } = fixture();
  comment(source, 'JOIN', 'viewer-clears-seat', 'Viewer Clears Seat'); step(director);
  comment(source, 'vip', 'viewer-clears-seat', 'Viewer Clears Seat');
  let viewerResumed = false, mayaSat = false, mayaResumed = false;
  for (let tick = 0; tick < 3000; tick += 1) {
    step(director);
    const snapshot = director.project();
    const viewer = snapshot.characters.find(actor => actor.user === 'Viewer Clears Seat');
    const maya = snapshot.characters.find(actor => actor.id === 1);
    viewerResumed ||= viewer?.action?.state === 'resumed' && viewer.lastSofaResult?.state === 'completed';
    if (viewerResumed) assert.deepEqual(viewer.position, livingConfig.sofaLayout.resumeAnchor);
    if (maya.action?.objectId === 'vip-sofa' && maya.action.state === 'sitting') {
      mayaSat = true;
      assert.equal(snapshot.sofa.occupantId, maya.id);
      assert.ok(Math.hypot(maya.position.x - viewer.position.x, maya.position.y - viewer.position.y) > 1.65);
    }
    if (mayaSat && maya.action?.state === 'resumed' && maya.lastSofaResult?.state === 'completed') {
      mayaResumed = true;
      assert.deepEqual(maya.position, livingConfig.sofaLayout.autonomousResumeAnchor);
      assert.equal(snapshot.sofa.occupantId, null);
      break;
    }
  }
  assert.ok(viewerResumed, 'the mock viewer completed and cleared the approach');
  assert.ok(mayaSat, 'autonomous Maya reserved and reached the sofa after the viewer');
  assert.ok(mayaResumed, 'autonomous Maya exited and released the reservation to her clear-floor resume anchor');
});

test('BAR remains available after the VIP sofa action releases its reservation', () => {
  const { director, source } = fixture();
  comment(source, 'JOIN', 'bar-after-sofa', 'Bar After Sofa'); step(director);
  comment(source, 'vip', 'bar-after-sofa', 'Bar After Sofa');
  for (let tick = 0; tick < 200; tick += 1) {
    step(director);
    const actor = director.project().characters.find(item => item.user === 'Bar After Sofa');
    if (actor.action?.state === 'resumed' && actor.lastSofaResult?.state === 'completed') break;
  }
  comment(source, 'BAR', 'bar-after-sofa', 'Bar After Sofa');
  let sawBar = false;
  for (let tick = 0; tick < 180; tick += 1) {
    step(director);
    const actor = director.project().characters.find(item => item.user === 'Bar After Sofa');
    if (actor.action?.state === 'interacting') sawBar = true;
    if (actor.action?.state === 'resumed' && sawBar) break;
  }
  assert.ok(sawBar, 'the existing BAR action still reaches its interaction state');
  assert.equal(director.project().bar.occupantId, null);
});
