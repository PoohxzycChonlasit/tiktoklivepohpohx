import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WorldDirector } from '../../../public/src/world-director.mjs';
import { createWorldPhysics, sweptCircleClear } from '../../../public/src/world-physics.mjs';
import { createPhysicsStandingClubConfig } from './physics-config.mjs';
import {
  BALCONY_SUPPORT_SURFACES, balconyFrontRailDepth, balconyFrontRailY,
  balconySupportAt, balconyUsableAt, roleSurfaceScreenPoint, roleSurfaceWorldPoint,
} from './scene-support.mjs';

const assetManifest=JSON.parse(readFileSync(new URL('../../asset-registration-02/asset-manifest.json',import.meta.url),'utf8'));

test('eight balcony guests have unique fixed Director anchors on their assigned raised decks',()=>{
  const config=createPhysicsStandingClubConfig(assetManifest.objects.bar,{actorCount:99});
  const guests=config.actors.filter(actor=>actor.role==='balcony-guest');
  assert.equal(guests.length,8);
  assert.deepEqual(guests.map(actor=>actor.id),[5,6,7,8,9,10,11,12]);
  assert.ok(guests.every(actor=>actor.fixedPosition));
  assert.equal(new Set(guests.map(actor=>`${actor.start.x},${actor.start.y}`)).size,8);

  for(const actor of guests){
    const assigned=config.activities.filter(activity=>actor.activityIds.includes(activity.id));
    assert.equal(assigned.length,1,`actor ${actor.id} has one station activity`);
    assert.equal(assigned[0].kind,'reaction');
    assert.deepEqual(assigned[0].target,actor.start);
    const support=config.groundSupportAt(actor.start,config.worldPhysics.actorRadius);
    assert.equal(support?.surfaceId,actor.zoneId,`actor ${actor.id} is supported by its assigned deck`);
    const point=roleSurfaceScreenPoint(actor.zoneId,actor.start);
    const surface=BALCONY_SUPPORT_SURFACES.find(item=>item.id===actor.zoneId);
    assert.equal(balconySupportAt(point)?.surfaceId,actor.zoneId,`actor ${actor.id} projects onto the visible deck polygon`);
    assert.equal(balconyUsableAt(point)?.surfaceId,actor.zoneId,`actor ${actor.id} stands inside the inset usable deck zone`);
    assert.ok(surface.usableScreenVertices.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)),`actor ${actor.id} has explicit usable deck geometry`);
    assert.ok(Math.abs(roleSurfaceWorldPoint(actor.zoneId,point).x-actor.start.x)<1e-6);
    assert.ok(Math.abs(roleSurfaceWorldPoint(actor.zoneId,point).y-actor.start.y)<1e-6);
    const railY=balconyFrontRailY(surface,point.x);
    assert.ok(railY-point.y>=8,`actor ${actor.id} stands behind its front rail with visible deck clearance`);
    assert.ok(point.y<balconyFrontRailDepth(surface),`actor ${actor.id} is drawn before the foreground rail`);
  }
});

test('Director keeps balcony actors at their world and screen anchors during autonomous gestures',()=>{
  const config=createPhysicsStandingClubConfig(assetManifest.objects.bar,{actorCount:99});
  const director=new WorldDirector({random:()=>0.41,barLayout:config.layout,actorCapacity:100});
  director.configureAutonomy(config);
  director.start();
  const guests=director.characters.filter(actor=>actor.autonomy?.role==='balcony-guest');
  const before=new Map(guests.map(actor=>[actor.id,{...actor.position}]));
  const enteredGesture=new Set();
  for(let tick=0;tick<120;tick+=1){
    director.advance(0.1);
    for(const actor of guests){
      const anchor=before.get(actor.id);
      assert.deepEqual(actor.position,anchor,`actor ${actor.id} world XY remains fixed`);
      assert.notEqual(actor.autonomy.state,'navigating',`actor ${actor.id} never enters a walking route`);
      assert.ok(!actor.autonomy.destination||
        (actor.autonomy.destination.x===anchor.x&&actor.autonomy.destination.y===anchor.y),
      `actor ${actor.id} only has its assigned standing destination`);
      if(actor.autonomy.state==='reacting')enteredGesture.add(actor.id);
      const surface=BALCONY_SUPPORT_SURFACES.find(item=>item.id===actor.autonomy.zoneId);
      assert.equal(config.groundSupportAt(actor.position,config.worldPhysics.actorRadius)?.surfaceId,surface.id);
    }
  }
  assert.ok(enteredGesture.size>0,'station guests animate through the existing reaction state');
  assert.equal(director.characters.filter(actor=>actor.autonomy||actor.user).length,99,'all NPC actors remain registered');
  director.stop();
});

test('fixed-position Director registrations reject activity destinations away from their station',()=>{
  const layout={width:12,height:12,blocked:[],speed:2,approach:{x:10,y:10}};
  const actors=[
    {id:0,start:{x:1,y:1},activityIds:['fixed'],fixedPosition:true},
    ...[1,2,3,4].map(id=>({id,start:{x:1,y:id+2},activityIds:[`hold-${id}`]})),
  ];
  const activities=[
    {id:'fixed',kind:'reaction',target:{x:2,y:1}},
    ...[1,2,3,4].map(id=>({id:`hold-${id}`,kind:'watch',target:{x:id+2,y:id+2}})),
  ];
  const director=new WorldDirector({barLayout:layout,actorCapacity:5});
  assert.throws(()=>director.configureAutonomy({actors,activities,layout,actorContact:'soft',
    collision:{halfWidth:1,top:1,bottom:0}}),/Fixed-position actor 0/);
});

test('raised-role screen mapping follows each east balcony span without changing solid support',()=>{
  const config=createPhysicsStandingClubConfig(assetManifest.objects.bar,{actorCount:99});
  const world=createWorldPhysics(config.layout,config.worldPhysics);
  for(const zoneId of ['east-upper-balcony','east-lower-balcony']){
    const [first,second]=config.actors.filter(actor=>actor.zoneId===zoneId);
    assert.ok(first&&second);
    assert.equal(first.start.x,second.start.x,'logical island depth axis stays fixed');
    assert.notEqual(first.start.y,second.start.y,'station locations use the long balcony axis');
    const a=roleSurfaceScreenPoint(zoneId,first.start),b=roleSurfaceScreenPoint(zoneId,second.start);
    assert.ok(Math.abs(a.x-b.x)>70,`${zoneId} guests occupy separate visible deck stations`);
    for(const point of [first.start,second.start]){
      assert.equal(config.groundSupportAt(point,config.worldPhysics.actorRadius)?.surfaceId,zoneId);
      assert.equal(sweptCircleClear(world,point,point,config.worldPhysics.actorRadius),true);
    }
  }
});

test('balcony anchors follow the deck diagonals and sit on the deck side of the rail band',()=>{
  const config=createPhysicsStandingClubConfig(assetManifest.objects.bar,{actorCount:99});
  const byId=new Map(config.actors.filter(actor=>actor.role==='balcony-guest').map(actor=>[actor.id,actor]));
  const feet=new Map([...byId].map(([id,actor])=>[id,roleSurfaceScreenPoint(actor.zoneId,actor.start)]));
  assert.ok(feet.get(5).y>feet.get(9).y,'west upper deck rises toward the center');
  assert.ok(feet.get(7).y>feet.get(11).y,'west lower deck rises toward the center');
  assert.ok(feet.get(6).y<feet.get(10).y,'east upper deck falls toward the outside');
  assert.ok(feet.get(8).y<feet.get(12).y,'east lower deck falls toward the outside');
  for(const id of [5,6,7,8,9,10,11,12]){
    const foot=feet.get(id),surface=BALCONY_SUPPORT_SURFACES.find(item=>item.id===byId.get(id).zoneId);
    const railY=balconyFrontRailY(surface,foot.x);
    assert.equal(balconyUsableAt(foot)?.surfaceId,surface.id,`actor ${id} foot is inside the inset deck, away from the railing itself`);
    assert.ok(railY-foot.y>=8&&railY-foot.y<=12,`actor ${id} foot is behind the measured foreground rail line`);
    assert.ok(foot.y<balconyFrontRailDepth(surface),`actor ${id} remains behind the foreground rail layer`);
  }
});
