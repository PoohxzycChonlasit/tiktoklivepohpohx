import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WorldDirector } from '../public/src/world-director.mjs';
import { seedSceneActors } from '../experiments/full-2d-isometric-club-01/scene-geometry.mjs';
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
test('five Director-owned NPCs move, dance, and rest for 180 simulated seconds without viewers', () => {
  const director = makeDirector();
  director.start();
  const initial = new Map(director.project().characters.filter(actor => actor.autonomy).map(actor => [actor.id, { ...actor.position }]));
  const states = new Map([...initial.keys()].map(id => [id, new Set()]));
  const dancedAt = new Map([...initial.keys()].map(id => [id, new Set()]));
  const lastState = new Map([...initial.keys()].map(id => [id, 'idle']));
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
        assert.equal(Number.isFinite(other.position.x) && Number.isFinite(other.position.y), true);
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
      assert.equal(Number.isFinite(npc.position.x) && Number.isFinite(npc.position.y), true);
    }
    if (viewer.action?.state === 'resumed') break;
  }

  assert.ok(moved);
  for (const state of ['requested','navigating','interacting','completed','resumed']) assert.ok(lifecycle.has(state), `missing BAR state ${state}`);
  assert.deepEqual(viewer.position, livingConfig.layout.approach);
  assert.equal(director.project().bar.occupantId, null);
  assert.equal(viewer.lastBarResult.state, 'completed');
});

test('viewer JOIN -> BAR passes through the autonomous crowd after 20 seconds of NPC movement', () => {
  const director = makeDirector();
  director.start();
  step(director, 200);
  assert.equal(director.ingest(mockComment('edge-replan:join', 'JOIN')).accepted, true);
  step(director, 10);
  assert.equal(director.ingest(mockComment('edge-replan:bar', 'BAR')).accepted, true);

  const viewer = director.characters.find(actor => actor.identityKey === 'id:mock-viewer');
  const initial = { ...viewer.position };
  for (let tick = 0; tick < 1200 && viewer.action?.state !== 'resumed'; tick += 1) step(director);

  assert.notDeepEqual(viewer.position, initial, 'the viewer must move from the actual world spawn');
  assert.equal(viewer.action.state, 'resumed');
  assert.equal(viewer.action?.blockedBarSteps?.length || 0, 0, 'actor overlap does not create a collision-triggered BAR replan');
  assert.deepEqual(viewer.position, livingConfig.layout.approach);
  assert.equal(director.project().bar.occupantId, null);
  assert.equal(viewer.lastBarResult.state, 'completed');
});

test('Director defaults to actor pass-through and allows autonomous actors to cross head-on', () => {
  const director = new WorldDirector({ random:() => 0 });
  const layout = { width:8, height:8, blocked:[{x:3,y:3}], speed:2, approach:{x:7,y:7} };
  const actors = [
    { id:0, start:{x:1,y:2}, activityIds:['cross-a'] },
    { id:1, start:{x:5,y:2}, activityIds:['cross-b'] },
    { id:2, start:{x:1,y:5}, activityIds:['still-c'] },
    { id:3, start:{x:5,y:5}, activityIds:['still-d'] },
    { id:4, start:{x:3,y:7}, activityIds:['still-e'] },
  ];
  const activities = [
    { id:'cross-a', kind:'dance', target:{x:5,y:2}, durationSeconds:[1,1], cooldownSeconds:[1,1] },
    { id:'cross-b', kind:'dance', target:{x:1,y:2}, durationSeconds:[1,1], cooldownSeconds:[1,1] },
    { id:'still-c', kind:'dance', target:{x:1,y:6}, durationSeconds:[1,1], cooldownSeconds:[1,1] },
    { id:'still-d', kind:'dance', target:{x:5,y:6}, durationSeconds:[1,1], cooldownSeconds:[1,1] },
    { id:'still-e', kind:'dance', target:{x:4,y:7}, durationSeconds:[1,1], cooldownSeconds:[1,1] },
  ];
  director.configureAutonomy({
    actors, activities, layout, speed:2, minimumSpacing:0.2, idleSeconds:[0.01,0.01],
    collision:{basisX:[1,0],basisY:[0,1],halfWidth:1,top:1,bottom:0},
    viewerCollision:{halfWidth:1,top:1,bottom:0},
  });
  director.start();
  const visited = [];
  for (let tick=0; tick<30; tick+=1) {
    director.advance(0.1);
    const [a,b] = director.characters;
    visited.push(Math.abs(a.position.x-b.position.x));
  }
  assert.ok(Math.min(...visited) < 0.25, 'the two actors should pass through the same world corridor');
  assert.ok(director.characters[0].position.x > director.characters[1].position.x, 'the actors should emerge past one another');
  assert.equal(director.characters[0].autonomy.state,'dancing');
  assert.equal(director.characters[1].autonomy.state,'dancing');
});

test('a stationary NPC in a walking route does not block the mover or cause a route retry', () => {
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

  let minimumDistance = Infinity;
  for (let tick=0;tick<20;tick+=1) {
    step(director);
    minimumDistance = Math.min(minimumDistance,Math.hypot(mover.position.x-blocker.position.x,mover.position.y-blocker.position.y));
  }
  assert.notDeepEqual(mover.position, originalPosition, 'the mover keeps advancing through a stationary actor');
  assert.ok(minimumDistance < 0.25, 'the mover and stationary NPC occupy the same route position');
  assert.equal(mover.autonomy.diagnostics.movementBlockedByActor,0);
  assert.deepEqual(blocker.position, blockedStep);
});

test('Director rejects a configuration that re-enables actor-to-actor blocking', () => {
  const director=new WorldDirector();
  assert.throws(()=>director.configureAutonomy({...livingConfig,actorContact:'solid'}),/requires actorContact: soft/);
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
