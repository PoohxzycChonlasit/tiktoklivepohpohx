import test from 'node:test';
import assert from 'node:assert/strict';
import { WorldDirector } from '../public/src/world-director.mjs';
import { BAR_LAYOUT, routeToTarget } from '../public/src/bar-layout.mjs';
import { normalizeLiveEvent } from '../public/src/event-normalizer.mjs';

const evt=(eventId, id='one', name='Guest')=>({type:'chat',eventId,timestampMs:1,viewer:{providerUserId:id,displayName:name},text:'BAR'});
const step=(d,n=1)=>{for(let i=0;i<n;i++)d.advance(.1)};
const actor=(d,id='id:one')=>d.project().characters.find(c=>c.identityKey===id);
test('bar flows through director with stable provider identity, movement, release and deduplication',()=>{
 const d=new WorldDirector();d.start();assert.equal(d.ingest(evt('mock:a')).accepted,true);step(d);
 const initial=actor(d), start={...initial.position};assert.equal(initial.action.state,'requested');assert.equal(d.project().bar.occupantId,initial.id);
 assert.equal(d.ingest(evt('mock:a')).reason,'duplicate');step(d,10);assert.notDeepEqual(actor(d).position,start);
 let sawInteraction=false,sawCompleted=false;for(let i=0;i<200;i++){step(d);const state=actor(d).action.state;sawInteraction ||= state==='interacting';sawCompleted ||= state==='completed';if(state==='resumed')break;}
 assert.ok(sawInteraction&&sawCompleted);assert.deepEqual(actor(d).position,BAR_LAYOUT.approach);assert.equal(d.project().bar.occupantId,null);assert.equal(actor(d).action.state,'resumed');
 assert.equal(d.ingest(evt('mock:b','one','Renamed')).accepted,true);step(d,2);assert.equal(actor(d).id,initial.id);assert.equal(d.project().characters.filter(c=>c.identityKey==='id:one').length,1);assert.equal(actor(d).action.eventId,'mock:b');
});
test('fractional route replanning can use the free endpoint of its current grid edge',()=>{
 const route=routeToTarget({x:9.1,y:9},{x:11,y:4},BAR_LAYOUT,[{x:10,y:9}]);
 assert.ok(route);
 assert.deepEqual(route[0],{x:9.1,y:9});
 assert.deepEqual(route[1],{x:9,y:9});
});
test('occupied requests cancel without replacing the active reservation; separate later request can succeed',()=>{
 const d=new WorldDirector();d.start();d.ingest(evt('mock:a'));step(d);d.ingest(evt('mock:b','two','Other'));step(d,3);
 assert.equal(actor(d,'id:two').lastBarResult.reason,'occupied');assert.equal(d.project().bar.occupantId,actor(d).id);
 step(d,180);d.ingest(evt('mock:c','two','Other'));step(d,2);assert.equal(d.project().bar.occupantId,actor(d,'id:two').id);
});
test('unreachable layout cancels safely; pause freezes and stop releases',()=>{
 const d=new WorldDirector({barLayout:{...BAR_LAYOUT,blocked:[...BAR_LAYOUT.blocked,BAR_LAYOUT.approach]}});d.start();d.ingest(evt('mock:a'));step(d);assert.equal(actor(d).action.reason,'unreachable');assert.equal(d.project().bar.occupantId,null);
 const e=new WorldDirector();e.start();e.ingest(evt('mock:b'));step(e,5);let p=actor(e).position;e.pause();step(e,10);assert.deepEqual(actor(e).position,p);e.start();e.stop();assert.equal(e.project().bar.occupantId,null);assert.equal(actor(e).action.reason,'stopped');
 e.start();e.ingest(evt('mock:c'));step(e,180);assert.equal(actor(e).action.state,'resumed');assert.deepEqual(actor(e).position,BAR_LAYOUT.approach);
});
test('avatars are optional local references and identity fallbacks do not merge distinct provider ids',()=>{
 assert.equal(normalizeLiveEvent(evt('mock:a')).viewer.avatarRef,undefined);
 assert.throws(()=>normalizeLiveEvent({...evt('mock:x'),viewer:{providerUserId:'x',displayName:'X',avatarRef:'https://example.com/a.png'}}));
 const d=new WorldDirector();d.start();d.ingest({...evt('mock:a','one','Same'),viewer:{providerUserId:'one',displayName:'Same',avatarRef:'assets/portrait.png'}});step(d);d.ingest(evt('mock:b','two','Same'));step(d,3);
 assert.notEqual(actor(d).id,actor(d,'id:two').id);assert.equal(actor(d).avatarRef,'assets/portrait.png');assert.equal(actor(d,'id:two').avatarRef,null);
 const snap=d.project();snap.characters[0].position.x=999;assert.notEqual(d.project().characters[0].position.x,999);
});
