import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createPhysicsStandingClubConfig } from './physics-config.mjs';
import { groundSupportAt } from './scene-support.mjs';

const bar = JSON.parse(readFileSync(new URL('../../asset-registration-02/asset-manifest.json', import.meta.url), 'utf8')).objects.bar;

test('static owner preview can reassign former balcony slots to grounded floor activity', () => {
  for (const [capacity, npcCount] of [[5, 5], [20, 19], [50, 49], [100, 99]]) {
    const config = createPhysicsStandingClubConfig(bar, { actorCount: npcCount, balconyGuestsEnabled: false });
    assert.equal(config.actors.length, npcCount, `${capacity} physical capacity retains all configured NPCs`);
    assert.equal(config.actors.filter(actor => actor.role === 'balcony-guest').length, 0);
    assert.equal(config.roleZones.filter(zone => zone.id.includes('balcony')).reduce((sum, zone) => sum + zone.actorCount, 0), 0);
    for (const formerBalconySlot of config.actors.filter(actor => actor.id >= 5 && actor.id <= 12)) {
      assert.notEqual(formerBalconySlot.role, 'balcony-guest', `actor ${formerBalconySlot.id} returns to ordinary ground-floor behavior`);
      assert.equal(groundSupportAt(formerBalconySlot.start, config.worldPhysics.actorRadius)?.surfaceId, 'main-club-floor',
        `actor ${formerBalconySlot.id} starts on supported ground`);
      assert.ok(config.activities.some(activity => formerBalconySlot.activityIds.includes(activity.id)),
        `actor ${formerBalconySlot.id} retains a normal activity destination`);
    }
  }
});

