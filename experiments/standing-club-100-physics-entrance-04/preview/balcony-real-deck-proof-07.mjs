/** East Lower prototype layers in the approved 941 x 1672 scene reference plane. */
export const EAST_LOWER_BALCONY_ART=Object.freeze({
  id:'east-lower-balcony',
  sourceFrame:Object.freeze({width:941,height:1672}),
  deck:Object.freeze({x:676,y:374,width:265,height:150}),
  frontRail:Object.freeze({x:676,y:420,width:270,height:100}),
  visibleFrontEdge:Object.freeze([[690,454],[941,504]]),
  layers:Object.freeze([
    'existing-flattened-rear-wall-and-windows',
    'east-lower-deck-surface-and-mask',
    'east-lower-structural-deck-edge',
    'director-owned-east-lower-guests',
    'east-lower-single-foreground-railing',
  ]),
  guestAnchors:Object.freeze([
    Object.freeze({actorId:8,world:Object.freeze({x:25,y:19})}),
    Object.freeze({actorId:12,world:Object.freeze({x:25,y:22})}),
  ]),
});

/** Presentation-only rail registration on the visible outer edge of the deck. */
export function eastLowerVisibleRail(surface){
  if(surface?.id!==EAST_LOWER_BALCONY_ART.id)return surface;
  const [left,right]=EAST_LOWER_BALCONY_ART.visibleFrontEdge;
  const railHeightPx=surface.railHeightPx??24;
  const frontRailLine=EAST_LOWER_BALCONY_ART.visibleFrontEdge;
  const railTopLine=frontRailLine.map(([x,y])=>[x,y-railHeightPx]);
  return {...surface,frontRailLine,railTopLine,railScreenVertices:[railTopLine[0],railTopLine[1],right,left]};
}

function drawLayer(ctx,image,frame){
  if(!ctx||!image||!Number.isFinite(image.naturalWidth)||image.naturalWidth<=0)throw new TypeError('East Lower balcony artwork must be loaded before rendering.');
  ctx.drawImage(image,frame.x,frame.y,frame.width,frame.height);
}

/** Draw the opaque deck mask and authored plane into the cached background. */
export function drawEastLowerDeck(ctx,image,{scaleX=1,scaleY=1}={}){
  if(!Number.isFinite(scaleX)||!Number.isFinite(scaleY)||scaleX<=0||scaleY<=0)throw new RangeError('Balcony reference scale must be positive.');
  ctx.save();ctx.scale(scaleX,scaleY);drawLayer(ctx,image,EAST_LOWER_BALCONY_ART.deck);ctx.restore();
}

/** Draw exactly one foreground rail after East Lower guests for local occlusion. */
export function drawEastLowerFrontRail(ctx,image){
  drawLayer(ctx,image,EAST_LOWER_BALCONY_ART.frontRail);
}
