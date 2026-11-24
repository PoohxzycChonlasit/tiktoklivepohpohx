import { createStandingClubConfig } from '../../standing-club-real-motion-02/preview/standing-config.mjs';
import { STANDING_CLUB_SOLIDS, addWalkMaskSolids } from './scene-solid-manifest.mjs';
import { CLUB_STANDING_TABLES, DJ_ROLE, BALCONY_ROLE_ZONES, balconyRoleAssignments } from './club-space-roles.mjs';
import { project } from '../../full-2d-isometric-club-01/scene-geometry.mjs';
import { routeToTarget } from '../../../public/src/bar-layout.mjs';
import { createSlidingDoorPanels, createWorldPhysics, sweptCircleClear, sweptCircleClearAgainstSolids } from '../../../public/src/world-physics.mjs';
import { BALCONY_SUPPORT_SURFACES, DJ_STAGE_SURFACE, DIRECTOR_ROLE_SURFACES, ENTRANCE_ARCHITECTURE_NO_PARK, ENTRANCE_ARCHITECTURE_NO_WALK, GROUND_SUPPORT_SURFACES, entranceArchitectureRegionAt, groundSupportAt, groundSupportSweepClear, roleSurfaceAtWorldPoint } from './scene-support.mjs';

/** Registers collision and crowd data with the one existing Director. */
export function createPhysicsStandingClubConfig(bar,{actorCount=5,activityTargetSpacing=0.62,activityChoiceProfile='current',startingZoneShares=null,balconyStartOverrides={},balconyGuestsEnabled=true,viewerActorIds=null,requireViewerId=false,requireViewerJoin=false,viewerEntryTargets=[],releaseViewerSlotsOnSafeExit=false,viewerExitClearTarget=null}={}) {
  if(!Number.isInteger(actorCount)||actorCount<5||actorCount>100)throw new RangeError('actorCount must be between 5 and 100');
  if(!Number.isFinite(activityTargetSpacing)||activityTargetSpacing<0.5||activityTargetSpacing>1)throw new RangeError('activityTargetSpacing must be between 0.5 and 1 world units');
  if(!['current','zone-spread-v1','off-lattice-v1'].includes(activityChoiceProfile))throw new RangeError('activityChoiceProfile must be current, zone-spread-v1, or off-lattice-v1');
  if(typeof requireViewerJoin!=='boolean')throw new TypeError('requireViewerJoin must be boolean');
  if(requireViewerJoin&&(!Array.isArray(viewerActorIds)||!viewerActorIds.length||!requireViewerId))
    throw new TypeError('requireViewerJoin requires explicit viewer slots and stable viewer IDs');
  if(startingZoneShares!==null){
    const values=['stage-audience','cocktail-groups','bar-customers','entrance-lobby','dance-floor'].map(id=>startingZoneShares[id]);
    if(values.some(value=>!Number.isFinite(value)||value<0||value>1)||Math.abs(values.reduce((sum,value)=>sum+value,0)-1)>1e-6)
      throw new RangeError('startingZoneShares must provide five zone proportions summing to 1');
  }
  const base=createStandingClubConfig(bar);
  const width=26,height=26;
  const actorFootprintRadius=0.31;
  const worldBounds=Object.freeze({minX:-0.5,minY:-0.5,maxX:25.5,maxY:25.5});
  const footprintWithinBounds=(point,radius)=>point&&Number.isFinite(point.x)&&Number.isFinite(point.y)
    &&point.x-radius>=worldBounds.minX&&point.x+radius<=worldBounds.maxX
    &&point.y-radius>=worldBounds.minY&&point.y+radius<=worldBounds.maxY;
  const supportAt=(point,radius=actorFootprintRadius)=>footprintWithinBounds(point,radius)?groundSupportAt(point,radius):null;
  const supportSweepClear=(from,to,radius=actorFootprintRadius)=>footprintWithinBounds(from,radius)
    &&footprintWithinBounds(to,radius)&&groundSupportSweepClear(from,to,radius);
  // Walkability is derived from registered reference-space floor polygons;
  // cells are rejected unless an actor's entire world-space footprint fits.
  const walkable=(x,y)=>supportAt({x,y},0)!==null;
  const footprintSupported=(point,radius=actorFootprintRadius)=>supportAt(point,radius)!==null;
  const blocked=new Map(base.layout.blocked.map(point=>[`${point.x},${point.y}`,{...point}]));
  for(const table of CLUB_STANDING_TABLES){
    const point={x:table.collision.x,y:table.collision.y};
    blocked.set(`${point.x},${point.y}`,point);
  }
  for(let x=0;x<width;x+=1)for(let y=0;y<height;y+=1){
    const region=entranceArchitectureRegionAt({x,y});
    if(!walkable(x,y)||!footprintSupported({x,y})||region?.kind==='no-walk')blocked.set(`${x},${y}`,{x,y});
  }
  const physicsGeometry=Object.freeze({
    bounds:worldBounds,
    actorRadius:0.31,viewerRadius:0.31,hashCellSize:1,solids:STANDING_CLUB_SOLIDS,
  });
  const objectPhysics=createWorldPhysics({width,height,blocked:[]},physicsGeometry);
  for(let x=0;x<width;x+=1)for(let y=0;y<height;y+=1){
    const point={x,y},key=`${x},${y}`;
    if(!walkable(x,y)||!footprintSupported(point)
      ||!sweptCircleClear(objectPhysics,point,point,actorFootprintRadius))blocked.set(key,point);
  }
  // The registered legacy BAR approach projects beyond the isolated scene's
  // 941 px render edge. Keep the same smart-object action, but register its
  // approach on the in-frame floor immediately beside the counter.
  const barApproach=Object.freeze({x:11,y:3});
  const layout=Object.freeze({...base.layout,width,height,approach:barApproach,blocked:Object.freeze([...blocked.values()].map(Object.freeze))});
  const solids=addWalkMaskSolids(STANDING_CLUB_SOLIDS,layout);
  const worldPhysics=Object.freeze({...physicsGeometry,solids});
  const doorDifference=(470-540)/47,doorTotal=(1430-640)/23.5;
  const entranceClearTarget=Object.freeze({x:10,y:16});
  const entranceDoor=Object.freeze({
    id:'main-sliding-entrance',center:Object.freeze({x:(doorTotal+doorDifference)/2,y:(doorTotal-doorDifference)/2}),span:1.8,thickness:0.44,slideDistance:1.45,
    insideApproach:Object.freeze({x:15,y:17}),outsideApproach:Object.freeze({x:17,y:19}),
    insideClearTarget:entranceClearTarget,
    triggerRadius:1.25,openingSeconds:0.72,closingSeconds:0.72,holdSeconds:1.3,navigationTimeoutSeconds:24,
  });
  const staticPhysics=createWorldPhysics(layout,worldPhysics);
  const closedPanels=createSlidingDoorPanels(entranceDoor,0);
  if(typeof releaseViewerSlotsOnSafeExit!=='boolean')throw new TypeError('releaseViewerSlotsOnSafeExit must be boolean');
  let safeViewerExitTarget=null;
  if(releaseViewerSlotsOnSafeExit){
    if(viewerActorIds===null||requireViewerId!==true||!viewerExitClearTarget
      ||!Number.isInteger(viewerExitClearTarget.x)||!Number.isInteger(viewerExitClearTarget.y))
      throw new TypeError('Safe viewer-slot release requires strict viewer slots and an integer exit-clear target');
    const target=Object.freeze({...viewerExitClearTarget}),radius=actorFootprintRadius;
    const route=routeToTarget(entranceDoor.insideApproach,target,layout);
    const clearRoute=routeToTarget(entranceDoor.outsideApproach,target,layout);
    const triggerClear=[entranceDoor.insideApproach,entranceDoor.outsideApproach]
      .every(point=>Math.hypot(target.x-point.x,target.y-point.y)>entranceDoor.triggerRadius);
    const d=target.x-target.y-(entranceDoor.center.x-entranceDoor.center.y);
    const t=target.x+target.y-(entranceDoor.center.x+entranceDoor.center.y);
    const thresholdClear=Math.abs(d)>entranceDoor.span/2+radius
      ||Math.abs(t)>entranceDoor.thickness+radius*2;
    const supported=supportAt(target,radius)&&sweptCircleClear(staticPhysics,target,target,radius);
    const panelsClear=sweptCircleClearAgainstSolids(target,target,radius,closedPanels);
    const routeSupported=route?.slice(1).every((point,index)=>supportSweepClear(route[index],point,radius)
      &&sweptCircleClear(staticPhysics,route[index],point,radius));
    const clearRouteSafe=clearRoute?.slice(1).every((point,index)=>supportSweepClear(clearRoute[index],point,radius)
      &&sweptCircleClear(staticPhysics,clearRoute[index],point,radius)
      &&sweptCircleClearAgainstSolids(clearRoute[index],point,radius,closedPanels));
    if(!supported||!panelsClear||!triggerClear||!thresholdClear||!routeSupported||!clearRouteSafe)
      throw new RangeError(`Viewer exit-clear target (${target.x},${target.y}) is not supported, reachable, clear of the entrance sensor, and safe with closed door panels`);
    safeViewerExitTarget=target;
  }
  const travelCells=new Set();
  for(const route of [
    routeToTarget(entranceDoor.outsideApproach,entranceDoor.insideApproach,layout),
    routeToTarget(entranceDoor.insideApproach,layout.approach,layout),
  ])for(const point of route||[])travelCells.add(`${point.x},${point.y}`);
  // Leave a one-cell passing shoulder around the entrance-to-bar path. Actors
  // can still traverse these cells with the normal swept-circle checks; they
  // simply do not choose them as long-lived dance destinations or spawn points.
  const travelLaneCells=new Set(travelCells);
  for(const key of travelCells){
    const [x,y]=key.split(',').map(Number);
    for(let dx=-1;dx<=1;dx+=1)for(let dy=-1;dy<=1;dy+=1){
      if(x+dx>=0&&x+dx<width&&y+dy>=0&&y+dy<height)travelLaneCells.add(`${x+dx},${y+dy}`);
    }
  }
  // Keep the aisle and its shoulder clear across the bar-side crowd. Preserve
  // the lower lobby shoulder for open circulation while keeping the actual
  // entrance-to-bar route itself out of long-stay destinations.
  const noParkCells=new Set([...travelLaneCells].filter(key=>{
    const [,y]=key.split(',').map(Number);
    return y<=14||travelCells.has(key);
  }));
  for(let x=0;x<width;x+=1)for(let y=0;y<height;y+=1){
    if(entranceArchitectureRegionAt({x,y})?.kind==='no-park')noParkCells.add(`${x},${y}`);
  }
  const noParkRoutes=[
    routeToTarget(entranceDoor.outsideApproach,entranceDoor.insideApproach,layout),
    (routeToTarget(entranceDoor.insideApproach,layout.approach,layout)||[]).filter(point=>point.y<=8),
    routeToTarget(entranceDoor.insideApproach,{x:12,y:16},layout),
  ];
  for(const route of noParkRoutes)for(const point of route||[]){
    for(let dx=-1;dx<=1;dx+=1)for(let dy=-1;dy<=1;dy+=1){
      if(point.x+dx>=0&&point.x+dx<width&&point.y+dy>=0&&point.y+dy<height)
        noParkCells.add(`${point.x+dx},${point.y+dy}`);
    }
  }
  // Reserve a small grounded viewer staging spot beside the foyer. It is
  // outside the walking lane, but crowd destinations cannot camp there.
  const entranceStagingPoint={x:14,y:15};
  for(let x=0;x<width;x+=1)for(let y=0;y<height;y+=1)
    if(Math.hypot(x-entranceStagingPoint.x,y-entranceStagingPoint.y)<=1.25)noParkCells.add(`${x},${y}`);
  for(const approach of [entranceDoor.outsideApproach,entranceDoor.insideApproach])
    for(let x=0;x<width;x+=1)for(let y=0;y<height;y+=1)
      if(Math.hypot(x-approach.x,y-approach.y)<=3)noParkCells.add(`${x},${y}`);
  const navigationResolution=0.5;
  const pointKey=point=>`${Math.round(point.x/navigationResolution)},${Math.round(point.y/navigationResolution)}`;
  const cellKey=point=>`${Math.round(point.x)},${Math.round(point.y)}`;
  const worldAtScreen=(screenX,screenY)=>{
    const difference=(screenX-540)/47,total=(screenY-640)/23.5;
    return {x:(total+difference)/2,y:(total-difference)/2};
  };
  const tableScreen=CLUB_STANDING_TABLES.map(table=>project(table.world.x,table.world.y));
  const zoneSpecs=[
    {id:'stage-audience',share:startingZoneShares?.['stage-audience']??0.20,test:p=>p.x>=380&&p.x<=760&&p.y>=870&&p.y<1040,
      centers:[[500,930],[600,950],[700,980]].map(([x,y])=>worldAtScreen(x,y))},
    {id:'cocktail-groups',share:startingZoneShares?.['cocktail-groups']??0.24,test:p=>tableScreen.some(table=>Math.hypot(p.x-table.x,p.y-table.y)<95),
      centers:CLUB_STANDING_TABLES.map(table=>({...table.world}))},
    {id:'bar-customers',share:startingZoneShares?.['bar-customers']??0.16,test:p=>p.x>=690&&p.x<990&&p.y>=840&&p.y<1260,
      centers:[[780,900],[830,1040],[900,1160]].map(([x,y])=>worldAtScreen(x,y))},
    {id:'entrance-lobby',share:startingZoneShares?.['entrance-lobby']??0.06,test:p=>p.x>=280&&p.x<=740&&p.y>=1170&&p.y<1390,
      centers:[[400,1250],[600,1270]].map(([x,y])=>worldAtScreen(x,y))},
    {id:'dance-floor',share:startingZoneShares?.['dance-floor']??0.34,test:()=>true,
      centers:[[420,1070],[580,1120],[760,1110],[480,1230],[650,1280],[810,1200]].map(([x,y])=>worldAtScreen(x,y))},
  ];
  const zoneForScreen=screen=>zoneSpecs.find(zone=>zone.id!=='dance-floor'&&zone.test(screen))?.id||'dance-floor';
  const noParkPoint=point=>{
    if(Math.hypot(point.x-entranceClearTarget.x,point.y-entranceClearTarget.y)<=1e-6)return false;
    return entranceArchitectureRegionAt(point)?.kind==='no-park'
      ||noParkCells.has(cellKey(point))||travelLaneCells.has(cellKey(point))
      ||Math.hypot(point.x-entranceClearTarget.x,point.y-entranceClearTarget.y)<0.8;
  };
  const floorPoints=[];
  for(let ix=0;ix<width/navigationResolution;ix+=1)for(let iy=0;iy<height/navigationResolution;iy+=1){
    const point={x:ix*navigationResolution,y:iy*navigationResolution},screen=project(point.x,point.y);
    if(screen.y>=1390||noParkPoint(point)||!supportAt(point,actorFootprintRadius)
      ||!sweptCircleClear(staticPhysics,point,point,actorFootprintRadius)
      ||!sweptCircleClearAgainstSolids(point,point,actorFootprintRadius,closedPanels))continue;
    floorPoints.push(Object.freeze({...point,zoneId:zoneForScreen(screen)}));
  }
  const pointsByZone=new Map(zoneSpecs.map(zone=>[zone.id,floorPoints.filter(point=>point.zoneId===zone.id)]));

  // The guards and entry arrival keep their established stations. The rest of
  // the cast is placed in small zone groups with a clear physical gap between
  // actor footprints instead of occupying almost every 1-unit route cell.
  const starts=[{x:16,y:20},{x:18,y:18},{...entranceDoor.outsideApproach},{...DJ_ROLE.start}];
  const assignments=[
    {role:'security',zoneId:'entrance-lobby',groupId:'security-west'},
    {role:'security',zoneId:'entrance-lobby',groupId:'security-east'},
    {role:'entry-guest',zoneId:'entrance-lobby',groupId:'entrance-arrival'},
    {role:DJ_ROLE.role,zoneId:DJ_ROLE.zoneId,groupId:DJ_ROLE.groupId},
  ];
  // Keep the historic balcony-role configuration available to isolated tests,
  // but let the owner preview opt into static-only balcony scenery. With the
  // roles disabled, those same actor slots flow through the normal grounded
  // floor placement below instead of disappearing from physical capacity.
  const balconyAssignments=balconyGuestsEnabled
    ?balconyRoleAssignments(actorCount,{startOverrides:balconyStartOverrides})
    :Object.freeze([]);
  for(const assignment of balconyAssignments){starts.push({...assignment.start});assignments.push({...assignment});}
  // Leave room for half-grid navigation nodes between bodies. Collision-safe
  // starts at only actor-diameter spacing can form dense pockets with no
  // reachable waypoint around the entrance or standing objects.
  const minimumStartSpacing=0.95;
  const screenFoot=point=>project(point.x,point.y);
  const startClear=point=>[...starts,entranceClearTarget,barApproach,...(safeViewerExitTarget?[safeViewerExitTarget]:[])].every(other=>{
    if(Math.hypot(point.x-other.x,point.y-other.y)<minimumStartSpacing-1e-6)return false;
    const a=screenFoot(point),b=screenFoot(other);
    return !(Math.abs(a.x-b.x)<18&&a.y+2>b.y-13&&b.y+2>a.y-13);
  });
  const quotaRemainders=[];
  const remaining=actorCount-starts.length;
  const zoneQuotas=zoneSpecs.map(zone=>{
    const exact=remaining*zone.share,whole=Math.floor(exact);
    quotaRemainders.push({id:zone.id,remainder:exact-whole});
    return {id:zone.id,count:whole};
  });
  let unassigned=remaining-zoneQuotas.reduce((sum,zone)=>sum+zone.count,0);
  quotaRemainders.sort((a,b)=>b.remainder-a.remainder);
  for(let index=0;index<unassigned;index+=1)zoneQuotas.find(zone=>zone.id===quotaRemainders[index%quotaRemainders.length].id).count+=1;
  const zoneCenters=new Map(zoneSpecs.map(zone=>[zone.id,zone.centers]));
  const groupForPoint=(point,zoneId)=>{
    if(zoneId==='cocktail-groups'){
      let nearest=0,distance=Infinity;
      for(let index=0;index<CLUB_STANDING_TABLES.length;index+=1){const table=CLUB_STANDING_TABLES[index],d=Math.hypot(point.x-table.world.x,point.y-table.world.y);if(d<distance){nearest=index;distance=d;}}
      return `cocktail-${CLUB_STANDING_TABLES[nearest].id}`;
    }
    const centers=zoneCenters.get(zoneId)||[];
    let nearest=0,distance=Infinity;
    for(let index=0;index<centers.length;index+=1){const d=Math.hypot(point.x-centers[index].x,point.y-centers[index].y);if(d<distance){nearest=index;distance=d;}}
    return `${zoneId}-${nearest+1}`;
  };
  const chosenStartKeys=new Set(starts.map(point=>pointKey(point)));
  for(const quota of zoneQuotas){
    const candidates=pointsByZone.get(quota.id)||[],centers=zoneCenters.get(quota.id)||[];
    for(let index=0;index<quota.count;index+=1){
      const centerIndex=index%Math.max(1,centers.length),center=centers[centerIndex]||candidates[0];
      const memberIndex=Math.floor(index/Math.max(1,centers.length));
      // Place each zone's small groups around an authored activity center.
      // A golden-angle spiral avoids the repeated rows produced by selecting
      // the nearest remaining half-grid cell for every actor.
      const angle=centerIndex*1.17+memberIndex*2.399963229728653;
      const radius=0.5+0.46*Math.sqrt(memberIndex);
      const ideal={x:center.x+Math.cos(angle)*radius,y:center.y+Math.sin(angle)*radius};
      const ranked=[...candidates].sort((a,b)=>{
        const score=point=>Math.hypot(point.x-ideal.x,point.y-ideal.y)
          +Math.hypot(point.x-center.x,point.y-center.y)*0.035
          +(((Math.round(point.x/navigationResolution)*17+Math.round(point.y/navigationResolution)*31+index*13)%11)*0.006);
        return score(a)-score(b);
      });
      const selected=ranked.find(point=>!chosenStartKeys.has(pointKey(point))&&startClear(point));
      if(!selected)continue;
      const groupId=quota.id==='cocktail-groups'?`cocktail-${CLUB_STANDING_TABLES[centerIndex].id}`:`${quota.id}-${centerIndex+1}`;
      starts.push({x:selected.x,y:selected.y});assignments.push({role:quota.id,zoneId:quota.id,groupId});
      chosenStartKeys.add(pointKey(selected));
    }
  }
  const fallbackZones=['dance-floor','cocktail-groups','stage-audience','bar-customers','entrance-lobby'];
  while(starts.length<actorCount){
    let selected=null,selectedZone=null,bestScore=Infinity;
    for(const zoneId of fallbackZones)for(const point of pointsByZone.get(zoneId)||[]){
      if(chosenStartKeys.has(pointKey(point))||!startClear(point))continue;
      const centers=zoneCenters.get(zoneId)||[],center=centers[starts.length%Math.max(1,centers.length)]||point;
      const score=Math.hypot(point.x-center.x,point.y-center.y)+((point.x*17+point.y*31)%7)*0.01;
      if(score<bestScore){selected=point;selectedZone=zoneId;bestScore=score;}
    }
    if(!selected)throw new RangeError(`Only ${starts.length} supported, collision-clear grouped Director starts fit this floor`);
    starts.push({x:selected.x,y:selected.y});assignments.push({role:selectedZone,zoneId:selectedZone,groupId:groupForPoint(selected,selectedZone)});
    chosenStartKeys.add(pointKey(selected));
  }
  for(const [index,point] of starts.entries()){
    const support=supportAt(point,actorFootprintRadius),worldClear=sweptCircleClear(staticPhysics,point,point,actorFootprintRadius);
    const doorClear=sweptCircleClearAgainstSolids(point,point,actorFootprintRadius,closedPanels);
    if(!support||!worldClear||!doorClear)
      throw new RangeError(`Director start ${index+1} at (${point.x},${point.y}) has invalid support ${support?.surfaceId||'none'}, world clear ${worldClear}, door clear ${doorClear}`);
  }

  const seedActors=new Map(base.actors.map(actor=>[actor.id,actor]));
  const entranceClearActivity=Object.freeze({
    id:'entrance-clear-inside',kind:'reaction',target:entranceClearTarget,
    durationSeconds:Object.freeze([4,8]),cooldownSeconds:Object.freeze([4,6]),
  });
  const actorMinimumSpacing=0.62,minimumActivitySpacing=activityTargetSpacing,barActivityPoint=layout.approach;
  const activities=[],targetKeys=new Set(),activityIdsByZone=new Map([
    ...zoneSpecs.map(zone=>[zone.id,[]]),['dj-stage',[]],...BALCONY_ROLE_ZONES.map(zone=>[zone.id,[]]),
  ]);
  const addActivity=activity=>{
    const key=pointKey(activity.target);
    const roleSurface=roleSurfaceAtWorldPoint(activity.target,actorFootprintRadius);
    const registeredSurface=activity.zoneId&&DIRECTOR_ROLE_SURFACES.find(surface=>surface.id===activity.zoneId);
    if(targetKeys.has(key)||(!registeredSurface&&noParkPoint(activity.target))||!supportAt(activity.target,actorFootprintRadius)
      ||(registeredSurface&&roleSurface?.id!==registeredSurface.id)
      ||!sweptCircleClear(staticPhysics,activity.target,activity.target,actorFootprintRadius)
      ||!sweptCircleClearAgainstSolids(activity.target,activity.target,actorFootprintRadius,closedPanels)
      ||(activity.kind!=='bar'&&Math.hypot(activity.target.x-barActivityPoint.x,activity.target.y-barActivityPoint.y)<minimumActivitySpacing-1e-6)
      ||activities.some(existing=>Math.hypot(activity.target.x-existing.target.x,activity.target.y-existing.target.y)<minimumActivitySpacing-1e-6))return false;
    const frozen=Object.freeze({...activity,target:Object.freeze({...activity.target}),
      durationSeconds:Object.freeze([...(activity.durationSeconds||[6,10])]),cooldownSeconds:Object.freeze([...(activity.cooldownSeconds||[3,6])])});
    targetKeys.add(key);activities.push(frozen);activityIdsByZone.get(frozen.zoneId||'dance-floor')?.push(frozen.id);return true;
  };
  addActivity({...entranceClearActivity,zoneId:'entrance-lobby',groupId:'entrance-flow'});
  for(const activity of base.activities.filter(item=>item.kind==='dance'&&!item.id.startsWith('table-')&&!item.id.startsWith('cross-'))){
    const zoneId=zoneForScreen(project(activity.target.x,activity.target.y));
    addActivity({...activity,zoneId,groupId:groupForPoint(activity.target,zoneId)});
  }
  for(const table of CLUB_STANDING_TABLES)for(const target of table.approaches){
    if(!floorPoints.some(point=>pointKey(point)===pointKey(target)))continue;
    addActivity({id:`social-${table.id}-${target.x}-${target.y}`,kind:'social',target,zoneId:'cocktail-groups',groupId:`cocktail-${table.id}`,
      durationSeconds:[10,18],cooldownSeconds:[4,9]});
  }
  let serial=0;
  for(const point of floorPoints){
    const key=pointKey(point);if(targetKeys.has(key))continue;
    const sameZoneIndex=activityIdsByZone.get(point.zoneId)?.length||0;
    const kind=point.zoneId==='stage-audience'&&sameZoneIndex%4===0?'watch'
      :sameZoneIndex%13===6?'reaction':'dance';
    const activity={id:`${kind}-${point.zoneId}-${String(++serial).padStart(3,'0')}`,kind,target:point,
      zoneId:point.zoneId,groupId:groupForPoint(point,point.zoneId),
      durationSeconds:kind==='dance'?[5,11]:kind==='watch'?[8,14]:[1.2,2.2],
      cooldownSeconds:kind==='dance'?[2.5,5.5]:kind==='watch'?[5,10]:[7,13]};
    addActivity(activity);
  }
  const barActivity=Object.freeze({id:'standing-bar-visit',kind:'bar',target:Object.freeze({...layout.approach}),zoneId:'bar-customers',groupId:'bar-service',
    durationSeconds:Object.freeze([2,4]),cooldownSeconds:Object.freeze([12,22])});
  if(supportAt(barActivity.target,actorFootprintRadius)&&sweptCircleClear(staticPhysics,barActivity.target,barActivity.target,actorFootprintRadius)){
    if(!targetKeys.has(pointKey(barActivity.target))){activities.push(barActivity);activityIdsByZone.get('bar-customers').push(barActivity.id);targetKeys.add(pointKey(barActivity.target));}
  }
  addActivity({id:DJ_ROLE.activityId,kind:'watch',target:DJ_ROLE.start,zoneId:DJ_ROLE.zoneId,groupId:DJ_ROLE.groupId,
    durationSeconds:[5,9],cooldownSeconds:[0.8,1.6]});
  for(const assignment of balconyAssignments){
    addActivity({id:assignment.activityId,kind:'reaction',target:assignment.start,
      zoneId:assignment.zoneId,groupId:assignment.groupId,
      durationSeconds:[5,8],cooldownSeconds:[1.5,3]});
  }
  const activityChoiceTargets=new Map(activities.map(activity=>[activity.id,Object.freeze({...activity.target})]));
  const ordinaryFloorZones=new Set(['stage-audience','cocktail-groups','bar-customers','dance-floor']);
  const eligibleOffLatticeTarget=activity=>ordinaryFloorZones.has(activity.zoneId)
    &&['dance','watch','reaction'].includes(activity.kind)
    &&activity.id!=='entrance-clear-inside'&&activity.id!==DJ_ROLE.activityId;
  const activityTargetIsOffLattice=target=>Math.abs(target.x/navigationResolution-Math.round(target.x/navigationResolution))>1e-6
    ||Math.abs(target.y/navigationResolution-Math.round(target.y/navigationResolution))>1e-6;
  const activityTargetPlacement={profile:activityChoiceProfile,eligibleTargetCount:activities.filter(eligibleOffLatticeTarget).length,
    offLatticeTargetCount:0,unchangedEligibleTargetCount:activities.filter(eligibleOffLatticeTarget).length,offsetAttempts:0,
    rejectedOffsets:{outOfBounds:0,noPark:0,unsupported:0,worldCollision:0,doorCollision:0,connector:0,spacing:0}};
  if(activityChoiceProfile==='off-lattice-v1'){
    const candidateOffsets=[];
    for(const [large,small] of [[0.225,0.10],[0.20,0.13]])for(const xSign of [-1,1])for(const ySign of [-1,1]){
      candidateOffsets.push({x:xSign*large,y:ySign*small},{x:xSign*small,y:ySign*large});
    }
    const hashText=value=>{let hash=2166136261;for(const character of value)hash=Math.imul(hash^character.charCodeAt(0),16777619);return hash>>>0;};
    const working=activities.slice();
    for(let index=0;index<working.length;index+=1){
      const activity=working[index];if(!eligibleOffLatticeTarget(activity))continue;
      const offsetStart=hashText(activity.id)%candidateOffsets.length;
      for(let attempt=0;attempt<candidateOffsets.length;attempt+=1){
        activityTargetPlacement.offsetAttempts+=1;
        const offset=candidateOffsets[(offsetStart+attempt)%candidateOffsets.length];
        const target={x:activity.target.x+offset.x,y:activity.target.y+offset.y};
        const node={x:Math.round(target.x/navigationResolution)*navigationResolution,y:Math.round(target.y/navigationResolution)*navigationResolution};
        if(!activityTargetIsOffLattice(target)||pointKey(target)!==pointKey(activity.target))continue;
        if(target.x<0||target.y<0||target.x>=layout.width||target.y>=layout.height){activityTargetPlacement.rejectedOffsets.outOfBounds+=1;continue;}
        if(noParkPoint(target)){activityTargetPlacement.rejectedOffsets.noPark+=1;continue;}
        const roleSurface=roleSurfaceAtWorldPoint(target,actorFootprintRadius);
        const registeredSurface=activity.zoneId&&DIRECTOR_ROLE_SURFACES.find(surface=>surface.id===activity.zoneId);
        if(!supportAt(target,actorFootprintRadius)||(registeredSurface&&roleSurface?.id!==registeredSurface.id)
          ||!supportSweepClear(node,target,actorFootprintRadius)){activityTargetPlacement.rejectedOffsets.unsupported+=1;continue;}
        if(!sweptCircleClear(staticPhysics,target,target,actorFootprintRadius)){activityTargetPlacement.rejectedOffsets.worldCollision+=1;continue;}
        if(!sweptCircleClearAgainstSolids(target,target,actorFootprintRadius,closedPanels)){activityTargetPlacement.rejectedOffsets.doorCollision+=1;continue;}
        if(!sweptCircleClear(staticPhysics,node,target,actorFootprintRadius)){activityTargetPlacement.rejectedOffsets.connector+=1;continue;}
        if(activity.kind!=='bar'&&Math.hypot(target.x-barActivityPoint.x,target.y-barActivityPoint.y)<minimumActivitySpacing-1e-6
          ||working.some((other,otherIndex)=>otherIndex!==index&&Math.hypot(target.x-other.target.x,target.y-other.target.y)<minimumActivitySpacing-1e-6)){
          activityTargetPlacement.rejectedOffsets.spacing+=1;continue;
        }
        working[index]=Object.freeze({...activity,target:Object.freeze(target)});
        activityTargetPlacement.offLatticeTargetCount+=1;
        break;
      }
    }
    activityTargetPlacement.unchangedEligibleTargetCount=activityTargetPlacement.eligibleTargetCount-activityTargetPlacement.offLatticeTargetCount;
    activities.splice(0,activities.length,...working);
  }
  Object.freeze(activityTargetPlacement.rejectedOffsets);
  Object.freeze(activityTargetPlacement);
  const activityById=new Map(activities.map(activity=>[activity.id,activity]));
  const activityGroupMembers=new Map();
  assignments.forEach((assignment,index)=>{
    const key=`${assignment.zoneId||'dance-floor'}|${assignment.groupId||''}`;
    const members=activityGroupMembers.get(key)||[];members.push(index);activityGroupMembers.set(key,members);
  });
  const chooseActivityIds=(index,assignment)=>{
    const zoneId=assignment.zoneId||'dance-floor',local=activityIdsByZone.get(zoneId)||[];
    const selected=[];
    const add=id=>{if(id&&activityById.has(id)&&!selected.includes(id))selected.push(id);};
    if(assignment.fixedPosition)return Object.freeze([assignment.activityId]);
    if(zoneId==='dj-stage')return Object.freeze([DJ_ROLE.activityId]);
    if(index===2)add(entranceClearActivity.id);
    const groupSocial=activities.filter(item=>item.kind==='social'&&item.groupId===assignment.groupId);
    if(zoneId==='cocktail-groups')for(const item of groupSocial)add(item.id);
    if(zoneId==='bar-customers')add(barActivity.id);
    const preference=zoneId==='stage-audience'?['watch','dance','reaction']
      :zoneId==='bar-customers'?['dance','reaction','watch']
      :zoneId==='cocktail-groups'?['reaction','dance','watch']
      :['dance','reaction','watch','social'];
    for(const kind of preference){
      const pool=local.map(id=>activityById.get(id)).filter(item=>item?.kind===kind)
        .sort((a,b)=>{
          const aTarget=activityChoiceTargets.get(a.id)||a.target,bTarget=activityChoiceTargets.get(b.id)||b.target;
          return Math.hypot(aTarget.x-starts[index].x,aTarget.y-starts[index].y)-Math.hypot(bTarget.x-starts[index].x,bTarget.y-starts[index].y);
        });
      const choiceCount=kind==='social'?3:2;
      if(activityChoiceProfile==='zone-spread-v1'&&['stage-audience','cocktail-groups','bar-customers','dance-floor'].includes(zoneId)&&pool.length>choiceCount){
        const origin=starts[index],nearby=pool.filter(item=>Math.hypot(item.target.x-origin.x,item.target.y-origin.y)<=2.5+1e-6);
        const sameGroup=nearby.filter(item=>item.groupId===assignment.groupId);
        const candidatePool=sameGroup.length>choiceCount?sameGroup:nearby.length>choiceCount?nearby:[];
        if(candidatePool.length>choiceCount){
          const center=candidatePool.reduce((sum,item)=>({x:sum.x+item.target.x/candidatePool.length,y:sum.y+item.target.y/candidatePool.length}),{x:0,y:0});
          const angular=[...candidatePool].sort((a,b)=>Math.atan2(a.target.y-center.y,a.target.x-center.x)-Math.atan2(b.target.y-center.y,b.target.x-center.x)
            ||Math.hypot(a.target.x-origin.x,a.target.y-origin.y)-Math.hypot(b.target.x-origin.x,b.target.y-origin.y)
            ||a.id.localeCompare(b.id));
          const members=activityGroupMembers.get(`${zoneId}|${assignment.groupId||''}`)||[index];
          const rank=members.indexOf(index),kindOffset=preference.indexOf(kind)*Math.max(1,Math.floor(angular.length/members.length));
          const offset=Math.floor(((rank+kindOffset)%members.length)*angular.length/members.length)%angular.length;
          const selectedIndexes=[offset];
          while(selectedIndexes.length<choiceCount){
            const next=(offset+Math.floor(angular.length/2)+selectedIndexes.length-1)%angular.length;
            if(!selectedIndexes.includes(next))selectedIndexes.push(next);
            else selectedIndexes.push((offset+selectedIndexes.length)%angular.length);
          }
          for(const selectedIndex of selectedIndexes)add(angular[selectedIndex]?.id);
        }else for(const item of pool.slice(0,choiceCount))add(item.id);
      }else for(const item of pool.slice(0,choiceCount))add(item.id);
    }
    const floorZoneIds=new Set(zoneSpecs.map(zone=>zone.id));
    const crossZone=activities.filter(item=>floorZoneIds.has(item.zoneId)&&item.zoneId!==zoneId&&['dance','watch','reaction'].includes(item.kind))
      .sort((a,b)=>{
        const aTarget=activityChoiceTargets.get(a.id)||a.target,bTarget=activityChoiceTargets.get(b.id)||b.target;
        return Math.hypot(aTarget.x-starts[index].x,aTarget.y-starts[index].y)-Math.hypot(bTarget.x-starts[index].x,bTarget.y-starts[index].y);
      });
    for(const offset of [index*7,index*7+Math.floor(crossZone.length/2)])add(crossZone.length?crossZone[offset%crossZone.length]?.id:null);
    if(!selected.length)add(activities.find(item=>item.kind==='dance')?.id);
    return Object.freeze(selected.slice(0,10));
  };
  const actors=Array.from({length:actorCount},(_,index)=>{
    const id=index+1,assignment=assignments[index]||{role:'dance-regular',zoneId:'dance-floor',groupId:'dance-floor-1'};
    const seed=seedActors.get(id),activityIds=chooseActivityIds(index,assignment);
    return Object.freeze({id,start:Object.freeze({...starts[index]}),activityIds,role:assignment.role||seed?.role||'dance-regular',
      zoneId:assignment.zoneId,groupId:assignment.groupId,fixedPosition:Boolean(assignment.fixedPosition)});
  });
  return Object.freeze({
    ...base,
    actors:Object.freeze(actors),activities:Object.freeze(activities),
    ...(viewerActorIds===null?{}:{viewerActorIds:Object.freeze([...viewerActorIds])}),
    requireViewerId,requireViewerJoin,viewerEntryTargets:Object.freeze(viewerEntryTargets.map(entry=>Object.freeze({actorId:entry.actorId,target:Object.freeze({...entry.target})}))),
    releaseViewerSlotsOnSafeExit,viewerExitClearTarget:safeViewerExitTarget,
    actorContact:'soft',minimumSpacing:actorMinimumSpacing,activityTargetSpacing:minimumActivitySpacing,activityChoiceProfile,navigationResolution,
    activityTargetPlacement,
    collision:Object.freeze({basisX:Object.freeze([47,23.5]),basisY:Object.freeze([-47,23.5]),halfWidth:9,top:13,bottom:2}),
    viewerCollision:Object.freeze({halfWidth:9,top:13,bottom:2}),
    worldPhysics,layout,entranceDoor,guardActorIds:Object.freeze([1,2]),
    groundSupportSurfaces:Object.freeze([...GROUND_SUPPORT_SURFACES,...DIRECTOR_ROLE_SURFACES]),
    roleSurfaces:Object.freeze(DIRECTOR_ROLE_SURFACES),
    roleZones:Object.freeze([
      Object.freeze({id:DJ_ROLE.zoneId,surfaceId:DJ_STAGE_SURFACE.id,elevation:DJ_STAGE_SURFACE.elevation,
        actorCount:assignments.filter(actor=>actor.zoneId===DJ_ROLE.zoneId).length,targetCount:activityIdsByZone.get(DJ_ROLE.zoneId).length}),
      ...BALCONY_SUPPORT_SURFACES.map(surface=>Object.freeze({id:surface.id,surfaceId:surface.id,elevation:surface.elevation,
        actorCount:assignments.filter(actor=>actor.zoneId===surface.id).length,targetCount:activityIdsByZone.get(surface.id).length})),
    ]),
    entranceArchitectureNoWalk:ENTRANCE_ARCHITECTURE_NO_WALK,
    entranceArchitectureNoPark:ENTRANCE_ARCHITECTURE_NO_PARK,
    entranceArchitectureRegionAt,
    zoneAtWorldPoint:Object.freeze(point=>roleSurfaceAtWorldPoint(point,0)?.id||zoneForScreen(project(point.x,point.y))),
    groundSupportAt:supportAt,
    groundSupportSweepClear:supportSweepClear,
    stagingZones:Object.freeze(zoneSpecs.map(({id,share})=>Object.freeze({id,share,targetCount:activityIdsByZone.get(id).length,startCount:assignments.filter(actor=>actor.zoneId===id).length}))),travelCells:Object.freeze([...travelCells]),travelLaneCells:Object.freeze([...travelLaneCells]),noParkCells:Object.freeze([...noParkCells]),
    standingTables:CLUB_STANDING_TABLES,
  });
}
