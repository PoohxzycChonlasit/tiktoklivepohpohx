import test from 'node:test';
import assert from 'node:assert/strict';
import { WorldDirector } from '../../../public/src/world-director.mjs';
import { routeToTarget } from '../../../public/src/bar-layout.mjs';
import { createSlidingDoorPanels, createWorldPhysics, sweptCircleClear, sweptCircleClearAgainstSolids } from '../../../public/src/world-physics.mjs';
import { STANDING_CLUB_SOLIDS } from './scene-solid-manifest.mjs';
import { createPhysicsStandingClubConfig } from './physics-config.mjs';
import { detectCounterflowPasses } from './counterflow-metrics.mjs';
import { project } from '../../full-2d-isometric-club-01/scene-geometry.mjs';
import { readFileSync } from 'node:fs';

const testLayout = (width=12,height=12) => ({ width,height,blocked:[],speed:2,approach:{x:10,y:10} });
const footprint = { basisX:[1,0],basisY:[0,1],halfWidth:0.05,top:0.05,bottom:0 };

test('counterflow replay detects two-way near-passes without counting same-direction or distant traffic',()=>{
  const previous=[
    {id:1,identity:'npc',world:{x:-1,y:0}},
    {id:2,identity:'npc',world:{x:1,y:1}},
    {id:3,identity:'viewer',world:{x:-1,y:5}},
    {id:4,identity:'npc',world:{x:0,y:9}},
    {id:5,identity:'npc',world:{x:6,y:9}},
  ];
  const current=[
    {id:1,identity:'npc',world:{x:1,y:0}},
    {id:2,identity:'npc',world:{x:-1,y:1}},
    {id:3,identity:'viewer',world:{x:1,y:5}},
    {id:4,identity:'npc',world:{x:2,y:9}},
    {id:5,identity:'npc',world:{x:8,y:9}},
  ];
  const events=detectCounterflowPasses(previous,current,{maxPassingDistance:1.15});
  assert.equal(events.length,1);
  assert.deepEqual(events[0].actorIds,[1,2]);
  assert.equal(events[0].minimumDistance,1);
});

test('counterflow replay ignores missing actors and validates its samples',()=>{
  assert.deepEqual(detectCounterflowPasses([{id:1,world:{x:0,y:0}}],[]),[]);
  assert.throws(()=>detectCounterflowPasses(null,[]),/samples and thresholds/);
});

test('scene solid manifest has unique, typed, indexed collisions for all requested environment classes', () => {
  const required = ['bar','cocktail-table','planter','dj-booth','speaker','column','rail','wall'];
  const categories = new Set(STANDING_CLUB_SOLIDS.map(item => item.category));
  assert.deepEqual([...categories].sort(), [...required].sort());
  assert.equal(new Set(STANDING_CLUB_SOLIDS.map(item => item.id)).size, STANDING_CLUB_SOLIDS.length);
  const world = createWorldPhysics({width:32,height:32}, {
    bounds:{minX:-24,minY:-24,maxX:24,maxY:24}, actorRadius:0.22, hashCellSize:1,
    solids:STANDING_CLUB_SOLIDS,
  });
  for (const shape of world.solids) {
    const center = shape.shape === 'circle' ? shape.center : {
      x:shape.vertices.reduce((sum,point)=>sum+point.x,0)/shape.vertices.length,
      y:shape.vertices.reduce((sum,point)=>sum+point.y,0)/shape.vertices.length,
    };
    assert.ok(world.staticIndex.query({minX:center.x-0.1,minY:center.y-0.1,maxX:center.x+0.1,maxY:center.y+0.1}).some(item=>item.id===shape.id), `${shape.id} is indexed`);
    assert.equal(sweptCircleClear(world,center,center,0.22),false,`${shape.id} blocks its actual footprint`);
  }
});

test('Director actors route around every registered obstacle class without entering its body', () => {
  for (const source of STANDING_CLUB_SOLIDS) {
    const origin = source.shape === 'circle' ? source.center : {
      x:source.vertices.reduce((sum,point)=>sum+point.x,0)/source.vertices.length,
      y:source.vertices.reduce((sum,point)=>sum+point.y,0)/source.vertices.length,
    };
    const dx=8-origin.x, dy=8-origin.y;
    const solid=source.shape==='circle'
      ? {...source,center:{x:source.center.x+dx,y:source.center.y+dy}}
      : {...source,vertices:source.vertices.map(point=>({x:point.x+dx,y:point.y+dy}))};
    const layout=testLayout(16,16);
    const worldInput={bounds:{minX:-0.5,minY:-0.5,maxX:15.5,maxY:15.5},actorRadius:0.22,solids:[solid]};
    const physics=createWorldPhysics(layout,worldInput);
    const actors=[
      {id:0,start:{x:1,y:8},activityIds:['through-solid']},
      {id:1,start:{x:1,y:1},activityIds:['hold-a']},
      {id:2,start:{x:1,y:14},activityIds:['hold-b']},
      {id:3,start:{x:14,y:1},activityIds:['hold-c']},
      {id:4,start:{x:14,y:14},activityIds:['hold-d']},
    ];
    const activities=[
      {id:'through-solid',kind:'dance',target:{x:14,y:8},durationSeconds:[20,20]},
      {id:'hold-a',kind:'dance',target:{x:2,y:1},durationSeconds:[20,20]},
      {id:'hold-b',kind:'dance',target:{x:2,y:14},durationSeconds:[20,20]},
      {id:'hold-c',kind:'dance',target:{x:13,y:1},durationSeconds:[20,20]},
      {id:'hold-d',kind:'dance',target:{x:13,y:14},durationSeconds:[20,20]},
    ];
    const director=new WorldDirector({random:()=>0.5,barLayout:layout});
    director.configureAutonomy({actors,activities,layout,speed:2,minimumSpacing:0.1,idleSeconds:[0.01,0.01],collision:footprint,actorContact:'soft',worldPhysics:worldInput});
    director.start();
    for (const actor of director.characters.filter(character=>character.autonomy&&character.id!==0)) actor.autonomy.remaining=100;
    let diverted=false, reached=false;
    for (let tick=0;tick<160;tick+=1) {
      director.advance(0.1);
      const actor=director.characters[0];
      diverted ||= actor.position.y!==8;
      assert.equal(sweptCircleClear(physics,actor.position,actor.position,0.22),true,`${source.id} was penetrated`);
      if (actor.position.x===14&&actor.position.y===8) {reached=true;break;}
    }
    assert.equal(diverted,true,`${source.id} should force an alternate path`);
    assert.equal(reached,true,`${source.id} should remain navigable around the obstacle`);
  }
});

test('world-space sweeps stop diagonal corner cuts and fast movement through thin solids', () => {
  const layout = testLayout();
  const world = createWorldPhysics(layout, {
    bounds:{minX:-0.5,minY:-0.5,maxX:11.5,maxY:11.5}, actorRadius:0.2,
    solids:[
      {id:'thin-wall',category:'wall',shape:'polygon',vertices:[{x:4.95,y:1},{x:5.05,y:1},{x:5.05,y:8},{x:4.95,y:8}]},
      {id:'diagonal-corner',category:'column',shape:'polygon',vertices:[{x:3.5,y:3.5},{x:4.1,y:3.5},{x:4.1,y:4.1},{x:3.5,y:4.1}]},
    ],
  });
  assert.equal(sweptCircleClear(world,{x:1,y:2},{x:9,y:2},0.2),false,'a long step cannot tunnel through a thin wall');
  assert.equal(sweptCircleClear(world,{x:2,y:2},{x:6,y:6},0.2),false,'a diagonal cannot shave a solid corner');
});

test('Director routing and swept movement use the same registered prop geometry', () => {
  const layout = testLayout();
  const solids = [{id:'cocktail-table-test',category:'cocktail-table',shape:'circle',center:{x:5,y:2},radius:0.4}];
  const physicsInput = {bounds:{minX:-0.5,minY:-0.5,maxX:11.5,maxY:11.5},actorRadius:0.25,solids};
  const physics = createWorldPhysics(layout,physicsInput);
  const configuredLayout = {...layout,blocked:[...layout.blocked,...physics.blockedCells]};
  const route = routeToTarget({x:1,y:2},{x:9,y:2},configuredLayout);
  assert.ok(route);
  assert.ok(route.some(point=>point.y!==2),'the planned route goes around the table');
  for (let index=1;index<route.length;index+=1) assert.equal(sweptCircleClear(physics,route[index-1],route[index],0.25),true);

  const actors = [
    {id:0,start:{x:1,y:2},activityIds:['cross-table']},
    {id:1,start:{x:1,y:8},activityIds:['idle-a']},
    {id:2,start:{x:4,y:9},activityIds:['idle-b']},
    {id:3,start:{x:8,y:9},activityIds:['idle-c']},
    {id:4,start:{x:10,y:10},activityIds:['idle-d']},
  ];
  const activities = [
    {id:'cross-table',kind:'dance',target:{x:9,y:2},durationSeconds:[8,8]},
    {id:'idle-a',kind:'dance',target:{x:2,y:8},durationSeconds:[8,8]},
    {id:'idle-b',kind:'dance',target:{x:4,y:8},durationSeconds:[8,8]},
    {id:'idle-c',kind:'dance',target:{x:8,y:8},durationSeconds:[8,8]},
    {id:'idle-d',kind:'dance',target:{x:9,y:10},durationSeconds:[8,8]},
  ];
  const director = new WorldDirector({random:()=>0.5,barLayout:layout});
  director.configureAutonomy({
    actors,activities,layout,speed:2,minimumSpacing:0.1,idleSeconds:[0.01,0.01],
    collision:footprint,actorContact:'soft',worldPhysics:physicsInput,
  });
  director.start();
  for (const actor of director.characters.filter(character=>character.autonomy&&character.id!==0)) actor.autonomy.remaining=100;
  let movedAround = false;
  for (let tick=0;tick<150;tick+=1) {
    director.advance(0.1);
    const actor = director.characters[0];
    movedAround ||= actor.position.y !== 2;
    assert.equal(sweptCircleClear(physics,actor.position,actor.position,0.25),true,`Director actor penetrated a solid at ${JSON.stringify(actor.position)}`);
    if (actor.position.x===9 && actor.position.y===2) break;
  }
  assert.equal(movedAround,true);
  assert.deepEqual(director.characters[0].position,{x:9,y:2});
});

test('soft actor contact permits head-on crossing and overlapping starts without weakening static collision', () => {
  const layout=testLayout();
  const physics={bounds:{minX:-0.5,minY:-0.5,maxX:11.5,maxY:11.5},actorRadius:0.3,solids:[
    {id:'north-wall',category:'wall',shape:'polygon',vertices:[{x:2.5,y:4},{x:4.5,y:4},{x:4.5,y:4.4},{x:2.5,y:4.4}]},
  ]};
  const actors=[
    {id:0,start:{x:1,y:2},activityIds:['east']},
    {id:1,start:{x:5,y:2},activityIds:['west']},
    {id:2,start:{x:1,y:6},activityIds:['stay-a']},
    {id:3,start:{x:1,y:6},activityIds:['stay-b']},
    {id:4,start:{x:9,y:9},activityIds:['stay-c']},
  ];
  const activities=[
    {id:'east',kind:'dance',target:{x:5,y:2},durationSeconds:[5,5]},
    {id:'west',kind:'dance',target:{x:1,y:2},durationSeconds:[5,5]},
    {id:'stay-a',kind:'dance',target:{x:2,y:6},durationSeconds:[5,5]},
    {id:'stay-b',kind:'dance',target:{x:4,y:6},durationSeconds:[5,5]},
    {id:'stay-c',kind:'dance',target:{x:8,y:9},durationSeconds:[5,5]},
  ];
  const director=new WorldDirector({random:()=>0.5,barLayout:layout});
  director.configureAutonomy({actors,activities,layout,speed:2,minimumSpacing:0.1,idleSeconds:[0.01,0.01],collision:footprint,actorContact:'soft',worldPhysics:physics});
  const world=createWorldPhysics(layout,physics);
  assert.deepEqual(actors[2].start,actors[3].start,'the soft-contact configuration accepts overlapping static-world-valid starts');
  director.start();
  for (const actor of director.characters.filter(character=>character.autonomy&&character.id>1)) actor.autonomy.remaining=100;
  let minimum=Infinity;
  for (let tick=0;tick<80;tick+=1) {
    director.advance(0.1);
    const a=director.characters[0], b=director.characters[1];
    minimum=Math.min(minimum,Math.hypot(a.position.x-b.position.x,a.position.y-b.position.y));
    assert.equal(sweptCircleClear(world,a.position,a.position,0.3),true,'actor A stays outside static world solids');
    assert.equal(sweptCircleClear(world,b.position,b.position,0.3),true,'actor B stays outside static world solids');
    if(a.position.x>b.position.x&&minimum<0.6)break;
  }
  assert.ok(minimum<0.6,'the actors physically shared the same corridor');
  assert.ok(director.characters[0].position.x>director.characters[1].position.x,'the actors emerge beyond one another');
});

test('new isolated physics configuration permits actor overlap and retains solid standing-scene geometry', () => {
  const registration=JSON.parse(readFileSync(new URL('../../asset-registration-02/asset-manifest.json',import.meta.url),'utf8'));
  const config=createPhysicsStandingClubConfig(registration.objects.bar);
  assert.equal(config.actorContact,'soft');
  assert.equal(config.actors.length,5);
  assert.equal(config.worldPhysics.solids.filter(item=>item.category==='cocktail-table').length,5);
  assert.ok(config.worldPhysics.solids.some(item=>item.id==='continuous-bar-footprint'));
  assert.equal(config.actors.some(actor=>actor.activityIds.includes('vip-sofa')),false);
  const director=new WorldDirector({random:()=>0.5,barLayout:config.layout});
  director.configureAutonomy(config);
  director.start();
  const world=createWorldPhysics(config.layout,config.worldPhysics);
  for(let tick=0;tick<300;tick+=1){
    director.advance(0.1);
    for(const actor of director.project().characters.filter(item=>item.autonomy)) {
      assert.equal(sweptCircleClear(world,actor.position,actor.position,config.worldPhysics.actorRadius),true,`autonomous actor ${actor.id} overlapped a static scene collider`);
    }
  }
});

test('entrance wall opening, bouncer starts, floor projection and off-axis panels share one ground basis',()=>{
  const registration=JSON.parse(readFileSync(new URL('../../asset-registration-02/asset-manifest.json',import.meta.url),'utf8'));
  const config=createPhysicsStandingClubConfig(registration.objects.bar);
  const world=createWorldPhysics(config.layout,config.worldPhysics);
  const center=project(config.entranceDoor.center.x,config.entranceDoor.center.y);
  assert.deepEqual(center,{x:470,y:1430});
  assert.deepEqual(config.guardActorIds,[1,2]);
  const closed=createSlidingDoorPanels(config.entranceDoor,0);
  for(const id of config.guardActorIds){
    const actor=config.actors.find(item=>item.id===id);
    assert.equal(sweptCircleClear(world,actor.start,actor.start,config.worldPhysics.actorRadius),true,`guard ${id} stands on walkable floor`);
    assert.equal(sweptCircleClearAgainstSolids(actor.start,actor.start,config.worldPhysics.actorRadius,closed),true,`guard ${id} stays clear of the closed door leaves`);
  }
  for(const approach of [config.entranceDoor.insideApproach,config.entranceDoor.outsideApproach]){
    assert.equal(sweptCircleClear(world,approach,approach,config.worldPhysics.actorRadius),true,'door approach is grounded and clear of the facade');
  }
  const centroids=closed.map(panel=>panel.vertices.reduce((sum,point)=>sum+point.x-point.y,0)/panel.vertices.length).sort((a,b)=>a-b);
  const axis=config.entranceDoor.center.x-config.entranceDoor.center.y;
  assert.ok(Math.abs(centroids[0]-(axis-config.entranceDoor.span/4))<1e-8);
  assert.ok(Math.abs(centroids[1]-(axis+config.entranceDoor.span/4))<1e-8);
});

test('sliding panels share actor depth order so the two foreground guards remain visible',()=>{
  const registration=JSON.parse(readFileSync(new URL('../../asset-registration-02/asset-manifest.json',import.meta.url),'utf8'));
  const config=createPhysicsStandingClubConfig(registration.objects.bar);
  const doorDepth=project(config.entranceDoor.center.x,config.entranceDoor.center.y).y;
  for(const id of config.guardActorIds){
    const guard=config.actors.find(actor=>actor.id===id);
    assert.ok(project(guard.start.x,guard.start.y).y>doorDepth,`guard ${id} stands in front of the sliding panels`);
  }
  const source=readFileSync(new URL('./scene.mjs',import.meta.url),'utf8');
  assert.match(source,/items\.push\(\{kind:'sliding-door',depth:doorDepth,actorId:-3,draw:\(\)=>drawSlidingDoor\(state,true\)\}\)/);
  assert.doesNotMatch(source,/drawSlidingDoor\(state\);drawOverlay\(state,depth\.actors\)/);
});

test('visible door panel base extents and Director colliders match at closed, half-open and open fractions',()=>{
  const registration=JSON.parse(readFileSync(new URL('../../asset-registration-02/asset-manifest.json',import.meta.url),'utf8'));
  const config=createPhysicsStandingClubConfig(registration.objects.bar),door=config.entranceDoor,center=project(door.center.x,door.center.y);
  const source=readFileSync(new URL('./scene.mjs',import.meta.url),'utf8');
  assert.match(source,/door\.slideDistance\*47\/refScale\.x\*fraction/);
  for(const fraction of [0,0.5,1]){
    const colliderRanges=createSlidingDoorPanels(door,fraction).map(panel=>{
      const xs=panel.vertices.map(point=>project(point.x,point.y).x);
      return [Math.min(...xs),Math.max(...xs)];
    });
    const halfSpan=door.span*47/2,slide=door.slideDistance*47*fraction;
    const renderedRanges=[[center.x-halfSpan-slide,center.x-slide],[center.x+slide,center.x+halfSpan+slide]];
    for(let panel=0;panel<2;panel+=1)for(let edge=0;edge<2;edge+=1)
      assert.ok(Math.abs(colliderRanges[panel][edge]-renderedRanges[panel][edge])<1e-8,`door panel ${panel} edge ${edge} diverged at open fraction ${fraction}`);
  }
});

test('STOP recovery starts a new Director epoch without treating reset placement as walking or counterflow',()=>{
  const source=readFileSync(new URL('./scene.mjs',import.meta.url),'utf8');
  assert.match(source,/cachedState\.epoch!==observedDirectorEpoch/);
  assert.match(source,/previousSimPositions=new Map\(nextPositions\);activeCounterflowPairs\.clear\(\)/);
  assert.match(source,/previousSample\?\.directorEpoch===state\.epoch\?previousSample\.actors:\[\]/);
});

test('the existing mock JOIN -> BAR -> RESUME contract remains walkable under world physics', () => {
  const registration=JSON.parse(readFileSync(new URL('../../asset-registration-02/asset-manifest.json',import.meta.url),'utf8'));
  const config=createPhysicsStandingClubConfig(registration.objects.bar);
  const director=new WorldDirector({random:()=>0.5,barLayout:config.layout});
  director.configureAutonomy(config);
  director.start();
  const comment=(eventId,text)=>({type:'chat',eventId,timestampMs:1,viewer:{providerUserId:'physics-viewer',displayName:'Physics Viewer',avatarRef:'assets/mock-portrait-v1.png'},text});
  director.characters[3].autonomy.remaining=0;
  assert.equal(director.requestEntrance(3,'in','physics:npc-clear-approach').accepted,true);
  let npcCleared=false;
  for(let tick=0;tick<300;tick+=1){
    director.advance(0.1);
    const npc=director.characters[3];
    if(npc.action?.state==='resumed'
      &&Math.hypot(npc.position.x-config.entranceDoor.insideApproach.x,
        npc.position.y-config.entranceDoor.insideApproach.y)>config.entranceDoor.triggerRadius){npcCleared=true;break;}
  }
  assert.equal(npcCleared,true,'the outside approach is cleared before the viewer is spawned');
  assert.equal(director.ingest(comment('physics:join','JOIN')).accepted,true);
  let entranceStates=new Set();
  let actor=director.project().characters.find(item=>item.identityKey==='id:physics-viewer');
  for(let tick=0;tick<500&&actor?.lastEntranceResult?.state!=='completed';tick+=1){
    director.advance(0.1);actor=director.project().characters.find(item=>item.identityKey==='id:physics-viewer');entranceStates.add(actor?.action?.state);
  }
  assert.equal(actor?.lastEntranceResult?.state,'completed','JOIN uses the Director-owned entrance before the bar request');
  assert.equal(actor?.avatarRef,'assets/mock-portrait-v1.png');
  assert.equal(director.ingest(comment('physics:bar','BAR')).accepted,true);
  const states=new Set();
  for(let tick=0;tick<20;tick+=1){
    director.advance(0.1);
    actor=director.project().characters.find(item=>item.identityKey==='id:physics-viewer');
    states.add(actor.action?.state);
    if(director.project().bar.occupantId===actor.id&&['requested','navigating','interacting'].includes(actor.action?.state))break;
  }
  const world=createWorldPhysics(config.layout,config.worldPhysics);
  actor=director.project().characters.find(item=>item.identityKey==='id:physics-viewer');
  assert.equal(director.project().bar.occupantId,actor.id,'BAR starts its existing Director-owned action after entrance completion');
  const start={...actor.position};
  for(let tick=0;tick<500&&actor.action?.state!=='resumed';tick+=1){
    director.advance(0.1);
    actor=director.project().characters.find(item=>item.identityKey==='id:physics-viewer');
    states.add(actor.action?.state);
    assert.equal(sweptCircleClear(world,actor.position,actor.position,config.worldPhysics.viewerRadius),true,'viewer crossed static geometry');
  }
  assert.notDeepEqual(actor.position,start,'viewer moved through Director world coordinates');
  for(const state of ['requested','navigating','interacting','completed','resumed'])assert.ok(states.has(state),`BAR lifecycle missing ${state}`);
  assert.equal(director.project().bar.occupantId,null);
});
