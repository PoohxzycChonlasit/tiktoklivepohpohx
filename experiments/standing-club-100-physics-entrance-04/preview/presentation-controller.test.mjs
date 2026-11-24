import test from 'node:test';
import assert from 'node:assert/strict';
import { PresentationController } from './presentation-controller.mjs';
import { BALCONY_SUPPORT_SURFACES } from './scene-support.mjs';

const step=(controller,seconds,count)=>{let frame;for(let i=0;i<count;i++)frame=controller.tick(seconds);return frame;};

test('mock beat clock is deterministic for the same elapsed-time steps',()=>{
  const left=new PresentationController(),right=new PresentationController();
  const deltas=Array.from({length:240},(_,index)=>index%2?.016:.017);
  for(const delta of deltas){left.tick(delta);right.tick(delta);}
  assert.deepEqual(left.snapshot(),right.snapshot());
});

test('beat clock follows its configured BPM and can pause independently',()=>{
  const controller=new PresentationController({bpm:120});
  step(controller,1/60,60);
  assert.equal(controller.snapshot().beatClock.beatCount,2);
  const frozen=controller.snapshot().beatTimeSeconds;
  controller.setBeatClockEnabled(false);step(controller,1/60,60);
  assert.equal(controller.snapshot().beatTimeSeconds,frozen);
  controller.setSpotlightsEnabled(true);
  assert.equal(controller.tick(1/60).lighting.spotlightsEnabled,true);
});

test('beat-reactive light pulse is capped when low-flash is enabled',()=>{
  const controller=new PresentationController({bpm:120,lowFlash:true});
  const frame=controller.tick(0);
  assert.ok(frame.lighting.beatNeonPulse<=.11);
  controller.setLowFlash(false);
  assert.ok(controller.tick(0).lighting.beatNeonPulse<=.27);
});

test('stage-light intensity varies with the mock beat and remains restrained',()=>{
  const controller=new PresentationController({bpm:120,lowFlash:true});
  const onBeat=controller.tick(0).lighting.spotlightIntensity;
  const offBeat=step(controller,.025,10).lighting.spotlightIntensity;
  assert.ok(onBeat>offBeat);
  assert.ok(onBeat<=.616);
  assert.ok(offBeat>=.56);
});

test('spotlights and beat-reactive neon have independent manual switches',()=>{
  const controller=new PresentationController();
  controller.setSpotlightsEnabled(false);controller.setBeatNeonEnabled(false);
  const frame=controller.tick(.05);
  assert.equal(frame.lighting.spotlightsEnabled,false);
  assert.equal(frame.lighting.beatNeonEnabled,false);
  assert.equal(frame.lighting.beatNeonPulse,0);
  assert.equal(frame.clock.enabled,true);
});

test('camera presets interpolate smoothly and immediate Wide clears a transition',()=>{
  const controller=new PresentationController();
  const initial=controller.tick(0).camera;
  assert.equal(controller.setCameraPreset('dj-focus'),true);
  assert.equal(controller.tick(0).camera.zoom,initial.zoom);
  const middle=controller.tick(.4).camera;
  assert.ok(middle.zoom>1&&middle.zoom<1.5);
  assert.equal(middle.transitioning,true);
  controller.returnToWide();
  const wide=controller.tick(0).camera;
  assert.equal(wide.preset,'wide-club');assert.equal(wide.zoom,1);assert.equal(wide.transitioning,false);
  assert.equal(controller.setCameraPreset('not-a-preset'),false);
});

test('balcony focus frames both supported balcony wings without cropping the deck footprints',()=>{
  const width=941,height=1672,controller=new PresentationController({width,height});
  assert.equal(controller.setCameraPreset('balcony-focus'),true);
  step(controller,1/60,120);
  const camera=controller.snapshot().camera;
  for(const surface of BALCONY_SUPPORT_SURFACES){
    for(const [x,y] of surface.screenVertices){
      const screenX=width*.5+(x-camera.x)*camera.zoom;
      const screenY=height*.5+(y-camera.y)*camera.zoom;
      assert.ok(screenX>=-1&&screenX<=width+1,`${surface.id} remains horizontally in frame`);
      assert.ok(screenY>=0&&screenY<=height,`${surface.id} remains vertically in frame`);
    }
  }
  assert.equal(camera.zoom,1);
});

test('reduced motion limits camera zoom and spotlight sweep without disabling controls',()=>{
  const standard=new PresentationController(),reduced=new PresentationController({reducedMotion:true});
  standard.setCameraPreset('dj-focus');reduced.setCameraPreset('dj-focus');
  step(standard,1/60,90);step(reduced,1/60,90);
  assert.ok(reduced.snapshot().camera.zoom<standard.snapshot().camera.zoom);
  const standardAim=step(standard,1/60,60).lighting.beams[0].target.x;
  const reducedAim=step(reduced,1/60,60).lighting.beams[0].target.x;
  assert.ok(Math.abs(reducedAim-540)<Math.abs(standardAim-540));
  assert.equal(reduced.snapshot().camera.preset,'dj-focus');
});

test('Director-independent controls are recorded as presentation events only',()=>{
  const controller=new PresentationController();
  controller.setBeatClockEnabled(false);controller.setSpotlightsEnabled(false);controller.setBeatNeonEnabled(false);
  controller.setReducedMotion(true);controller.setLowFlash(true);controller.setCameraPreset('dance-floor');
  const state=controller.snapshot();
  assert.deepEqual(state.controlEvents.map(event=>event.type),['beat-clock','spotlights','beat-neon','reduced-motion','low-flash','camera-preset']);
  assert.equal(state.camera.preset,'dance-floor');
});

test('concert show phases transition beam colors continuously and expose Thai phase labels',()=>{
  const controller=new PresentationController();
  const start=controller.tick(0),beforeBoundary=step(controller,11.999/120,120),afterBoundary=controller.tick(.003);
  assert.equal(start.showPhase.id,'warm-up');
  assert.equal(start.showPhase.label,'เริ่มงาน');
  assert.equal(afterBoundary.showPhase.id,'build');
  assert.ok(beforeBoundary.lighting.beams.every((beam,index)=>beam.color===afterBoundary.lighting.beams[index].color));
  assert.ok(afterBoundary.lighting.beamAlpha<=.72);
});
