import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WorldDirector } from '../public/src/world-director.mjs';
import { project, seedSceneActors } from '../experiments/full-2d-isometric-club-01/scene-geometry.mjs';
import { boxesOverlap, danceStyleAt, poseFor, silhouetteBox } from '../public/src/party-dancer.mjs';
import { createLivingClubConfig } from '../experiments/full-environment-asset-rebuild-01/autonomy-config.mjs';

const assetManifest = JSON.parse(readFileSync(new URL('../experiments/asset-registration-02/asset-manifest.json', import.meta.url), 'utf8'));
const livingConfig = createLivingClubConfig(assetManifest.objects.bar, assetManifest.objects.vipSofa);
const step = (director, count = 1) => { for (let index = 0; index < count; index += 1) director.advance(0.1); };
const makeDirector = () => {
  const director = new WorldDirector({ random:() => 0.5, barLayout:livingConfig.layout });
  seedSceneActors(director);
  director.configureAutonomy(livingConfig);
  return director;
};
const mockComment = (eventId, text, providerUserId = 'mock-viewer') => ({
  type:'chat', eventId, timestampMs:1,
  viewer:{ providerUserId, displayName:'Mock Viewer', avatarRef:'assets/mock-portrait-v1.png' },
  text,
});
const autonomousBox = (actor, time) => {
  const screen = project(actor.position.x, actor.position.y);
  const kind = actor.autonomy.state === 'navigating' ? 'WALKING' : actor.autonomy.state === 'dancing' ? 'DANCING' : 'RESTING';
  const phase = actor.seed * Math.PI * 2 + actor.id * 0.37;
  const pose = kind === 'DANCING' ? danceStyleAt(time, phase, actor.id % 5) : poseFor(kind, time, phase, 2.4);
  return silhouetteBox({ ...actor, x:screen.x, y:screen.y, scale:0.5 }, pose);
};
const viewerBox = actor => {
  const screen = project(actor.position.x, actor.position.y);
  return { left:screen.x-45, right:screen.x+45, top:screen.y-140, bottom:screen.y+8 };
};

test('five Director-owned NPCs move, dance, rest, and retain spacing for 180 simulated seconds without viewers', () => {
  const director = makeDirector();
  director.start();
  const initial = new Map(director.project().characters.filter(actor => actor.autonomy).map(actor => [actor.id, { ...actor.position }]));
  const states = new Map([...initial.keys()].map(id => [id, new Set()]));
  const dancedAt = new Map([...initial.keys()].map(id => [id, new Set()]));
  const lastState = new Map([...initial.keys()].map(id => [id, 'idle']));
  let minimumSpacing = Infinity;
  let zeroViewerSamples = 0;

  for (let tick = 0; tick < 1800; tick += 1) {
    step(director);
    const snapshot = director.project();
    const actors = snapshot.characters.filter(actor => actor.autonomy);
    assert.equal(actors.length, 5);
    assert.equal(snapshot.characters.some(actor => actor.user), false);
    zeroViewerSamples += 1;
    for (let index = 0; index < actors.length; index += 1) {
      const actor = actors[index];
      states.get(actor.id).add(actor.autonomy.state);
      if (actor.autonomy.state === 'dancing') {
        dancedAt.get(actor.id).add(actor.autonomy.activityId);
        assert.ok(actor.autonomy.duration >= 6 && actor.autonomy.duration <= 12);
        assert.deepEqual(actor.position, actor.autonomy.destination);
      }
      if (lastState.get(actor.id) === 'dancing' && actor.autonomy.state === 'idle') {
        assert.ok(actor.autonomy.cooldownRemaining >= 3 && actor.autonomy.cooldownRemaining <= 7);
      }
      lastState.set(actor.id, actor.autonomy.state);
      const nearest = { x:Math.round(actor.position.x), y:Math.round(actor.position.y) };
      const reservedSeat = actor.action?.objectId === 'vip-sofa'
        && nearest.x === livingConfig.sofaLayout.seatAnchor.x && nearest.y === livingConfig.sofaLayout.seatAnchor.y;
      assert.equal(livingConfig.layout.blocked.some(point => point.x === nearest.x && point.y === nearest.y) && !reservedSeat, false, `actor ${actor.id} entered blocked cell ${nearest.x},${nearest.y}`);
      for (let otherIndex = index + 1; otherIndex < actors.length; otherIndex += 1) {
        const other = actors[otherIndex];
        const distance = Math.hypot(actor.position.x - other.position.x, actor.position.y - other.position.y);
        minimumSpacing = Math.min(minimumSpacing, distance);
        assert.ok(distance >= 1.65 - 1e-6, `actors ${actor.id}/${other.id} violated spacing: ${distance}`);
        assert.equal(boxesOverlap(autonomousBox(actor, tick / 10), autonomousBox(other, tick / 10)), false, `actors ${actor.id}/${other.id} silhouettes overlap`);
      }
    }
  }

  const finalActors = director.project().characters.filter(actor => actor.autonomy);
  for (const actor of finalActors) {
    assert.notDeepEqual(actor.position, initial.get(actor.id), `actor ${actor.id} never moved`);
    if (actor.id === 1) {
      for (const state of ['dancing','idle','navigating','sitting','standing']) assert.ok(states.get(actor.id).has(state), `actor 1 did not use state ${state}`);
    } else assert.deepEqual([...states.get(actor.id)].sort(), ['dancing','idle','navigating']);
    assert.ok(dancedAt.get(actor.id).size >= 3, `actor ${actor.id} did not visit enough distinct destinations`);
  }
  assert.equal(zeroViewerSamples, 1800);
  assert.ok(minimumSpacing >= 1.65);
});

test('viewer JOIN reserves a non-NPC identity and the Director completes the existing BAR lifecycle alongside the autonomous cast', () => {
  const director = makeDirector();
  director.start();
  step(director, 50);
  assert.equal(director.project().characters.some(actor => actor.user), false);

  assert.equal(director.ingest(mockComment('living:join', 'JOIN')).accepted, true);
  step(director, 2);
  let viewer = director.project().characters.find(actor => actor.user === 'Mock Viewer');
  assert.ok(viewer);
  assert.equal(viewer.id, 0);
  assert.equal(viewer.identityKey, 'id:mock-viewer');
  assert.equal(viewer.avatarRef, 'assets/mock-portrait-v1.png');
  assert.equal(director.ingest(mockComment('living:join', 'JOIN')).reason, 'duplicate');
  assert.equal(director.ingest(mockComment('living:bar', 'BAR')).accepted, true);

  const lifecycle = new Set();
  let previousPosition = { ...viewer.position };
  let moved = false;
  let minimumViewerSpacing = Infinity;
  for (let tick = 0; tick < 1200; tick += 1) {
    step(director);
    const snapshot = director.project();
    viewer = snapshot.characters.find(actor => actor.identityKey === 'id:mock-viewer');
    lifecycle.add(viewer.action?.state);
    moved ||= Math.hypot(viewer.position.x - previousPosition.x, viewer.position.y - previousPosition.y) > 1e-6;
    previousPosition = { ...viewer.position };
    const npcs = snapshot.characters.filter(actor => actor.autonomy);
    assert.equal(npcs.length, 5);
    assert.equal(snapshot.characters.filter(actor => actor.identityKey === 'id:mock-viewer').length, 1);
    for (const npc of npcs) {
      const distance = Math.hypot(viewer.position.x - npc.position.x, viewer.position.y - npc.position.y);
      minimumViewerSpacing = Math.min(minimumViewerSpacing, distance);
      assert.ok(distance >= 1.65 - 1e-6, `viewer/NPC spacing violated: ${distance}`);
      assert.equal(boxesOverlap(viewerBox(viewer), autonomousBox(npc, tick / 10)), false, `viewer/NPC silhouettes overlap with NPC ${npc.id}`);
    }
    if (viewer.action?.state === 'resumed') break;
  }

  assert.ok(moved);
  for (const state of ['requested','navigating','interacting','completed','resumed']) assert.ok(lifecycle.has(state), `missing BAR state ${state}`);
  assert.deepEqual(viewer.position, livingConfig.layout.approach);
  assert.equal(director.project().bar.occupantId, null);
  assert.equal(viewer.lastBarResult.state, 'completed');
  assert.ok(minimumViewerSpacing >= 1.65);
});

test('a blocked NPC destination is released after bounded replanning without moving the actor through the blocker', () => {
  const director = makeDirector();
  director.start();
  const mover = director.characters[1];
  const blocker = director.characters[5];
  for (let tick = 0; tick < 100 && mover.autonomy.state !== 'navigating'; tick += 1) step(director);
  assert.equal(mover.autonomy.state, 'navigating');

  const blockedStep = { ...mover.autonomy.route[mover.autonomy.index] };
  const originalPosition = { ...mover.position };
  blocker.position = blockedStep;
  Object.assign(blocker.autonomy, {
    state:'idle', remaining:100, cooldownRemaining:100,
    activityId:null, activityKind:null, destination:null, route:null, index:0,
  });

  step(director, 20);
  assert.deepEqual(mover.position, originalPosition, 'the mover must not pass through a stationary actor');
  assert.deepEqual(blocker.position, blockedStep);
  assert.equal(mover.autonomy.state, 'idle', 'an unreachable activity must be released within the bounded wait');
  assert.equal(mover.autonomy.destination, null);
  assert.equal(mover.autonomy.blockedFor, 0);
});

test('autonomy rejects blocked actor starts and preserves a fallback for non-configured legacy Directors', () => {
  const director = new WorldDirector();
  const blockedCell = livingConfig.layout.blocked[0];
  const invalid = {
    ...livingConfig,
    actors:livingConfig.actors.map((actor, index) => index ? actor : { ...actor, start:{ ...blockedCell } }),
  };
  assert.throws(() => director.configureAutonomy(invalid), /walkable start cell/);

  const legacy = new WorldDirector();
  legacy.start();
  assert.equal(legacy.ingest(mockComment('legacy:join', 'JOIN')).accepted, true);
  step(legacy, 2);
  assert.equal(legacy.project().characters.filter(actor => actor.user === 'Mock Viewer').length, 1);
  assert.equal(legacy.project().characters.some(actor => actor.autonomy), false);
});
