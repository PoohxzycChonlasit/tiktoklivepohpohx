import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { WorldDirector } from '../../../public/src/world-director.mjs';
import { routeToTarget } from '../../../public/src/bar-layout.mjs';
import { project } from '../../full-2d-isometric-club-01/scene-geometry.mjs';
import { createStandingClubConfig, STANDING_TABLES } from './standing-config.mjs';
import { DANCE_ROUTINES, WALK_CYCLE, advanceActorMotion, direction8FromWorldDelta, sampleDancePose, sampleWalkPose } from './motion-library.mjs';

const directory=path.dirname(fileURLToPath(import.meta.url));
const read=name=>readFile(path.join(directory,name));
const registration=JSON.parse(await readFile(new URL('../../asset-registration-02/asset-manifest.json',import.meta.url),'utf8'));

test('standing preview registers three solid cocktail groups and walk-up interaction anchors',()=>{
  const config=createStandingClubConfig(registration.objects.bar);
  assert.equal(STANDING_TABLES.length,3);
  for(const table of STANDING_TABLES){
    const tableScreen=project(table.world.x,table.world.y);
    assert.ok(tableScreen.x>=205&&tableScreen.x<=1000,`${table.id} must sit inside the visible walkable floor`);
    assert.ok(tableScreen.y>=690&&tableScreen.y<=1390,`${table.id} must sit inside the visible walkable floor`);
    assert.ok(config.layout.blocked.some(cell=>cell.x===table.collision.x&&cell.y===table.collision.y));
    assert.ok(table.approaches.length>=3);
    assert.ok(table.approaches.some(point=>point.x===table.interaction.x&&point.y===table.interaction.y));
    assert.ok(!config.layout.blocked.some(cell=>cell.x===table.interaction.x&&cell.y===table.interaction.y));
    const validApproaches=table.approaches.filter(point=>!config.layout.blocked.some(cell=>cell.x===point.x&&cell.y===point.y));
    assert.ok(validApproaches.length>=3,`${table.id} needs at least three walkable sides`);
    assert.ok(validApproaches.some(point=>routeToTarget({x:8,y:8},point,config.layout)),`${table.id} needs a route from the dance floor`);
  }
  assert.equal(config.actorContact,'soft');
  assert.equal(config.activities.some(activity=>activity.kind==='sofa'),false);
  assert.equal(config.activities.some(activity=>activity.id.includes('vip')||activity.id.includes('sofa')),false);
  assert.equal(config.actors.some(actor=>actor.activityIds.includes('vip-sofa')),false);
});

test('new standing scene does not load or draw legacy seating layers or register a seat layout',async()=>{
  const source=(await read('scene.mjs')).toString();
  const manifest=JSON.parse((await read('scene-manifest.json')).toString());
  assert.match(source,/new WorldDirector\(\{barLayout:config\.layout\}\)/);
  assert.doesNotMatch(source,/vip-layer|sofa-back|sofa-front|bar-stool|seatAnchor|sofaLayout/);
  assert.equal(Object.hasOwn(manifest.layout,'seating'),false);
  assert.equal(manifest.layout.standingTables.length,3);
  assert.equal(manifest.layout.bar.seating,'none');
});

test('the isolated Director config keeps only standing dance activities and no seat state can be created',()=>{
  const config=createStandingClubConfig(registration.objects.bar);
  const director=new WorldDirector({barLayout:config.layout});
  director.configureAutonomy(config);
  director.start();
  for(let i=0;i<30;i+=1)director.advance(.1);
  const projection=director.project();
  assert.equal(projection.characters.filter(actor=>actor.action?.state==='sitting').length,0);
  assert.equal(projection.characters.filter(actor=>actor.autonomy?.activityKind==='sofa').length,0);
  assert.ok(projection.characters.filter(actor=>actor.autonomy).every(actor=>actor.autonomy.state!=='sitting'));
});

test('walk cycle has eight distinct articulated poses and phase advances only after world movement',()=>{
  assert.equal(WALK_CYCLE.length,8);
  assert.equal(new Set(WALK_CYCLE.map(JSON.stringify)).size,8);
  assert.equal(sampleWalkPose(0).leftLeg,sampleWalkPose(1).leftLeg);
  const cache=new Map();
  const initial=advanceActorMotion(cache,11,{x:2,y:3},true);
  const stationary=advanceActorMotion(cache,11,{x:2,y:3},false);
  assert.equal(initial.phase,0);assert.equal(stationary.phase,0);assert.equal(stationary.moving,false);
  const moved=advanceActorMotion(cache,11,{x:2.23,y:3},true);
  assert.ok(moved.phase>0);assert.equal(moved.moving,true);assert.ok(moved.distance>0);
});

test('all eight isometric movement directions classify separately',()=>{
  const directions=new Set();
  for(let dx=-1;dx<=1;dx+=1)for(let dy=-1;dy<=1;dy+=1){if(dx||dy)directions.add(direction8FromWorldDelta(dx,dy));}
  assert.equal(directions.size,8);
});

test('dance library has twelve distinct clips with multi-pose joint variation',()=>{
  assert.equal(DANCE_ROUTINES.length,12);
  assert.equal(new Set(DANCE_ROUTINES.map(routine=>JSON.stringify(routine.poses))).size,12);
  for(const routine of DANCE_ROUTINES){
    assert.ok(routine.poses.length>=6,`${routine.id} needs a phrase, not a single pose`);
    assert.ok(new Set(routine.poses.map(JSON.stringify)).size>=4,`${routine.id} needs multiple distinct pose keys`);
    const sampled=sampleDancePose(routine.id,.4,0);
    assert.ok(Number.isFinite(sampled.leftArm)&&Number.isFinite(sampled.leftLeg));
  }
});

test('standing table and bar routes preserve furniture blocks without actor queue blockers',()=>{
  const config=createStandingClubConfig(registration.objects.bar);
  const table=STANDING_TABLES[1];
  const route=routeToTarget({x:6,y:9},table.interaction,config.layout);
  assert.ok(route);
  assert.ok(route.every(point=>!config.layout.blocked.some(cell=>cell.x===point.x&&cell.y===point.y)));
  assert.equal(config.activities.find(activity=>activity.id==='table-hex-purple-social')?.kind,'dance');
});

test('repaired bar and table assets are independent RGBA PNGs',async()=>{
  for(const name of ['assets/bar-counter-front-standing.png','assets/cocktail-table-round.png','assets/cocktail-table-hex.png','assets/cocktail-table-square.png']){
    const png=await read(name);
    assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a',`${name} is a PNG`);
    assert.equal(png[25],6,`${name} retains RGBA transparency`);
  }
});
