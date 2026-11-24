import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname,resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { drawCircularPortrait } from '../../standing-club-real-motion-02/preview/motion-library.mjs';
import { startDownscaledCanvasCapture } from './mobile-video-capture.mjs';

const previewRoot=dirname(fileURLToPath(import.meta.url));

function recordingContext(){
  const calls=[];
  return {calls,save(){calls.push('save');},restore(){calls.push('restore');},beginPath(){calls.push('beginPath');},
    arc(){calls.push('arc');},clip(){calls.push('clip');},drawImage(){calls.push('drawImage');},moveTo(){calls.push('moveTo');},
    lineTo(){calls.push('lineTo');},stroke(){calls.push('stroke');}};
}

test('customer portrait has no audience outline unless owner attachment guides are explicitly enabled',()=>{
  const ctx=recordingContext();
  drawCircularPortrait(ctx,{portrait:true},null,{x:12,y:20},12,1);
  assert.equal(ctx.calls.filter(call=>call==='stroke').length,0);
  assert.equal(ctx.calls.filter(call=>call==='clip').length,1);
  assert.equal(ctx.calls.filter(call=>call==='drawImage').length,1);

  ctx.calls.length=0;
  drawCircularPortrait(ctx,{portrait:true},null,{x:12,y:20},12,1,true);
  assert.equal(ctx.calls.filter(call=>call==='stroke').length,2,'guide mode draws a ring and neck-center crosshair');
  assert.equal(ctx.calls.filter(call=>call==='clip').length,1);
});

test('all twelve portrait centers are registered from their per-design neck anchors',async()=>{
  const manifest=JSON.parse(await readFile(resolve(previewRoot,'customer-character-runtime-manifest.json'),'utf8'));
  assert.equal(manifest.characters.length,12);
  const displayScale=manifest.renderHeightPx/manifest.canvasPx.height;
  for(const design of manifest.characters){
    const dx=(design.portraitCenterPx.x-design.neckAnchorPx.x)*displayScale;
    const dy=(design.portraitCenterPx.y-design.neckAnchorPx.y)*displayScale;
    assert.ok(Math.abs(dx)<0.01,`${design.id}: portrait center must align with the neck horizontally`);
    assert.ok(Math.abs(dy+16)<0.01,`${design.id}: per-design neck-to-portrait registration must stay calibrated`);
  }
});

test('mobile video capture copies the rendered scene into an exact 360x640 stream and stops cleanly',()=>{
  let frameCallback=null,cancelledHandle=null,captureRate=null,drawCount=0;
  const stream={getTracks:()=>[]};
  const context={imageSmoothingEnabled:false,drawImage(source,x,y,width,height){assert.equal(source.width,1080);assert.equal(source.height,1920);assert.deepEqual([x,y,width,height],[0,0,360,640]);drawCount++;}};
  const output={width:0,height:0,getContext:(kind,options)=>{assert.equal(kind,'2d');assert.deepEqual(options,{alpha:false});return context;},
    captureStream(fps){captureRate=fps;return stream;}};
  const capture=startDownscaledCanvasCapture({width:1080,height:1920},{
    documentRef:{createElement:tag=>{assert.equal(tag,'canvas');return output;}},
    requestFrame(callback){frameCallback=callback;return 41;},cancelFrame(handle){cancelledHandle=handle;},
  });
  assert.deepEqual([output.width,output.height],[360,640]);
  assert.equal(capture.fps,30);assert.equal(capture.width,360);assert.equal(capture.height,640);
  assert.equal(capture.stream,stream);assert.equal(captureRate,30);assert.equal(context.imageSmoothingEnabled,true);
  assert.equal(drawCount,1);
  frameCallback();
  assert.equal(drawCount,2);assert.equal(capture.copiedFrames,2);
  capture.stop();
  assert.equal(cancelledHandle,41);
  frameCallback();
  assert.equal(drawCount,2,'cancelled loop must not draw another frame');
});

test('downscaled capture rejects invalid aspect ratios before allocating the recorder canvas',()=>{
  assert.throws(()=>startDownscaledCanvasCapture({width:1080,height:1920},{width:360,height:600}),/same aspect ratio/);
});
