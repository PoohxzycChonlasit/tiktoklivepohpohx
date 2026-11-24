import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WorldDirector } from '../../../public/src/world-director.mjs';
import { createPhysicsStandingClubConfig } from './physics-config.mjs';

const registration = JSON.parse(readFileSync(new URL('../../../experiments/asset-registration-02/asset-manifest.json', import.meta.url), 'utf8'));
const baseConfig = createPhysicsStandingClubConfig(registration.objects.bar, { actorCount:99, activityTargetSpacing:0.5 });
const seededRandom = (seed = 409) => {
  let state = seed >>> 0;
  return () => { state ^= state << 13; state ^= state >>> 17; state ^= state << 5; return (state >>> 0) / 0x100000000; };
};
const directorFor = actors => {
  const director = new WorldDirector({ random:seededRandom(), barLayout:baseConfig.layout, actorCapacity:100 });
  const guardIds = new Set(baseConfig.guardActorIds);
  const guardActors = baseConfig.actors.filter(actor => guardIds.has(actor.id));
  director.configureAutonomy({ ...baseConfig, actors:[...guardActors, ...actors] });
  director.start();
  return director;
};
const positionKey = point => `${point.x.toFixed(3)},${point.y.toFixed(3)}`;

test('zone-aware soft occupancy spreads a 12-actor pile request across valid activity anchors', () => {
  const actors = baseConfig.actors.filter(actor => actor.zoneId === 'dance-floor').slice(0, 12);
  const shared = baseConfig.activities.find(activity => activity.zoneId === 'dance-floor' && activity.kind === 'dance');
  assert.equal(actors.length, 12);
  assert.ok(shared);
  const director = directorFor(actors.map(actor => ({ ...actor, activityIds:[shared.id] })));
  const targetIds = new Set(actors.map(actor => actor.id));

  for (let tick = 0; tick < 300; tick += 1) director.advance(1 / 30);
  const selected = director.project().characters.filter(actor => targetIds.has(actor.id));
  const targets = selected.map(actor => actor.autonomy.destination || actor.position);
  const distinct = new Set(targets.map(positionKey));
  const diagnostics = selected.reduce((total, actor) => {
    for (const [key, value] of Object.entries(actor.autonomy.diagnostics)) total[key] = (total[key] || 0) + value;
    return total;
  }, {});

  assert.equal(selected.length, 12, 'all Director actors remain registered');
  assert.ok(distinct.size >= 8, `only ${distinct.size}/12 actors have distinct targets`);
  assert.ok(diagnostics.activityOccupancyFallbackSelections > 0, 'the shared primary destination causes soft occupancy fallback choices');
  assert.equal(diagnostics.movementBlockedByActor, 0, 'soft occupancy never becomes physical actor blocking');
  assert.equal(diagnostics.movementBlockedBySolid, 0, 'the selected valid activities do not cause solid-world movement blocks');
});

test('a persistent settled stack is recovered by ordinary movement without teleporting or actor blocking', () => {
  const registered = baseConfig.actors.filter(actor => actor.zoneId === 'dance-floor').slice(0, 5);
  const shared = baseConfig.activities.find(activity => activity.zoneId === 'dance-floor' && activity.kind === 'dance');
  const director = directorFor(registered);
  const stack = director.characters.filter(actor => registered.some(item => item.id === actor.id));
  for (const actor of stack) {
    actor.position = { ...shared.target };
    Object.assign(actor.autonomy, {
      state:'socializing', activityId:shared.id, activityKind:'social', destination:{ ...shared.target },
      remaining:20, cooldownRemaining:0, route:null, index:0,
    });
  }

  let recoveryStarted = false;
  let maxStep = 0;
  let actorBlocks = 0;
  for (let tick = 0; tick < 180; tick += 1) {
    const before = new Map(stack.map(actor => [actor.id, { ...actor.position }]));
    director.advance(0.1);
    for (const actor of stack) {
      const previous = before.get(actor.id);
      maxStep = Math.max(maxStep, Math.hypot(actor.position.x - previous.x, actor.position.y - previous.y));
      actorBlocks += actor.autonomy.diagnostics.movementBlockedByActor;
    }
    recoveryStarted ||= stack.some(actor => actor.autonomy.diagnostics.settledStackRecoveriesStarted > 0);
  }
  const finalGroups = new Map();
  for (const actor of stack) {
    const key = positionKey(actor.position);
    finalGroups.set(key, (finalGroups.get(key) || 0) + 1);
  }

  assert.equal(recoveryStarted, true, 'the Director starts a recovery after the two-second dwell');
  assert.ok(maxStep <= baseConfig.speed * 0.1 + 1e-6, `largest one-tick displacement was ${maxStep}; recovery must walk at configured speed`);
  assert.equal(actorBlocks, 0, 'actor overlap remains nonblocking during recovery');
  assert.ok(Math.max(...finalGroups.values()) < 5, 'the persistent five-actor stack is resolved');
});
