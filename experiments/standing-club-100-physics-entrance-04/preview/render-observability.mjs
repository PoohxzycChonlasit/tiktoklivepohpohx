const magnitude=(x,y)=>Math.hypot(x,y);

/** Pixel-space bounds of an actor after the exact current canvas transform. */
export function actorViewportBounds({actorId,foot,widthPx,heightPx,anchorXPx=widthPx/2,anchorYPx=heightPx,
  transform,viewportWidth,viewportHeight}){
  if(!Number.isInteger(actorId)||!foot||!transform)throw new TypeError('Actor visibility sample requires an id, foot and canvas transform.');
  const {a=1,b=0,c=0,d=1,e=0,f=0}=transform;
  const localCorners=[[-anchorXPx,-anchorYPx],[widthPx-anchorXPx,-anchorYPx],
    [widthPx-anchorXPx,heightPx-anchorYPx],[-anchorXPx,heightPx-anchorYPx]];
  const corners=localCorners.map(([x,y])=>({x:a*(foot.x+x)+c*(foot.y+y)+e,y:b*(foot.x+x)+d*(foot.y+y)+f}));
  const bounds={left:Math.min(...corners.map(point=>point.x)),top:Math.min(...corners.map(point=>point.y)),
    right:Math.max(...corners.map(point=>point.x)),bottom:Math.max(...corners.map(point=>point.y))};
  const x=a*foot.x+c*foot.y+e,y=b*foot.x+d*foot.y+f;
  const intersects=bounds.right>0&&bounds.bottom>0&&bounds.left<viewportWidth&&bounds.top<viewportHeight;
  const fullyVisible=intersects&&bounds.left>=0&&bounds.top>=0&&bounds.right<=viewportWidth&&bounds.bottom<=viewportHeight;
  return Object.freeze({actorId,intersects,fullyVisible,bounds:Object.freeze(bounds),screenFoot:Object.freeze({x,y})});
}

/** Compact trace row; actor state stays owned by the World Director. */
export function buildRenderVisibilityFrame({frame,wallTimeMs,intervalMs,directorActorCount,drawActorCalls,
  actorVisibility,camera,transform,canvas,assetReadiness,contextAttributes,renderLayers,actorDrawOrder,depthOrder,presentation,
  visibilityState='visible',documentHidden=false}){
  const visible=actorVisibility.filter(item=>item.intersects),offscreen=actorVisibility.filter(item=>!item.intersects);
  const partial=visible.filter(item=>!item.fullyVisible);
  const pending=assetReadiness.filter(asset=>asset.state!=='ready');
  return Object.freeze({frame,wallTimeMs:Number(wallTimeMs.toFixed(1)),intervalMs:Number(intervalMs.toFixed(1)),
    directorActorCount,drawActorCalls,visibleActorCount:visible.length,fullyVisibleActorCount:visible.length-partial.length,
    visibleActorIds:visible.map(item=>item.actorId),partiallyVisibleActorIds:partial.map(item=>item.actorId),
    offscreenActorIds:offscreen.map(item=>item.actorId),
    camera:{preset:camera.preset,x:Number(camera.x.toFixed(2)),y:Number(camera.y.toFixed(2)),zoom:Number(camera.zoom.toFixed(4))},
    canvasTransform:{a:Number(transform.a.toFixed(5)),b:Number(transform.b.toFixed(5)),c:Number(transform.c.toFixed(5)),
      d:Number(transform.d.toFixed(5)),e:Number(transform.e.toFixed(2)),f:Number(transform.f.toFixed(2))},
    canvas:{width:canvas.width,height:canvas.height,opaque:contextAttributes.alpha===false,
      desynchronized:Boolean(contextAttributes.desynchronized)},
    pageVisibility:{state:visibilityState,hidden:Boolean(documentHidden)},
    assetsReady:pending.length===0,pendingAssetIds:pending.map(asset=>asset.id),
    frameClearStrategy:'opaque-base-redraw',renderLayers:[...renderLayers],actorDrawOrder:[...actorDrawOrder],depthOrder:[...depthOrder],
    presentation:{beatClockEnabled:presentation.beatClock.enabled,beatCount:presentation.beatClock.beatCount,
      spotlightsEnabled:presentation.spotlightsEnabled,beatNeonEnabled:presentation.beatNeonEnabled,
      reducedMotion:presentation.reducedMotion,lowFlash:presentation.lowFlash,showPhase:presentation.showPhase?.id||null,
      beamTargets:presentationFrameBeams(presentation),cameraPreset:presentation.camera.preset,
      cameraTransitioning:presentation.camera.transitioning}});
}

function presentationFrameBeams(presentation){
  return (presentation.beams||[]).map(beam=>({x:Number(beam.target.x.toFixed(1)),y:Number(beam.target.y.toFixed(1)),color:beam.color}));
}

export function summarizeRenderVisibility(frames){
  if(!Array.isArray(frames)||frames.length===0)return Object.freeze({frameCount:0});
  const counts=frames.map(frame=>frame.visibleActorCount),directorCounts=frames.map(frame=>frame.directorActorCount);
  const mismatchFrames=frames.filter(frame=>frame.drawActorCalls!==frame.directorActorCount).length;
  return Object.freeze({frameCount:frames.length,minVisibleActors:Math.min(...counts),maxVisibleActors:Math.max(...counts),
    minDirectorActors:Math.min(...directorCounts),maxDirectorActors:Math.max(...directorCounts),drawCallMismatchFrames:mismatchFrames,
    framesWithOffscreenActors:frames.filter(frame=>frame.offscreenActorIds.length>0).length,
    framesWithLongGap:frames.filter(frame=>frame.intervalMs>100).length,
    hiddenFrames:frames.filter(frame=>frame.pageVisibility.hidden||frame.pageVisibility.state!=='visible').length,
    framesWithMissingAssets:frames.filter(frame=>!frame.assetsReady).length,
    maximumFrameGapMs:Math.max(...frames.map(frame=>frame.intervalMs)),
    firstFrame:frames[0],lastFrame:frames.at(-1)});
}
