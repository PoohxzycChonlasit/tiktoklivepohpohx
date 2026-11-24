/** Authored East Lower balcony composition for 04F-09.
 *
 * The source facade is a single flattened image. This module treats the bay as
 * a replacement architectural assembly: a backing substrate masks the old
 * rail/window pixels, then independent wall, deck/fascia and rail artwork is
 * drawn from the same concept-space transform. Actor world positions remain
 * owned by the existing Director; only their projection onto this authored
 * deck is presentation-specific.
 */
export const EAST_LOWER_AUTHORED_09 = Object.freeze({
  mission: '04F-EAST-LOWER-AUTHORED-ART-PROOF-09',
  referenceFrame: Object.freeze({ width: 941, height: 1672 }),
  sourceFrame: Object.freeze({ width: 1536, height: 1024 }),
  sourceTransform: Object.freeze({ x: 605.84, y: 341.54, scaleX: 0.25586, scaleY: 0.16611 }),
  worldBounds: Object.freeze({ minX: 23.52, maxX: 25.32, minY: 18.5, maxY: 23.5 }),
  actorIds: Object.freeze([8, 12]),
  actorAnchors: Object.freeze([
    Object.freeze({ id: 8, world: Object.freeze({ x: 25, y: 19 }) }),
    Object.freeze({ id: 12, world: Object.freeze({ x: 25, y: 22 }) }),
  ]),
  // Concept points are deck plane corners: rear-left, rear-right,
  // front-right, front-left. They were measured from the authored concept.
  sourceDeckCorners: Object.freeze([[480,470],[1285,645],[1000,800],[150,610]].map(Object.freeze)),
  layerOrder: Object.freeze(['source-cutout-and-substrate','rear-wall-and-windows','deck-and-structural-fascia','fixed-director-guests','single-integrated-foreground-rail']),
  supportElevation: 1,
});

const mapSourcePoint = ([x,y]) => ({
  x: EAST_LOWER_AUTHORED_09.sourceTransform.x + x * EAST_LOWER_AUTHORED_09.sourceTransform.scaleX,
  y: EAST_LOWER_AUTHORED_09.sourceTransform.y + y * EAST_LOWER_AUTHORED_09.sourceTransform.scaleY,
});

export const EAST_LOWER_AUTHORED_DECK = Object.freeze(EAST_LOWER_AUTHORED_09.sourceDeckCorners.map(point => Object.freeze(mapSourcePoint(point))));

export function eastLowerAuthoredFoot(worldPoint) {
  if (!worldPoint || !Number.isFinite(worldPoint.x) || !Number.isFinite(worldPoint.y)) return null;
  const bounds = EAST_LOWER_AUTHORED_09.worldBounds;
  const u = (worldPoint.y - bounds.minY) / (bounds.maxY - bounds.minY);
  const v = (worldPoint.x - bounds.minX) / (bounds.maxX - bounds.minX);
  if (u < 0 || u > 1 || v < 0 || v > 1) return null;
  const [p00,p10,p11,p01] = EAST_LOWER_AUTHORED_DECK;
  return Object.freeze({
    x:(1-u)*(1-v)*p00.x+u*(1-v)*p10.x+u*v*p11.x+(1-u)*v*p01.x,
    y:(1-u)*(1-v)*p00.y+u*(1-v)*p10.y+u*v*p11.y+(1-u)*v*p01.y,
  });
}

export function eastLowerAuthoredFrontRailY(worldPoint) {
  if (!worldPoint || !Number.isFinite(worldPoint.y)) return null;
  const bounds=EAST_LOWER_AUTHORED_09.worldBounds;
  const u=(worldPoint.y-bounds.minY)/(bounds.maxY-bounds.minY);
  if(u<0||u>1)return null;
  const p01=EAST_LOWER_AUTHORED_DECK[3],p11=EAST_LOWER_AUTHORED_DECK[2];
  return p01.y+(p11.y-p01.y)*u;
}

export function eastLowerAuthoredPointInDeck(point, inset = 0) {
  if (!point || !Number.isFinite(inset) || inset < 0 || inset >= 0.5) return false;
  const vertices = inset === 0 ? EAST_LOWER_AUTHORED_DECK : insetQuad(EAST_LOWER_AUTHORED_DECK, inset);
  let inside = false;
  for (let i=0,j=vertices.length-1;i<vertices.length;j=i++) {
    const a=vertices[j],b=vertices[i];
    if ((b.y>point.y)!==(a.y>point.y) && point.x < ((a.x-b.x)*(point.y-b.y))/(a.y-b.y)+b.x) inside=!inside;
  }
  return inside;
}

function lerpPoint(a,b,t){return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};}
function insetQuad(vertices,inset){
  const [p00,p10,p11,p01]=vertices;
  const point=(u,v)=>({x:(1-u)*(1-v)*p00.x+u*(1-v)*p10.x+u*v*p11.x+(1-u)*v*p01.x,
    y:(1-u)*(1-v)*p00.y+u*(1-v)*p10.y+u*v*p11.y+(1-u)*v*p01.y});
  return [point(inset,inset),point(1-inset,inset),point(1-inset,1-inset),point(inset,1-inset)];
}

export function drawEastLowerAuthoredStatic(ctx, assets, { scaleX=1, scaleY=1 }={}) {
  if (!ctx || !assets || ![scaleX,scaleY].every(value=>Number.isFinite(value)&&value>0)) throw new TypeError('A drawing context, authored assets and positive reference scales are required.');
  const t=EAST_LOWER_AUTHORED_09.sourceTransform;
  ctx.save();
  ctx.scale(scaleX,scaleY);
  // Substrate is registered in reference coordinates and hides the old
  // flattened window/rail pixels beneath the new wall and deck silhouette.
  ctx.drawImage(assets.substrate,0,0,941,1672);
  ctx.drawImage(assets.wall, t.x,t.y,EAST_LOWER_AUTHORED_09.sourceFrame.width*t.scaleX,EAST_LOWER_AUTHORED_09.sourceFrame.height*t.scaleY);
  ctx.drawImage(assets.deck, t.x,t.y,EAST_LOWER_AUTHORED_09.sourceFrame.width*t.scaleX,EAST_LOWER_AUTHORED_09.sourceFrame.height*t.scaleY);
  ctx.restore();
}

export function drawEastLowerAuthoredRail(ctx, image, { scaleX=1,scaleY=1 }={}) {
  if (!ctx || !image || ![scaleX,scaleY].every(value=>Number.isFinite(value)&&value>0)) throw new TypeError('A drawing context, rail image and positive reference scales are required.');
  const t=EAST_LOWER_AUTHORED_09.sourceTransform;
  ctx.save();ctx.scale(scaleX,scaleY);
  ctx.drawImage(image,t.x,t.y,EAST_LOWER_AUTHORED_09.sourceFrame.width*t.scaleX,EAST_LOWER_AUTHORED_09.sourceFrame.height*t.scaleY);
  ctx.restore();
}

export function drawEastLowerAuthoredDebug(ctx, actors, footForActor, { scaleX=1,scaleY=1 }={}) {
  ctx.save();ctx.scale(scaleX,scaleY);
  const [p00,p10,p11,p01]=EAST_LOWER_AUTHORED_DECK;
  const outline=points=>{ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(const point of points.slice(1))ctx.lineTo(point.x,point.y);ctx.closePath();};
  outline(EAST_LOWER_AUTHORED_DECK);ctx.fillStyle='rgba(42,240,255,.16)';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#31eaff';ctx.stroke();
  const usable=[lerpPoint(p00,p10,.08),lerpPoint(p00,p10,.92),lerpPoint(p01,p11,.92),lerpPoint(p01,p11,.08)];
  outline(usable);ctx.setLineDash([5,4]);ctx.strokeStyle='#8fff83';ctx.stroke();ctx.setLineDash([]);
  ctx.beginPath();ctx.moveTo(p01.x,p01.y);ctx.lineTo(p11.x,p11.y);ctx.strokeStyle='#ffe24c';ctx.lineWidth=3;ctx.stroke();
  ctx.font='bold 11px sans-serif';ctx.fillStyle='#fff';ctx.strokeStyle='#180c29';ctx.lineWidth=3;
  for(const actor of actors){
    const foot=footForActor(actor);
    if(!foot)continue;
    ctx.beginPath();ctx.arc(foot.x,foot.y,4,0,Math.PI*2);ctx.fillStyle='#6afffc';ctx.fill();
    const label=`#${actor.id}  (${actor.position.x.toFixed(2)}, ${actor.position.y.toFixed(2)})  z1`;
    ctx.strokeText(label,foot.x+7,foot.y-6);ctx.fillText(label,foot.x+7,foot.y-6);
  }
  ctx.restore();
}

export function eastLowerAuthoredRailDepth() {
  const railMaxY=912;
  return EAST_LOWER_AUTHORED_09.sourceTransform.y+railMaxY*EAST_LOWER_AUTHORED_09.sourceTransform.scaleY;
}
