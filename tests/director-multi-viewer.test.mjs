import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MockEventSource } from '../public/src/mock-event-source.mjs';
import { WorldDirector } from '../public/src/world-director.mjs';
import { createSlidingDoorPanels, createWorldPhysics, sweptCircleClear, sweptCircleClearAgainstSolids } from '../public/src/world-physics.mjs';
import { createPhysicsStandingClubConfig } from '../experiments/standing-club-100-physics-entrance-04/preview/physics-config.mjs';

const bar = JSON.parse(readFileSync(new URL('../experiments/asset-registration-02/asset-manifest.json', import.meta.url), 'utf8')).objects.bar;
const VIEWERS = Object.freeze({
  a:Object.freeze({ providerUserId:'mock:viewer:a', displayName:'Viewer A', avatarRef:'assets/mock-portrait-v1.png' }),
  b:Object.freeze({ providerUserId:'mock:viewer:b', displayName:'Viewer B', avatarRef:'assets/mock-portrait-v1.png' }),
  c:Object.freeze({ providerUserId:'mock:viewer:c', displayName:'Viewer C', avatarRef:'assets/mock-portrait-v1.png' }),
});

function createFixture({
  releaseViewerSlotsOnSafeExit=false,
  actorCount=18,
  actorCapacity=20,
  viewerActorIds=[0,19],
  requireViewerJoin=false,
}={}) {
  const highViewerSlot=viewerActorIds.find(actorId=>actorId!==0);
  const config = createPhysicsStandingClubConfig(bar, {
    actorCount, balconyGuestsEnabled:false,
    viewerActorIds, requireViewerId:true, requireViewerJoin,
    viewerEntryTargets:Number.isInteger(highViewerSlot)?[{ actorId:highViewerSlot, target:{ x:12, y:15 } }]:[],
    releaseViewerSlotsOnSafeExit,
    viewerExitClearTarget:releaseViewerSlotsOnSafeExit?{x:18,y:20}:null,
  });
  const director = new WorldDirector({ random:() => 0.25, barLayout:config.layout, actorCapacity });
  director.configureAutonomy(config);
  const gateway = new MockEventSource(), receipts = new Map(), played = [];
  const world=createWorldPhysics(config.layout,config.worldPhysics);
  gateway.subscribe(({ event,error }) => {
    if (error) director.rejectInvalid(error);
    else if (event) receipts.set(event.eventId, director.ingest(event));
  });
  director.subscribePlayed(({eventId,sequence})=>played.push({eventId,sequence}));
  gateway.start();
  director.start();
  let serial = 0;
  const sendChat = (viewer,text) => {
    serial += 1;
    const eventId = `mock:${requireViewerJoin?'07b':'06h'}:chat:${serial}`;
    const gatewayReceipt = gateway.emit({ type:'chat', eventId, timestampMs:serial,
      viewer:{ ...viewer }, text });
    return { eventId, gatewayReceipt, directorReceipt:receipts.get(eventId) };
  };
  const sendGift = (viewer,effect='solo') => {
    serial += 1;
    const eventId = `mock:${requireViewerJoin?'07b':'06h'}:gift:${serial}`;
    const gatewayReceipt = gateway.emit({ type:'gift', eventId, timestampMs:serial,
      viewer:{ ...viewer }, giftId:`mock:${effect}`, giftName:'Mock Solo Dance', count:1, streakFinal:true });
    return { eventId, gatewayReceipt, directorReceipt:receipts.get(eventId) };
  };
  const advanceUntil = (predicate, limit=1200) => {
    for (let tick=0; tick<limit; tick+=1) {
      director.advance(0.1);
      const snapshot=director.project();
      assertPhysical(snapshot,config,world);
      if (predicate(snapshot)) return snapshot;
    }
    assert.fail('Director did not reach the expected state before the deterministic tick limit');
  };
  return { config,director,gateway,played,sendChat,sendGift,advanceUntil };
}

function viewer(snapshot, providerUserId) {
  return snapshot.characters.find(actor => actor.identityKey === `id:${providerUserId}`) || null;
}

function assertPhysical(snapshot, config, world=createWorldPhysics(config.layout,config.worldPhysics)) {
  const radius=config.worldPhysics.viewerRadius;
  const panels=snapshot.entranceDoor ? createSlidingDoorPanels(config.entranceDoor,snapshot.entranceDoor.openFraction) : [];
  for (const actor of snapshot.characters.filter(item => item.autonomy || item.user)) {
    assert.ok(config.groundSupportAt(actor.position,radius), `actor ${actor.id} remains on supported floor`);
    assert.equal(sweptCircleClear(world,actor.position,actor.position,radius),true,`actor ${actor.id} remains clear of world solids`);
    assert.equal(sweptCircleClearAgainstSolids(actor.position,actor.position,radius,panels),true,`actor ${actor.id} remains clear of door panels`);
  }
}

function entranceSensorActorIds(snapshot,config) {
  const door=config.entranceDoor,radius=config.worldPhysics.viewerRadius;
  const nearThreshold=position=>{
    const difference=position.x-position.y-(door.center.x-door.center.y);
    const total=position.x+position.y-(door.center.x+door.center.y);
    return Math.abs(difference)<=door.span/2+radius&&Math.abs(total)<=door.thickness+radius*2;
  };
  return snapshot.characters.filter(actor=>(actor.user||actor.autonomy)&&!config.guardActorIds.includes(actor.id))
    .filter(actor=>nearThreshold(actor.position)||[door.insideApproach,door.outsideApproach]
      .some(point=>Math.hypot(actor.position.x-point.x,actor.position.y-point.y)<=door.triggerRadius))
    .map(actor=>actor.id);
}

function completedEntrance(snapshot, actorId, eventId, direction='in') {
  const actor=snapshot.characters[actorId];
  return actor?.lastEntranceResult?.eventId===eventId
    &&actor.lastEntranceResult.direction===direction
    &&actor.lastEntranceResult.state==='completed'
    &&actor.action?.state==='resumed';
}

test('20-slot two-viewer prototype keeps A/B identity, event ownership, BAR lease, EXIT/re-entry, and capacity rejection distinct', () => {
  const f=createFixture(), {director,config}=f;
  const baseline=director.project();
  assert.equal(baseline.actorCapacity,20);
  assert.equal(baseline.characters.filter(actor=>actor.autonomy).length,18);
  assert.deepEqual(baseline.viewerActorIds,[0,19]);
  assert.equal(baseline.characters.filter(actor=>actor.user||actor.autonomy).length,18);

  const joinA=f.sendChat(VIEWERS.a,'JOIN');
  assert.equal(joinA.gatewayReceipt.accepted,true);
  assert.equal(joinA.directorReceipt.accepted,true);
  const afterA=f.advanceUntil(snapshot=>completedEntrance(snapshot,0,joinA.eventId));
  assert.equal(viewer(afterA,VIEWERS.a.providerUserId)?.id,0);
  assert.equal(viewer(afterA,VIEWERS.b.providerUserId),null);

  const joinB=f.sendChat(VIEWERS.b,'JOIN');
  assert.equal(joinB.gatewayReceipt.accepted,true);
  assert.equal(joinB.directorReceipt.accepted,true);
  const afterB=f.advanceUntil(snapshot=>completedEntrance(snapshot,19,joinB.eventId));
  const a=viewer(afterB,VIEWERS.a.providerUserId),b=viewer(afterB,VIEWERS.b.providerUserId);
  assert.equal(a?.id,0,'Viewer A remains in slot 0 after Viewer B joins');
  assert.equal(b?.id,19,'Viewer B owns the distinct reserved slot 19');
  assert.notDeepEqual(a.position,b.position,'separate entry targets keep both viewer sprites readable');
  assert.deepEqual(b.position,{x:12,y:15});
  assert.equal(afterB.characters.filter(actor=>actor.identityKey===`id:${VIEWERS.a.providerUserId}`).length,1);
  assert.equal(afterB.characters.filter(actor=>actor.identityKey===`id:${VIEWERS.b.providerUserId}`).length,1);
  assert.equal(afterB.characters.filter(actor=>actor.autonomy||actor.user).length,20);
  assertPhysical(afterB,config);

  const bBeforeDance={ position:{...b.position},pose:b.pose,specialUntil:b.specialUntil,identityKey:b.identityKey };
  const danceA=f.sendChat(VIEWERS.a,'DANCE');
  assert.equal(danceA.directorReceipt.accepted,true);
  const activeDance=f.advanceUntil(snapshot=>snapshot.current?.label==='DANCE'&&snapshot.current.actors.includes(0));
  assert.equal(activeDance.current.actors[0],0);
  const bDuringDance=viewer(activeDance,VIEWERS.b.providerUserId);
  assert.deepEqual({position:bDuringDance.position,pose:bDuringDance.pose,specialUntil:bDuringDance.specialUntil,identityKey:bDuringDance.identityKey},bBeforeDance);
  f.advanceUntil(snapshot=>snapshot.sceneTime>=snapshot.characters[0].specialUntil+0.1&&snapshot.current?.label!=='DANCE');

  const aBeforeGift=viewer(director.project(),VIEWERS.a.providerUserId);
  const giftB=f.sendGift(VIEWERS.b,'solo');
  assert.equal(giftB.directorReceipt.accepted,true);
  const activeGift=f.advanceUntil(snapshot=>snapshot.current?.source==='gift'&&snapshot.current.type==='solo');
  assert.deepEqual(activeGift.current.actors,[19],'B Solo Gift focuses B actor slot 19');
  assert.equal(activeGift.current.eventId,giftB.eventId,'the active Director action remains linked to its accepted mock Gift');
  assert.equal(activeGift.current.viewerIdentityKey,`id:${VIEWERS.b.providerUserId}`,'the active action pins the provider identity owning its actor');
  assert.equal(viewer(activeGift,VIEWERS.a.providerUserId)?.id,aBeforeGift.id);
  f.advanceUntil(snapshot=>snapshot.sceneTime>=snapshot.characters[19].specialUntil+0.1&&snapshot.current?.type!=='solo');

  const barB=f.sendChat(VIEWERS.b,'BAR');
  assert.equal(barB.directorReceipt.accepted,true);
  const atBar=f.advanceUntil(snapshot=>snapshot.bar.occupantId===19);
  assert.equal(atBar.bar.occupantId,19,'the logical exclusive BAR reservation belongs to B');
  const afterBar=f.advanceUntil(snapshot=>snapshot.characters[19].lastBarResult?.eventId===barB.eventId
    &&snapshot.characters[19].lastBarResult.state==='completed'
    &&snapshot.characters[19].action?.state==='resumed'&&snapshot.bar.occupantId===null);
  assert.equal(afterBar.bar.occupantId,null,'BAR slot is released after the action');

  const aBeforeExit={...viewer(afterBar,VIEWERS.a.providerUserId).position};
  const exitB=f.sendChat(VIEWERS.b,'EXIT');
  assert.equal(exitB.directorReceipt.accepted,true);
  const afterExit=f.advanceUntil(snapshot=>completedEntrance(snapshot,19,exitB.eventId,'out'));
  assert.equal(viewer(afterExit,VIEWERS.b.providerUserId)?.id,19,'EXIT retains B ownership until Reset');
  assert.deepEqual(viewer(afterExit,VIEWERS.a.providerUserId).position,aBeforeExit,'B EXIT does not move or remove A');

  const rejoinB=f.sendChat(VIEWERS.b,'JOIN');
  assert.equal(rejoinB.directorReceipt.accepted,true);
  const afterRejoin=f.advanceUntil(snapshot=>completedEntrance(snapshot,19,rejoinB.eventId));
  assert.equal(viewer(afterRejoin,VIEWERS.b.providerUserId)?.id,19,'B re-entry reuses the original slot');
  assert.equal(viewer(afterRejoin,VIEWERS.a.providerUserId)?.id,0);

  const beforeC=director.project();
  const rejectC=f.sendChat(VIEWERS.c,'JOIN');
  assert.equal(rejectC.gatewayReceipt.accepted,true,'the mock Gateway receives C');
  assert.deepEqual(rejectC.directorReceipt,{accepted:false,reason:'viewer-capacity-full',eventId:rejectC.eventId,sequence:null});
  assert.equal(viewer(director.project(),VIEWERS.c.providerUserId),null);
  const afterC=director.project();
  assert.deepEqual(viewer(afterC,VIEWERS.a.providerUserId).position,viewer(beforeC,VIEWERS.a.providerUserId).position);
  assert.deepEqual(viewer(afterC,VIEWERS.b.providerUserId).position,viewer(beforeC,VIEWERS.b.providerUserId).position);
  assert.equal(afterC.characters.filter(actor=>actor.user||actor.autonomy).length,20);
  assert.equal(afterC.entranceDoor.reservedBy,beforeC.entranceDoor.reservedBy);
  assert.equal(afterC.bar.occupantId,beforeC.bar.occupantId);
  assert.equal(afterC.pendingCount,beforeC.pendingCount);
  const duplicateC=f.gateway.emit({type:'chat',eventId:rejectC.eventId,timestampMs:9000,viewer:{...VIEWERS.c},text:'JOIN'});
  assert.equal(duplicateC.accepted,true);
  assert.equal(f.director.project().stats.duplicates,1,'capacity rejection remains terminal for the same event ID');
  assertPhysical(afterC,config);

  const reset=createFixture().director.project();
  assert.equal(reset.characters.filter(actor=>actor.autonomy||actor.user).length,18);
  assert.equal(reset.characters.filter(actor=>actor.user).length,0);
  assert.deepEqual(reset.viewerActorIds,[0,19]);
  assert.equal(reset.bar.occupantId,null);
  assert.equal(reset.entranceDoor.reservedBy,null);
});

test('two-viewer mode requires provider IDs and rejects invalid viewer-slot configuration', () => {
  const f=createFixture();
  const namelessIdentity=f.gateway.emit({type:'chat',eventId:'mock:06h:no-id',timestampMs:1,
    viewer:{providerUserId:null,displayName:'Viewer'},text:'JOIN'});
  assert.equal(namelessIdentity.accepted,true);
  assert.equal(f.director.project().stats.viewerIdRejected,1);
  assert.equal(f.director.project().characters.filter(actor=>actor.user||actor.autonomy).length,18);
  assert.equal(f.director.project().pendingCount,0);

  const config=createPhysicsStandingClubConfig(bar,{actorCount:18,balconyGuestsEnabled:false});
  const invalidDirector=new WorldDirector({barLayout:config.layout,actorCapacity:20});
  assert.throws(()=>invalidDirector.configureAutonomy({...config,viewerActorIds:[0,1]}),/separate from autonomous actors/);
});

test('07B opt-in 100-slot scenario preserves 98 NPCs through JOIN-first, safe EXIT turnover, stale-event rejection, and reset', () => {
  const f=createFixture({actorCount:98,actorCapacity:100,viewerActorIds:[0,99],requireViewerJoin:true,
    releaseViewerSlotsOnSafeExit:true});
  const {director,config}=f;
  const npcIds=snapshot=>snapshot.characters.filter(actor=>actor.autonomy).map(actor=>actor.id).sort((a,b)=>a-b);
  const roster=(snapshot,viewers)=>{
    assert.equal(snapshot.actorCapacity,100);
    assert.equal(snapshot.characters.filter(actor=>actor.user||actor.autonomy).length,98+viewers);
    assert.equal(snapshot.characters.filter(actor=>actor.user).length,viewers);
    assert.deepEqual(npcIds(snapshot),Array.from({length:98},(_,index)=>index+1),
      'viewer claims and releases never evict an NPC registration');
    assertPhysical(snapshot,config);
  };
  const baseline=director.project();
  assert.deepEqual(baseline.viewerActorIds,[0,99]);
  roster(baseline,0);

  const preJoinDance=f.sendChat(VIEWERS.a,'DANCE');
  const preJoinGift=f.sendGift(VIEWERS.b,'solo');
  for(const event of [preJoinDance,preJoinGift]){
    assert.equal(event.gatewayReceipt.accepted,true);
    assert.deepEqual(event.directorReceipt,{accepted:false,reason:'viewer-not-joined',eventId:event.eventId,sequence:null});
  }
  roster(director.project(),0);

  const joinA=f.sendChat(VIEWERS.a,'JOIN');
  assert.equal(joinA.directorReceipt.accepted,true);
  const afterA=f.advanceUntil(snapshot=>completedEntrance(snapshot,0,joinA.eventId),1800);
  assert.equal(viewer(afterA,VIEWERS.a.providerUserId)?.id,0);
  roster(afterA,1);

  const joinB=f.sendChat(VIEWERS.b,'JOIN');
  assert.equal(joinB.directorReceipt.accepted,true);
  const afterB=f.advanceUntil(snapshot=>completedEntrance(snapshot,99,joinB.eventId),1800);
  assert.equal(viewer(afterB,VIEWERS.a.providerUserId)?.id,0);
  assert.equal(viewer(afterB,VIEWERS.b.providerUserId)?.id,99);
  assert.notDeepEqual(viewer(afterB,VIEWERS.a.providerUserId).position,viewer(afterB,VIEWERS.b.providerUserId).position);
  roster(afterB,2);

  const danceA=f.sendChat(VIEWERS.a,'DANCE');
  const giftB=f.sendGift(VIEWERS.b,'solo');
  assert.equal(danceA.directorReceipt.accepted,true);
  assert.equal(giftB.directorReceipt.accepted,true);
  const activeGift=f.advanceUntil(snapshot=>snapshot.current?.source==='gift'&&snapshot.current.type==='solo'
    &&snapshot.current.actors.includes(99),1800);
  assert.ok(f.played.some(item=>item.eventId===giftB.eventId));
  assert.deepEqual(activeGift.current.actors,[99]);
  const afterGift=f.advanceUntil(snapshot=>snapshot.characters[99].specialUntil<=snapshot.sceneTime
    &&!(snapshot.current?.source==='gift'&&snapshot.current.actors.includes(99)),1800);
  roster(afterGift,2);
  const activeDance=f.advanceUntil(snapshot=>snapshot.current?.label==='DANCE'&&snapshot.current.actors.includes(0),1800);
  assert.ok(f.played.some(item=>item.eventId===danceA.eventId));
  assert.deepEqual(activeDance.current.actors,[0]);
  const afterDance=f.advanceUntil(snapshot=>snapshot.characters[0].specialUntil<=snapshot.sceneTime
    &&snapshot.current?.label!=='DANCE',1800);
  roster(afterDance,2);

  const commentA=f.sendChat(VIEWERS.a,'คืนนี้สนุกมาก');
  assert.equal(commentA.directorReceipt.accepted,true,'supported Thai comment is accepted as the existing log-only chat behavior');
  const afterComment=f.advanceUntil(snapshot=>f.played.some(item=>item.eventId===commentA.eventId),1800);
  assert.ok(afterComment.characters[0].identityKey===`id:${VIEWERS.a.providerUserId}`);
  roster(afterComment,2);

  const barB=f.sendChat(VIEWERS.b,'BAR');
  assert.equal(barB.directorReceipt.accepted,true);
  const atBar=f.advanceUntil(snapshot=>snapshot.bar.occupantId===99,1800);
  assert.equal(atBar.bar.occupantId,99);
  const afterBar=f.advanceUntil(snapshot=>snapshot.characters[99].lastBarResult?.eventId===barB.eventId
    &&snapshot.characters[99].lastBarResult.state==='completed'
    &&snapshot.characters[99].action?.state==='resumed'&&snapshot.bar.occupantId===null,1800);
  assert.equal(afterBar.bar.occupantId,null);
  roster(afterBar,2);

  const fullBefore=director.project();
  const joinCAtCapacity=f.sendChat(VIEWERS.c,'JOIN');
  assert.equal(joinCAtCapacity.gatewayReceipt.accepted,true);
  assert.deepEqual(joinCAtCapacity.directorReceipt,{accepted:false,reason:'viewer-capacity-full',eventId:joinCAtCapacity.eventId,sequence:null});
  assert.equal(viewer(director.project(),VIEWERS.c.providerUserId),null);
  roster(director.project(),2);
  assert.equal(director.project().characters[0].identityKey,fullBefore.characters[0].identityKey);
  assert.equal(director.project().characters[99].identityKey,fullBefore.characters[99].identityKey);

  const exitA=f.sendChat(VIEWERS.a,'EXIT');
  assert.equal(exitA.directorReceipt.accepted,true);
  const afterExitA=f.advanceUntil(snapshot=>snapshot.characters[0].identityKey===null
    &&snapshot.characters[0].lastEntranceResult?.eventId===exitA.eventId
    &&snapshot.characters[0].lastEntranceResult.slotReleased===true,2400);
  roster(afterExitA,1);
  assert.equal(viewer(afterExitA,VIEWERS.b.providerUserId)?.id,99);
  assert.equal(afterExitA.entranceDoor.reservedBy,null);
  assert.notEqual(afterExitA.bar.occupantId,99,'the completed B BAR lease is released before A EXIT completes');

  const joinC=f.sendChat(VIEWERS.c,'JOIN');
  assert.equal(joinC.directorReceipt.accepted,true);
  const afterC=f.advanceUntil(snapshot=>completedEntrance(snapshot,0,joinC.eventId),1800);
  assert.equal(viewer(afterC,VIEWERS.c.providerUserId)?.id,0);
  assert.equal(viewer(afterC,VIEWERS.b.providerUserId)?.id,99);
  roster(afterC,2);
  const staleA=f.sendChat(VIEWERS.a,'DANCE');
  assert.equal(staleA.directorReceipt.accepted,false);
  assert.equal(staleA.directorReceipt.reason,'viewer-exit-locked');
  assert.equal(staleA.directorReceipt.sequence,null);
  assert.equal(viewer(director.project(),VIEWERS.a.providerUserId),null);
  assert.equal(viewer(director.project(),VIEWERS.c.providerUserId)?.id,0,
    'A stale event cannot mutate or displace C after slot 0 reuse');

  const exitC=f.sendChat(VIEWERS.c,'EXIT');
  assert.equal(exitC.directorReceipt.accepted,true);
  const afterExitC=f.advanceUntil(snapshot=>snapshot.characters[0].identityKey===null
    &&snapshot.characters[0].lastEntranceResult?.eventId===exitC.eventId
    &&snapshot.characters[0].lastEntranceResult.slotReleased===true,2400);
  roster(afterExitC,1);
  const rejoinA=f.sendChat(VIEWERS.a,'JOIN');
  assert.equal(rejoinA.directorReceipt.accepted,true);
  const afterRejoinA=f.advanceUntil(snapshot=>completedEntrance(snapshot,0,rejoinA.eventId),1800);
  assert.equal(viewer(afterRejoinA,VIEWERS.a.providerUserId)?.id,0);
  assert.equal(viewer(afterRejoinA,VIEWERS.b.providerUserId)?.id,99);
  roster(afterRejoinA,2);
  const finalDance=f.sendChat(VIEWERS.a,'DANCE');
  assert.equal(finalDance.directorReceipt.accepted,true);
  const finalDanceActive=f.advanceUntil(snapshot=>snapshot.current?.label==='DANCE'
    &&snapshot.current.actors.includes(0)&&snapshot.current.who==='Viewer A',1800);
  assert.ok(f.played.some(item=>item.eventId===finalDance.eventId));
  assert.deepEqual(finalDanceActive.current.actors,[0]);
  assert.equal(finalDanceActive.characters[99].identityKey,`id:${VIEWERS.b.providerUserId}`);
  roster(finalDanceActive,2);

  // Preview Reset reconstructs the configured Director; a fresh fixture is the same deterministic baseline.
  const reset=createFixture({actorCount:98,actorCapacity:100,viewerActorIds:[0,99],requireViewerJoin:true,
    releaseViewerSlotsOnSafeExit:true}).director.project();
  roster(reset,0);
  assert.equal(reset.characters[0].identityKey,null);
  assert.equal(reset.characters[99].identityKey,null);
  assert.equal(reset.pendingCount,0);
  assert.equal(reset.bar.occupantId,null);
  assert.equal(reset.entranceDoor.reservedBy,null);
});

test('06J releases a viewer slot only after EXIT clearance, door safety, and all slot-bound work finish', () => {
  const f=createFixture({releaseViewerSlotsOnSafeExit:true}),{director,config}=f;
  assert.equal(config.releaseViewerSlotsOnSafeExit,true);
  assert.deepEqual(config.viewerExitClearTarget,{x:18,y:20});
  const joinA=f.sendChat(VIEWERS.a,'JOIN');
  f.advanceUntil(snapshot=>completedEntrance(snapshot,0,joinA.eventId));
  const joinB=f.sendChat(VIEWERS.b,'JOIN');
  f.advanceUntil(snapshot=>completedEntrance(snapshot,19,joinB.eventId));
  const afterJoins=director.project(),bBefore={...viewer(afterJoins,VIEWERS.b.providerUserId).position};
  assert.equal(afterJoins.characters.filter(actor=>actor.autonomy||actor.user).length,20);

  const queuedDances=Array.from({length:5},()=>f.sendChat(VIEWERS.a,'DANCE'));
  const exitA=f.sendChat(VIEWERS.a,'EXIT');
  assert.equal(exitA.directorReceipt.accepted,true);
  assert.ok(queuedDances.every(event=>event.directorReceipt.accepted));
  assert.equal(director.pending.filter(item=>item.viewerActorId===0).length,6,
    'five previously admitted actions and EXIT are pinned to A slot 0 at admission');

  let sawUnsafeOwned=true,sawSensorDuringExit=false,released=null;
  for(let tick=0;tick<1800;tick+=1){
    director.advance(0.1);
    const snapshot=director.project(),actor=snapshot.characters[0];
    assertPhysical(snapshot,config);
    const sensors=entranceSensorActorIds(snapshot,config);
    if(actor.user&&sensors.includes(0)){
      sawSensorDuringExit=true;
      sawUnsafeOwned=sawUnsafeOwned&&actor.identityKey===`id:${VIEWERS.a.providerUserId}`
        &&actor.lastEntranceResult?.slotReleased!==true
        &&snapshot.entranceDoor.reservedBy!==null;
    }
    if(actor.identityKey===null&&actor.lastEntranceResult?.eventId===exitA.eventId&&actor.lastEntranceResult.slotReleased){
      released=snapshot;break;
    }
  }
  assert.ok(sawSensorDuringExit,'the real entrance sensor observed A during EXIT');
  assert.ok(sawUnsafeOwned,'the viewer remains owned while the real door sensor/action is unsafe');
  assert.ok(released,'Director releases the slot only after all safety gates pass');
  const releasedActor=released.characters[0];
  assert.deepEqual(releasedActor.position,{x:18,y:20});
  assert.equal(releasedActor.user,null);
  assert.equal(releasedActor.identityKey,null);
  assert.equal(releasedActor.avatarRef,null);
  assert.equal(releasedActor.lastEntranceResult.state,'completed');
  assert.equal(releasedActor.action.state,'resumed');
  assert.equal(releasedActor.lastEntranceResult.slotReleased,true);
  assert.ok(releasedActor.lastEntranceResult.slotReleasedAt>=0);
  assert.equal(entranceSensorActorIds(released,config).includes(0),false);
  assert.equal(released.entranceDoor.occupantId, null);
  assert.equal(released.entranceDoor.reservedBy, null);
  assert.equal(released.bar.occupantId,null);
  assert.equal(released.characters.filter(actor=>actor.autonomy||actor.user).length,19);
  assert.equal(viewer(released,VIEWERS.b.providerUserId)?.id,19);
  assert.deepEqual(viewer(released,VIEWERS.b.providerUserId).position,bBefore);
  assert.equal(released.characters[19].identityKey,`id:${VIEWERS.b.providerUserId}`);
  assert.ok(queuedDances.every(event=>f.played.some(item=>item.eventId===event.eventId)),
    'all five actions admitted before EXIT are actually played before slot release');
  assert.ok(f.played.some(item=>item.eventId===exitA.eventId),'the accepted EXIT is actually played before release');

  const duplicateExit=f.gateway.emit({type:'chat',eventId:exitA.eventId,timestampMs:9999,viewer:{...VIEWERS.a},text:'EXIT'});
  assert.equal(duplicateExit.accepted,true);
  assert.equal(director.project().stats.duplicates,1,'duplicate EXIT delivery cannot claim or release a slot again');

  const clearDoor=f.advanceUntil(snapshot=>entranceSensorActorIds(snapshot,config).length===0
    &&snapshot.entranceDoor.reservedBy===null&&snapshot.entranceDoor.state==='CLOSED');
  assert.equal(clearDoor.characters[0].identityKey,null);
  const joinC=f.sendChat(VIEWERS.c,'JOIN');
  assert.equal(joinC.gatewayReceipt.accepted,true);
  assert.equal(joinC.directorReceipt.accepted,true,'C claims the safely released slot');
  const afterC=f.advanceUntil(snapshot=>completedEntrance(snapshot,0,joinC.eventId));
  assert.equal(viewer(afterC,VIEWERS.c.providerUserId)?.id,0);
  assert.equal(viewer(afterC,VIEWERS.b.providerUserId)?.id,19);
  assert.equal(afterC.characters.filter(actor=>actor.user||actor.autonomy).length,20);
  assert.equal(afterC.characters[0].lastEntranceResult.slotReleased,undefined,
    'a new owner cannot inherit A’s release receipt');

  const danceC=f.sendChat(VIEWERS.c,'DANCE');
  const currentDance=f.advanceUntil(snapshot=>snapshot.current?.eventId===danceC.eventId
    ||snapshot.current?.label==='DANCE'&&snapshot.current?.who===VIEWERS.c.displayName);
  assert.deepEqual(currentDance.current.actors,[0]);
  assert.equal(currentDance.characters[19].identityKey,`id:${VIEWERS.b.providerUserId}`);
  f.advanceUntil(snapshot=>snapshot.characters[0].specialUntil<=snapshot.sceneTime&&snapshot.current?.label!=='DANCE');
  const giftC=f.sendGift(VIEWERS.c,'solo');
  const activeGift=f.advanceUntil(snapshot=>snapshot.current?.source==='gift'&&snapshot.current?.type==='solo');
  assert.deepEqual(activeGift.current.actors,[0]);
  assert.equal(activeGift.current.who,VIEWERS.c.displayName);
  f.advanceUntil(snapshot=>snapshot.sceneTime>=snapshot.characters[0].specialUntil+0.1&&snapshot.current?.type!=='solo');

  const rejectAWhileFull=f.sendChat(VIEWERS.a,'JOIN');
  assert.equal(rejectAWhileFull.gatewayReceipt.accepted,true);
  assert.equal(rejectAWhileFull.directorReceipt.reason,'viewer-capacity-full');
  assert.equal(viewer(director.project(),VIEWERS.a.providerUserId),null);
  assert.equal(viewer(director.project(),VIEWERS.c.providerUserId)?.id,0);
  assert.equal(viewer(director.project(),VIEWERS.b.providerUserId)?.id,19);
  assert.equal(director.project().characters.filter(actor=>actor.autonomy||actor.user).length,20);

  const exitC=f.sendChat(VIEWERS.c,'EXIT');
  assert.equal(exitC.directorReceipt.accepted,true);
  const afterCExit=f.advanceUntil(snapshot=>snapshot.characters[0].identityKey===null
    &&snapshot.characters[0].lastEntranceResult?.eventId===exitC.eventId
    &&snapshot.characters[0].lastEntranceResult.slotReleased===true);
  assert.equal(afterCExit.characters.filter(actor=>actor.autonomy||actor.user).length,19);
  const joinAAgain=f.sendChat(VIEWERS.a,'JOIN');
  assert.equal(joinAAgain.directorReceipt.accepted,true);
  const afterAAgain=f.advanceUntil(snapshot=>completedEntrance(snapshot,0,joinAAgain.eventId));
  assert.equal(viewer(afterAAgain,VIEWERS.a.providerUserId)?.id,0,'A returns on a slot released by C');
  assert.equal(viewer(afterAAgain,VIEWERS.b.providerUserId)?.id,19);
  assert.equal(afterAAgain.characters.filter(actor=>actor.user||actor.autonomy).length,20);
  assertPhysical(afterAAgain,config);

  const barA=f.sendChat(VIEWERS.a,'BAR');
  assert.equal(barA.directorReceipt.accepted,true);
  const atBar=f.advanceUntil(snapshot=>snapshot.bar.occupantId===0);
  assert.equal(atBar.bar.occupantId,0);
  const afterBar=f.advanceUntil(snapshot=>snapshot.characters[0].lastBarResult?.eventId===barA.eventId
    &&snapshot.characters[0].lastBarResult.state==='completed'&&snapshot.bar.occupantId===null);
  assert.equal(afterBar.bar.occupantId,null,'BAR reservation is released after slot reuse too');
  assertPhysical(afterBar,config);

  const reset=createFixture({releaseViewerSlotsOnSafeExit:true}).director.project();
  assert.equal(reset.characters.filter(actor=>actor.autonomy||actor.user).length,18);
  assert.equal(reset.characters.filter(actor=>actor.user).length,0);
  assert.equal(reset.characters[0].identityKey,null);
  assert.equal(reset.characters[19].identityKey,null);
  assert.equal(reset.bar.occupantId,null);
  assert.equal(reset.entranceDoor.reservedBy,null);
});

test('06K safely turns over the viewer slot for three cycles without Reset', () => {
  const f=createFixture({releaseViewerSlotsOnSafeExit:true}),{director,config}=f;
  const joinA=f.sendChat(VIEWERS.a,'JOIN');
  f.advanceUntil(snapshot=>completedEntrance(snapshot,0,joinA.eventId));
  const joinB=f.sendChat(VIEWERS.b,'JOIN');
  f.advanceUntil(snapshot=>completedEntrance(snapshot,19,joinB.eventId));
  const waitDoorClear=()=>f.advanceUntil(snapshot=>snapshot.entranceDoor?.state==='CLOSED'
    &&entranceSensorActorIds(snapshot,config).length===0&&snapshot.entranceDoor?.reservedBy===null,1800);
  const waitReleased=(actorId,eventId)=>f.advanceUntil(snapshot=>snapshot.characters[actorId]?.identityKey===null
    &&snapshot.characters[actorId]?.lastEntranceResult?.eventId===eventId
    &&snapshot.characters[actorId]?.lastEntranceResult?.slotReleased===true,1800);
  waitDoorClear();
  const assertRejectedUntilReentry=(event,identity,ownedSlot=null)=>{
    assert.equal(event.gatewayReceipt.accepted,true);
    assert.equal(event.directorReceipt.accepted,false);
    assert.equal(event.directorReceipt.reason,'viewer-exit-locked');
    assert.equal(event.directorReceipt.sequence,null);
    if(ownedSlot===null)assert.equal(viewer(director.project(),identity.providerUserId),null,
      'a locked outside viewer cannot claim a free or replacement actor slot');
    else assert.equal(viewer(director.project(),identity.providerUserId)?.id,ownedSlot,
      'a locked viewer action does not move its existing slot ownership');
  };
  const playDance=(event,identity,slot)=>{
    const active=f.advanceUntil(snapshot=>snapshot.current?.label==='DANCE'
      &&snapshot.current?.who===identity.displayName&&snapshot.current?.actors?.includes(slot));
    assert.deepEqual(active.current.actors,[slot]);
    assert.equal(active.characters[slot].identityKey,`id:${identity.providerUserId}`);
    assert.ok(f.played.some(item=>item.eventId===event.eventId),'the accepted Director event reaches playback');
    return f.advanceUntil(snapshot=>snapshot.characters[slot].specialUntil<=snapshot.sceneTime
      &&snapshot.current?.label!=='DANCE',1800);
  };

  for(let cycle=1;cycle<=3;cycle+=1){
    const admittedBeforeExit=Array.from({length:5},()=>f.sendChat(VIEWERS.a,'DANCE'));
    const exitA=f.sendChat(VIEWERS.a,'EXIT');
    assert.ok(admittedBeforeExit.every(event=>event.directorReceipt.accepted),`cycle ${cycle}: pre-EXIT work is admitted`);
    assert.equal(exitA.directorReceipt.accepted,true,`cycle ${cycle}: EXIT is admitted`);
    assert.equal(director.pending.filter(item=>item.viewerActorId===0).length,6,
      `cycle ${cycle}: five pre-EXIT actions and EXIT remain bound to A slot 0`);
    const postExitA=f.sendChat(VIEWERS.a,'DANCE');
    assertRejectedUntilReentry(postExitA,VIEWERS.a,0);
    assert.equal(director.pending.filter(item=>item.viewerActorId===0).length,6,
      'post-EXIT work cannot extend the actor-owned queue');

    const afterAExit=waitReleased(0,exitA.eventId);
    assert.ok(admittedBeforeExit.every(event=>f.played.some(item=>item.eventId===event.eventId)),
      `cycle ${cycle}: all previously admitted A events play before release`);
    assert.ok(f.played.some(item=>item.eventId===exitA.eventId));
    assert.equal(afterAExit.characters.filter(actor=>actor.user||actor.autonomy).length,19);
    assert.equal(viewer(afterAExit,VIEWERS.b.providerUserId)?.id,19,'B keeps slot 19 through turnover');
    assertPhysical(afterAExit,config);
    waitDoorClear();

    const cJoin=f.sendChat(VIEWERS.c,'JOIN');
    assert.equal(cJoin.directorReceipt.accepted,true,`cycle ${cycle}: C can claim the safely released slot`);
    const afterCJoin=f.advanceUntil(snapshot=>completedEntrance(snapshot,0,cJoin.eventId),1800);
    assert.equal(viewer(afterCJoin,VIEWERS.c.providerUserId)?.id,0);
    assert.equal(viewer(afterCJoin,VIEWERS.b.providerUserId)?.id,19);
    assert.equal(afterCJoin.characters.filter(actor=>actor.user||actor.autonomy).length,20);
    assertPhysical(afterCJoin,config);
    waitDoorClear();

    const aJoinWhileSlotReused=f.sendChat(VIEWERS.a,'JOIN');
    assert.equal(aJoinWhileSlotReused.directorReceipt.accepted,false,
      'A cannot migrate its retained identity to a different free viewer slot');
    assert.equal(aJoinWhileSlotReused.directorReceipt.reason,'viewer-capacity-full');
    assert.equal(viewer(director.project(),VIEWERS.c.providerUserId)?.id,0,
      'a JOIN retry cannot overwrite C while C owns A’s former slot');
    assert.equal(viewer(director.project(),VIEWERS.b.providerUserId)?.id,19);

    const duplicateRejected=f.gateway.emit({type:'chat',eventId:postExitA.eventId,timestampMs:9000+cycle,
      viewer:{...VIEWERS.a},text:'DANCE'});
    assert.equal(duplicateRejected.accepted,true);
    assert.equal(director.project().stats.duplicates,cycle,
      'a rejected post-EXIT event id stays terminal across slot reuse');
    const staleA=f.sendChat(VIEWERS.a,'DANCE');
    assertRejectedUntilReentry(staleA,VIEWERS.a);
    const bBeforeCAction={identityKey:afterCJoin.characters[19].identityKey,
      position:{...afterCJoin.characters[19].position}};
    const cDance=f.sendChat(VIEWERS.c,'DANCE');
    assert.equal(cDance.directorReceipt.accepted,true);
    const afterCDance=playDance(cDance,VIEWERS.c,0);
    assert.equal(afterCDance.characters[19].identityKey,bBeforeCAction.identityKey);
    assert.deepEqual(afterCDance.characters[19].position,bBeforeCAction.position,
      'C action is isolated from B');
    assertPhysical(afterCDance,config);

    const exitC=f.sendChat(VIEWERS.c,'EXIT');
    assert.equal(exitC.directorReceipt.accepted,true);
    const afterCExit=waitReleased(0,exitC.eventId);
    const postExitC=f.sendChat(VIEWERS.c,'DANCE');
    assertRejectedUntilReentry(postExitC,VIEWERS.c);
    assert.equal(viewer(afterCExit,VIEWERS.b.providerUserId)?.id,19);
    assertPhysical(afterCExit,config);
    waitDoorClear();

    const rejoinA=f.sendChat(VIEWERS.a,'JOIN');
    assert.equal(rejoinA.directorReceipt.accepted,true,`cycle ${cycle}: A retries with its old identity`);
    const duringAReentry=f.sendChat(VIEWERS.a,'DANCE');
    assertRejectedUntilReentry(duringAReentry,VIEWERS.a,0);
    const afterARejoin=f.advanceUntil(snapshot=>completedEntrance(snapshot,0,rejoinA.eventId),1800);
    assert.equal(viewer(afterARejoin,VIEWERS.a.providerUserId)?.id,0,'A reuses slot 0');
    assert.equal(viewer(afterARejoin,VIEWERS.b.providerUserId)?.id,19);
    assert.equal(afterARejoin.characters.filter(actor=>actor.user||actor.autonomy).length,20);
    assertPhysical(afterARejoin,config);
    waitDoorClear();

    const aDance=f.sendChat(VIEWERS.a,'DANCE');
    assert.equal(aDance.directorReceipt.accepted,true,`cycle ${cycle}: admission resumes only after entry completes`);
    const afterADance=playDance(aDance,VIEWERS.a,0);
    assertPhysical(afterADance,config);
  }

  const resetFixture=createFixture({releaseViewerSlotsOnSafeExit:true});
  const reset=resetFixture.director.project();
  assert.equal(reset.characters.filter(actor=>actor.autonomy||actor.user).length,18);
  assert.equal(reset.characters.filter(actor=>actor.user).length,0);
  assert.equal(reset.characters[0].identityKey,null);
  assert.equal(reset.characters[19].identityKey,null);
  assert.equal(reset.entranceDoor.reservedBy,null);
  assert.equal(reset.bar.occupantId,null);
  const afterResetJoin=resetFixture.sendChat(VIEWERS.c,'JOIN');
  assert.equal(afterResetJoin.directorReceipt.accepted,true,'Reset clears prior exit locks');
});

test('06J safe slot release rejects a target that still intersects the entrance sensor', () => {
  assert.throws(()=>createPhysicsStandingClubConfig(bar,{
    actorCount:18,balconyGuestsEnabled:false,viewerActorIds:[0,19],requireViewerId:true,
    releaseViewerSlotsOnSafeExit:true,viewerExitClearTarget:{x:17,y:19},
  }),/exit-clear target/i);
});

test('06I concurrent pairs and six-event burst preserve queue order and route each Director action to its viewer slot', () => {
  const f=createFixture(), {director,config}=f;
  const joinA=f.sendChat(VIEWERS.a,'JOIN');
  f.advanceUntil(snapshot=>completedEntrance(snapshot,0,joinA.eventId));
  const joinB=f.sendChat(VIEWERS.b,'JOIN');
  f.advanceUntil(snapshot=>completedEntrance(snapshot,19,joinB.eventId));
  const initial=director.project();
  assert.equal(initial.characters.filter(actor=>actor.autonomy||actor.user).length,20);
  assert.equal(viewer(initial,VIEWERS.a.providerUserId)?.id,0);
  assert.equal(viewer(initial,VIEWERS.b.providerUserId)?.id,19);

  const startEvent=(eventId,slot,expectation)=>{
    let snapshot=null;
    for(let tick=0;tick<1200;tick+=1){
      const priorPlayCount=f.played.length;
      director.advance(0.1);
      snapshot=director.project();
      assertPhysical(snapshot,config);
      const newPlays=f.played.slice(priorPlayCount);
      if(newPlays.some(item=>item.eventId===eventId))break;
      snapshot=null;
    }
    assert.ok(snapshot,`${eventId} did not start before the deterministic tick limit`);
    assert.equal(f.played.filter(item=>item.eventId===eventId).length,1,`${eventId} starts once`);
    assert.deepEqual(snapshot.current?.actors,[slot],`${eventId} controls its reserved actor slot; current=${JSON.stringify(snapshot.current)} plays=${JSON.stringify(f.played)}`);
    assert.equal(snapshot.current?.who,slot===0?'Viewer A':'Viewer B');
    for(const [key,value] of Object.entries(expectation))assert.equal(snapshot.current?.[key],value,`${eventId} projects ${key}`);
    assertPhysical(snapshot,config);
    return snapshot;
  };

  // Two input pairs are admitted without advancing the simulation between sends.
  const danceA=f.sendChat(VIEWERS.a,'DANCE');
  const giftB=f.sendGift(VIEWERS.b,'solo');
  assert.equal(danceA.gatewayReceipt.accepted,true);assert.equal(danceA.directorReceipt.accepted,true);
  assert.equal(giftB.gatewayReceipt.accepted,true);assert.equal(giftB.directorReceipt.accepted,true);
  assert.notEqual(danceA.eventId,giftB.eventId);
  let queued=director.queueSnapshot().filter(item=>[danceA.eventId,giftB.eventId].includes(item.eventId));
  assert.deepEqual(queued.map(item=>item.eventId),[giftB.eventId,danceA.eventId],
    'Gift priority is applied before chat while preserving the existing queue contract');
  assert.equal(new Set(queued.map(item=>item.sequence)).size,2);
  startEvent(giftB.eventId,19,{source:'gift',type:'solo'});
  startEvent(danceA.eventId,0,{source:'chat',type:'dance',label:'DANCE'});
  const bAfterA=f.director.project().characters[19];
  assert.equal(bAfterA.identityKey,`id:${VIEWERS.b.providerUserId}`);

  const danceB=f.sendChat(VIEWERS.b,'DANCE');
  const commentA=f.sendChat(VIEWERS.a,'hello from A');
  assert.equal(danceB.directorReceipt.accepted,true);assert.equal(commentA.directorReceipt.accepted,true);
  queued=director.queueSnapshot().filter(item=>[danceB.eventId,commentA.eventId].includes(item.eventId));
  assert.deepEqual(queued.map(item=>item.eventId),[danceB.eventId,commentA.eventId],
    'equal-priority chat events retain admission sequence');
  startEvent(danceB.eventId,19,{source:'chat',type:'dance',label:'DANCE'});
  startEvent(commentA.eventId,0,{source:'chat',type:'chat',label:'CHAT'});

  const barA=f.sendChat(VIEWERS.a,'BAR');
  const barB=f.sendChat(VIEWERS.b,'BAR');
  assert.equal(barA.directorReceipt.accepted,true);assert.equal(barB.directorReceipt.accepted,true);
  assert.deepEqual(director.queueSnapshot().filter(item=>[barA.eventId,barB.eventId].includes(item.eventId)).map(item=>item.eventId),
    [barA.eventId,barB.eventId]);
  startEvent(barA.eventId,0,{source:'chat',type:'chat',label:'CHAT'});
  startEvent(barB.eventId,19,{source:'chat',type:'chat',label:'CHAT'});
  const barContended=f.advanceUntil(snapshot=>snapshot.characters[19].lastBarResult?.eventId===barB.eventId);
  assert.equal(barContended.characters[19].lastBarResult.state,'cancelled');
  assert.equal(barContended.characters[19].lastBarResult.reason,'occupied');
  assert.equal(barContended.bar.occupantId,0,'only A owns the exclusive bar slot');
  assertPhysical(barContended,config);
  f.advanceUntil(snapshot=>snapshot.characters[0].lastBarResult?.eventId===barA.eventId
    &&snapshot.characters[0].lastBarResult.state==='completed'&&snapshot.bar.occupantId===null);
  const retryB=f.sendChat(VIEWERS.b,'BAR');
  assert.equal(retryB.directorReceipt.accepted,true);
  startEvent(retryB.eventId,19,{source:'chat',type:'chat',label:'CHAT'});
  const retryComplete=f.advanceUntil(snapshot=>snapshot.characters[19].lastBarResult?.eventId===retryB.eventId
    &&snapshot.characters[19].lastBarResult.state==='completed'&&snapshot.bar.occupantId===null);
  assert.equal(retryComplete.characters[19].lastBarResult.state,'completed');

  // A six-event burst is intentionally small and exercises the unchanged queue.
  const burst=[
    f.sendChat(VIEWERS.a,'DANCE'),f.sendGift(VIEWERS.b,'solo'),
    f.sendChat(VIEWERS.b,'DANCE'),f.sendChat(VIEWERS.a,'burst comment A'),
    f.sendGift(VIEWERS.a,'solo'),f.sendChat(VIEWERS.b,'burst comment B'),
  ];
  assert.equal(burst.length,6);
  assert.ok(burst.every(item=>item.gatewayReceipt.accepted&&item.directorReceipt.accepted));
  assert.equal(new Set(burst.map(item=>item.eventId)).size,6);
  assert.equal(new Set(burst.map(item=>item.directorReceipt.sequence)).size,6);
  const burstQueue=director.queueSnapshot().filter(item=>burst.some(event=>event.eventId===item.eventId));
  assert.equal(burstQueue.length,6);
  const expectedOrder=[...burst].sort((left,right)=>{
    const l=burstQueue.find(item=>item.eventId===left.eventId),r=burstQueue.find(item=>item.eventId===right.eventId);
    return r.priority-l.priority||l.sequence-r.sequence;
  }).map(item=>item.eventId);
  assert.deepEqual(burstQueue.map(item=>item.eventId),expectedOrder,'burst ordering matches the existing priority/sequence policy');
  for(const eventId of expectedOrder){
    const event=burst.find(item=>item.eventId===eventId);
    const slot=eventId===burst[0].eventId||eventId===burst[3].eventId||eventId===burst[4].eventId?0:19;
    startEvent(eventId,slot,{});
  }
  f.advanceUntil(snapshot=>snapshot.sceneTime>=Math.max(snapshot.characters[0].speechUntil,snapshot.characters[19].speechUntil)+0.1);
  const drained=director.project();
  assert.equal(drained.pendingCount,0,'burst queue drains');
  assert.equal(f.played.filter(item=>burst.some(event=>event.eventId===item.eventId)).length,6);
  assert.equal(drained.stats.overflowRejected,0);
  assert.equal(drained.stats.displaced,0);
  assert.equal(drained.stats.duplicates,0);
  assert.equal(drained.bar.occupantId,null,'BAR reservation is released after both the contention and retry cases');
  assert.equal(drained.characters.filter(actor=>actor.autonomy||actor.user).length,20);
  assert.equal(viewer(drained,VIEWERS.a.providerUserId)?.id,0);
  assert.equal(viewer(drained,VIEWERS.b.providerUserId)?.id,19);
  assertPhysical(drained,config);
  assert.ok(retryComplete.sceneTime>0);
});
