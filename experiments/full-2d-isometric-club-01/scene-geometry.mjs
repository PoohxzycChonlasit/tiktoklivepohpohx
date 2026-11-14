import { BAR_LAYOUT } from '../../public/src/bar-layout.mjs';

export const project=(x,y)=>({x:540+(x-y)*47,y:640+(x+y)*23.5});
// Conservative floor-level footprints; upper shelving is backdrop, not a walkable surface.
export const BLOCKED_RECTS=Object.freeze([
  {id:'bar',minX:800,maxX:1100,minY:800,maxY:1015},
  {id:'vip-rear',minX:0,maxX:240,minY:880,maxY:980},
  {id:'vip-middle',minX:0,maxX:240,minY:1150,maxY:1250},
  {id:'vip-front',minX:0,maxX:220,minY:1370,maxY:1450},
].map(Object.freeze));
const barCells=[];
for(let x=0;x<BAR_LAYOUT.width;x++) for(let y=0;y<BAR_LAYOUT.height;y++){
  const p=project(x,y);
  if(BLOCKED_RECTS.some(r=>p.x>=r.minX&&p.x<=r.maxX&&p.y>=r.minY&&p.y<=r.maxY))barCells.push(Object.freeze({x,y}));
}
export const PREVIEW_BAR=Object.freeze({...BAR_LAYOUT,approach:Object.freeze({x:12,y:5}),blocked:Object.freeze(barCells)});
export const BAR_FRONT=Object.freeze({x:790,y:920,w:335,h:116,depth:1020});
// Repeated crops refer to the already-authorized furniture sprite sheet.
export const SCENE_PROPS=Object.freeze([
  {id:'vip-rear',kind:'sofa',x:-35,y:700,w:320,h:283},
  {id:'vip-middle',kind:'sofa',x:-20,y:970,w:300,h:265},
  {id:'vip-front',kind:'sofa',x:-20,y:1190,w:275,h:243},
  {id:'bar-rear',kind:'bar',x:840,y:630,w:335,h:296},
  {id:'bar-service',kind:'bar',x:790,y:740,w:335,h:296},
  {id:'palm-left',kind:'palm',x:5,y:1270,w:160,h:146},
  {id:'palm-right',kind:'palm',x:920,y:1210,w:160,h:146},
  {id:'entrance',kind:'entrance',x:310,y:1350,w:460,h:420},
].map(Object.freeze));
export const SPRITE_CROPS=Object.freeze({sofa:[0,0,656,580],bar:[656,0,656,580],palm:[656,600,656,599],entrance:[0,600,656,599]});

// Initial world cells, assigned once to the director's actors before it starts.
// Decorative balcony silhouettes remain part of the architecture image.
export const INITIAL_ACTOR_CELLS=Object.freeze([[6,8],[15,6],[4,0],[15,12],[9,15],[0,6],[13,15],[2,2],[7,5],[15,9],[0,3],[5,10],[9,4],[11,11],[9,12],[15,14],[3,1],[5,5],[2,6],[3,5]].map(([x,y])=>Object.freeze({x,y})));
export function seedSceneActors(director){
  if(director.state!=='stopped' || director.characters.length!==INITIAL_ACTOR_CELLS.length)throw new Error('Scene placement requires the unstarted 20-actor director');
  director.characters.forEach((actor,i)=>{actor.position={...INITIAL_ACTOR_CELLS[i]};});
}

// All director actors are always rendered; crowd spacing is established at setup.
export function visibleActors(characters){
  return characters.slice();
}

export function sceneRenderOrder(characters){
  const items=visibleActors(characters).map(actor=>({actor,depth:project(actor.position.x,actor.position.y).y}));
  items.push({barFront:true,depth:BAR_FRONT.depth});
  return items.sort((a,b)=>a.depth-b.depth || (a.actor?.id ?? -1)-(b.actor?.id ?? -1));
}
