import test from 'node:test';
import assert from 'node:assert/strict';
import { FRAMES, drawViewer, poseFor } from './avatar-renderer.mjs';

test('director state selects idle, alternating walk and drink pose',()=>{
 assert.equal(poseFor({},0),'idle');assert.equal(poseFor({action:{state:'navigating'}},0),'walkB');assert.equal(poseFor({action:{state:'navigating'}},.3),'walkA');assert.equal(poseFor({action:{state:'interacting'}},1),'bar');
 for(const frame of Object.values(FRAMES)){assert.equal(frame.foot.length,2);assert.equal(frame.neck.length,2);assert.ok(frame.foot[1]>frame.neck[1]);}
 assert.equal(poseFor({action:{objectId:'vip-sofa',state:'sitting'}},1),'sofa');
 const offsets=Object.entries(FRAMES).filter(([name])=>name!=='sofa').map(([,f])=>[(f.neck[0]-f.foot[0])*f.scale,(f.neck[1]-f.foot[1])*f.scale]);
 for(const p of offsets)assert.ok(Math.hypot(p[0]-offsets[0][0],p[1]-offsets[0][1])<5,'neck drifts between poses');
 const seated=FRAMES.sofa;assert.deepEqual(seated.neck,[113,304]);assert.deepEqual(seated.hip,[145,470]);assert.deepEqual(seated.foot,[276,550]);
});
test('each body transition draws exactly one portrait and anchors body feet at projected point',()=>{
 const calls=[],ctx={save(){},restore(){},beginPath(){},arc(...x){calls.push(['arc',...x])},fill(){},clip(){},stroke(){},drawImage(...x){calls.push(['image',...x])}};
 const assets={bodies:{id:'bodies'},bar:{id:'bar'},portrait:{id:'photo'},fallback:{id:'fallback'}},transitions=new Map(),point={x:200,y:300};
 for(const [state,t] of [['idle',0],['navigating',1],['interacting',2],['resumed',3]]){
   calls.length=0;drawViewer(ctx,{id:4,action:{state}},point,t,assets,transitions);
   assert.equal(calls.filter(c=>c[0]==='image'&&c[1]===assets.portrait).length,1);
   const body=calls.find(c=>c[0]==='image'&&c[1]!==assets.portrait), frame=Object.values(FRAMES).find(f=>f.sheet===body[1].id && f.sx===body[2]);
   assert.ok(frame);assert.ok(Math.abs((body[6]+frame.foot[0]*frame.scale)-point.x)<1e-7);assert.ok(Math.abs((body[7]+frame.foot[1]*frame.scale)-point.y)<1e-7);
 }
});
