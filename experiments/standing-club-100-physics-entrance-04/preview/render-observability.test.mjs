import test from 'node:test';
import assert from 'node:assert/strict';
import { actorViewportBounds, buildRenderVisibilityFrame, summarizeRenderVisibility } from './render-observability.mjs';

const transform={a:1,b:0,c:0,d:1,e:0,f:0};

test('actor visibility uses current transformed foot and full sprite footprint',()=>{
  const visible=actorViewportBounds({actorId:7,foot:{x:50,y:90},widthPx:20,heightPx:30,transform,viewportWidth:100,viewportHeight:100});
  const outside=actorViewportBounds({actorId:8,foot:{x:130,y:90},widthPx:20,heightPx:30,transform,viewportWidth:100,viewportHeight:100});
  assert.equal(visible.intersects,true);assert.equal(visible.fullyVisible,true);
  assert.equal(outside.intersects,false);assert.equal(outside.bounds.left,120);
});

test('frame report preserves actor draw counts, transforms, assets and offscreen decisions',()=>{
  const actors=[
    actorViewportBounds({actorId:1,foot:{x:20,y:90},widthPx:12,heightPx:30,transform,viewportWidth:100,viewportHeight:100}),
    actorViewportBounds({actorId:2,foot:{x:120,y:90},widthPx:12,heightPx:30,transform,viewportWidth:100,viewportHeight:100}),
  ];
  const frame=buildRenderVisibilityFrame({frame:5,wallTimeMs:1234.56,intervalMs:16.7,directorActorCount:2,drawActorCalls:2,
    actorVisibility:actors,camera:{preset:'wide-club',x:50,y:50,zoom:1},transform,canvas:{width:100,height:100},
    assetReadiness:[{id:'scene.png',state:'ready'}],contextAttributes:{alpha:false,desynchronized:false},renderLayers:['base','actors','hud'],
    actorDrawOrder:[1,2],depthOrder:['layer:base','actor:1','actor:2','layer:hud'],visibilityState:'visible',documentHidden:false,
    presentation:{beatClock:{enabled:true,beatCount:2},spotlightsEnabled:true,beatNeonEnabled:true,
      reducedMotion:false,lowFlash:true,showPhase:{id:'build'},beams:[{target:{x:50,y:80},color:'#ff00ff'}],camera:{preset:'wide-club',transitioning:false}}});
  assert.equal(frame.visibleActorCount,1);assert.deepEqual(frame.offscreenActorIds,[2]);assert.equal(frame.assetsReady,true);
  assert.equal(frame.canvas.opaque,true);assert.equal(frame.canvas.desynchronized,false);
  assert.deepEqual(frame.renderLayers,['base','actors','hud']);assert.deepEqual(frame.actorDrawOrder,[1,2]);
  assert.equal(frame.frameClearStrategy,'opaque-base-redraw');assert.deepEqual(frame.depthOrder,['layer:base','actor:1','actor:2','layer:hud']);
  assert.deepEqual(frame.pageVisibility,{state:'visible',hidden:false});
  assert.deepEqual(frame.presentation.beamTargets,[{x:50,y:80,color:'#ff00ff'}]);
  const summary=summarizeRenderVisibility([frame]);assert.equal(summary.drawCallMismatchFrames,0);assert.equal(summary.framesWithOffscreenActors,1);
});
