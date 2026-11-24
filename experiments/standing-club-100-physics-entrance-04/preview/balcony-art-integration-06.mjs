/** Local replacement art and exact-pixel foreground split for the four bays. */
export const BALCONY_ART_INTEGRATION_REGIONS=Object.freeze([
  Object.freeze({id:'west-wing',sourceFile:'west-wing-generated.png',destination:Object.freeze({x:0,y:245,width:265,height:280})}),
  Object.freeze({id:'east-wing',sourceFile:'east-wing-generated.png',destination:Object.freeze({x:676,y:245,width:265,height:280})}),
]);

/** The clip follows each registered rail in the same 941x1672 art coordinates. */
export function balconyRailPixelClip(surface,{heightAboveBasePx=35,depthBelowBasePx=8}={}){
  if(!Array.isArray(surface?.frontRailLine)||surface.frontRailLine.length!==2)return null;
  const [left,right]=surface.frontRailLine;
  const slope=(right[1]-left[1])/(right[0]-left[0]),endInset=3;
  const start=[left[0]-endInset,left[1]-slope*endInset],end=[right[0]+endInset,right[1]+slope*endInset];
  return Object.freeze([
    Object.freeze([start[0],start[1]-heightAboveBasePx]),Object.freeze([end[0],end[1]-heightAboveBasePx]),
    Object.freeze([end[0],end[1]+depthBelowBasePx]),Object.freeze([start[0],start[1]+depthBelowBasePx]),
  ]);
}

/**
 * Draw the full replacement raster at its calibrated reference-pixel origin.
 * This replaces the baked facade rails and deck area inside both wing regions.
 */
export function drawIntegratedBalconyArchitecture(ctx,image,{width=941,height=1670,scaleX=1,scaleY=1}={}){
  if(!image||image.naturalWidth!==width||image.naturalHeight!==height)throw new Error('Integrated balcony architecture must match the 941x1670 reference layer.');
  ctx.save();ctx.scale(scaleX,scaleY);ctx.drawImage(image,0,0,width,height);ctx.restore();
}

/**
 * Restore only the corresponding source-art rail pixels after its guests draw.
 * It is an exact-pixel split, not a second geometry or a shifted overlay.
 */
export function drawIntegratedBalconyRail(ctx,railAtlas,surface,{width=941,height=1670}={}){
  if(!railAtlas||railAtlas.naturalWidth!==width||railAtlas.naturalHeight!==height)throw new Error('Balcony foreground rail atlas must match the 941x1670 reference layer.');
  const clip=balconyRailPixelClip(surface);if(!clip)return false;
  ctx.save();ctx.beginPath();ctx.moveTo(...clip[0]);for(let index=1;index<clip.length;index++)ctx.lineTo(...clip[index]);ctx.closePath();ctx.clip();
  ctx.drawImage(railAtlas,0,0,width,height);ctx.restore();return true;
}
