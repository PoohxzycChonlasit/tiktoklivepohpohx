import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WorldDirector } from '../../../public/src/world-director.mjs';
import { createSlidingDoorPanels, createWorldPhysics, sweptCircleClear, sweptCircleClearAgainstSolids } from '../../../public/src/world-physics.mjs';
import { project } from '../../full-2d-isometric-club-01/scene-geometry.mjs';
import { routeToTarget } from '../../../public/src/bar-layout.mjs';
import { createPhysicsStandingClubConfig } from './physics-config.mjs';
import { BALCONY_SUPPORT_SURFACES, balconySupportAt, entranceArchitectureRegionAt, worldFromSceneScreen } from './scene-support.mjs';

const registration=JSON.parse(readFileSync(new URL('../../asset-registration-02/asset-manifest.json',import.meta.url),'utf8'));
const config=createPhysicsStandingClubConfig(registration.objects.bar);
const world=createWorldPhysics(config.layout,config.worldPhysics);
const screenPoint=(x,y)=>worldFromSceneScreen(x,y);

test('NPC footprint beside the left entrance wall has no walkable support',()=>{
  const point=screenPoint(230,1418);
  assert.equal(config.groundSupportAt(point,config.worldPhysics.actorRadius),null);
  assert.equal(sweptCircleClear(world,point,point,config.worldPhysics.actorRadius),false);
});

test('NPC footprint beside the right entrance wall has no walkable support',()=>{
  const point=screenPoint(700,1418);
  assert.equal(config.groundSupportAt(point,config.worldPhysics.actorRadius),null);
  assert.equal(sweptCircleClear(world,point,point,config.worldPhysics.actorRadius),false);
});

test('entrance pillar footprints match both visible pilasters and reject actors',()=>{
  const solids=new Map(config.worldPhysics.solids.map(item=>[item.id,item]));
  for(const [id,screen] of [['west-entry-column',[165,1420]],['east-entry-column',[780,1420]]]){
    const point=screenPoint(...screen);
    assert.ok(solids.has(id),`${id} is registered in scene collision data`);
    assert.equal(config.groundSupportAt(point,config.worldPhysics.actorRadius),null,`${id} is not a floor support`);
    assert.equal(sweptCircleClear(world,point,point,config.worldPhysics.actorRadius),false,`${id} blocks its visible footprint`);
  }
});

test('door threshold connects supported inside and outside ground without wall or panel intersection',()=>{
  const {outsideApproach:outside,insideApproach:inside}=config.entranceDoor;
  const radius=config.worldPhysics.actorRadius,openPanels=createSlidingDoorPanels(config.entranceDoor,1);
  const route=routeToTarget(outside,inside,config.layout);
  assert.equal(config.groundSupportAt(outside,radius)?.elevation,0);
  assert.equal(config.groundSupportAt(inside,radius)?.elevation,0);
  assert.ok(route?.length>1,'the existing grid navigation connects both sides of the opening');
  for(let index=1;index<route.length;index+=1){
    const from=route[index-1],to=route[index];
    assert.equal(config.groundSupportSweepClear(from,to,radius),true,`threshold step ${index} stays on supported floor`);
    assert.equal(sweptCircleClear(world,from,to,radius),true,`threshold step ${index} clears static wall solids`);
    assert.equal(sweptCircleClearAgainstSolids(from,to,radius,openPanels),true,`threshold step ${index} clears open door panels`);
  }
  assert.equal(sweptCircleClearAgainstSolids(outside,inside,radius,createSlidingDoorPanels(config.entranceDoor,0)),false,
    'the real closed leaves still block the crossing');
});

test('NPC footprints beside the front facade cannot enter either wall wing',()=>{
  const radius=config.worldPhysics.actorRadius;
  for(const [screen,regionId] of [[[300,1420],'west-front-architecture'],[[700,1420],'east-front-architecture']]){
    const point=screenPoint(...screen),cell={x:Math.round(point.x),y:Math.round(point.y)};
    assert.equal(entranceArchitectureRegionAt(point)?.regionId,regionId);
    assert.ok(config.layout.blocked.some(item=>item.x===cell.x&&item.y===cell.y),`${regionId} removes its route cell`);
    assert.equal(sweptCircleClear(world,point,point,radius),false,`${regionId} blocks the complete physical footprint`);
  }
});

test('NPCs do not spawn or park on the entrance arch crown or facade wings',()=>{
  const points=[...config.actors.slice(3).map(actor=>actor.start),...config.activities.map(activity=>activity.target)];
  assert.ok(config.activities.length>=config.actors.length,'the existing autonomy schedule retains sufficient distinct destinations');
  for(const point of points){
    const region=entranceArchitectureRegionAt(point);
    assert.equal(region,null,`actor placement avoids ${region?.regionId||'front architecture'}`);
  }
});

test('trace-observed wall and pillar cells have no floor support and the arch crown has no destinations',()=>{
  const wallCells=[
    [{x:13,y:18},'west-front-architecture'],
    [{x:19,y:11},'east-front-architecture'],
    [{x:17,y:9},'east-front-architecture'],
  ];
  for(const [point,regionId] of wallCells){
    assert.equal(entranceArchitectureRegionAt(point)?.regionId,regionId,`${point.x},${point.y} maps to ${regionId}`);
    assert.equal(config.groundSupportAt(point,config.worldPhysics.actorRadius),null,`${point.x},${point.y} cannot stand on the facade`);
    assert.ok(config.layout.blocked.some(cell=>cell.x===point.x&&cell.y===point.y),`${point.x},${point.y} is removed from navigation`);
  }
  const crown={x:11,y:12},crownKey=`${crown.x},${crown.y}`;
  assert.equal(entranceArchitectureRegionAt(crown)?.kind,'no-park');
  assert.ok(config.noParkCells.includes(crownKey),'no persistent destination overlaps the crown');
  assert.ok(!config.actors.some(actor=>actor.start.x===crown.x&&actor.start.y===crown.y));
  assert.ok(!config.activities.some(activity=>activity.target.x===crown.x&&activity.target.y===crown.y));
});

test('door-to-BAR route remains continuous and fully supported around the front walls',()=>{
  const route=routeToTarget(config.entranceDoor.insideApproach,config.layout.approach,config.layout);
  const radius=config.worldPhysics.actorRadius;
  assert.ok(route?.length>1,'the existing BAR approach stays reachable through the doorway');
  for(let index=1;index<route.length;index+=1){
    const from=route[index-1],to=route[index];
    assert.equal(config.groundSupportSweepClear(from,to,radius),true,`BAR step ${index} stays on supported floor`);
    assert.equal(sweptCircleClear(world,from,to,radius),true,`BAR step ${index} clears the wall geometry`);
  }
});

test('NPC can walk along the outer floor boundary but its footprint cannot cross the world wall',()=>{
  const alongStart={x:0,y:6},alongEnd={x:1,y:6},outsideWall={x:-0.4,y:6},radius=config.worldPhysics.actorRadius;
  assert.equal(config.groundSupportSweepClear(alongStart,alongEnd,radius),true);
  assert.equal(sweptCircleClear(world,alongStart,alongEnd,radius),true);
  assert.equal(config.groundSupportAt(outsideWall,radius),null);
  assert.equal(sweptCircleClear(world,alongStart,outsideWall,radius),false);
});

test('balcony visual decks carry distinct elevated support and are not floor-level navigation cells',()=>{
  assert.equal(BALCONY_SUPPORT_SURFACES.length,4);
  for(const surface of BALCONY_SUPPORT_SURFACES){
    const [leftTop,rightTop,rightFront,leftFront]=surface.screenVertices;
    const screen={x:(leftTop[0]+rightTop[0]+rightFront[0]+leftFront[0])/4,y:(leftTop[1]+rightTop[1]+rightFront[1]+leftFront[1])/4};
    const support=balconySupportAt(screen);
    assert.equal(support?.surfaceId,surface.id,`${surface.id} has its registered visual deck`);
    assert.ok(support.elevation>0,'balcony support carries an elevated floor level');
    assert.equal(config.groundSupportAt(screenPoint(screen.x,screen.y),config.worldPhysics.actorRadius),null,
      'the Director ground plane cannot mistake an elevated balcony polygon for level-zero floor');
  }
});

test('100 Director-owned actors retain supported footprints through a boundary-heavy crowd replay',()=>{
  const fullConfig=createPhysicsStandingClubConfig(registration.objects.bar,{actorCount:99});
  assert.ok(fullConfig.activities.length>=fullConfig.actors.length,'the existing autonomy contract retains a distinct destination per NPC');
  const fullWorld=createWorldPhysics(fullConfig.layout,fullConfig.worldPhysics);
  for(const actor of fullConfig.actors){
    assert.ok(fullConfig.groundSupportAt(actor.start,fullConfig.worldPhysics.actorRadius),`NPC ${actor.id} starts on supported ground`);
    assert.equal(sweptCircleClear(fullWorld,actor.start,actor.start,
      fullConfig.worldPhysics.actorRadius),true,`NPC ${actor.id} start footprint clears static solids`);
  }
  const director=new WorldDirector({random:()=>0.5,barLayout:fullConfig.layout,actorCapacity:100});
  director.configureAutonomy(fullConfig);
  director.start();
  const join={type:'chat',eventId:'04c-grounding-join',timestampMs:1,
    viewer:{providerUserId:'04c-grounding-viewer',displayName:'Grounded Viewer',avatarRef:'assets/mock-portrait-v1.png'},text:'JOIN'};
  assert.equal(director.ingest(join).accepted,true);
  let sawBoundaryActors=false;
  for(let tick=0;tick<90;tick+=1){
    director.advance(1/30);
    const physical=director.project().characters.filter(actor=>actor.autonomy||actor.user);
    assert.equal(physical.length,100,'99 NPCs and the stable mock viewer remain present');
    const screens=physical.map(actor=>project(actor.position.x,actor.position.y));
    sawBoundaryActors ||= screens.some(point=>point.x<310)||screens.some(point=>point.x>900);
    for(const actor of physical){
      const radius=actor.user?fullConfig.worldPhysics.viewerRadius:fullConfig.worldPhysics.actorRadius;
      assert.ok(fullConfig.groundSupportAt(actor.position,radius),`actor ${actor.id} remains fully supported at ${actor.position.x},${actor.position.y}`);
      assert.equal(sweptCircleClear(fullWorld,actor.position,actor.position,radius),true,
        `actor ${actor.id} remains clear of world geometry`);
    }
  }
  assert.equal(sawBoundaryActors,true,'the replay covers both outer floor margins');
});
