import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WorldDirector } from '../../../public/src/world-director.mjs';
import { createPhysicsStandingClubConfig } from './physics-config.mjs';
import {
  BALCONY_SUPPORT_SURFACES,
  balconyFrontRailDepth,
  balconyFrontRailY,
  balconyUsableAt,
  groundSupportAt,
  roleSurfaceScreenPoint,
} from './scene-support.mjs';

const assetManifest = JSON.parse(readFileSync(new URL('../../asset-registration-02/asset-manifest.json', import.meta.url), 'utf8'));

test('all four balcony sections expose separate art, deck, usable-zone, and foreground-rail geometry', () => {
  assert.deepEqual(BALCONY_SUPPORT_SURFACES.map(surface => surface.id), [
    'west-upper-balcony', 'east-upper-balcony', 'west-lower-balcony', 'east-lower-balcony',
  ]);
  for (const surface of BALCONY_SUPPORT_SURFACES) {
    assert.equal(surface.artScreenVertices.length, 4);
    assert.equal(surface.screenVertices.length, 4);
    assert.equal(surface.usableScreenVertices.length, 4);
    assert.equal(surface.railScreenVertices.length, 4);
    assert.equal(surface.railHeightPx, 24);
    assert.notDeepEqual(surface.screenVertices, surface.artScreenVertices);
    assert.notDeepEqual(surface.railScreenVertices, surface.screenVertices);
    assert.ok(surface.elevation > 0);
    assert.ok(surface.frontRailLine.every(point => point.length === 2));
  }
});

test('eight balcony actors keep unique supported foot anchors inside their visible decks behind the local rails', () => {
  const config = createPhysicsStandingClubConfig(assetManifest.objects.bar, { actorCount: 99 });
  const guests = config.actors.filter(actor => actor.role === 'balcony-guest');
  assert.equal(guests.length, 8);
  assert.equal(new Set(guests.map(actor => `${actor.start.x},${actor.start.y}`)).size, 8);
  const countBySurface = new Map();

  for (const actor of guests) {
    const surface = BALCONY_SUPPORT_SURFACES.find(item => item.id === actor.zoneId);
    const foot = roleSurfaceScreenPoint(actor.zoneId, actor.start);
    assert.ok(surface, `actor ${actor.id} has a balcony assignment`);
    countBySurface.set(surface.id, (countBySurface.get(surface.id) || 0) + 1);
    assert.equal(actor.fixedPosition, true);
    assert.equal(groundSupportAt(actor.start, config.worldPhysics.actorRadius)?.surfaceId, surface.id);
    assert.equal(balconyUsableAt(foot)?.surfaceId, surface.id);
    const railY = balconyFrontRailY(surface, foot.x);
    assert.ok(railY - foot.y >= 8 && railY - foot.y <= 12, `actor ${actor.id} foot is deck-side of the foreground rail`);
    const railTopY = surface.railTopLine[0][1]
      + (surface.railTopLine[1][1] - surface.railTopLine[0][1])
      * Math.max(0, Math.min(1, (foot.x - surface.railTopLine[0][0]) / (surface.railTopLine[1][0] - surface.railTopLine[0][0])));
    assert.ok(foot.y - railTopY >= 12 && foot.y - railTopY <= 18, `actor ${actor.id} foreground top rail crosses the lower body`);
    assert.ok(balconyFrontRailDepth(surface) > foot.y, `actor ${actor.id} is drawn before its foreground rail`);
  }
  assert.deepEqual([...countBySurface.values()].sort(), [2, 2, 2, 2]);
});

test('100-actor replay preserves all balcony anchors and in-place gestures for 60 seconds', () => {
  const config = createPhysicsStandingClubConfig(assetManifest.objects.bar, { actorCount: 99 });
  const director = new WorldDirector({ random: () => 0.409, barLayout: config.layout, actorCapacity: 100 });
  director.configureAutonomy(config);
  director.start();
  const guests = director.characters.filter(actor => actor.autonomy?.role === 'balcony-guest');
  const initial = new Map(guests.map(actor => [actor.id, { ...actor.position }]));
  const gestures = new Set();

  for (let tick = 0; tick < 1800; tick += 1) {
    director.advance(1 / 30);
    for (const actor of guests) {
      assert.deepEqual(actor.position, initial.get(actor.id), `actor ${actor.id} remains at its assigned world anchor`);
      assert.notEqual(actor.autonomy.state, 'navigating');
      assert.equal(groundSupportAt(actor.position, config.worldPhysics.actorRadius)?.surfaceId, actor.autonomy.zoneId);
      if (actor.autonomy.state === 'reacting') gestures.add(actor.id);
    }
  }
  assert.equal(director.characters.filter(actor => actor.autonomy || actor.user).length, 99);
  assert.equal(guests.length, 8);
  assert.equal(gestures.size, 8);
  director.stop();
});

test('owner geometry guides are debug-gated and the rail is restored as an actor occluder', () => {
  const scene = readFileSync(new URL('./scene.mjs', import.meta.url), 'utf8');
  const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  assert.match(scene, /BALCONY_ARCHITECTURE_MISSION&&document\.querySelector\('#balcony-debug-toggle'\)\?\.checked/);
  assert.match(scene, /drawBalconyDeckSurfaces\(target,BALCONY_SUPPORT_SURFACES/);
  assert.match(scene, /drawBalconyRailOccluder\(surface\)/);
  assert.match(scene, /drawBalconyForegroundRails\(ctx,\[surface\]\)/);
  assert.match(html, /id="balcony-debug-controls" hidden/);
});
