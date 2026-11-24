import test from 'node:test';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WorldDirector } from '../../../public/src/world-director.mjs';
import { createSlidingDoorPanels, createWorldPhysics, sweptCircleClear, sweptCircleClearAgainstSolids } from '../../../public/src/world-physics.mjs';
import { createPhysicsStandingClubConfig } from './physics-config.mjs';

const registration=JSON.parse(readFileSync(new URL('../../asset-registration-02/asset-manifest.json',import.meta.url),'utf8'));
const SNAPSHOT_SECONDS=30;
const FULL_CROWD_SECONDS=60;
const DELTA=0.1;
const SEEDS=Object.freeze({5:0x105,20:0x120,50:0x150,100:0x199});
const activityTargetSpacing=process.env.NCC_FLOW_ACTIVITY_TARGET_SPACING===undefined?0.62:Number(process.env.NCC_FLOW_ACTIVITY_TARGET_SPACING);
const flowProfile=process.env.NCC_FLOW_PROFILE||'default';
const mission=process.env.NCC_FLOW_MISSION||'04D-ACTOR-PASSTHROUGH-STATIC-SOLIDS-03';
const balconyGuestsEnabled=process.env.NCC_FLOW_BALCONY_GUESTS_ENABLED===undefined
  ?true:process.env.NCC_FLOW_BALCONY_GUESTS_ENABLED==='true';
if(!Number.isFinite(activityTargetSpacing)||activityTargetSpacing<0.5||activityTargetSpacing>1)throw new RangeError('NCC_FLOW_ACTIVITY_TARGET_SPACING must be between 0.5 and 1');
const startingZoneShares=process.env.NCC_FLOW_START_SHARES?JSON.parse(process.env.NCC_FLOW_START_SHARES):null;
const repoRoot=resolve(dirname(fileURLToPath(import.meta.url)),'../../..');
const identityPaths=Object.freeze([
  'experiments/standing-club-100-physics-entrance-04/preview/capacity-g3.test.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/static-balcony-baseline.test.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/physics-config.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/club-space-roles.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/scene-support.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/scene-solid-manifest.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/scene.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/index.html',
  'experiments/asset-registration-02/asset-manifest.json',
  'experiments/full-environment-asset-rebuild-01/asset-manifest.json',
  'experiments/full-environment-asset-rebuild-01/assets/architecture-layer.png',
  'public/src/world-director.mjs',
  'public/src/world-physics.mjs',
  'public/src/bar-layout.mjs',
]);
const sourceHashes=identityPaths.map(id=>({id,sha256:createHash('sha256').update(readFileSync(resolve(repoRoot,id))).digest('hex')}))
  .sort((left,right)=>left.id<right.id?-1:left.id>right.id?1:0);
const sourceRevision=`local-${createHash('sha256').update(sourceHashes.map(({id,sha256})=>`${id}\0${sha256}`).join('\n')).digest('hex')}`;
const sourceIdentity=Object.freeze({mission,gitHead:execFileSync('git',['rev-parse','HEAD'],{cwd:repoRoot,encoding:'utf8'}).trim(),
  branch:execFileSync('git',['branch','--show-current'],{cwd:repoRoot,encoding:'utf8'}).trim(),workingTree:'dirty local snapshot; no commit',
  generatedAt:new Date().toISOString(),sourceRevision,hashes:sourceHashes,
  revisionFormula:'SHA-256 of ordinally ordered relative path NUL SHA-256 pairs, LF-separated'});
const createCapacityConfig=(actorCount,overrides={})=>createPhysicsStandingClubConfig(registration.objects.bar,
  {actorCount,activityTargetSpacing,startingZoneShares,balconyGuestsEnabled,...overrides});

function seededRandom(seed){
  let state=seed>>>0;
  return()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return(state>>>0)/0x100000000;};
}
function quantile(values,p){
  const sorted=[...values].sort((a,b)=>a-b);
  return sorted[Math.min(sorted.length-1,Math.floor((sorted.length-1)*p))]||0;
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

test('registered activity targets respect actor spacing and preserve each club zone plus the standing bar',()=>{
  const barRegistration=JSON.parse(readFileSync(new URL('../../asset-registration-02/asset-manifest.json',import.meta.url),'utf8'));
  const config=createCapacityConfig(99);
  const barActivities=config.activities.filter(activity=>activity.kind==='bar');
  assert.equal(barActivities.length,1,'the original single-slot bar remains registered once');
  assert.deepEqual(barActivities[0].target,config.layout.approach,'the standing bar anchor remains the registered interaction point');
  for(let left=0;left<config.activities.length;left+=1)for(let right=left+1;right<config.activities.length;right+=1){
    const a=config.activities[left],b=config.activities[right];
    assert.ok(distance(a.target,b.target)>=config.activityTargetSpacing-1e-5,`activity targets ${a.id}/${b.id} violate their configured target spacing`);
  }
  for(const actor of config.actors){
    assert.ok(distance(actor.start,barActivities[0].target)>=0.95-1e-5,`actor ${actor.id} starts inside the clear standing-bar approach lane`);
  }
  for(const zone of config.stagingZones){
    assert.ok(zone.targetCount>0,`${zone.id} retains reachable activity targets`);
    assert.ok(zone.startCount>0,`${zone.id} retains its assigned physical crowd group`);
  }
  assert.ok(config.activities.some(activity=>activity.kind==='social'),'standing cocktail-table social activity remains available');
});

test('5/20/50/100 actor scenes allow actor pass-through and preserve solid-world capacity invariants',async t=>{
  const results=[];
  for(const targetPopulation of [5,20,50,100]){
    const simulationSeconds=targetPopulation===100?FULL_CROWD_SECONDS:SNAPSHOT_SECONDS;
    const hasViewer=targetPopulation>5;
    const npcCount=targetPopulation-(hasViewer?1:0);
    const config=createCapacityConfig(npcCount);
    const formerBalconySlotActors=config.actors.filter(actor=>actor.id>=5&&actor.id<=12).map(actor=>({
      id:actor.id,role:actor.role,position:{...actor.start},supportedSurface:config.groundSupportAt(actor.start,config.worldPhysics.actorRadius)?.surfaceId||null,
      hasNormalActivities:Array.isArray(actor.activityIds)&&actor.activityIds.length>0,
    }));
    const balconyRoleAudit={balconyGuestsEnabled,liveBalconyRoleCount:config.actors.filter(actor=>actor.role==='balcony-guest').length,
      balconyRoleZoneActorCount:config.roleZones.filter(zone=>zone.id.includes('balcony')).reduce((sum,zone)=>sum+(zone.actorCount||0),0),
      formerBalconySlotActors};
    if(!balconyGuestsEnabled){
      assert.equal(balconyRoleAudit.liveBalconyRoleCount,0,`${targetPopulation}: static balcony policy has no balcony-role actors`);
      assert.equal(balconyRoleAudit.balconyRoleZoneActorCount,0,`${targetPopulation}: static balcony policy has no balcony-zone assignments`);
      for(const actor of formerBalconySlotActors){
        assert.notEqual(actor.role,'balcony-guest',`${targetPopulation}: former balcony actor ${actor.id} is a floor role`);
        assert.equal(actor.supportedSurface,'main-club-floor',`${targetPopulation}: former balcony actor ${actor.id} has main-floor support`);
        assert.equal(actor.hasNormalActivities,true,`${targetPopulation}: former balcony actor ${actor.id} has ordinary destinations`);
      }
    }
    assert.equal(config.actorContact,'soft','the standing-club scene uses owner-approved actor pass-through');
    const director=new WorldDirector({random:seededRandom(SEEDS[targetPopulation]),barLayout:config.layout,actorCapacity:Math.max(targetPopulation,npcCount+1)});
    director.configureAutonomy(config);
    director.start();
    for(const actor of director.characters.filter(character=>character.autonomy))actor.autonomy.remaining=1000;
    const world=createWorldPhysics(config.layout,config.worldPhysics);
    const initialRadius=Math.max(config.worldPhysics.actorRadius,config.minimumSpacing/2);
    for(const actor of config.actors){
      assert.equal(sweptCircleClear(world,actor.start,actor.start,initialRadius),true,`actor ${actor.id} starts clear of every static collider`);
      assert.equal(sweptCircleClearAgainstSolids(actor.start,actor.start,initialRadius,createSlidingDoorPanels(config.entranceDoor,0)),true,`actor ${actor.id} starts clear of the closed leaves`);
    }
    // The seeded NPC enters first and vacates the one-person outside approach;
    // this is a real Director reservation/action, not a renderer teleport.
    const entrantStart={...director.characters[3].position};
    const movedDistance=new Map();
    const movedIds=new Set();
    director.characters[3].autonomy.remaining=0;
    assert.equal(director.requestEntrance(3,'in',`npc:capacity-${targetPopulation}`).accepted,true);
    const observedDoorStates=new Set([director.project().entranceDoor.state]);
    let clearOutside=false;
    for(let tick=0;tick<400;tick+=1){
      director.advance(DELTA);
      observedDoorStates.add(director.project().entranceDoor.state);
      const npc=director.characters[3];
      const sensorClearance=config.entranceDoor.triggerRadius+config.worldPhysics.actorRadius;
      if(npc.action?.state==='resumed'&&npc.lastEntranceResult?.state==='completed'
        &&distance(npc.position,config.entranceDoor.center)>sensorClearance){clearOutside=true;break;}
    }
    assert.equal(clearOutside,true,`${targetPopulation} population NPC clears the shared entrance approach`);
    const entranceTravel=distance(entrantStart,director.characters[3].position);
    if(entranceTravel>1e-5){movedDistance.set(3,entranceTravel);movedIds.add(3);}
    for(const actor of director.characters.filter(character=>character.autonomy&&!config.guardActorIds.includes(character.id)&&character.id!==3)){
      actor.autonomy.remaining=0;actor.autonomy.cooldownRemaining=0;
    }

    if(hasViewer){
      assert.equal(director.ingest({type:'chat',eventId:`mock:capacity-join-${targetPopulation}`,timestampMs:1,
        viewer:{providerUserId:`capacity-viewer-${targetPopulation}`,displayName:'Capacity Viewer',avatarRef:'assets/mock-portrait-v1.png'},text:'JOIN'}).accepted,true);
    }

    const frameMs=[];
    let collisionViolations=0,minimumPairDistance=Infinity,minimumSolidClearance=Infinity,firstViolation=null;
    let viewerCompleted=!hasViewer;
    let seenViewerStates=new Set();
    const ordinaryWalkCompletionIds=new Set(),dancingActorIds=new Set(),activityTransitions=new Map();
    const activityById=new Map(config.activities.map(activity=>[activity.id,activity]));
    const measuredZones=[...config.stagingZones,...config.roleZones.filter(zone=>!config.stagingZones.some(item=>item.id===zone.id))];
    const zoneActorSeconds=Object.fromEntries(measuredZones.map(zone=>[zone.id,0]));
    const zoneStateActorSeconds=Object.fromEntries(measuredZones.map(zone=>[zone.id,{}]));
    const activityStartsByZoneKind={},walkersByDestinationZone=new Map();
    let blockedActorSeconds=0,ticksWithBlockedActors=0,ticksWithFivePlusBlockedActors=0,barInteractionActorSeconds=0;
    const completedBarEventIds=new Set(),cancelledBarEventIds=new Map();
    let activeBarOwner=null,activeBarReservationSeconds=0,maximumBarReservationSeconds=0;
    let closePairSamples=0,peakClosePairs=0,expectedActorOverlapPairSamples=0,viewerOverlapPairSamples=0,groundingViolations=0;
    const directorMotionTrace=[],directorTraceStartedAt=new Date().toISOString();
    const steps=Math.round(simulationSeconds/DELTA);
    for(let tick=0;tick<steps;tick+=1){
      const before=director.characters.map(character=>({id:character.id,position:{...character.position},active:Boolean(character.autonomy||character.user),
        autonomyState:character.autonomy?.state||null,activityId:character.autonomy?.activityId||null}));
      const started=performance.now();
      director.advance(DELTA);
      frameMs.push(performance.now()-started);
      const after=director.characters.filter(character=>character.autonomy||character.user);
      const snapshot=director.project();
      let blockedActorsThisTick=0;
      for(const actor of after){
        if(!actor.autonomy)continue;
        const zoneId=config.zoneAtWorldPoint(actor.position),state=actor.autonomy.state;
        zoneActorSeconds[zoneId]+=DELTA;
        zoneStateActorSeconds[zoneId][state]=(zoneStateActorSeconds[zoneId][state]||0)+DELTA;
        if(actor.action?.objectId==='bar'&&actor.action.state==='interacting')barInteractionActorSeconds+=DELTA;
        if(actor.autonomy.blockedFor>1e-9){blockedActorsThisTick+=1;blockedActorSeconds+=DELTA;}
        const previous=before.find(item=>item.id===actor.id);
        if(previous&&previous.activityId!==actor.autonomy.activityId&&actor.autonomy.activityId){
          const activity=activityById.get(actor.autonomy.activityId);
          if(activity){const key=`${activity.zoneId}:${activity.kind}`;activityStartsByZoneKind[key]=(activityStartsByZoneKind[key]||0)+1;}
        }
      }
      if(blockedActorsThisTick>0)ticksWithBlockedActors+=DELTA;
      if(blockedActorsThisTick>=5)ticksWithFivePlusBlockedActors+=DELTA;
      observedDoorStates.add(snapshot.entranceDoor.state);
      const barOwner=snapshot.bar.occupantId;
      if(barOwner===null){activeBarOwner=null;activeBarReservationSeconds=0;}
      else{
        if(barOwner!==activeBarOwner){activeBarOwner=barOwner;activeBarReservationSeconds=0;}
        activeBarReservationSeconds+=DELTA;
        maximumBarReservationSeconds=Math.max(maximumBarReservationSeconds,activeBarReservationSeconds);
        const reservedActor=snapshot.characters.find(character=>character.id===barOwner),barAction=reservedActor?.action;
        if(barAction?.state==='navigating')assert.ok((barAction.noProgressSeconds||0)<6+DELTA,`${targetPopulation}: bar actor ${barOwner} must release a stalled route within six seconds`);
        if(barAction?.state==='waiting')assert.ok((barAction.waitElapsed||0)<30+DELTA,`${targetPopulation}: bar actor ${barOwner} must release an unreachable crowded route within thirty seconds`);
      }
      for(const character of snapshot.characters){
        if(character.lastBarResult?.state==='completed'&&character.lastBarResult.eventId)completedBarEventIds.add(character.lastBarResult.eventId);
        if(character.lastBarResult?.state==='cancelled'&&character.lastBarResult.eventId&&!cancelledBarEventIds.has(character.lastBarResult.eventId))
          cancelledBarEventIds.set(character.lastBarResult.eventId,character.lastBarResult.reason||'unspecified');
      }
      const panels=createSlidingDoorPanels(config.entranceDoor,snapshot.entranceDoor.openFraction);
      for(const actor of after){
        const previous=before.find(item=>item.id===actor.id);
        if(!previous?.active)continue;
        const pathLength=distance(previous.position,actor.position);
        movedDistance.set(actor.id,(movedDistance.get(actor.id)||0)+pathLength);
        if(pathLength>1e-5)movedIds.add(actor.id);
        if(actor.autonomy){
          if(actor.autonomy.state==='dancing')dancingActorIds.add(actor.id);
          if(previous.autonomyState!==actor.autonomy.state||previous.activityId!==actor.autonomy.activityId)
            activityTransitions.set(actor.id,(activityTransitions.get(actor.id)||0)+1);
          const registration=config.actors.find(item=>item.id===actor.id);
          const ordinary=registration&&!config.guardActorIds.includes(actor.id)&&registration.role!=='entry-guest';
          if(ordinary&&previous.autonomyState==='navigating'&&actor.autonomy.state!=='navigating'
            &&(movedDistance.get(actor.id)||0)>=2){
            ordinaryWalkCompletionIds.add(actor.id);
            const destinationZone=activityById.get(previous.activityId)?.zoneId;
            if(destinationZone){if(!walkersByDestinationZone.has(destinationZone))walkersByDestinationZone.set(destinationZone,new Set());walkersByDestinationZone.get(destinationZone).add(actor.id);}
          }
        }
        const actorRadius=Math.max(config.worldPhysics.actorRadius,config.minimumSpacing/2);
        const radius=actor.user?config.worldPhysics.viewerRadius:actorRadius;
        const staticClear=sweptCircleClear(world,previous.position,actor.position,radius);
        const panelClear=sweptCircleClearAgainstSolids(previous.position,actor.position,radius,panels);
        if(!staticClear||!panelClear){collisionViolations+=1;firstViolation ||= {kind:'static-or-panel',actorId:actor.id,from:previous.position,to:actor.position,openFraction:snapshot.entranceDoor.openFraction,state:snapshot.entranceDoor.state,staticClear,panelClear};}
        if(staticClear)minimumSolidClearance=Math.min(minimumSolidClearance,minimumClearance(world,actor.position,radius));
        const supportClear=config.groundSupportSweepClear(previous.position,actor.position,radius)
          &&config.groundSupportAt(actor.position,radius)!==null;
        if(!supportClear)groundingViolations+=1;
        assert.equal(supportClear,true,`${targetPopulation}: actor ${actor.id} remains fully supported on the floor`);
      }
      let closePairs=0;
      let expectedActorOverlaps=0;
      for(let left=0;left<after.length;left+=1)for(let right=left+1;right<after.length;right+=1){
        const separation=distance(after[left].position,after[right].position);
        minimumPairDistance=Math.min(minimumPairDistance,separation);
        if(separation<1)closePairs+=1;
        if(separation<config.minimumSpacing-1e-5){
          expectedActorOverlaps+=1;
          if(after[left].user||after[right].user)viewerOverlapPairSamples+=1;
        }
      }
      expectedActorOverlapPairSamples+=expectedActorOverlaps;
      closePairSamples+=closePairs;peakClosePairs=Math.max(peakClosePairs,closePairs);
      if(targetPopulation===100&&process.env.NCC_FLOW_TRACE_PATH){
        const zoneCounts={},stateCounts={};
        const actors=after.map(actor=>{
          const zoneId=config.zoneAtWorldPoint(actor.position),state=actor.autonomy?.state||actor.action?.state||'normal';
          zoneCounts[zoneId]=(zoneCounts[zoneId]||0)+1;stateCounts[state]=(stateCounts[state]||0)+1;
          const radius=actor.user?config.worldPhysics.viewerRadius:Math.max(config.worldPhysics.actorRadius,config.minimumSpacing/2),support=config.groundSupportAt(actor.position,radius);
          return {id:actor.id,identity:actor.identityKey||`npc:${actor.id}`,position:{...actor.position},zoneId,state,
            role:actor.autonomy?.role||'viewer',groupId:actor.autonomy?.groupId||null,activityId:actor.autonomy?.activityId||null,
            activityKind:actor.autonomy?.activityKind||null,blockedFor:Number((actor.autonomy?.blockedFor||0).toFixed(3)),
            grounded:Boolean(support),supportSurfaceId:support?.surfaceId||null};
        });
        const diagFields=['routeSearchAttempts','activitySelectionRouteFailures','autonomyReplanRouteFailures','barRequestRouteFailures',
          'barRetryRouteFailures','reservedDestinationSkips','movementBlockAttempts','movementBlockEpisodes','movementBlockedByActor','blockedRouteSeconds'];
        const physicalNpcs=director.characters.filter(actor=>actor.autonomy);
        const diagnostics=Object.fromEntries(diagFields.map(field=>[field,Number(physicalNpcs
          .reduce((sum,actor)=>sum+(actor.autonomy.diagnostics?.[field]||0),0).toFixed(3))]));
        directorMotionTrace.push({simulationSeconds:Number(((tick+1)*DELTA).toFixed(1)),actorCount:after.length,zoneCounts,stateCounts,
          closeActorPairsWithinOneWorldUnit:closePairs,expectedActorOverlapPairs:expectedActorOverlaps,blockedActors:actors.filter(actor=>actor.blockedFor>0),collisionViolations,
          groundingViolations,diagnostics,actors});
      }
      const viewer=after.find(actor=>actor.identityKey===`id:capacity-viewer-${targetPopulation}`);
      if(viewer){
        seenViewerStates.add(viewer.action?.state||'normal');
        if(viewer.lastEntranceResult?.state==='completed'&&viewer.action?.state==='resumed')viewerCompleted=true;
      }
      assert.equal(collisionViolations,0,`${targetPopulation}: no swept static or moving-door collision ${JSON.stringify(firstViolation)}`);
      assert.ok(after.length<=100,`${targetPopulation}: the physical instance count stays within 100`);
      if(tick%50===0)await new Promise(resolve=>setImmediate(resolve));
    }
    const active=director.project().characters.filter(character=>character.autonomy||character.user);
    const guards=active.filter(actor=>config.guardActorIds.includes(actor.id));
    assert.equal(active.length,targetPopulation,`${targetPopulation}: configured active physical count`);
    assert.equal(guards.length,2,'two physical standing bouncers remain registered');
    assert.ok(guards.every(guard=>guard.autonomy?.state==='guarding'),'both entrance guards retain their Director role');
    assert.equal(new Set(active.map(actor=>actor.identityKey||`npc:${actor.id}`)).size,targetPopulation,'every physical instance has a unique stable identity');
    if(hasViewer){
      assert.equal(viewerCompleted,true,'mock JOIN completes the same entrance action');
      assert.ok(seenViewerStates.has('requested')||seenViewerStates.has('navigating')||seenViewerStates.has('waiting')||seenViewerStates.has('resumed'));
    }
    const minimumMovers=Math.min(3,Math.max(1,npcCount-3));
    assert.ok(movedIds.size>=minimumMovers,`${targetPopulation}: autonomous cast has real movement (${movedIds.size}/${minimumMovers})`);
    assert.equal(groundingViolations,0,`${targetPopulation}: zero full-footprint support violations`);
    if(targetPopulation===100){
      assert.ok(ordinaryWalkCompletionIds.size>=20,`100 actors: at least 20 ordinary NPCs finish meaningful walks (got ${ordinaryWalkCompletionIds.size})`);
      assert.ok(dancingActorIds.size>=20,`100 actors: active dancing remains present (got ${dancingActorIds.size})`);
      assert.ok(completedBarEventIds.size>=1,'100 actors: at least one autonomous standing-bar visit completes through the shared reservation');
    }
    const noMovement=active.filter(actor=>!movedIds.has(actor.id)).map(actor=>actor.id);
    const autonomyActors=active.filter(actor=>actor.autonomy);
    const diagnosticFields=['activityChoiceCalls','pathRequests','pathFailures','crowdBlockedPaths','staticallyUnreachablePaths',
      'reservedDestinationSkips','barReservationSkips','noActivityAvailableCycles','navigationRequests','activityStarts','activityCompletions',
      'activityAbandons','routeReplans','routeReplanFailures','recoveredNavigationRequests','routeInvariantRecoveries',
      'routeSearchAttempts','activitySelectionRouteSearches','autonomyReplanRouteSearches','barRequestRouteSearches','barRetryRouteSearches',
      'activitySelectionRouteSuccesses','activitySelectionRouteFailures','autonomyReplanRouteSuccesses','autonomyReplanRouteFailures',
      'barRequestRouteSuccesses','barRequestRouteFailures','barRetryRouteSuccesses','barRetryRouteFailures',
      'routeSearchExpandedNodes','routeSearchElapsedMs','movementProposals','movementBlockAttempts','movementBlockEpisodes',
      'duplicateNoProgressReplans','replanCooldownSkips','movementBlockedByActor','movementBlockedBySolid','movementBlockedByDoor','schedulerWaitSeconds',
      'cooldownSeconds','navigatingSeconds','dancingSeconds','socializingSeconds','watchingSeconds','reactingSeconds',
      'reservationWaitSeconds','blockedRouteSeconds','maximumBlockedForSeconds','pathRetryCooldownSeconds','failedSelectionCycles'];
    const diagnostics=Object.fromEntries(diagnosticFields.map(field=>[field,Number(autonomyActors.reduce((sum,actor)=>sum+(actor.autonomy.diagnostics?.[field]||0),0).toFixed(3))]));
    assert.equal(diagnostics.movementBlockedByActor,0,`${targetPopulation}: no actor pair obstructed movement`);
    const routeSearchFailures=diagnostics.activitySelectionRouteFailures+diagnostics.autonomyReplanRouteFailures
      +diagnostics.barRequestRouteFailures+diagnostics.barRetryRouteFailures;
    const activityMinimumSeparation=config.activities.reduce((minimum,activity,index)=>{
      for(let other=index+1;other<config.activities.length;other+=1){
        const next=config.activities[other],separation=distance(activity.target,next.target);
        if(separation>1e-6)minimum=Math.min(minimum,separation);
      }
      return minimum;
    },Infinity);
    const finalStateCounts=Object.fromEntries([...new Set(autonomyActors.map(actor=>actor.autonomy.state))]
      .map(state=>[state,autonomyActors.filter(actor=>actor.autonomy.state===state).length]));
    const roleCounts=Object.fromEntries([...new Set(autonomyActors.map(actor=>actor.autonomy.role))]
      .map(role=>[role,autonomyActors.filter(actor=>actor.autonomy.role===role).length]));
    results.push({
      provenance:{mission,sourceRevision,gitHead:sourceIdentity.gitHead,sourceInputFileCount:sourceIdentity.hashes.length,
        targetPhysicalActors:targetPopulation,npcActors:npcCount,viewerActors:hasViewer?1:0,seed:SEEDS[targetPopulation],
        simulationSeconds,deltaSeconds:DELTA,flowProfile,activityTargetSpacing,startingZoneShares:startingZoneShares||'default-current',balconyGuestsEnabled},
      targetPhysicalActors:targetPopulation,npcActors:npcCount,viewerActors:hasViewer?1:0,activeActors:active.length,
      movedActors:movedIds.size,movedDistanceWorldUnits:Number([...movedDistance.values()].reduce((sum,value)=>sum+value,0).toFixed(3)),
      ordinaryNPCsCompletedMeaningfulWalks:ordinaryWalkCompletionIds.size,ordinaryNPCIdsCompletedMeaningfulWalks:[...ordinaryWalkCompletionIds].sort((a,b)=>a-b),
      autonomousBarInteractionsCompleted:completedBarEventIds.size,barRequestsCancelled:cancelledBarEventIds.size,
      barCancellationReasons:Object.fromEntries([...cancelledBarEventIds.values()].reduce((counts,reason)=>counts.set(reason,(counts.get(reason)||0)+1),new Map())),
      maximumBarReservationSeconds:Number(maximumBarReservationSeconds.toFixed(3)),
      uniqueNPCsSeenDancing:dancingActorIds.size,activityTransitionsByActor:Object.fromEntries([...activityTransitions].sort((a,b)=>a[0]-b[0])),
      roleCounts:{...roleCounts,'balcony-guest':roleCounts['balcony-guest']||0},finalAutonomyStateCounts:finalStateCounts,diagnostics,balconyRoleAudit,
      normalized:{movementBlockRate:diagnostics.movementProposals?Number((diagnostics.movementBlockAttempts/diagnostics.movementProposals).toFixed(6)):0,
        blockedEpisodesPerThousandProposals:diagnostics.movementProposals?Number((1000*diagnostics.movementBlockEpisodes/diagnostics.movementProposals).toFixed(3)):0,
        routeSearchesPerActivityChoice:diagnostics.activityChoiceCalls?Number((diagnostics.routeSearchAttempts/diagnostics.activityChoiceCalls).toFixed(3)):0,
        routeSearchFailureRate:diagnostics.routeSearchAttempts?Number((routeSearchFailures/diagnostics.routeSearchAttempts).toFixed(6)):0,
        routeSearchFailures,actorBlockedSearches:diagnostics.activitySelectionRouteFailures+diagnostics.autonomyReplanRouteFailures,
        barBlockedSearches:diagnostics.barRequestRouteFailures+diagnostics.barRetryRouteFailures,
        duplicateNoProgressReplansPerReplan:diagnostics.routeReplans?Number((diagnostics.duplicateNoProgressReplans/diagnostics.routeReplans).toFixed(6)):0},
      activityTargets:{count:config.activities.length,minimumPairDistanceWorldUnits:Number.isFinite(activityMinimumSeparation)?Number(activityMinimumSeparation.toFixed(4)):null,
        byZone:Object.fromEntries(config.stagingZones.map(zone=>[zone.id,zone.targetCount]))},
      zoneDistribution:{actorSeconds:Object.fromEntries(Object.entries(zoneActorSeconds).map(([zone,seconds])=>[zone,Number(seconds.toFixed(2))])),
        stateActorSeconds:Object.fromEntries(Object.entries(zoneStateActorSeconds).map(([zone,counts])=>[zone,Object.fromEntries(Object.entries(counts).map(([state,seconds])=>[state,Number(seconds.toFixed(2))]))])),
        activityStartsByZoneKind,meaningfulWalkersByDestinationZone:Object.fromEntries([...walkersByDestinationZone].map(([zone,ids])=>[zone,ids.size])),
        barInteractionActorSeconds:Number(barInteractionActorSeconds.toFixed(2)),blockedActorSeconds:Number(blockedActorSeconds.toFixed(2)),
        ticksWithBlockedActorsSeconds:Number(ticksWithBlockedActors.toFixed(2)),ticksWithFivePlusBlockedActorsSeconds:Number(ticksWithFivePlusBlockedActors.toFixed(2)),
        closeActorPairSecondsWithinOneWorldUnit:Number((closePairSamples*DELTA).toFixed(2))},
      congestion:{meanActorPairsWithinOneWorldUnit:Number((closePairSamples/steps).toFixed(3)),peakActorPairsWithinOneWorldUnit:peakClosePairs},
      actorContact:{policy:config.actorContact,expectedOverlapPairSamples:expectedActorOverlapPairSamples,viewerOverlapPairSamples},
      groundingViolations,
      collisionViolations,minimumPairDistance:Number(minimumPairDistance.toFixed(4)),minimumSolidClearanceWorldUnits:Number(minimumSolidClearance.toFixed(4)),
      actorCapacity:director.project().actorCapacity,doorStates:['CLOSED','OPENING','OPEN','CLOSING'].filter(state=>observedDoorStates.has(state)),
      viewerEntryCompleted:viewerCompleted,viewerActionStates:[...seenViewerStates],noMovementActorIds:noMovement,
      advanceFrameMs:{p50:Number(quantile(frameMs,.50).toFixed(3)),p95:Number(quantile(frameMs,.95).toFixed(3)),p99:Number(quantile(frameMs,.99).toFixed(3)),max:Number(Math.max(...frameMs).toFixed(3))},
      sceneTimeSeconds:director.sceneTime,measuredReplaySeconds:simulationSeconds,seed:SEEDS[targetPopulation],
    });
    if(targetPopulation===100&&process.env.NCC_FLOW_TRACE_PATH){
      assert.equal(groundingViolations,0,'the Director trace has no unsupported actor foot samples');
      writeFileSync(process.env.NCC_FLOW_TRACE_PATH,JSON.stringify({mission,traceKind:'WorldDirector deterministic capacity replay',
        flowProfile,sourceRevision,sourceIdentity,seed:SEEDS[targetPopulation],viewport:{width:1080,height:1920},
        actorCount:targetPopulation,simulationSeconds,deltaSeconds:DELTA,activityTargetSpacing,actorMinimumSpacing:config.minimumSpacing,
        runInputs:{balconyGuestsEnabled,targetPopulation,npcCount,viewerCount:hasViewer?1:0},balconyRoleAudit,
        collisionMatrix:{actorActor:'pass-through',staticWorld:'solid',doorPanels:'solid',floorSupport:'required',barReservation:'logical-exclusive',decorativeCharacters:'nonphysical'},
        startingZoneShares:Object.fromEntries(config.stagingZones.map(zone=>[zone.id,zone.share])),
        startedAt:directorTraceStartedAt,endedAt:new Date().toISOString(),samples:directorMotionTrace},null,2));
    }
      t.diagnostic(`CAPACITY ${targetPopulation}: moved=${movedIds.size}/${active.length}, ordinaryWalks=${ordinaryWalkCompletionIds.size}, dancers=${dancingActorIds.size}, expectedOverlapPairs=${expectedActorOverlapPairSamples}, worldCollisions=${collisionViolations}, advance p50/p95/p99=${quantile(frameMs,.5).toFixed(2)}/${quantile(frameMs,.95).toFixed(2)}/${quantile(frameMs,.99).toFixed(2)}ms`);
  }
  const output=process.env.NCC_FLOW_RESULT_PATH||new URL('../04D-congestion-recovery-02-default-results.json',import.meta.url);
  writeFileSync(output,JSON.stringify({mission,flowProfile,activityTargetSpacing,
    startingZoneShares:startingZoneShares||'default-current',actorMinimumSpacing:0.62,
    collisionMatrix:{actorActor:'pass-through',staticWorld:'solid',doorPanels:'solid',floorSupport:'required',barReservation:'logical-exclusive',decorativeCharacters:'nonphysical'},
    deltaSeconds:DELTA,commonSeed:SEEDS[100],targetPhysicalActors:100,simulationSeconds:FULL_CROWD_SECONDS,
    runInputs:{seedsByActorCount:SEEDS,simulationSecondsByActorCount:{5:SNAPSHOT_SECONDS,20:SNAPSHOT_SECONDS,50:SNAPSHOT_SECONDS,100:FULL_CROWD_SECONDS},
      deltaSeconds:DELTA,balconyGuestsEnabled},sourceRevision,sourceIdentity,results},null,2));
});

test('100-actor mock JOIN -> BAR crosses occupied actors and releases its logical service slot', () => {
  const registration=JSON.parse(readFileSync(new URL('../../asset-registration-02/asset-manifest.json',import.meta.url),'utf8'));
  const registeredConfig=createPhysicsStandingClubConfig(registration.objects.bar,{actorCount:99});
  // Isolate the viewer route from the autonomous single-slot service activity;
  // the moving crowd remains active and actor occupancy is non-blocking.
  const serviceIds=new Set(registeredConfig.activities.filter(activity=>activity.kind==='bar').map(activity=>activity.id));
  const config={...registeredConfig,actors:registeredConfig.actors.map(actor=>({...actor,activityIds:actor.activityIds.filter(id=>!serviceIds.has(id))}))};
  const director=new WorldDirector({random:seededRandom(SEEDS[100]),barLayout:config.layout,actorCapacity:100});
  director.configureAutonomy(config);director.start();
  for(const actor of director.characters.filter(character=>character.autonomy))actor.autonomy.remaining=1000;
  const entrant=director.characters[3],entrantStart={...entrant.position};
  entrant.autonomy.remaining=0;
  assert.equal(director.requestEntrance(3,'in','npc:capacity-bar-clear').accepted,true);
  let cleared=false;
  for(let tick=0;tick<400;tick+=1){
    director.advance(DELTA);
    const sensorClearance=config.entranceDoor.triggerRadius+config.worldPhysics.actorRadius;
    if(entrant.action?.state==='resumed'&&entrant.lastEntranceResult?.state==='completed'
      &&distance(entrant.position,config.entranceDoor.center)>sensorClearance){cleared=true;break;}
  }
  assert.equal(cleared,true,'the Director-owned NPC entrance clears before the viewer JOIN');
  assert.ok(distance(entrantStart,entrant.position)>1,'the entrance NPC moved through real world coordinates');
  for(const actor of director.characters.filter(character=>character.autonomy&&!config.guardActorIds.includes(character.id)&&character.id!==3)){
    actor.autonomy.remaining=0;actor.autonomy.cooldownRemaining=0;
  }

  const comment=(eventId,text)=>({type:'chat',eventId,timestampMs:1,
    viewer:{providerUserId:'physics-capacity-bar-viewer',displayName:'Physics Capacity Viewer',avatarRef:'assets/mock-portrait-v1.png'},text});
  assert.equal(director.ingest(comment('capacity:bar-join','JOIN')).accepted,true);
  let viewer=null;
  for(let tick=0;tick<500;tick+=1){
    director.advance(DELTA);
    viewer=director.characters.find(character=>character.identityKey==='id:physics-capacity-bar-viewer');
    if(viewer?.lastEntranceResult?.state==='completed')break;
  }
  assert.equal(viewer?.lastEntranceResult?.state,'completed','the 100th physical instance completes the Director-owned entrance');
  const enteredPosition={...viewer.position};
  assert.equal(director.ingest(comment('capacity:bar-request','BAR')).accepted,true);

  const world=createWorldPhysics(config.layout,config.worldPhysics);
  const radius=Math.max(config.worldPhysics.actorRadius,config.minimumSpacing/2);
  const states=new Set();
  let completed=false;
  for(let tick=0;tick<1000;tick+=1){
    const before=director.characters.filter(character=>character.autonomy||character.user)
      .map(character=>({id:character.id,position:{...character.position}}));
    director.advance(DELTA);
    viewer=director.characters.find(character=>character.identityKey==='id:physics-capacity-bar-viewer');
    if(viewer?.action?.state)states.add(viewer.action.state);
    const actors=director.characters.filter(character=>character.autonomy||character.user);
    assert.equal(actors.length,100,'the mock viewer is the 100th and only extra physical instance');
    const panels=createSlidingDoorPanels(config.entranceDoor,director.project().entranceDoor.openFraction);
    for(const actor of actors){
      const previous=before.find(item=>item.id===actor.id)?.position;
      if(!previous)continue;
      assert.equal(sweptCircleClear(world,previous,actor.position,radius),true,`actor ${actor.id} crossed a static solid`);
      assert.equal(sweptCircleClearAgainstSolids(previous,actor.position,radius,panels),true,`actor ${actor.id} crossed a door panel`);
    }
    if(viewer?.lastBarResult?.state==='completed'&&viewer.action?.state==='resumed'){completed=true;break;}
  }
  assert.equal(completed,true,'the viewer reaches the BAR through occupied actor space');
  assert.ok(distance(enteredPosition,viewer.position)>1,'the viewer reaches the bar using Director-owned world coordinates');
  assert.ok(states.has('requested')&&states.has('navigating')&&states.has('interacting')&&states.has('resumed'));
  assert.equal(director.project().bar.occupantId,null,'the completed bar slot is released');
  const actorMovementBlocks=director.characters.reduce((sum,actor)=>sum+(actor.autonomy?.diagnostics?.movementBlockedByActor||0),0);
  assert.equal(actorMovementBlocks,0,
    'actor overlap never blocks the viewer BAR route');
  assert.equal(new Set(director.project().characters.filter(character=>character.autonomy||character.user).map(character=>character.identityKey||`npc:${character.id}`)).size,100);
});

test('a viewer walks into and through a stationary NPC at the BAR without actor blocking',()=>{
  const base=createCapacityConfig(5),barActivity=base.activities.find(activity=>activity.kind==='bar');
  const witnessId='bar-pass-through-witness';
  const activities=base.activities.map(activity=>activity.id===barActivity.id
    ?{...activity,id:witnessId,kind:'dance',durationSeconds:[100,100],cooldownSeconds:[1,1]}
    :activity);
  const actors=base.actors.map(actor=>actor.id===4
    ?{...actor,start:{...base.layout.approach},activityIds:[witnessId]}
    :actor);
  const config={...base,activities,actors};
  const director=new WorldDirector({random:()=>0.5,barLayout:config.layout,actorCapacity:6});
  director.configureAutonomy(config);director.start();
  const witness=director.characters[4];
  for(const actor of director.characters.filter(item=>item.autonomy&&item.id!==witness.id))actor.autonomy.remaining=1000;
  assert.deepEqual(witness.position,config.layout.approach);
  witness.autonomy.remaining=0;witness.autonomy.cooldownRemaining=0;director.advance(DELTA);
  assert.equal(witness.autonomy.activityKind,'dance');
  const event=(eventId,text)=>({type:'chat',eventId,timestampMs:1,
    viewer:{providerUserId:'bar-passing-viewer',displayName:'Passing Viewer',avatarRef:'assets/mock-portrait-v1.png'},text});
  assert.equal(director.ingest(event('bar-pass:join','JOIN')).accepted,true);
  let viewer=null;
  for(let tick=0;tick<500;tick+=1){
    director.advance(DELTA);viewer=director.characters.find(actor=>actor.identityKey==='id:bar-passing-viewer');
    if(viewer?.lastEntranceResult?.state==='completed')break;
  }
  assert.equal(viewer?.lastEntranceResult?.state,'completed');
  const initial={...viewer.position};
  assert.equal(director.ingest(event('bar-pass:bar','BAR')).accepted,true);
  const world=createWorldPhysics(config.layout,config.worldPhysics);let overlappingWitness=false;
  for(let tick=0;tick<600;tick+=1){
    director.advance(DELTA);viewer=director.characters.find(actor=>actor.identityKey==='id:bar-passing-viewer');
    overlappingWitness||=distance(viewer.position,witness.position)<config.minimumSpacing;
    assert.equal(sweptCircleClear(world,viewer.position,viewer.position,config.worldPhysics.viewerRadius),true,'viewer remains clear of world solids');
    assert.equal(sweptCircleClear(world,witness.position,witness.position,config.worldPhysics.actorRadius),true,'witness remains clear of world solids');
    if(viewer?.lastBarResult?.state==='completed'&&viewer.action?.state==='resumed')break;
  }
  assert.ok(distance(initial,viewer.position)>1,'the viewer walks through the Director to the bar');
  assert.equal(overlappingWitness,true,'the viewer body overlaps the stationary NPC at its destination');
  assert.equal(viewer.lastBarResult?.state,'completed');
  assert.equal(director.project().bar.occupantId,null,'the logical BAR reservation releases normally');
  assert.equal(director.characters.reduce((sum,actor)=>sum+(actor.autonomy?.diagnostics?.movementBlockedByActor||0),0),0);
});

test('a Director actor escapes the center of a dense 100-actor overlap group while raised-role support remains valid',()=>{
  const base=createCapacityConfig(100,{balconyGuestsEnabled:true}),center={x:13,y:13},guardIds=new Set(base.guardActorIds);
  const floorActors=base.actors.filter(actor=>!guardIds.has(actor.id)&&!configRaisedRole(actor.zoneId));
  const originId=floorActors[0].id;
  const config={...base,actors:base.actors.map(actor=>guardIds.has(actor.id)||configRaisedRole(actor.zoneId)
    ?actor:{...actor,start:{...center}})};
  assert.equal(config.actors.length,100);
  assert.equal(config.actorContact,'soft');
  assert.ok(config.groundSupportAt(center,config.worldPhysics.actorRadius),'the shared origin is supported club floor');
  const director=new WorldDirector({random:seededRandom(0x10003),barLayout:config.layout,actorCapacity:101});
  director.configureAutonomy(config);
  director.start();
  const originActor=director.characters.find(actor=>actor.id===originId),origin={...center};
  assert.deepEqual(config.actors.find(actor=>actor.id===originId).start,center,'an ordinary NPC is configured at the dense shared floor position');
  assert.equal(director.characters.filter(actor=>actor.autonomy).length,100,'overlap does not reduce physical actor count');
  const world=createWorldPhysics(config.layout,config.worldPhysics),radius=config.worldPhysics.actorRadius;
  let escaped=false,overlapSamples=0;
  for(let tick=0;tick<100;tick+=1){
    const before=director.characters.filter(actor=>actor.autonomy).map(actor=>({id:actor.id,position:{...actor.position}}));
    director.advance(DELTA);
    const actors=director.characters.filter(actor=>actor.autonomy),panels=createSlidingDoorPanels(config.entranceDoor,director.project().entranceDoor.openFraction);
    for(const actor of actors){
      const previous=before.find(item=>item.id===actor.id).position;
      assert.equal(sweptCircleClear(world,previous,actor.position,radius),true,`actor ${actor.id} avoids static world solids`);
      assert.equal(config.groundSupportSweepClear(previous,actor.position,radius),true,`actor ${actor.id} stays on supported floor`);
      assert.equal(sweptCircleClearAgainstSolids(previous,actor.position,radius,panels),true,`actor ${actor.id} avoids the sliding door panels`);
      assert.equal(actor.autonomy.diagnostics.movementBlockedByActor,0,`actor ${actor.id} is never stopped by another actor`);
    }
    escaped||=distance(originActor.position,origin)>1;
    for(let left=0;left<actors.length;left+=1)for(let right=left+1;right<actors.length;right+=1){
      if(distance(actors[left].position,actors[right].position)<config.minimumSpacing)overlapSamples+=1;
    }
    if(escaped&&overlapSamples>0)break;
  }
  assert.equal(escaped,true,'an NPC actually leaves the 100-actor pile through Director movement');
  assert.ok(overlapSamples>0,'the replay includes dense actor overlaps while the mover escapes');
  assert.equal(director.characters.filter(actor=>actor.autonomy).length,100);
});

function configRaisedRole(zoneId){return zoneId==='dj-stage'||String(zoneId).includes('balcony');}

function minimumClearance(world,point,radius){
  let closest=Infinity;
  for(const shape of world.staticIndex.query({minX:point.x-2,minY:point.y-2,maxX:point.x+2,maxY:point.y+2})){
    let distance;
    if(shape.shape==='circle')distance=Math.hypot(point.x-shape.center.x,point.y-shape.center.y)-shape.radius;
    else distance=distanceToPolygon(point,shape.vertices);
    closest=Math.min(closest,distance-radius);
  }
  return closest===Infinity?1:closest;
}
function distanceToPolygon(point,vertices){
  let inside=false,closest=Infinity;
  for(let index=0,previous=vertices.length-1;index<vertices.length;previous=index++){
    const a=vertices[previous],b=vertices[index];
    if((a.y>point.y)!==(b.y>point.y)&&point.x<(b.x-a.x)*(point.y-a.y)/(b.y-a.y)+a.x)inside=!inside;
    const dx=b.x-a.x,dy=b.y-a.y,length2=dx*dx+dy*dy;
    const t=length2?Math.max(0,Math.min(1,((point.x-a.x)*dx+(point.y-a.y)*dy)/length2)):0;
    closest=Math.min(closest,Math.hypot(point.x-(a.x+t*dx),point.y-(a.y+t*dy)));
  }
  return inside?-closest:closest;
}
