import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createPhysicsStandingClubConfig } from './physics-config.mjs';
import { createSlidingDoorPanels, createWorldPhysics, sweptCircleClear, sweptCircleClearAgainstSolids } from '../../../public/src/world-physics.mjs';

const bar=JSON.parse(readFileSync(new URL('../../asset-registration-02/asset-manifest.json',import.meta.url),'utf8')).objects.bar;
const twoViewerOptions={actorCount:98,balconyGuestsEnabled:false,viewerActorIds:[0,99],requireViewerId:true,requireViewerJoin:true,
  viewerEntryTargets:[{actorId:99,target:{x:12,y:15}}],releaseViewerSlotsOnSafeExit:true,viewerExitClearTarget:{x:18,y:20}};
const point=({x,y})=>({x,y});

test('current activity-choice profile remains the exact default behavior',()=>{
  const implicit=createPhysicsStandingClubConfig(bar,twoViewerOptions);
  const explicit=createPhysicsStandingClubConfig(bar,{...twoViewerOptions,activityChoiceProfile:'current'});
  assert.equal(implicit.activityChoiceProfile,'current');
  assert.deepEqual(implicit.actors,explicit.actors);
  assert.deepEqual(implicit.activities,explicit.activities);
  assert.deepEqual(implicit.viewerActorIds,[0,99]);
  assert.equal(implicit.requireViewerId,true);
  assert.equal(implicit.requireViewerJoin,true);
});

test('zone-spread profile is deterministic and changes only bounded activity choices',()=>{
  const baseline=createPhysicsStandingClubConfig(bar,twoViewerOptions);
  const candidate=createPhysicsStandingClubConfig(bar,{...twoViewerOptions,activityChoiceProfile:'zone-spread-v1'});
  const repeat=createPhysicsStandingClubConfig(bar,{...twoViewerOptions,activityChoiceProfile:'zone-spread-v1'});
  assert.equal(candidate.activityChoiceProfile,'zone-spread-v1');
  assert.deepEqual(candidate.actors,repeat.actors);
  assert.deepEqual(candidate.activities,repeat.activities,'registered destinations and their metadata are unchanged');
  assert.deepEqual(candidate.actors.map(actor=>point(actor.start)),baseline.actors.map(actor=>point(actor.start)),'all actor start positions remain exact');
  assert.deepEqual(candidate.actors.map(({id,role,zoneId,groupId,fixedPosition})=>({id,role,zoneId,groupId,fixedPosition})),
    baseline.actors.map(({id,role,zoneId,groupId,fixedPosition})=>({id,role,zoneId,groupId,fixedPosition})),'roles and social group assignments remain exact');
  assert.deepEqual(candidate.roleZones,baseline.roleZones);
  assert.deepEqual(candidate.travelCells,baseline.travelCells);
  assert.deepEqual(candidate.travelLaneCells,baseline.travelLaneCells);
  assert.deepEqual(candidate.noParkCells,baseline.noParkCells);
  assert.equal(candidate.actorContact,baseline.actorContact);
  assert.equal(candidate.minimumSpacing,baseline.minimumSpacing);
  assert.deepEqual(candidate.viewerActorIds,[0,99]);
  assert.equal(candidate.requireViewerId,true);
  assert.equal(candidate.requireViewerJoin,true);

  const activities=new Map(candidate.activities.map(activity=>[activity.id,activity]));
  const changedActors=[];
  for(let index=0;index<baseline.actors.length;index+=1){
    const before=baseline.actors[index],after=candidate.actors[index];
    assert.deepEqual(point(after.start),point(before.start));
    assert.ok(after.activityIds.length>0);
    assert.ok(after.activityIds.every(id=>activities.has(id)),`actor ${after.id} only references registered targets`);
    const beforeSet=new Set(before.activityIds),afterSet=new Set(after.activityIds);
    const removed=before.activityIds.filter(id=>!afterSet.has(id));
    const added=after.activityIds.filter(id=>!beforeSet.has(id));
    if(removed.length||added.length)changedActors.push(after.id);

    if(!['stage-audience','cocktail-groups','bar-customers','dance-floor'].includes(after.zoneId)){
      assert.deepEqual(after.activityIds,before.activityIds,`protected ${after.zoneId} choices remain exact`);
      continue;
    }
    const crossZone=id=>activities.get(id)?.zoneId!==after.zoneId;
    assert.deepEqual(before.activityIds.filter(crossZone).toSorted(),after.activityIds.filter(crossZone).toSorted(),
      `actor ${after.id} keeps the same cross-zone options`);
    for(const id of added){
      const activity=activities.get(id);
      assert.equal(activity.zoneId,after.zoneId,`actor ${after.id} receives only same-zone additions`);
      assert.ok(['dance','watch','reaction'].includes(activity.kind),`actor ${after.id} receives an existing activity kind`);
      assert.ok(Math.hypot(activity.target.x-after.start.x,activity.target.y-after.start.y)<=2.5+1e-6,
        `actor ${after.id} receives a bounded nearby target`);
    }
  }
  assert.ok(changedActors.length>=20,`candidate should make a material menu change, got ${changedActors.length} actors`);
});

test('unsupported activity-choice profile is rejected explicitly',()=>{
  assert.throws(()=>createPhysicsStandingClubConfig(bar,{...twoViewerOptions,activityChoiceProfile:'random'}),
    /activityChoiceProfile must be current, zone-spread-v1, or off-lattice-v1/);
});

test('off-lattice profile moves only validated ordinary activity destinations',()=>{
  const baseline=createPhysicsStandingClubConfig(bar,twoViewerOptions);
  const candidate=createPhysicsStandingClubConfig(bar,{...twoViewerOptions,activityChoiceProfile:'off-lattice-v1'});
  const repeat=createPhysicsStandingClubConfig(bar,{...twoViewerOptions,activityChoiceProfile:'off-lattice-v1'});
  const baselineById=new Map(baseline.activities.map(activity=>[activity.id,activity]));
  const candidateById=new Map(candidate.activities.map(activity=>[activity.id,activity]));
  const eligible=activity=>['stage-audience','cocktail-groups','bar-customers','dance-floor'].includes(activity.zoneId)
    &&['dance','watch','reaction'].includes(activity.kind)&&!['entrance-clear-inside','dj-performer'].includes(activity.id);
  const isOffLattice=point=>Math.abs(point.x/candidate.navigationResolution-Math.round(point.x/candidate.navigationResolution))>1e-6
    ||Math.abs(point.y/candidate.navigationResolution-Math.round(point.y/candidate.navigationResolution))>1e-6;
  assert.deepEqual(candidate.activities,repeat.activities,'candidate placement is deterministic');
  assert.deepEqual(candidate.actors,baseline.actors,'starts, roles, groups, viewer slots and activity identity lists are exact');
  assert.equal(candidate.activityTargetPlacement.profile,'off-lattice-v1');
  assert.equal(candidate.activityTargetPlacement.eligibleTargetCount,baseline.activities.filter(eligible).length);
  assert.ok(candidate.activityTargetPlacement.offLatticeTargetCount>0,'candidate produces genuinely off-lattice destinations');
  assert.equal(candidate.activityTargetPlacement.eligibleTargetCount,
    candidate.activityTargetPlacement.offLatticeTargetCount+candidate.activityTargetPlacement.unchangedEligibleTargetCount);
  assert.equal(candidate.activities.length,baseline.activities.length);
  assert.deepEqual(candidate.viewerActorIds,[0,99]);
  assert.equal(candidate.requireViewerJoin,true);

  const world=createWorldPhysics(candidate.layout,candidate.worldPhysics),panels=createSlidingDoorPanels(candidate.entranceDoor,0);
  for(const activity of candidate.activities){
    const original=baselineById.get(activity.id),moved=eligible(original)&&isOffLattice(activity.target);
    if(!eligible(original))assert.deepEqual(activity.target,original.target,`${activity.id} is a fixed-purpose or protected activity`);
    else if(!moved)assert.deepEqual(activity.target,original.target,`${activity.id} remains unchanged only when no safe offset fit`);
    else {
      assert.equal(Math.hypot(activity.target.x-original.target.x,activity.target.y-original.target.y)<=0.25,true,`${activity.id} stays within its bounded sub-grid offset`);
      assert.ok(activity.target.x>=0&&activity.target.y>=0&&activity.target.x<candidate.layout.width&&activity.target.y<candidate.layout.height,
        `${activity.id} remains inside the Director world bounds`);
      assert.equal(candidate.groundSupportAt(activity.target,candidate.worldPhysics.actorRadius)!==null,true,`${activity.id} retains full-footprint floor support`);
      assert.equal(candidate.groundSupportSweepClear(original.target,activity.target,candidate.worldPhysics.actorRadius),true,`${activity.id} endpoint segment retains support`);
      assert.equal(sweptCircleClear(world,activity.target,activity.target,candidate.worldPhysics.actorRadius),true,`${activity.id} target clears world solids`);
      assert.equal(sweptCircleClearAgainstSolids(activity.target,activity.target,candidate.worldPhysics.actorRadius,panels),true,`${activity.id} target clears closed door panels`);
      const node={x:Math.round(activity.target.x/candidate.navigationResolution)*candidate.navigationResolution,
        y:Math.round(activity.target.y/candidate.navigationResolution)*candidate.navigationResolution};
      assert.equal(sweptCircleClear(world,node,activity.target,candidate.worldPhysics.actorRadius),true,`${activity.id} has a clear final navigation segment`);
    }
  }
  for(let i=0;i<candidate.activities.length;i+=1)for(let j=i+1;j<candidate.activities.length;j+=1){
    const a=candidate.activities[i].target,b=candidate.activities[j].target;
    assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>=candidate.activityTargetSpacing-1e-6,
      `${candidate.activities[i].id} remains spaced from ${candidate.activities[j].id}`);
  }
});
