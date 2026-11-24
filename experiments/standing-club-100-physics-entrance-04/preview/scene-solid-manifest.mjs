/**
 * World-space collision sources for the existing standing-only scene.
 * Coordinates use the existing 16x16 Director grid and its isometric basis.
 * Table and bar anchors reuse the registered interaction layout; surrounding
 * architectural pieces remain beyond the playable floor mask.
 */
import { roleSurfaceWorldPoint, worldFromSceneScreen } from './scene-support.mjs';
import { CLUB_STANDING_TABLES, SCENE_PLANT_BASES } from './club-space-roles.mjs';

const polygon = (id, category, vertices) => Object.freeze({
  id, category, shape:'polygon',
  vertices:Object.freeze(vertices.map(([x,y]) => Object.freeze({ x, y }))),
});
const circle = (id, category, x, y, radius) => Object.freeze({
  id, category, shape:'circle', center:Object.freeze({ x, y }), radius,
});
const isoPoint = (difference,total) => ({ x:(total+difference)/2, y:(total-difference)/2 });
const facadeWall = (id,d0,d1,total0=32.8,total1=34.4) => polygon(id,'wall',[
  [isoPoint(d0,total0).x,isoPoint(d0,total0).y],[isoPoint(d1,total0).x,isoPoint(d1,total0).y],
  [isoPoint(d1,total1).x,isoPoint(d1,total1).y],[isoPoint(d0,total1).x,isoPoint(d0,total1).y],
]);
const projectedFootprint = (id,category,x0,y0,x1,y1) => polygon(id,category,[
  [x0,y0],[x1,y0],[x1,y1],[x0,y1],
].map(([x,y])=>{const point=worldFromSceneScreen(x,y);return [point.x,point.y];}));

export const STANDING_CLUB_SOLIDS = Object.freeze([
  polygon('continuous-bar-footprint','bar',[[5.5,-0.45],[14.1,-0.45],[14.1,0.52],[5.5,0.52]]),
  ...CLUB_STANDING_TABLES.map(table=>circle(`cocktail-table-${table.id}`,'cocktail-table',
    table.world.x,table.world.y,table.collisionRadius||0.38)),
  ...SCENE_PLANT_BASES.map(plant=>{
    const [screenX,screenY]=plant.anchorPx;
    const center=plant.surfaceId==='main-club-floor'?worldFromSceneScreen(screenX,screenY)
      :roleSurfaceWorldPoint(plant.surfaceId,{x:screenX,y:screenY});
    if(!center)throw new RangeError(`Plant base ${plant.id} is outside ${plant.surfaceId}`);
    return circle(`planter-${plant.id}`,'planter',center.x,center.y,plant.collisionRadius);
  }),
  // The Director's stage island maps this real console footprint onto the
  // existing booth artwork. Its front edge is in front of the DJ's standing
  // anchor, so the performer can reach over the mixer without entering it.
  polygon('dj-booth-console-footprint','dj-booth',[[19.75,21.42],[22.25,21.42],[22.25,21.86],[19.75,21.86]]),
  polygon('speaker-west-foundation','speaker',[[-5.4,-1.0],[-4.6,-1.3],[-4.1,-0.4],[-4.9,-0.1]]),
  polygon('speaker-east-foundation','speaker',[[0.2,-4.4],[1.0,-4.1],[0.5,-3.2],[-0.3,-3.5]]),
  // The entrance cutout's two illuminated outer pilasters are screen-registered
  // at their actual floor contacts; the previous world points projected onto
  // the DJ floor and the right side of the arch instead.
  projectedFootprint('west-entry-column','column',142,1398,188,1440),
  projectedFootprint('east-entry-column','column',753,1398,799,1440),
  polygon('west-balcony-rail','rail',[[-3.2,-1.0],[-2.8,-1.2],[-1.7,1.2],[-2.1,1.4]]),
  polygon('east-balcony-rail','rail',[[1.1,-3.5],[1.5,-3.3],[0.6,-0.7],[0.2,-0.9]]),
  // The front wall is continuous except for the registered door opening.
  // Difference coordinates run along the visible facade; total coordinates
  // give it a consistent depth band in the isometric ground plane.
  facadeWall('front-west-shell-wall',-8,-2.8),
  facadeWall('front-east-shell-wall',-0.2,5.5),
]);

/** Cell boxes keep the route mask and collision geometry aligned at the floor edge. */
export function addWalkMaskSolids(solids, layout) {
  const byId = new Set(solids.map(item => item.id));
  const covered = point => solids.some(item => item.shape === 'polygon'
    ? pointInPolygon(point, item.vertices)
    : Math.hypot(point.x - item.center.x, point.y - item.center.y) <= item.radius);
  const mask = [];
  for (const point of layout.blocked) {
    if (covered(point)) continue;
    const id = `walk-mask-${point.x}-${point.y}`;
    if (byId.has(id)) continue;
    mask.push(polygon(id,'walk-mask',[
      [point.x-0.5,point.y-0.5],[point.x+0.5,point.y-0.5],
      [point.x+0.5,point.y+0.5],[point.x-0.5,point.y+0.5],
    ]));
  }
  return Object.freeze([...solids,...mask]);
}

function pointInPolygon(point, vertices) {
  let inside = false;
  for (let i=0,j=vertices.length-1;i<vertices.length;j=i++) {
    const a=vertices[i],b=vertices[j];
    if ((a.y>point.y)!==(b.y>point.y)
      && point.x<(b.x-a.x)*(point.y-a.y)/(b.y-a.y)+a.x) inside=!inside;
  }
  return inside;
}
