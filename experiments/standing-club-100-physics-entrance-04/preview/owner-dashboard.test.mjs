import test from 'node:test';
import assert from 'node:assert/strict';
import { PresentationController } from './presentation-controller.mjs';
import { applyOwnerComparisonPreset, ownerDashboardMode, resetOwnerPreview, viewerControlsEnabled } from './owner-dashboard.mjs';

test('owner dashboard is selected for the 04E owner and lighting missions',()=>{
  assert.equal(ownerDashboardMode('04e-owner-visible-defect-recovery-02'),'owner-studio');
  assert.equal(ownerDashboardMode('04e-live-light-and-camera-01'),'owner-studio');
  assert.equal(ownerDashboardMode('04f-party-life-visual-slice-01'),'preview');
});

test('mock viewer controls recover after cancellation but stay locked during navigation or interaction',()=>{
  const entered={lastEntranceResult:{state:'completed'}};
  assert.equal(viewerControlsEnabled(null),false);
  assert.equal(viewerControlsEnabled({action:{state:'resumed'}}),false);
  for(const state of ['requested','navigating','waiting','interacting'])assert.equal(viewerControlsEnabled({...entered,action:{state}}),false);
  assert.equal(viewerControlsEnabled({...entered,action:{state:'cancelled'}}),true);
  assert.equal(viewerControlsEnabled({...entered,action:{state:'resumed'}}),true);
});

test('reset restores presentation defaults without touching simulation state',()=>{
  const controller=new PresentationController({width:1080,height:1920});
  controller.setBeatClockEnabled(false);controller.setSpotlightsEnabled(false);controller.setBeatNeonEnabled(false);
  controller.setBpm(150);controller.setReducedMotion(true);controller.setLowFlash(false);controller.setCameraPreset('dj-focus');
  const state={directorSceneTime:88.5,actors:100};
  const stage={value:'during'},status={textContent:''};
  const controls={refresh(message){this.message=message;}};
  const root={querySelector(selector){return selector==='#capture-stage'?stage:selector==='#owner-reset-status'?status:null;}};
  const result=resetOwnerPreview({controller,controls,root});
  assert.equal(result.beatClock.enabled,true);assert.equal(result.beatClock.bpm,120);
  assert.equal(result.spotlightsEnabled,true);assert.equal(result.beatNeonEnabled,true);
  assert.equal(result.reducedMotion,false);assert.equal(result.lowFlash,true);
  assert.equal(result.camera.preset,'wide-club');assert.equal(result.camera.zoom,1);
  assert.equal(stage.value,'reset');assert.match(status.textContent,/ไม่รีเซ็ตตัวละคร/);
  assert.deepEqual(state,{directorSceneTime:88.5,actors:100});
});

test('comparison presets isolate each presentation feature without touching Director state',()=>{
  const controller=new PresentationController({width:1080,height:1920}),directorState={actors:100,sceneTime:12};
  const controls={refresh(message){this.message=message;}},status={textContent:''};
  const root={querySelector(selector){return selector==='#owner-comparison-status'?status:null;}};
  const clock=applyOwnerComparisonPreset('clock',{controller,controls,root});
  assert.equal(clock.beatClock.enabled,true);assert.equal(clock.spotlightsEnabled,false);assert.equal(clock.beatNeonEnabled,false);
  const camera=applyOwnerComparisonPreset('camera',{controller,controls,root});
  assert.equal(camera.beatClock.enabled,false);assert.equal(camera.spotlightsEnabled,false);assert.equal(camera.beatNeonEnabled,false);
  assert.equal(camera.camera.preset,'dj-focus');assert.equal(camera.camera.transitioning,true);
  const all=applyOwnerComparisonPreset('all',{controller,controls,root});
  assert.equal(all.beatClock.enabled,true);assert.equal(all.spotlightsEnabled,true);assert.equal(all.beatNeonEnabled,true);
  assert.equal(all.camera.preset,'wide-club');assert.equal(all.camera.zoom,1);
  assert.match(status.textContent,/เอฟเฟกต์ทั้งหมด/);assert.deepEqual(directorState,{actors:100,sceneTime:12});
  assert.equal(applyOwnerComparisonPreset('unknown',{controller,controls,root}),false);
});
