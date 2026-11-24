import { STANDING_TABLES } from '../../standing-club-real-motion-02/preview/standing-config.mjs';

const freezeTable=table=>Object.freeze({
  ...table,
  world:Object.freeze({...table.world}),
  interaction:Object.freeze({...table.interaction}),
  approaches:Object.freeze(table.approaches.map(point=>Object.freeze({...point}))),
  collision:Object.freeze({...table.collision}),
});

/** Existing approved table art with two additional left-side placements. */
export const CLUB_STANDING_TABLES=Object.freeze([
  ...STANDING_TABLES.map(table=>freezeTable({...table,collisionRadius:table.collisionRadius||0.38})),
  freezeTable({
    id:'left-neon-round',variant:'round',world:{x:0.5,y:4.5},interaction:{x:0.5,y:3.5},
    approaches:[{x:1.5,y:4.5},{x:0.5,y:3.5},{x:0.5,y:5.5},{x:1.5,y:5.5}],
    collision:{kind:'cell',x:1,y:5},collisionRadius:0.36,renderHeight:92,
  }),
  freezeTable({
    id:'left-crystal-square',variant:'square',world:{x:2.5,y:8.5},interaction:{x:2.5,y:7.5},
    approaches:[{x:2,y:8.5},{x:3.5,y:8.5},{x:2.5,y:7.5},{x:2.5,y:9.5}],
    collision:{kind:'cell',x:3,y:9},collisionRadius:0.36,renderHeight:92,
  }),
]);

/** Pot-foot anchors measured in the approved vegetation layer's 941x1672 plane.
 * Only bases that occupy an otherwise walkable floor/deck become solids;
 * foliage and plants on the non-walkable entrance facade remain decorative. */
export const SCENE_PLANT_BASES=Object.freeze([
  Object.freeze({id:'left-floor-palm',anchorPx:Object.freeze([231.5,840]),surfaceId:'main-club-floor',collisionRadius:0.28}),
  Object.freeze({id:'right-floor-palm',anchorPx:Object.freeze([913.5,1003]),surfaceId:'main-club-floor',collisionRadius:0.28}),
  Object.freeze({id:'east-floor-palm',anchorPx:Object.freeze([777.5,588]),surfaceId:'main-club-floor',collisionRadius:0.24}),
]);

export const DJ_ROLE=Object.freeze({
  actorId:4,role:'dj',zoneId:'dj-stage',groupId:'stage-performance',
  start:Object.freeze({x:21,y:21}),activityId:'dj-performance',
});

export const BALCONY_ROLE_ZONES=Object.freeze([
  Object.freeze({id:'west-upper-balcony',groupId:'balcony-west-upper',starts:Object.freeze([{x:13,y:25},{x:16,y:25}])}),
  Object.freeze({id:'east-upper-balcony',groupId:'balcony-east-upper',starts:Object.freeze([{x:25,y:13},{x:25,y:16}])}),
  Object.freeze({id:'west-lower-balcony',groupId:'balcony-west-lower',starts:Object.freeze([{x:15,y:23},{x:17,y:23}])}),
  Object.freeze({id:'east-lower-balcony',groupId:'balcony-east-lower',starts:Object.freeze([{x:25,y:19},{x:25,y:22}])}),
]);

export function balconyRoleCount(actorCount){
  if(!Number.isInteger(actorCount)||actorCount<0)return 0;
  return Math.min(8,Math.floor((actorCount+6)/12));
}

export function balconyRoleAssignments(actorCount,{startOverrides={}}={}){
  const count=balconyRoleCount(actorCount),assignments=[];
  for(let index=0;index<count;index+=1){
    const zone=BALCONY_ROLE_ZONES[index%BALCONY_ROLE_ZONES.length];
    const member=Math.floor(index/BALCONY_ROLE_ZONES.length);
    assignments.push(Object.freeze({
      role:'balcony-guest',zoneId:zone.id,groupId:zone.groupId,fixedPosition:true,
      activityId:`balcony-station-${index+1}`,
      start:startOverrides[zone.id]?.[member%zone.starts.length]||zone.starts[member%zone.starts.length],
    }));
  }
  return Object.freeze(assignments);
}
