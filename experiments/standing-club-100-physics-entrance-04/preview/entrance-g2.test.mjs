import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { routeToTarget } from '../../../public/src/bar-layout.mjs';
import { WorldDirector } from '../../../public/src/world-director.mjs';
import { createSlidingDoorPanels, createWorldPhysics, sweptCircleClear, sweptCircleClearAgainstSolids } from '../../../public/src/world-physics.mjs';
import { project } from '../../full-2d-isometric-club-01/scene-geometry.mjs';
import { createPhysicsStandingClubConfig } from './physics-config.mjs';

const registration=JSON.parse(readFileSync(new URL('../../asset-registration-02/asset-manifest.json',import.meta.url),'utf8'));
const config=createPhysicsStandingClubConfig(registration.objects.bar);
const entranceClearTarget=config.activities.find(activity=>activity.id==='entrance-clear-inside').target;
const makeDirector=()=>{
  const director=new WorldDirector({random:()=>0.5,barLayout:config.layout});
  director.configureAutonomy(config);
  director.start();
  for(const actor of director.characters.filter(character=>character.autonomy))actor.autonomy.remaining=1000;
  return director;
};
const event=(eventId,text)=>({type:'chat',eventId,timestampMs:1,viewer:{providerUserId:'door-viewer-001',displayName:'Door Viewer',avatarRef:'assets/mock-portrait-v1.png'},text});
const sensorActorIds=snapshot=>snapshot.characters.filter(actor=>(actor.user||actor.autonomy)&&!config.guardActorIds.includes(actor.id))
  .filter(actor=>{
    const layout=config.entranceDoor,radius=actor.user?config.worldPhysics.viewerRadius:config.worldPhysics.actorRadius;
    const difference=actor.position.x-actor.position.y-(layout.center.x-layout.center.y);
    const total=actor.position.x+actor.position.y-(layout.center.x+layout.center.y);
    return Math.abs(difference)<=layout.span/2+radius&&Math.abs(total)<=layout.thickness+radius*2
      ||[layout.insideApproach,layout.outsideApproach].some(point=>Math.hypot(actor.position.x-point.x,actor.position.y-point.y)<=layout.triggerRadius);
  }).map(actor=>actor.id);

test('Director owns a two-panel CLOSED -> OPENING -> OPEN -> CLOSING door and an NPC crosses both ways',()=>{
  const director=makeDirector();
  const actionStates=new Set();
  assert.deepEqual(director.project().entranceDoor.bouncerIds,[1,2]);
  assert.deepEqual([1,2].map(id=>director.project().characters[id].autonomy.state),['guarding','guarding']);
  assert.equal(director.requestEntrance(3,'in','npc:entry-01').accepted,true);
  actionStates.add('requested');
  assert.equal(director.requestEntrance(4,'in','npc:entry-occupied').reason,'occupied');

  const doorStates=new Set([director.project().entranceDoor.state]);
  const world=createWorldPhysics(config.layout,config.worldPhysics);
  let actor=director.project().characters[3];
  const start={...actor.position};
  for(let tick=0;tick<500;tick+=1){
    director.advance(0.1);
    const snapshot=director.project();
    actor=snapshot.characters[3];
    doorStates.add(snapshot.entranceDoor.state);
    actionStates.add(actor.action?.state);
    assert.equal(sweptCircleClear(world,actor.position,actor.position,config.worldPhysics.actorRadius),true,'NPC left the registered static world');
    const panels=createSlidingDoorPanels(config.entranceDoor,snapshot.entranceDoor.openFraction);
    assert.equal(sweptCircleClearAgainstSolids(actor.position,actor.position,config.worldPhysics.actorRadius,panels),true,'a sliding leaf crushed or overlapped the NPC');
    if(actor.action?.state==='resumed')break;
  }
  director.characters[3].autonomy.remaining=0;
  for(let tick=0;tick<40;tick+=1){
    director.advance(0.1);
    doorStates.add(director.project().entranceDoor.state);
  }
  assert.deepEqual(start,config.entranceDoor.outsideApproach);
  assert.deepEqual(actor.position,config.entranceDoor.insideApproach);
  actionStates.add(actor.lastEntranceResult.state);
  for(const state of ['CLOSED','OPENING','OPEN','CLOSING'])assert.ok(doorStates.has(state),`door state ${state} was not observed`);
  for(const state of ['requested','navigating','waiting','completed','resumed'])assert.ok(actionStates.has(state),`entry state ${state} was not observed`);
  assert.equal(actor.lastEntranceResult.state,'completed');
  assert.equal(director.project().entranceDoor.reservedBy,null);
  assert.equal(director.project().entranceDoor.occupantId,null);
});

test('one Director-owned NPC enters and exits through the sliding entrance without creating another actor',()=>{
  const director=makeDirector(),world=createWorldPhysics(config.layout,config.worldPhysics),actionEvents=[];
  const actorId=3,actorCount=director.characters.filter(actor=>actor.autonomy).length;
  for(const [direction,eventId,expectedPosition] of [
    ['in','npc:postfix-entry',config.entranceDoor.insideApproach],
    ['out','npc:postfix-exit',config.entranceDoor.outsideApproach],
  ]){
    assert.equal(director.requestEntrance(actorId,direction,eventId).accepted,true,`NPC ${direction} was accepted`);
    let actor=director.characters[actorId];
    for(let tick=0;tick<600;tick+=1){
      director.advance(1/30);actor=director.characters[actorId];
      actionEvents.push(actor.action?.state);
      assert.equal(sweptCircleClear(world,actor.position,actor.position,config.worldPhysics.actorRadius),true,'NPC remains grounded inside the registered world');
      assert.equal(director.characters.filter(item=>item.autonomy).length,actorCount,'door use does not duplicate a Director actor');
      if(actor.action?.state==='resumed'&&actor.lastEntranceResult?.eventId===eventId&&actor.lastEntranceResult.state==='completed')break;
    }
    assert.equal(actor.lastEntranceResult?.eventId,eventId);
    assert.equal(actor.lastEntranceResult?.state,'completed');
    assert.deepEqual(actor.position,expectedPosition);
    assert.equal(director.project().entranceDoor.reservedBy,null);
  }
  assert.ok(actionEvents.includes('navigating'));
  assert.ok(actionEvents.includes('waiting'));
});

test('a viewer navigates through an actor occupying the entrance approach while respecting world and door solids',()=>{
  const director=makeDirector(),world=createWorldPhysics(config.layout,config.worldPhysics);
  for(const actor of director.characters.filter(character=>character.autonomy))actor.autonomy.remaining=1000;
  const actor=director.characters[3],blocker=director.characters[4];
  actor.position={x:18,y:20};
  blocker.position={...config.entranceDoor.outsideApproach};
  blocker.autonomy.state='guarding';
  let minimumActorDistance=Infinity;
  const receipt=director.requestEntrance(actor.id,'in','npc:door-route-wait');
  assert.equal(receipt.accepted,true,'the Director accepts the static-world route even when another actor occupies it');
  assert.ok(actor.action.route?.length>1,'routing omits actor occupancy while retaining the registered world path');
  assert.equal(director.project().entranceDoor.reservedBy,actor.id);
  let previous={...actor.position},completed=false;
  for(let tick=0;tick<600;tick+=1){
    director.advance(0.1);
    const position=actor.position;
    assert.ok(Math.hypot(position.x-previous.x,position.y-previous.y)<=config.speed*0.1+1e-6,'the NPC advances through real bounded world steps');
    previous={...position};
    assert.equal(sweptCircleClear(world,position,position,config.worldPhysics.actorRadius),true);
    assert.equal(sweptCircleClearAgainstSolids(position,position,config.worldPhysics.actorRadius,
      createSlidingDoorPanels(config.entranceDoor,director.project().entranceDoor.openFraction)),true,'the moving door panel remains solid');
    minimumActorDistance=Math.min(minimumActorDistance,Math.hypot(position.x-blocker.position.x,position.y-blocker.position.y));
    if(actor.action?.state==='resumed'&&actor.lastEntranceResult?.eventId==='npc:door-route-wait'&&actor.lastEntranceResult.state==='completed'){completed=true;break;}
  }
  assert.equal(completed,true,'the Director completes the entrance through occupied actor space');
  assert.ok(minimumActorDistance<config.minimumSpacing,'the entering NPC can overlap the actor on the entrance approach');
  assert.deepEqual(actor.position,config.entranceDoor.insideApproach);
  assert.equal(director.project().entranceDoor.reservedBy,null);
});

test('mock ENTER and EXIT use the same Director door action and keep viewer identity and avatar stable',()=>{
  const director=makeDirector();
  director.characters[3].autonomy.remaining=0;
  assert.equal(director.requestEntrance(3,'in','npc:vacate-entry').accepted,true);
  for(let tick=0;tick<150;tick+=1){
    director.advance(0.1);
    const npc=director.project().characters[3];
    if(npc.action?.state==='resumed'&&Math.hypot(npc.position.x-config.entranceDoor.insideApproach.x,npc.position.y-config.entranceDoor.insideApproach.y)>1)break;
  }
  assert.ok(Math.hypot(director.characters[3].position.x-config.entranceDoor.insideApproach.x,director.characters[3].position.y-config.entranceDoor.insideApproach.y)>1,'entering NPC vacates the doorway through normal autonomy');
  const phases=[];let minimumViewerGuardDistance=Infinity;
  assert.equal(director.ingest(event('mock:enter','ENTER')).accepted,true);
  for(let tick=0;tick<500;tick+=1){
    director.advance(0.1);
    const actor=director.project().characters.find(item=>item.identityKey==='id:door-viewer-001');
    if(actor){
      phases.push(actor.action?.state);
      for(const id of config.guardActorIds){const guard=director.characters[id];
        minimumViewerGuardDistance=Math.min(minimumViewerGuardDistance,Math.hypot(actor.position.x-guard.position.x,actor.position.y-guard.position.y));}
      if(actor.action?.state==='resumed'&&actor.lastEntranceResult?.state==='completed')break;
    }
  }
  let viewers=director.project().characters.filter(item=>item.identityKey==='id:door-viewer-001');
  assert.equal(viewers.length,1);
  assert.deepEqual(viewers[0].position,config.entranceDoor.insideApproach);
  assert.equal(viewers[0].avatarRef,'assets/mock-portrait-v1.png');
  phases.push(viewers[0].lastEntranceResult.state);
  for(const state of ['requested','navigating','waiting','completed','resumed'])assert.ok(phases.includes(state),`viewer entry omitted ${state}`);
  assert.ok(minimumViewerGuardDistance<1.1,'the viewer passes within one world unit of a stationary entrance guard without being blocked');
  assert.equal(director.characters.reduce((sum,actor)=>sum+(actor.autonomy?.diagnostics?.movementBlockedByActor||0),0),0,
    'the guards and NPC crowd never create actor-induced movement blocks');

  assert.equal(director.ingest(event('mock:exit','EXIT')).accepted,true);
  const exitStates=new Set();
  for(let tick=0;tick<500;tick+=1){
    director.advance(0.1);
    viewers=director.project().characters.filter(item=>item.identityKey==='id:door-viewer-001');
    assert.equal(viewers.length,1,'exit does not duplicate the viewer actor');
    exitStates.add(viewers[0].action?.state);
    if(viewers[0].action?.state==='resumed'&&viewers[0].lastEntranceResult?.state==='completed')break;
  }
  assert.deepEqual(viewers[0].position,config.entranceDoor.outsideApproach);
  exitStates.add(viewers[0].lastEntranceResult.state);
  for(const state of ['requested','navigating','waiting','completed','resumed'])assert.ok(exitStates.has(state),`viewer exit omitted ${state}`);
  assert.equal(director.project().entranceDoor.reservedBy,null);
});

test('plain mock JOIN registers one viewer and starts the Director-owned inward entrance route',()=>{
  const director=makeDirector();
  director.characters[3].autonomy.remaining=0;
  assert.equal(director.requestEntrance(3,'in','npc:clear-viewer-approach').accepted,true);
  for(let tick=0;tick<300;tick+=1){
    director.advance(0.1);
    const npc=director.project().characters[3];
    if(npc.action?.state==='resumed'&&npc.autonomy?.activityId==='entrance-clear-inside'&&npc.autonomy?.state==='reacting'
      &&Math.hypot(npc.position.x-entranceClearTarget.x,npc.position.y-entranceClearTarget.y)<0.65)break;
  }
  assert.ok(director.characters[3].autonomy?.activityId==='entrance-clear-inside'&&director.characters[3].autonomy?.state==='reacting'
    &&Math.hypot(director.characters[3].position.x-entranceClearTarget.x,director.characters[3].position.y-entranceClearTarget.y)<0.65,'the autonomous entrant clears both the doorway and its shared travel lane before the viewer arrives');
  const joined=event('mock:join-through-door','JOIN');
  assert.equal(director.ingest(joined).accepted,true);
  const doorStates=new Set();
  for(let tick=0;tick<500;tick+=1){
    director.advance(0.1);
    const snapshot=director.project();doorStates.add(snapshot.entranceDoor.state);
    const viewers=snapshot.characters.filter(item=>item.identityKey==='id:door-viewer-001');
    assert.equal(viewers.length,1,'JOIN reserves one stable viewer identity');
    if(viewers[0].action?.state==='resumed'&&viewers[0].lastEntranceResult?.state==='completed')break;
  }
  const viewer=director.project().characters.find(item=>item.identityKey==='id:door-viewer-001');
  assert.equal(viewer.avatarRef,'assets/mock-portrait-v1.png');
  assert.deepEqual(viewer.position,config.entranceDoor.insideClearTarget);
  assert.equal(viewer.lastEntranceResult.state,'completed');
  assert.ok(doorStates.has('OPEN'),'the still-open doorway admits the viewer without snapping or closing on them');
  assert.equal(director.project().entranceDoor.reservedBy,null);
});

test('99-NPC crowd clears the reserved BAR route and completes JOIN -> BAR without actor duplication',()=>{
  const registeredConfig=createPhysicsStandingClubConfig(registration.objects.bar,{actorCount:99});
  // Keep this integration case focused on viewer-owned BAR while other crowd
  // cases exercise autonomous service. Otherwise a random NPC can own the
  // single service slot before the viewer command is delivered.
  const serviceIds=new Set(registeredConfig.activities.filter(activity=>activity.kind==='bar').map(activity=>activity.id));
  const fullConfig={...registeredConfig,actors:registeredConfig.actors.map(actor=>({...actor,activityIds:actor.activityIds.filter(id=>!serviceIds.has(id))}))};
  let randomState=4;
  const random=()=>{randomState=(randomState*1664525+1013904223)>>>0;return randomState/4294967296;};
  const director=new WorldDirector({random,barLayout:fullConfig.layout,actorCapacity:100});
  director.configureAutonomy(fullConfig);
  director.start();
  assert.equal(director.requestEntrance(3,'in','npc:bar-crowd-opening').accepted,true);
  for(let tick=0;tick<600;tick+=1)director.advance(0.1);

  const joinEvent=event('mock:bar-crowd-join','JOIN');
  assert.equal(director.ingest(joinEvent).accepted,true);
  let viewer=null;
  for(let tick=0;tick<400;tick+=1){
    director.advance(0.1);
    viewer=director.project().characters.find(actor=>actor.identityKey==='id:door-viewer-001');
    if(viewer?.action?.state==='resumed'&&viewer.lastEntranceResult?.state==='completed')break;
  }
  assert.equal(viewer?.lastEntranceResult?.state,'completed','JOIN must finish its Director-owned entry');
  assert.equal(viewer?.avatarRef,'assets/mock-portrait-v1.png');
  assert.equal(director.project().characters.filter(actor=>actor.identityKey==='id:door-viewer-001').length,1);
  const joinPosition={...viewer.position};

  const barEvent=event('mock:bar-crowd-command','BAR');
  assert.equal(director.ingest(barEvent).accepted,true);
  const lifecycle=new Set(),initialBarPosition={...viewer.position};
  let moved=false,maximumWait=0,minimumActorDistance=Infinity;
  for(let tick=0;tick<400;tick+=1){
    director.advance(0.1);
    const snapshot=director.project();
    viewer=snapshot.characters.find(actor=>actor.identityKey==='id:door-viewer-001');
    lifecycle.add(viewer?.action?.state);
    maximumWait=Math.max(maximumWait,viewer?.action?.waitElapsed||0);
    moved ||= Math.hypot(viewer.position.x-initialBarPosition.x,viewer.position.y-initialBarPosition.y)>1e-6;
    const physical=snapshot.characters.filter(actor=>actor.autonomy||actor.user);
    assert.equal(physical.length,100,'the Director keeps 99 NPCs and one viewer');
    assert.equal(physical.filter(actor=>actor.identityKey==='id:door-viewer-001').length,1,'the viewer identity remains unique');
    for(let index=0;index<physical.length;index+=1)for(let other=index+1;other<physical.length;other+=1){
      minimumActorDistance=Math.min(minimumActorDistance,Math.hypot(physical[index].position.x-physical[other].position.x,physical[index].position.y-physical[other].position.y));
    }
    if(viewer?.action?.eventId===barEvent.eventId&&viewer.action.state==='resumed')break;
  }
  assert.deepEqual(joinPosition,fullConfig.entranceDoor.insideClearTarget);
  assert.ok(moved,'the viewer changes Director-owned world coordinates');
  for(const state of ['requested','navigating','interacting','completed','resumed'])assert.ok(lifecycle.has(state),`BAR lifecycle omitted ${state}`);
  assert.equal(viewer?.action?.state,'resumed');
  assert.equal(viewer?.lastBarResult?.state,'completed');
  assert.deepEqual(viewer?.position,fullConfig.layout.approach);
  assert.equal(director.project().bar.occupantId,null,'the interaction releases its reservation');
  assert.ok(maximumWait<30,'the BAR route does not retain a blocked reservation until timeout');
  assert.ok(minimumActorDistance<fullConfig.minimumSpacing,'the replay observes expected actor overlap without treating it as a collision failure');
  assert.equal(director.ingest(barEvent).reason,'duplicate','duplicate delivery does not repeat the interaction');
  assert.equal(director.project().bar.occupantId,null);

  const exitEvent=event('mock:bar-crowd-exit','EXIT');
  assert.equal(director.ingest(exitEvent).accepted,true,'the same viewer can request its Director-owned exit');
  const exitStates=new Set();let exitMoved=false,previousExitPosition={...viewer.position};
  for(let tick=0;tick<600;tick+=1){
    director.advance(0.1);
    const snapshot=director.project();
    viewer=snapshot.characters.find(actor=>actor.identityKey==='id:door-viewer-001');
    exitStates.add(viewer?.action?.state);
    exitMoved ||= Math.hypot(viewer.position.x-previousExitPosition.x,viewer.position.y-previousExitPosition.y)>1e-6;
    assert.ok(Math.hypot(viewer.position.x-previousExitPosition.x,viewer.position.y-previousExitPosition.y)<=fullConfig.layout.speed*0.1+1e-6,
      'viewer exit advances by bounded Director world steps');
    previousExitPosition={...viewer.position};
    const physical=snapshot.characters.filter(actor=>actor.autonomy||actor.user);
    assert.equal(physical.length,100,'the Director keeps 99 NPCs and one viewer through exit');
    assert.equal(physical.filter(actor=>actor.identityKey==='id:door-viewer-001').length,1,'exit preserves one stable viewer identity');
    if(viewer.action?.state==='resumed'&&viewer.lastEntranceResult?.eventId===exitEvent.eventId&&viewer.lastEntranceResult.state==='completed')break;
  }
  assert.ok(exitMoved,'viewer exits through changing Director-owned world coordinates');
  assert.equal(viewer.lastEntranceResult?.state,'completed',
    `99-NPC viewer EXIT failed: ${JSON.stringify({result:viewer.lastEntranceResult,action:viewer.action,blockers:director.characters
      .filter(actor=>actor.autonomy&&Math.hypot(actor.position.x-viewer.position.x,actor.position.y-viewer.position.y)<2)
      .map(actor=>({id:actor.id,position:actor.position,state:actor.autonomy.state,activityId:actor.autonomy.activityId,destination:actor.autonomy.destination}))})}`);
  assert.deepEqual(viewer.position,fullConfig.entranceDoor.outsideApproach);
  assert.equal(director.project().entranceDoor.reservedBy,null,'exit releases the entrance reservation');
  assert.equal(viewer.action?.state,'resumed','the completed exit resumes normal viewer behavior');
  for(const state of ['requested','navigating','waiting','resumed'])assert.ok(exitStates.has(state),`viewer exit omitted ${state}`);
});

test('BAR reservation stays logical while an NPC may continue through its route',()=>{
  const slowLayout=Object.freeze({...config.layout,speed:0.05});
  const director=new WorldDirector({random:()=>0.5,barLayout:slowLayout});
  director.configureAutonomy({...config,layout:slowLayout});director.start();
  const viewer=director.characters[0];
  viewer.user='MinoZ';viewer.identityKey='id:door-viewer-001';viewer.avatarRef='assets/mock-portrait-v1.png';
  viewer.position={x:13.9,y:6};
  for(const actor of director.characters.filter(item=>item.autonomy)){
    if(config.guardActorIds.includes(actor.id))continue;
    actor.autonomy.state='idle';actor.autonomy.activityId=null;actor.autonomy.activityKind=null;
    actor.autonomy.destination=null;actor.autonomy.route=null;actor.autonomy.remaining=1000;
  }
  const blocker=director.characters[4];
  blocker.position={x:15,y:7};
  const target={x:13,y:5};
  const route=routeToTarget(blocker.position,target,slowLayout);
  assert.ok(route?.length>1,'the actor has a real walkable route into the bar aisle');
  const barEvent=event('mock:late-bar-lane-crossing','BAR');
  assert.equal(director.ingest(barEvent).accepted,true);
  director.advance(0.1);director.advance(0.1);
  assert.equal(director.project().bar.occupantId,viewer.id,'the Director reserves the BAR before movement');

  blocker.autonomy.state='navigating';blocker.autonomy.activityId='fixture-late-lane-crossing';
  blocker.autonomy.activityKind='dance';blocker.autonomy.destination={...target};
  blocker.autonomy.route=route;blocker.autonomy.index=1;blocker.autonomy.blockedFor=0;
  director.advance(0.1);
  assert.equal(blocker.autonomy.state,'navigating','a route crossing the reserved bar lane remains active');
  const world=createWorldPhysics(slowLayout,config.worldPhysics);
  let moved=false,blockerMoved=0,previous={...viewer.position},blockerPrevious={...blocker.position};
  for(let tick=0;tick<8000;tick+=1){
    director.advance(0.1);
    const snapshot=director.project();
    const projectedViewer=snapshot.characters.find(actor=>actor.identityKey==='id:door-viewer-001');
    const projectedBlocker=snapshot.characters.find(actor=>actor.id===blocker.id);
    moved ||= Math.hypot(projectedViewer.position.x-previous.x,projectedViewer.position.y-previous.y)>1e-6;
    previous={...projectedViewer.position};
    blockerMoved+=Math.hypot(projectedBlocker.position.x-blockerPrevious.x,projectedBlocker.position.y-blockerPrevious.y);
    blockerPrevious={...projectedBlocker.position};
    assert.equal(sweptCircleClear(world,projectedViewer.position,projectedViewer.position,config.worldPhysics.viewerRadius),true);
    assert.equal(sweptCircleClear(world,projectedBlocker.position,projectedBlocker.position,config.worldPhysics.actorRadius),true);
    if(projectedViewer.lastBarResult?.eventId===barEvent.eventId&&projectedViewer.lastBarResult.state==='completed')break;
  }
  assert.equal(viewer.lastBarResult?.state,'completed','the reserved BAR route recovers when an NPC begins moving into it');
  assert.equal(director.project().bar.occupantId,null,'the BAR reservation is released after interaction');
  assert.ok(moved,'the viewer moves through Director-owned coordinates while the BAR slot is reserved');
  assert.ok(blockerMoved>0.1,'the NPC keeps making real world-coordinate progress through the reserved lane');
});

test('a mock viewer walks into the proximity sensor while the door closes, crosses safely, and BAR clears the doorway',()=>{
  const proofConfig=createPhysicsStandingClubConfig(registration.objects.bar,{actorCount:99});
  const serviceIds=new Set(proofConfig.activities.filter(activity=>activity.kind==='bar').map(activity=>activity.id));
  const viewerBarConfig={...proofConfig,actors:proofConfig.actors.map(actor=>({...actor,activityIds:actor.activityIds.filter(id=>!serviceIds.has(id))}))};
  const director=new WorldDirector({random:()=>0.5,barLayout:proofConfig.layout,actorCapacity:100});
  director.configureAutonomy(viewerBarConfig);
  const viewer=director.characters[0],staging={x:14,y:15};
  director.start();
  for(const actor of director.characters.filter(item=>item.autonomy))actor.autonomy.remaining=1000;
  const world=createWorldPhysics(proofConfig.layout,proofConfig.worldPhysics),physical=()=>director.project().characters.filter(actor=>actor.user||actor.autonomy);
  const assertSafeStep=(before,after,previous)=>{
    const actor=after.characters.find(item=>item.id===viewer.id),from=previous||actor.position;
    const panels=createSlidingDoorPanels(proofConfig.entranceDoor,after.entranceDoor.openFraction);
    const step=Math.hypot(actor.position.x-from.x,actor.position.y-from.y);
    assert.ok(step<=proofConfig.layout.speed*0.1+1e-6,'the viewer advances through bounded Director movement steps');
    assert.equal(sweptCircleClear(world,from,actor.position,proofConfig.worldPhysics.viewerRadius),true,'the viewer stays on walkable ground');
    assert.equal(sweptCircleClearAgainstSolids(from,actor.position,proofConfig.worldPhysics.viewerRadius,panels),true,'the viewer sweep never intersects a door leaf');
    assert.equal(physical().length,100,'the fixture preserves 99 NPCs plus the one viewer');
    return actor;
  };
  assert.equal(director.requestEntrance(3,'in','npc:anti-crush-prime').accepted,true,'the existing NPC clears the shared threshold through the same Director action');
  let primingActorCleared=false,sawClosing=false;
  for(let tick=0;tick<600;tick+=1){
    director.advance(0.1);
    const snapshot=director.project(),prime=snapshot.characters[3];
    if(prime.action?.state==='resumed'&&!primingActorCleared){director.characters[3].autonomy.remaining=0;primingActorCleared=true;}
    if(snapshot.entranceDoor.state==='CLOSING'&&!sensorActorIds(snapshot).length){sawClosing=true;break;}
  }
  assert.equal(sawClosing,true,'the door reaches CLOSING naturally after the first actor clears its sensor');
  // Spawn the mock viewer for this deterministic replay on a measured floor
  // point. The actor is active for the traced approach; no door state is set.
  Object.assign(viewer,{user:'Door Viewer',identityKey:'id:door-viewer-001',avatarRef:'assets/mock-portrait-v1.png',position:staging});
  assert.equal(sweptCircleClear(world,staging,staging,proofConfig.worldPhysics.viewerRadius),true,'fixture spawn is grounded');
  assert.ok(!sensorActorIds(director.project()).includes(viewer.id),'fixture viewer starts outside the proximity sensor');
  assert.equal(physical().length,100,'the fixture preserves 99 NPCs plus one viewer');
  assert.deepEqual(viewer.position,staging,'the viewer remains staged outside the sensor until EXIT is issued');
  const beforeExit=director.project();
  assert.equal(beforeExit.entranceDoor.state,'CLOSING');
  assert.ok(!sensorActorIds(beforeExit).includes(viewer.id));
  const exit=event('mock:anti-crush-exit','EXIT');
  assert.equal(director.ingest(exit).accepted,true,'mock EXIT uses the existing event normalizer and Director action');

  let previous={...viewer.position},previousState=beforeExit.entranceDoor.state,previousFraction=beforeExit.entranceDoor.openFraction;
  let reversal=null,exitCompleted=false,movedDistance=0;
  for(let tick=0;tick<600;tick+=1){
    const before=director.project();
    director.advance(0.1);
    const after=director.project(),actor=assertSafeStep(before,after,previous),fraction=after.entranceDoor.openFraction;
    movedDistance+=Math.hypot(actor.position.x-previous.x,actor.position.y-previous.y);
    const sensedBefore=sensorActorIds(before),sensedAfter=sensorActorIds(after);
    if(previousState==='CLOSING'&&after.entranceDoor.state==='OPENING'){
      reversal={fromFraction:previousFraction,toFraction:fraction,sensedBefore,sensedAfter,position:{...actor.position}};
      assert.ok(sensedBefore.includes(viewer.id)||sensedAfter.includes(viewer.id),'the real proximity sensor contains the approaching viewer when the door reverses');
      assert.ok(fraction>=previousFraction-1e-9,'the panels reverse without closing farther');
    }
    previous={...actor.position};previousState=after.entranceDoor.state;previousFraction=fraction;
    if(actor.lastEntranceResult?.eventId===exit.eventId&&actor.lastEntranceResult.state==='completed'){exitCompleted=true;break;}
  }
  assert.ok(reversal,'CLOSING must transition to OPENING while the viewer approaches the sensor');
  assert.ok(movedDistance>1,'the viewer covers real world distance rather than teleporting');
  assert.equal(exitCompleted,true,'the same viewer completes the entrance crossing');
  assert.deepEqual(viewer.position,proofConfig.entranceDoor.outsideApproach);
  assert.equal(viewer.lastEntranceResult?.state,'completed');

  // The anti-crush setup holds the rest of the crowd still to make the door
  // reversal deterministic. Resume their Director schedulers before checking
  // the returning BAR route; autonomous BAR visits are excluded so this
  // fixture reserves the single slot for the viewer, as the capacity test does.
  for(const actor of director.characters.filter(item=>item.autonomy&&!proofConfig.guardActorIds.includes(item.id))){
    actor.autonomy.remaining=0;actor.autonomy.cooldownRemaining=0;
  }
  const bar=event('mock:anti-crush-bar','BAR');
  assert.equal(director.ingest(bar).accepted,true,'mock BAR starts the same viewer back toward the club');
  let barCompleted=false,doorClosed=false;
  for(let tick=0;tick<1200;tick+=1){
    const before=director.project(),from={...viewer.position};
    director.advance(0.1);
    const after=director.project(),actor=assertSafeStep(before,after,from);
    if(actor.lastBarResult?.eventId===bar.eventId&&actor.lastBarResult.state==='completed'
      &&after.bar.occupantId===null)barCompleted=true;
    if(barCompleted&&after.entranceDoor.state==='CLOSED'&&!sensorActorIds(after).length&&after.entranceDoor.reservedBy===null){
      doorClosed=true;break;
    }
  }
  assert.equal(barCompleted,true,'the viewer completes BAR and releases its occupancy slot after returning');
  assert.equal(doorClosed,true,'the door eventually closes after the actor leaves the sensor');
  assert.equal(director.project().entranceDoor.openFraction,0);
  assert.equal(director.project().characters.filter(actor=>actor.user||actor.autonomy).length,100);
});

test('STOP and fresh recovery keep the sliding leaves clear of an actor at the entrance',()=>{
  const director=makeDirector(),actor=director.characters[3];
  assert.deepEqual(actor.position,config.entranceDoor.outsideApproach);
  actor.autonomy.remaining=1000;
  const assertDoorClear=()=>{
    const door=director.project().entranceDoor;
    assert.equal(door.state,'OPEN');
    assert.equal(door.openFraction,1);
    assert.equal(door.reservedBy,null);
    assert.equal(sweptCircleClearAgainstSolids(actor.position,actor.position,config.worldPhysics.actorRadius,door.panels),true,
      'the open panels stay clear of the standing actor');
  };

  director.stop();
  assert.equal(director.project().state,'stopped');
  assertDoorClear();

  director.start();
  director.characters[3].autonomy.remaining=1000;
  assertDoorClear();
  for(let tick=0;tick<10;tick+=1){director.advance(0.1);assertDoorClear();}
});

test('fresh STOP recovery never resets an NPC onto the viewer occupying the entrance approach',()=>{
  const fullConfig=createPhysicsStandingClubConfig(registration.objects.bar,{actorCount:99});
  const director=new WorldDirector({random:()=>0.5,barLayout:fullConfig.layout,actorCapacity:100});
  director.configureAutonomy(fullConfig);director.start();
  const viewer=director.characters[0],world=createWorldPhysics(fullConfig.layout,fullConfig.worldPhysics);
  viewer.user='MinoZ';viewer.identityKey='id:mock:viewer:minoz';viewer.avatarRef='assets/mock-portrait-v1.png';
  viewer.position={...config.entranceDoor.outsideApproach};
  director.stop();
  assert.equal(director.project().entranceDoor.state,'OPEN');
  director.start();
  const physical=director.project().characters.filter(actor=>actor.user||actor.autonomy);
  assert.equal(physical.length,100);
  assert.equal(physical.find(actor=>actor.identityKey===viewer.identityKey)?.avatarRef,'assets/mock-portrait-v1.png');
  assert.equal(director.project().entranceDoor.state,'OPEN');
  for(const actor of physical){
    assert.equal(sweptCircleClear(world,actor.position,actor.position,
      actor.user?config.worldPhysics.viewerRadius:config.worldPhysics.actorRadius),true,`actor ${actor.id} recovers onto the walkable floor`);
  }
});

test('automatic sensor opens on a real approach, holds for passage, and closes after the actor clears',()=>{
  const director=makeDirector();
  const entrant=director.characters[3];
  assert.deepEqual(entrant.position,config.entranceDoor.outsideApproach);
  director.advance(0.1);
  assert.equal(director.project().entranceDoor.state,'OPENING','proximity alone opens the Director-owned door');
  for(let tick=0;tick<12;tick+=1)director.advance(0.1);
  assert.equal(director.project().entranceDoor.state,'OPEN','the two leaves reach their fully open state');
  assert.equal(director.requestEntrance(3,'in','npc:sensor-real-crossing').accepted,true);
  let completed=false,cleared=false;
  for(let tick=0;tick<500;tick+=1){
    director.advance(0.1);
    if(entrant.action?.state==='resumed'&&entrant.lastEntranceResult?.eventId==='npc:sensor-real-crossing'
      &&entrant.lastEntranceResult.state==='completed'){
      completed=true;
      if(!cleared){entrant.autonomy.remaining=0;cleared=true;}
    }
    if(completed&&director.project().entranceDoor.state==='CLOSING'&&!sensorActorIds(director.project()).length)break;
  }
  assert.equal(completed,true,'the NPC crosses via Director-owned world steps');
  assert.ok(Math.hypot(entrant.position.x-config.entranceDoor.insideApproach.x,entrant.position.y-config.entranceDoor.insideApproach.y)>1,
    'the NPC leaves the entrance sensor through its real configured clearing activity');
  let closing=false;
  for(let tick=0;tick<30;tick+=1){director.advance(0.1);if(director.project().entranceDoor.state==='CLOSING'){closing=true;break;}}
  assert.equal(closing,true,'the door closes after all real actors clear its sensor');
  const visibleCenter=project(config.entranceDoor.center.x,config.entranceDoor.center.y);
  assert.ok(Math.abs(visibleCenter.x-470)<1e-8&&Math.abs(visibleCenter.y-1430)<1e-8,'collider center matches the drawn entrance arch');
});
