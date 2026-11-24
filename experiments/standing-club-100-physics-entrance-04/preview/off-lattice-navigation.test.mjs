import test from 'node:test';
import assert from 'node:assert/strict';
import { WorldDirector } from '../../../public/src/world-director.mjs';

const makeFixture=(solids=[])=>{
  const layout={width:12,height:12,blocked:[],speed:2,approach:{x:10,y:10}};
  const worldPhysics={bounds:{minX:-0.5,minY:-0.5,maxX:11.5,maxY:11.5},actorRadius:0.05,solids};
  const starts=[{x:1,y:1},{x:1,y:3},{x:1,y:5},{x:1,y:7},{x:1,y:9}];
  const actors=starts.map((start,id)=>({id,start,activityIds:[`activity-${id}`]}));
  const activities=starts.map((_,id)=>({id:`activity-${id}`,kind:'dance',target:id===0?{x:9.23,y:8.23}:{x:2,y:1+id*2},durationSeconds:[100,100]}));
  const director=new WorldDirector({random:()=>0.5,barLayout:layout,actorCapacity:5});
  director.configureAutonomy({actors,activities,layout,speed:2.4,minimumSpacing:0.1,idleSeconds:[0.05,0.05],
    collision:{basisX:[1,0],basisY:[0,1],halfWidth:0.05,top:0.1,bottom:0},actorContact:'soft',worldPhysics,navigationResolution:0.5});
  return {director,worldPhysics,layout,activities};
};

test('Director navigates to and settles at the exact supported off-lattice activity endpoint',()=>{
  const {director,worldPhysics,activities}=makeFixture();
  director.start();
  for(const actor of director.characters.filter(actor=>actor.id!==0))actor.autonomy.remaining=100;
  const target=activities[0].target;
  let reached=false;
  for(let tick=0;tick<150;tick+=1){
    director.advance(0.1);
    const actor=director.characters[0];
    assert.ok(Math.hypot(actor.position.x-target.x,actor.position.y-target.y)<1e-6||actor.autonomy.state==='navigating',
      'actor may settle only at the registered off-lattice target');
    if(Math.hypot(actor.position.x-target.x,actor.position.y-target.y)<1e-6){reached=true;break;}
  }
  assert.equal(reached,true,'the route includes a real off-lattice final movement segment');
  assert.equal(director.characters[0].autonomy.state,'dancing');
  assert.equal(director.characters[0].autonomy.destination.x,target.x);
  assert.equal(director.characters[0].autonomy.destination.y,target.y);
  assert.ok(director.characters[0].autonomy.diagnostics.activitySelectionRouteSuccesses>0);
});

test('Director rejects an off-lattice endpoint whose final segment crosses a solid',()=>{
  const wall={id:'endpoint-test-wall',category:'wall',shape:'polygon',vertices:[
    {x:9.07,y:8.07},{x:9.14,y:8.07},{x:9.14,y:8.14},{x:9.07,y:8.14},
  ]};
  assert.throws(()=>makeFixture([wall]),/Each autonomous activity needs a unique registered dance or sofa destination/);
});
