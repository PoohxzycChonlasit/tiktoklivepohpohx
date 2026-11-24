import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WorldDirector } from '../../../public/src/world-director.mjs';
import { routeToTarget } from '../../../public/src/bar-layout.mjs';
import { createSlidingDoorPanels, createWorldPhysics, sweptCircleClear, sweptCircleClearAgainstSolids } from '../../../public/src/world-physics.mjs';
import { project } from '../../full-2d-isometric-club-01/scene-geometry.mjs';
import { CLUB_STANDING_TABLES, DJ_ROLE, BALCONY_ROLE_ZONES, SCENE_PLANT_BASES } from './club-space-roles.mjs';
import { STANDING_CLUB_SOLIDS } from './scene-solid-manifest.mjs';
import { BALCONY_SUPPORT_SURFACES, DIRECTOR_ROLE_SURFACES, GROUND_SUPPORT_SURFACES, balconyFrontRailDepth, balconyFrontRailY, balconySupportAt, balconyUsableAt, groundSupportAt, groundSupportSweepClear, roleSurfaceScreenPoint, roleSurfaceWorldPoint, worldFromSceneScreen } from './scene-support.mjs';
import { createPhysicsStandingClubConfig } from './physics-config.mjs';

const bar = JSON.parse(readFileSync(new URL('../../asset-registration-02/asset-manifest.json', import.meta.url), 'utf8')).objects.bar;
const inside = (point, vertices) => {
  let result = false;
  for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
    const [xi, yi] = vertices[i], [xj, yj] = vertices[j];
    if ((yi > point.y) !== (yj > point.y) && point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi) result = !result;
  }
  return result;
};

test('five visible standing tables register matching circular world solids without solid foliage', () => {
  const tableSolids = STANDING_CLUB_SOLIDS.filter(item => item.category === 'cocktail-table');
  assert.equal(CLUB_STANDING_TABLES.length, 5);
  assert.equal(tableSolids.length, CLUB_STANDING_TABLES.length);
  for (const table of CLUB_STANDING_TABLES) {
    const solid = tableSolids.find(item => item.id === `cocktail-table-${table.id}`);
    assert.ok(solid, `${table.id} has a registered collider`);
    assert.equal(solid.shape, 'circle');
    assert.deepEqual(solid.center, table.world);
    assert.equal(solid.radius, table.collisionRadius);
    assert.equal(table.approaches.length, 4);
    assert.ok(table.approaches.every(point => Math.hypot(point.x - table.world.x, point.y - table.world.y) >= 0.5));
  }
  assert.ok(!STANDING_CLUB_SOLIDS.some(item => /foliage|leaf|canopy/i.test(`${item.id} ${item.category}`)), 'decorative foliage is not a collider');
  for (const id of ['continuous-bar-footprint', 'planter-left-floor-palm', 'planter-right-floor-palm', 'planter-east-floor-palm', 'dj-booth-console-footprint']) {
    assert.ok(STANDING_CLUB_SOLIDS.some(item => item.id === id), `${id} retains a world-solid footprint`);
  }
  for(const plant of SCENE_PLANT_BASES){
    const solid=STANDING_CLUB_SOLIDS.find(item=>item.id===`planter-${plant.id}`);
    assert.ok(solid,`${plant.id} has a pot-base collider`);
    assert.equal(solid.radius,plant.collisionRadius);
    const [screenX,screenY]=plant.anchorPx;
    const expected=plant.surfaceId==='main-club-floor'
      ?worldFromSceneScreen(screenX,screenY)
      :roleSurfaceWorldPoint(plant.surfaceId,{x:screenX,y:screenY});
    assert.ok(expected,`${plant.id} anchor maps to its registered surface`);
    assert.ok(Math.hypot(solid.center.x-expected.x,solid.center.y-expected.y)<1e-8,`${plant.id} collider is centered on the visible pot foot`);
    const projected=plant.surfaceId==='main-club-floor'
      ?project(solid.center.x,solid.center.y)
      :roleSurfaceScreenPoint(plant.surfaceId,solid.center);
    assert.ok(Math.hypot(projected.x-screenX,projected.y-screenY)<1e-6,`${plant.id} world collider projects back to its art anchor`);
  }
  const tableCircles=tableSolids;
  const plantCircles=STANDING_CLUB_SOLIDS.filter(item=>item.category==='planter');
  for(const table of tableCircles)for(const plant of plantCircles){
    assert.ok(Math.hypot(table.center.x-plant.center.x,table.center.y-plant.center.y)>table.radius+plant.radius,
      `${table.id} does not overlap ${plant.id}`);
  }
});

test('DJ and balcony role anchors map to the approved raised art decks with full-footprint support', () => {
  const config = createPhysicsStandingClubConfig(bar, { actorCount: 99 });
  const world = createWorldPhysics(config.layout, config.worldPhysics);
  assert.equal(DIRECTOR_ROLE_SURFACES.length, 5);
  for (const role of config.actors.filter(actor => actor.role === 'dj' || actor.role === 'balcony-guest')) {
    const support = groundSupportAt(role.start, config.worldPhysics.actorRadius);
    assert.equal(support?.surfaceId, role.zoneId, `actor ${role.id} uses its registered support surface`);
    assert.ok(support.elevation > 0, 'raised role actors have an explicit positive elevation');
    assert.equal(sweptCircleClear(world, role.start, role.start, config.worldPhysics.actorRadius), true, `actor ${role.id} clears the booth and other solids`);
    assert.equal(sweptCircleClearAgainstSolids(role.start, role.start, config.worldPhysics.actorRadius, createSlidingDoorPanels(config.entranceDoor, 0)), true);
    const screen = roleSurfaceScreenPoint(role.zoneId, role.start);
    if (role.role === 'balcony-guest') {
      const surface = BALCONY_SUPPORT_SURFACES.find(item => item.id === role.zoneId);
      assert.ok(balconySupportAt(screen), `actor ${role.id} screen foot lies on a balcony deck`);
      assert.equal(balconySupportAt(screen).surfaceId, surface.id);
      assert.ok(inside(screen, surface.screenVertices), `actor ${role.id} foot is within its deck polygon`);
      assert.equal(balconyUsableAt(screen)?.surfaceId,surface.id,`actor ${role.id} foot is within the inset standing area`);
    } else {
      const surface = DIRECTOR_ROLE_SURFACES.find(item => item.id === role.zoneId);
      assert.ok(inside(screen, surface.screenVertices), 'DJ foot anchor projects onto the stage behind the booth');
    }
  }

  for (const zone of BALCONY_ROLE_ZONES) {
    const actors = config.actors.filter(item => item.zoneId === zone.id);
    assert.ok(actors.length>0, `${zone.id} has a physical actor at full capacity`);
    for (const actor of actors) {
      assert.equal(actor.fixedPosition,true,`${zone.id} actor ${actor.id} is a fixed station role`);
      const activity=config.activities.find(item=>actor.activityIds.includes(item.id));
      assert.ok(activity,`${zone.id} actor ${actor.id} has an in-place activity`);
      assert.deepEqual(activity.target,actor.start,`${zone.id} activity cannot move its actor away from the assigned anchor`);
      const targetSupport = groundSupportAt(activity.target, config.worldPhysics.actorRadius);
      assert.equal(targetSupport?.surfaceId, zone.id, `${zone.id} target has matching support`);
      assert.equal(groundSupportSweepClear(actor.start, activity.target, config.worldPhysics.actorRadius), true, `${zone.id} station remains on one elevation`);
      assert.equal(sweptCircleClear(world, activity.target, activity.target, config.worldPhysics.actorRadius), true, `${zone.id} target avoids world solids`);
    }
  }
});

test('balcony rail occlusion follows the diagonal front edge so guests stay behind it', () => {
  const config=createPhysicsStandingClubConfig(bar,{actorCount:99});
  for(const zone of BALCONY_ROLE_ZONES){
    const surface=BALCONY_SUPPORT_SURFACES.find(item=>item.id===zone.id);
    const railDepth=balconyFrontRailDepth(surface);
    const closestGroundY=Math.min(...GROUND_SUPPORT_SURFACES.flatMap(item=>item.screenVertices.map(point=>point[1])));
    assert.ok(railDepth<closestGroundY,`${zone.id} rail remains behind the main club floor actors`);
    const positions=zone.starts;
    for(const position of positions){
      const screen=roleSurfaceScreenPoint(zone.id,position);
      const frontY=balconyFrontRailY(surface,screen.x);
      assert.ok(frontY>screen.y,`${zone.id} actor foot remains behind its local front rail`);
      assert.equal(balconyUsableAt(screen)?.surfaceId,zone.id,`${zone.id} actor anchor is inside the usable deck`);
      assert.ok(railDepth>screen.y,`${zone.id} rail compositor draws after that supported actor`);
    }
  }

  // The calibrated front edge follows each actual balcony diagonal. Every
  // assigned station sits deck-side of it and the clipped source rail is drawn
  // afterward, so the actor cannot appear pasted onto the façade.
  for(const actor of config.actors.filter(item=>item.role==='balcony-guest')){
    const surface=BALCONY_SUPPORT_SURFACES.find(item=>item.id===actor.zoneId);
    const screen=roleSurfaceScreenPoint(actor.zoneId,actor.start);
    const frontY=balconyFrontRailY(surface,screen.x);
    assert.equal(balconyUsableAt(screen)?.surfaceId,actor.zoneId,`${actor.zoneId} actor anchor is not on the rail band`);
    assert.ok(frontY-screen.y>=8&&frontY-screen.y<=12,`${actor.zoneId} keeps the measured rail clearance`);
    assert.ok(screen.y<balconyFrontRailDepth(surface),`${actor.zoneId} rail occluder draws over its guest`);
  }
});

test('DJ and balcony actors use the existing Director roster at 5/20/50/100 physical capacity', () => {
  const cases = [
    { physical: 5, npcs: 5, balconies: 0 },
    { physical: 20, npcs: 19, balconies: 2 },
    { physical: 50, npcs: 49, balconies: 4 },
    { physical: 100, npcs: 99, balconies: 8 },
  ];
  for (const { physical, npcs, balconies } of cases) {
    const config = createPhysicsStandingClubConfig(bar, { actorCount: npcs });
    assert.equal(config.actors.length, npcs);
    assert.equal(config.actors.filter(actor => actor.role === 'dj').length, 1);
    assert.equal(config.actors.filter(actor => actor.role === 'balcony-guest').length, balconies);
    assert.equal(config.roleZones.find(zone => zone.id === 'dj-stage').actorCount, 1);
    assert.equal(config.roleZones.filter(zone => zone.id.includes('balcony')).reduce((sum, zone) => sum + zone.actorCount, 0), balconies);
    const director = new WorldDirector({ random: () => 0.5, barLayout: config.layout, actorCapacity: Math.max(physical, npcs + 1) });
    director.configureAutonomy(config);
    director.start();
    if (physical > 5) {
      assert.equal(director.ingest({
        type: 'chat', eventId: `04e-role-capacity-${physical}`, timestampMs: 1,
        viewer: { providerUserId: `04e-role-viewer-${physical}`, displayName: 'Role Capacity Viewer' }, text: 'JOIN',
      }).accepted, true);
      director.advance(1 / 30);
    }
    assert.equal(director.project().characters.filter(actor => actor.autonomy || actor.user).length, physical);
  }
});

test('99-NPC Director replay keeps balcony actors fixed on their assigned deck while in-place gestures animate', () => {
  const config = createPhysicsStandingClubConfig(bar, { actorCount: 99 });
  const world = createWorldPhysics(config.layout, config.worldPhysics);
  const director = new WorldDirector({ random: () => 0.5, barLayout: config.layout, actorCapacity: 100 });
  director.configureAutonomy(config);
  director.start();
  const raised = director.characters.filter(actor => ['dj-stage', ...BALCONY_ROLE_ZONES.map(zone => zone.id)].includes(actor.autonomy?.zoneId));
  const startById = new Map(raised.map(actor => [actor.id, { ...actor.position }]));
  let gestureActorIds = new Set();
  for (let tick = 0; tick < 900; tick += 1) {
    director.advance(1 / 30);
    for (const actor of raised) {
      const roleSurface = actor.autonomy.zoneId;
      const support = groundSupportAt(actor.position, config.worldPhysics.actorRadius);
      assert.equal(support?.surfaceId, roleSurface, `actor ${actor.id} remains on ${roleSurface}`);
      assert.equal(sweptCircleClear(world, actor.position, actor.position, config.worldPhysics.actorRadius), true, `actor ${actor.id} avoids world solids`);
      if (actor.autonomy.role === 'balcony-guest') {
        assert.deepEqual(actor.position,startById.get(actor.id),`balcony actor ${actor.id} never walks or drifts from its station`);
        assert.notEqual(actor.autonomy.state,'navigating',`balcony actor ${actor.id} never enters a route`);
        if(actor.autonomy.state==='reacting')gestureActorIds.add(actor.id);
      }
    }
  }
  assert.equal(raised.length, 9, 'the DJ and eight balcony guests remain Director-owned');
  assert.equal(gestureActorIds.size,8, 'all eight balcony guests animate in place without moving their world anchors');
});
