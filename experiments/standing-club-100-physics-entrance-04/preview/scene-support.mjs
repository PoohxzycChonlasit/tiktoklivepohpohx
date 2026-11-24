import { project } from '../../full-2d-isometric-club-01/scene-geometry.mjs';

// Support surfaces are registered in the same 941x1672 reference-pixel plane
// used by the approved environment layers. Ground polygons project back into
// the Director's existing X/Y plane; balcony polygons describe static art
// dressing only and carry their own elevation bands.
const screenToWorld = ([screenX, screenY]) => {
  const difference = (screenX - 540) / 47;
  const total = (screenY - 640) / 23.5;
  return Object.freeze({ x:(total + difference) / 2, y:(total - difference) / 2 });
};
const pointInPolygon = (point, vertices) => {
  let inside = false;
  for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
    const a = vertices[j], b = vertices[i];
    const ax=Array.isArray(a)?a[0]:a.x,ay=Array.isArray(a)?a[1]:a.y;
    const bx=Array.isArray(b)?b[0]:b.x,by=Array.isArray(b)?b[1]:b.y;
    if ((by > point.y) !== (ay > point.y)
      && point.x < ((ax - bx) * (point.y - by)) / (ay - by) + bx) inside = !inside;
  }
  return inside;
};
const groundSurface = (id, screenVertices) => Object.freeze({
  id,
  kind:'ground',
  elevation:0,
  screenVertices:Object.freeze(screenVertices.map(point => Object.freeze([...point]))),
  worldVertices:Object.freeze(screenVertices.map(screenToWorld)),
});

export const GROUND_SUPPORT_SURFACES = Object.freeze([
  groundSurface('main-club-floor', [[205,690],[1000,690],[1000,1390],[205,1390]]),
  groundSurface('entrance-threshold-and-approach', [[330,1390],[650,1390],[650,1840],[330,1840]]),
]);

// Elevated areas use dedicated, disconnected director-space islands. The
// Director still owns ordinary X/Y motion; each actor's fixed role zone maps
// that island onto the approved architectural deck, so navigation cannot
// climb through the intervening walls or switch elevation mid-route.
const roleSurface = (id, kind, elevation, directorBounds, screenVertices, axisOrder='xy') => Object.freeze({
  id, kind, elevation,
  directorBounds:Object.freeze({ ...directorBounds }),
  axisOrder,
  screenVertices:Object.freeze(screenVertices.map(point=>Object.freeze([...point]))),
});

const bilinearPoint = (vertices,u,v) => {
  const [p00,p10,p11,p01]=vertices;
  return [
    (1-u)*(1-v)*p00[0]+u*(1-v)*p10[0]+u*v*p11[0]+(1-u)*v*p01[0],
    (1-u)*(1-v)*p00[1]+u*(1-v)*p10[1]+u*v*p11[1]+(1-u)*v*p01[1],
  ];
};
const subQuad = (vertices,u0,u1,v0,v1) => Object.freeze([
  bilinearPoint(vertices,u0,v0),bilinearPoint(vertices,u1,v0),
  bilinearPoint(vertices,u1,v1),bilinearPoint(vertices,u0,v1),
].map(point=>Object.freeze(point)));

// The balcony wing source is calibrated against the visible deck and the
// actual front edge in the integrated 941x1670 art. The old polygons followed
// broad facade bounds; they missed the rail slope and put east-wing guests
// against the outer edge. These four bays are deliberately independent.
const balconySurface = (id,elevation,directorBounds,artScreenVertices,axisOrder='xy') => {
  const deckScreenVertices=subQuad(artScreenVertices,0,1,0.06,0.78);
  const usableScreenVertices=subQuad(deckScreenVertices,0.08,0.92,0.10,0.90);
  const frontRailLine=Object.freeze([
    Object.freeze(bilinearPoint(artScreenVertices,0,0.82)),
    Object.freeze(bilinearPoint(artScreenVertices,1,0.82)),
  ]);
  // The original raster has a balcony rail baked into its facade. The deck
  // plane covers that line, so reconstruct only its front rail as a separate
  // vertical screen-space structure. Its base follows the projected deck edge.
  const railHeightPx=24;
  const railTopLine=Object.freeze(frontRailLine.map(([x,y])=>Object.freeze([x,y-railHeightPx])));
  const railScreenVertices=Object.freeze([
    railTopLine[0],railTopLine[1],frontRailLine[1],frontRailLine[0],
  ]);
  return Object.freeze({
    ...roleSurface(id,'balcony',elevation,directorBounds,deckScreenVertices,axisOrder),
    artScreenVertices:Object.freeze(artScreenVertices.map(point=>Object.freeze([...point]))),
    usableScreenVertices,
    railScreenVertices,
    frontRailLine,
    railTopLine,
    railHeightPx,
  });
};

export const DJ_STAGE_SURFACE = roleSurface('dj-stage','stage',1,
  {minX:19.2,maxX:22.8,minY:20.0,maxY:22.0},
  [[380,500],[560,500],[520,552],[420,552]]);

export const ENTRANCE_ARCHITECTURE_NO_WALK = Object.freeze([
  // The entrance cutout alpha has a continuous west facade from x=205 at
  // y=1325 through the outer pilaster, and a wider east wing that rises along
  // its sloped boundary. These are the ground-contact regions, not the whole
  // wall silhouette; the middle remains the actual sliding-door passage.
  Object.freeze({ id:'west-front-architecture', screenVertices:Object.freeze([[305,1300],[420,1300],[413,1325],[413,1455],[205,1455],[205,1325]].map(Object.freeze)) }),
  Object.freeze({ id:'east-front-architecture', screenVertices:Object.freeze([[897,1175],[941,1175],[941,1455],[527,1455],[527,1325],[753,1300],[753,1275],[803,1250],[835,1225],[866,1200]].map(Object.freeze)) }),
]);
export const ENTRANCE_ARCHITECTURE_NO_PARK = Object.freeze([
  // The arch crown is tall set dressing over the floor plane. Actors can pass
  // through the open doorway, but should not select idle/dance cells whose
  // foot points read as standing on the crown or its upper shoulders.
  Object.freeze({ id:'entrance-arch-crown', screenVertices:Object.freeze([[341,1175],[600,1175],[635,1300],[305,1300]].map(Object.freeze)) }),
]);

export const BALCONY_SUPPORT_SURFACES = Object.freeze([
  // Each quad follows the visible rear-deck line and the gold rail base.
  // West slopes upward toward the club center; east mirrors that perspective.
  balconySurface('west-upper-balcony',2,{minX:11.8,maxX:17.4,minY:23.52,maxY:25.32},[[0,330],[250,280],[250,347],[0,397]]),
  balconySurface('east-upper-balcony',2,{minX:23.52,maxX:25.32,minY:12.0,maxY:17.0},[[690,287],[941,337],[941,404],[690,354]],'yx'),
  balconySurface('west-lower-balcony',1,{minX:13.8,maxX:18.0,minY:21.52,maxY:23.32},[[0,437],[250,387],[250,454],[0,504]]),
  balconySurface('east-lower-balcony',1,{minX:23.52,maxX:25.32,minY:18.5,maxY:23.5},[[690,387],[941,437],[941,504],[690,454]],'yx'),
]);

export const DIRECTOR_ROLE_SURFACES = Object.freeze([DJ_STAGE_SURFACE,...BALCONY_SUPPORT_SURFACES]);

export function groundSupportAt(point, radius = 0) {
  if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)
    || !Number.isFinite(radius) || radius < 0) return null;
  const roleSurfaceAtPoint=DIRECTOR_ROLE_SURFACES.find(surface=>{
    const bounds=surface.directorBounds;
    return point.x-radius>=bounds.minX&&point.x+radius<=bounds.maxX
      &&point.y-radius>=bounds.minY&&point.y+radius<=bounds.maxY;
  });
  if(roleSurfaceAtPoint)return Object.freeze({surfaceId:roleSurfaceAtPoint.id,elevation:roleSurfaceAtPoint.elevation,kind:roleSurfaceAtPoint.kind});
  const center = project(point.x, point.y);
  const footprintX = radius * 47 * Math.SQRT2;
  const footprintY = radius * 23.5 * Math.SQRT2;
  if (center.x - footprintX < 0 || center.x + footprintX > 941
    || center.y - footprintY < 0 || center.y + footprintY > 1672) return null;
  const pointOnGround = ({x,y}) => {
    const screen = project(x, y);
    return GROUND_SUPPORT_SURFACES.some(surface => pointInPolygon(screen, surface.screenVertices));
  };
  const pointOnArchitecture = ({x,y}) => {
    const screen = project(x,y);
    return ENTRANCE_ARCHITECTURE_NO_WALK.some(region=>pointInPolygon(screen,region.screenVertices));
  };
  if (pointOnArchitecture(point)) return null;
  if (!pointOnGround(point)) return null;
  const sampleCount = radius > 0 ? 16 : 0;
  for (let index = 0; index < sampleCount; index += 1) {
    const angle = index * Math.PI * 2 / sampleCount;
    const sample={x:point.x + Math.cos(angle) * radius,y:point.y + Math.sin(angle) * radius};
    if (!pointOnGround(sample)||pointOnArchitecture(sample)) return null;
  }
  const screen = project(point.x, point.y);
  const surface = GROUND_SUPPORT_SURFACES.find(item => pointInPolygon(screen, item.screenVertices));
  return surface ? Object.freeze({ surfaceId:surface.id,elevation:surface.elevation,kind:surface.kind }) : null;
}

export function entranceArchitectureRegionAt(point) {
  if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return null;
  const screen = project(point.x, point.y);
  const wall = ENTRANCE_ARCHITECTURE_NO_WALK.find(region => pointInPolygon(screen, region.screenVertices));
  if (wall) return Object.freeze({ regionId:wall.id, kind:'no-walk' });
  const noPark = ENTRANCE_ARCHITECTURE_NO_PARK.find(region => pointInPolygon(screen, region.screenVertices));
  return noPark ? Object.freeze({ regionId:noPark.id, kind:'no-park' }) : null;
}

export function groundSupportSweepClear(start, end, radius) {
  if (!start || !end || !Number.isFinite(radius) || radius <= 0) return false;
  const startSupport=groundSupportAt(start,radius);
  if(!startSupport)return false;
  const distance = Math.hypot(end.x - start.x, end.y - start.y);
  const steps = Math.max(1, Math.ceil(distance / Math.max(radius * 0.5, 0.05)));
  for (let step = 0; step <= steps; step += 1) {
    const alpha = step / steps;
    const support=groundSupportAt({x:start.x + (end.x - start.x) * alpha,y:start.y + (end.y - start.y) * alpha}, radius);
    if (!support||support.elevation!==startSupport.elevation
      ||((startSupport.kind==='ground'&&support.kind==='ground')?false:support.surfaceId!==startSupport.surfaceId)) return false;
  }
  return true;
}

export function balconySupportAt(point) {
  if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return null;
  const surface = BALCONY_SUPPORT_SURFACES.find(item => pointInPolygon(point, item.screenVertices));
  return surface ? Object.freeze({ surfaceId:surface.id,elevation:surface.elevation }) : null;
}

export function balconyUsableAt(point) {
  if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return null;
  const surface=BALCONY_SUPPORT_SURFACES.find(item=>pointInPolygon(point,item.usableScreenVertices));
  return surface?Object.freeze({surfaceId:surface.id,elevation:surface.elevation}):null;
}

/** Screen-space depth of a balcony's front edge at a rendered foot anchor. */
export function balconyFrontRailY(surface, screenX) {
  if(!surface||!Array.isArray(surface.frontRailLine)||!Number.isFinite(screenX))return null;
  const [left,right]=surface.frontRailLine,span=right[0]-left[0];
  if(Math.abs(span)<1e-9)return (left[1]+right[1])/2;
  const ratio=Math.max(0,Math.min(1,(screenX-left[0])/span));
  return left[1]+ratio*(right[1]-left[1]);
}

/** Draw depth for the diagonal foreground rail strip, after every actor on its deck. */
export function balconyFrontRailDepth(surface) {
  if(!surface||!Array.isArray(surface.railScreenVertices))return null;
  return Math.max(...surface.railScreenVertices.map(point=>point[1]));
}

export function roleSurfaceAtWorldPoint(point, radius = 0) {
  if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.y)||!Number.isFinite(radius)||radius<0)return null;
  return DIRECTOR_ROLE_SURFACES.find(surface=>{
    const bounds=surface.directorBounds;
    return point.x-radius>=bounds.minX&&point.x+radius<=bounds.maxX
      &&point.y-radius>=bounds.minY&&point.y+radius<=bounds.maxY;
  })||null;
}

export function roleSurfaceScreenPoint(surfaceId, point) {
  const surface=DIRECTOR_ROLE_SURFACES.find(item=>item.id===surfaceId);
  if(!surface||!point||!Number.isFinite(point.x)||!Number.isFinite(point.y))return null;
  const bounds=surface.directorBounds;
  const along=surface.axisOrder==='yx'?point.y:point.x;
  const across=surface.axisOrder==='yx'?point.x:point.y;
  const alongMin=surface.axisOrder==='yx'?bounds.minY:bounds.minX;
  const alongMax=surface.axisOrder==='yx'?bounds.maxY:bounds.maxX;
  const acrossMin=surface.axisOrder==='yx'?bounds.minX:bounds.minY;
  const acrossMax=surface.axisOrder==='yx'?bounds.maxX:bounds.maxY;
  const u=Math.max(0,Math.min(1,(along-alongMin)/(alongMax-alongMin)));
  const v=Math.max(0,Math.min(1,(across-acrossMin)/(acrossMax-acrossMin)));
  const [p00,p10,p11,p01]=surface.screenVertices;
  return {
    x:(1-u)*(1-v)*p00[0]+u*(1-v)*p10[0]+u*v*p11[0]+(1-u)*v*p01[0],
    y:(1-u)*(1-v)*p00[1]+u*(1-v)*p10[1]+u*v*p11[1]+(1-u)*v*p01[1],
  };
}

export function roleSurfaceWorldPoint(surfaceId, screenPoint) {
  const surface=DIRECTOR_ROLE_SURFACES.find(item=>item.id===surfaceId);
  if(!surface||!screenPoint||!Number.isFinite(screenPoint.x)||!Number.isFinite(screenPoint.y))return null;
  const bounds=surface.directorBounds,[p00,p10,p11,p01]=surface.screenVertices;
  let u=0.5,v=0.5;
  for(let iteration=0;iteration<12;iteration+=1){
    const x=(1-u)*(1-v)*p00[0]+u*(1-v)*p10[0]+u*v*p11[0]+(1-u)*v*p01[0];
    const y=(1-u)*(1-v)*p00[1]+u*(1-v)*p10[1]+u*v*p11[1]+(1-u)*v*p01[1];
    const dux=(1-v)*(p10[0]-p00[0])+v*(p11[0]-p01[0]);
    const duy=(1-v)*(p10[1]-p00[1])+v*(p11[1]-p01[1]);
    const dvx=(1-u)*(p01[0]-p00[0])+u*(p11[0]-p10[0]);
    const dvy=(1-u)*(p01[1]-p00[1])+u*(p11[1]-p10[1]);
    const det=dux*dvy-duy*dvx;
    if(Math.abs(det)<1e-9)return null;
    const errorX=x-screenPoint.x,errorY=y-screenPoint.y;
    const stepU=(errorX*dvy-errorY*dvx)/det,stepV=(dux*errorY-duy*errorX)/det;
    u-=stepU;v-=stepV;
    if(Math.abs(stepU)+Math.abs(stepV)<1e-10)break;
  }
  if(u<0||u>1||v<0||v>1)return null;
  return surface.axisOrder==='yx'
    ?{x:bounds.minX+v*(bounds.maxX-bounds.minX),y:bounds.minY+u*(bounds.maxY-bounds.minY)}
    :{x:bounds.minX+u*(bounds.maxX-bounds.minX),y:bounds.minY+v*(bounds.maxY-bounds.minY)};
}

export function worldFromSceneScreen(screenX, screenY) {
  return screenToWorld([screenX, screenY]);
}
