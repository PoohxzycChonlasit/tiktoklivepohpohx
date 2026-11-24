import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BALCONY_SUPPORT_SURFACES,roleSurfaceScreenPoint } from './scene-support.mjs';
import { EAST_LOWER_BALCONY_ART,drawEastLowerDeck,drawEastLowerFrontRail,eastLowerVisibleRail } from './balcony-real-deck-proof-07.mjs';

const root=path.dirname(fileURLToPath(import.meta.url));
const assetRoot=path.join(root,'assets','balcony-real-deck-proof-07');
function inside(point,vertices){
  let isInside=false;
  for(let i=0,j=vertices.length-1;i<vertices.length;j=i++){
    const [xi,yi]=vertices[i],[xj,yj]=vertices[j];
    if((yi>point.y)!==(yj>point.y)&&point.x<((xj-xi)*(point.y-yi))/(yj-yi)+xi)isInside=!isInside;
  }
  return isInside;
}

test('04F-07 adds art for East Lower only and preserves the registered Director surface',()=>{
  const surface=BALCONY_SUPPORT_SURFACES.find(item=>item.id==='east-lower-balcony');
  assert.ok(surface);
  assert.deepEqual(EAST_LOWER_BALCONY_ART.sourceFrame,{width:941,height:1672});
  assert.deepEqual(EAST_LOWER_BALCONY_ART.guestAnchors.map(item=>[item.actorId,item.world.x,item.world.y]),[[8,25,19],[12,25,22]]);
  for(const anchor of EAST_LOWER_BALCONY_ART.guestAnchors){
    const point=roleSurfaceScreenPoint('east-lower-balcony',anchor.world);
    assert.ok(inside(point,surface.artScreenVertices),`actor ${anchor.actorId} must stand on the visible deck polygon`);
    assert.ok(inside(point,surface.usableScreenVertices),`actor ${anchor.actorId} must remain inside the registered usable zone`);
  }
  assert.deepEqual(surface.artScreenVertices,[[690,387],[941,437],[941,504],[690,454]]);
  const rail=eastLowerVisibleRail(surface);
  assert.deepEqual(rail.frontRailLine,[[690,454],[941,504]]);
  assert.deepEqual(surface.frontRailLine,[[690,441.94],[941,491.94]],'authoritative support geometry is not mutated');
  assert.deepEqual(EAST_LOWER_BALCONY_ART.guestAnchors.map(({actorId,world})=>[actorId,roleSurfaceScreenPoint('east-lower-balcony',world).y<rail.frontRailLine[0][1]+((rail.frontRailLine[1][1]-rail.frontRailLine[0][1])*(roleSurfaceScreenPoint('east-lower-balcony',world).x-rail.frontRailLine[0][0])/(rail.frontRailLine[1][0]-rail.frontRailLine[0][0]))]),[[8,true],[12,true]],'both preserved foot anchors remain behind the visible front edge');
});

test('04F-07 draws deck below guests and a single separate foreground rail at registered scale',()=>{
  const calls=[];
  const ctx={save:()=>calls.push('save'),scale:(x,y)=>calls.push(['scale',x,y]),drawImage:(image,x,y,w,h)=>calls.push(['draw',image.id,x,y,w,h]),restore:()=>calls.push('restore')};
  drawEastLowerDeck(ctx,{id:'deck',naturalWidth:265},{scaleX:1080/941,scaleY:1920/1672});
  drawEastLowerFrontRail(ctx,{id:'rail',naturalWidth:265});
  assert.deepEqual(calls,[
    'save',['scale',1080/941,1920/1672],['draw','deck',676,374,265,150],'restore',
    ['draw','rail',676,420,270,100],
  ]);
  assert.equal(EAST_LOWER_BALCONY_ART.layers.filter(layer=>layer==='east-lower-single-foreground-railing').length,1);
});

test('04F-07 editable art has one integrated floor plane, structural edge and one rail layer',async()=>{
  const [deck,rail,manifestText]=await Promise.all([
    readFile(path.join(assetRoot,'east-lower-deck.svg'),'utf8'),
    readFile(path.join(assetRoot,'east-lower-front-rail.svg'),'utf8'),
    readFile(path.join(assetRoot,'asset-manifest.json'),'utf8'),
  ]);
  const manifest=JSON.parse(manifestText);
  assert.match(deck,/<g id="deck-surface-and-mask">/);
  assert.match(deck,/<g id="structural-deck-edge">/);
  assert.match(deck,/M690 387 L941 437 L941 504 L690 454 Z/);
  assert.match(rail,/<g id="east-lower-single-foreground-railing"/);
  assert.equal((rail.match(/east-lower-single-foreground-railing/g)||[]).length,1);
  assert.doesNotMatch(rail,/rail-glass/,'the rail stays open so deck and guest legs remain visible');
  assert.match(rail,/M690 454 L941 504/);
  assert.equal(manifest.scope,'east-lower-balcony-only');
  assert.equal(manifest.geometry.directorPositionsChanged,false);
  assert.equal(manifest.geometry.supportGeometryChanged,false);
  assert.equal(manifest.geometry.otherBalconyBaysChanged,false);
  assert.deepEqual(manifest.geometry.actorWorldAnchors.map(({id,x,y})=>[id,x,y]),[[8,25,19],[12,25,22]]);
});

test('04F-07 prototype controls and renderer are isolated from the other three bays',async()=>{
  const [scene,html,captureServer]=await Promise.all([
    readFile(path.join(root,'scene.mjs'),'utf8'),readFile(path.join(root,'index.html'),'utf8'),readFile(path.join(root,'capture-server.py'),'utf8'),
  ]);
  assert.match(scene,/04f-balcony-real-deck-proof-07/);
  assert.match(scene,/drawEastLowerDeck\(/);
  assert.match(scene,/drawEastLowerFrontRail\(/);
  assert.match(scene,/BALCONY_SUPPORT_SURFACES\.map\(eastLowerVisibleRail\)/);
  assert.match(scene,/surface\.id==='east-lower-balcony'/);
  assert.match(scene,/BALCONY_REAL_DECK_PROOF_MISSION\?'04F-BALCONY-REAL-DECK-PROOF-07'/);
  assert.match(html,/east-lower-prototype-toggle/);
  assert.match(html,/East Lower/);
  assert.match(html,/04f-balcony-real-deck-proof-07-r4/);
  for(const name of [
    'ncc-04f-balcony-real-deck-proof-07-100-before-360x640.png',
    'ncc-04f-balcony-real-deck-proof-07-100-after-1080x1920.png',
    'ncc-04f-balcony-real-deck-proof-07-100-east-lower-debug-on-1080x1920.png',
    'ncc-04f-balcony-real-deck-proof-07-100-balcony-real-deck-proof-07-motion.webm',
    'ncc-04f-balcony-real-deck-proof-07-100-balcony-real-deck-proof-07-trace.json.gz',
  ])assert.ok(captureServer.includes(name),`capture allowlist includes ${name}`);
});
