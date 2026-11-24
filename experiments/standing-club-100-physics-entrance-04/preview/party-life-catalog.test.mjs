import test from 'node:test';
import assert from 'node:assert/strict';
import { PARTY_APPEARANCE_LOOKS, appearanceForActorId } from './party-appearance-catalog.mjs';
import { PARTY_DANCE_ROUTINES } from './party-dance-catalog.mjs';
import { PartyLifeController } from './party-life-controller.mjs';
import { sampleDancePose } from '../../standing-club-real-motion-02/preview/motion-library.mjs';

const poseVector=value=>['torso','leftArm','rightArm','leftLeg','rightLeg','leftKnee','rightKnee','bounce']
  .map(key=>Number(value[key]||0).toFixed(3)).join(':');

test('04F keeps 12 distinct data-driven looks and stable nearby non-clone assignments',()=>{
  assert.equal(PARTY_APPEARANCE_LOOKS.length,12);
  assert.equal(new Set(PARTY_APPEARANCE_LOOKS.map(item=>item.id)).size,12);
  assert.equal(new Set(PARTY_APPEARANCE_LOOKS.map(item=>item.label)).size,12);
  for(let actorId=1;actorId<=100;actorId++){
    const base=((actorId-1)%5)+1;
    for(let otherId=actorId+1;otherId<=Math.min(100,actorId+4);otherId++){
      const otherBase=((otherId-1)%5)+1;
      assert.ok(base!==otherBase||appearanceForActorId(actorId).id!==appearanceForActorId(otherId).id,
        `adjacent actor IDs ${actorId} and ${otherId} map to the same base/look pair`);
    }
  }
  assert.doesNotThrow(()=>appearanceForActorId(0));
  assert.throws(()=>appearanceForActorId(-1),RangeError);
});

test('04F provides 24 routines with visibly changing interpolated poses',()=>{
  assert.equal(PARTY_DANCE_ROUTINES.length,24);
  assert.equal(new Set(PARTY_DANCE_ROUTINES.map(item=>item.id)).size,24);
  const allPoseSignatures=new Set();
  for(const dance of PARTY_DANCE_ROUTINES){
    const duration=dance.beats*60/120;
    const samples=Array.from({length:12},(_,index)=>sampleDancePose(dance.id,duration*index/12,0,PARTY_DANCE_ROUTINES));
    const unique=new Set(samples.map(poseVector));
    assert.ok(unique.size>=4,`${dance.id} produced only ${unique.size} unique interpolated poses`);
    assert.ok(samples.some(value=>Math.abs(value.leftLeg)+Math.abs(value.rightLeg)+Math.abs(value.leftKnee)+Math.abs(value.rightKnee)>.1),
      `${dance.id} never articulates its legs`);
    for(const signature of unique)allPoseSignatures.add(signature);
    const legacyRoutine=PARTY_DANCE_ROUTINES.indexOf(dance)<12;
    assert.ok(samples.every(value=>Math.abs(value.bounce)<=(legacyRoutine?3:.61)),`${dance.id} exceeds its bounded vertical bounce envelope`);
  }
  assert.ok(allPoseSignatures.size>=48,'the library should contain broad pose diversity across routines');
  assert.notDeepEqual(
    sampleDancePose(PARTY_DANCE_ROUTINES[12].id,.17,0,PARTY_DANCE_ROUTINES),
    sampleDancePose(PARTY_DANCE_ROUTINES[13].id,.17,0,PARTY_DANCE_ROUTINES),
  );
});

test('04F manual controls and 24-step showcase stay presentation-only and restore prior selections',()=>{
  const controller=new PartyLifeController({secondsPerDance:1});
  assert.equal(controller.snapshot().secondsPerShowcaseDance,1);
  assert.ok(controller.setAppearance(13,PARTY_APPEARANCE_LOOKS[4].id,0));
  assert.ok(controller.playDance(13,PARTY_DANCE_ROUTINES[2].id,0));
  assert.equal(controller.startShowcase(13,0),true);
  const seenLooks=new Set(),seenDances=new Set();
  for(let index=0;index<PARTY_DANCE_ROUTINES.length;index++){
    controller.tick(index+0.01);
    const event=controller.snapshot().events.findLast(item=>item.type==='showcase-step');
    seenLooks.add(event.value.lookId);seenDances.add(event.value.routineId);
  }
  assert.equal(seenLooks.size,12);
  assert.equal(seenDances.size,24);
  controller.tick(24.1);
  assert.equal(controller.snapshot().showcase,null);
  assert.equal(controller.snapshot().appearances[13],PARTY_APPEARANCE_LOOKS[4].id);
  assert.equal(controller.snapshot().dances[13].routineId,PARTY_DANCE_ROUTINES[2].id);
  assert.equal(controller.appearanceFor(13,'security'),null);
  assert.equal(controller.appearanceFor(13,'dj'),null);
  assert.equal(controller.stopDance(13,25),true);
  assert.equal(controller.danceFor(13),null);
  assert.equal(controller.setAppearance(-1,PARTY_APPEARANCE_LOOKS[0].id),false);
  assert.equal(controller.playDance(13,'unknown',25),false);
});
