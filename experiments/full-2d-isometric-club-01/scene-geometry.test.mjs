import test from 'node:test';
import assert from 'node:assert/strict';
import {WorldDirector} from '../../public/src/world-director.mjs';
import {PREVIEW_BAR, INITIAL_ACTOR_CELLS, seedSceneActors, project, visibleActors, sceneRenderOrder} from './scene-geometry.mjs';

test('bar approach is outside its conservatively blocked footprint',()=>{
 assert.ok(!PREVIEW_BAR.blocked.some(p=>p.x===PREVIEW_BAR.approach.x&&p.y===PREVIEW_BAR.approach.y));
 const p=project(PREVIEW_BAR.approach.x,PREVIEW_BAR.approach.y);assert.ok(p.y>1015);
});
test('viewer route avoids static NPC cells and blocked counter cells through recovery',()=>{
 const d=new WorldDirector({barLayout:PREVIEW_BAR});d.start();
 d.ingest({type:'chat',eventId:'mock:geometry',timestampMs:1,viewer:{providerUserId:'geometry',displayName:'Guest'},text:'BAR'});
 let began=false,finished=false;
 for(let i=0;i<250;i++){
  d.advance(.1);const p=d.project(),viewer=p.characters.find(c=>c.user==='Guest');if(!viewer)continue;
  began ||= viewer.action?.state==='navigating';finished ||= viewer.action?.state==='resumed';
  for(const npc of p.characters.filter(c=>!c.user))assert.ok(Math.hypot(viewer.position.x-npc.position.x,viewer.position.y-npc.position.y)>1e-7);
  for(const block of PREVIEW_BAR.blocked)assert.ok(Math.hypot(viewer.position.x-block.x,viewer.position.y-block.y)>1e-7);
  const screen=project(viewer.position.x,viewer.position.y);
  assert.ok(!(screen.x>=800 && screen.x<=1100 && screen.y>=875 && screen.y<=1015),'foot entered counter footprint');
  if(finished){assert.deepEqual(viewer.position,PREVIEW_BAR.approach);break;}
 }
 assert.ok(began&&finished);
});
test('no actor is hidden and bar front is ordered between rear and front actors',()=>{
 const viewer={id:1,user:'Guest',position:{x:9,y:4}},npc={id:2,user:null,position:{x:9,y:4}};
 assert.deepEqual(visibleActors([viewer,npc]).map(x=>x.id),[1,2]);
 const rear={id:3,user:'Rear',position:{x:8,y:4}},front={id:4,user:'Front',position:{x:12,y:5}};
 const order=sceneRenderOrder([rear,front]);assert.ok(order.findIndex(i=>i.actor?.id===3)<order.findIndex(i=>i.barFront));assert.ok(order.findIndex(i=>i.actor?.id===4)>order.findIndex(i=>i.barFront));
});
test('scene starts with distinct spaced actors owned by the director',()=>{
 const d=new WorldDirector({barLayout:PREVIEW_BAR});seedSceneActors(d);assert.deepEqual(d.characters.map(c=>c.position),INITIAL_ACTOR_CELLS);
 for(let i=0;i<INITIAL_ACTOR_CELLS.length;i++)for(let j=i+1;j<INITIAL_ACTOR_CELLS.length;j++){
  const a=project(INITIAL_ACTOR_CELLS[i].x,INITIAL_ACTOR_CELLS[i].y),b=project(INITIAL_ACTOR_CELLS[j].x,INITIAL_ACTOR_CELLS[j].y);
  assert.ok(Math.abs(a.x-b.x)>=65 || Math.abs(a.y-b.y)>=90,`actors ${i} and ${j} overlap`);
 }
 d.start();assert.throws(()=>seedSceneActors(d));
});
test('the seeded club preserves the viewer to bar route',()=>{
 const d=new WorldDirector({barLayout:PREVIEW_BAR});seedSceneActors(d);d.start();d.ingest({type:'chat',eventId:'mock:seeded',timestampMs:1,viewer:{providerUserId:'mock',displayName:'Guest'},text:'BAR'});
 for(let i=0;i<250;i++){
  d.advance(.1);const snapshot=d.project(),viewer=snapshot.characters.find(c=>c.user==='Guest');if(!viewer)continue;
  const vp=project(viewer.position.x,viewer.position.y);
  for(const npc of snapshot.characters.filter(c=>!c.user)){
   const np=project(npc.position.x,npc.position.y);
   assert.ok(Math.abs(vp.x-np.x)>=65||Math.abs(vp.y-np.y)>=90,`viewer overlaps actor ${npc.id}`);
  }
 }
 const viewer=d.project().characters.find(c=>c.user==='Guest');assert.equal(viewer.action?.state,'resumed');assert.deepEqual(viewer.position,PREVIEW_BAR.approach);
});
