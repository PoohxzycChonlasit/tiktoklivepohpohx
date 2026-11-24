import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  EAST_LOWER_AUTHORED_09, EAST_LOWER_AUTHORED_DECK, eastLowerAuthoredFoot,
  eastLowerAuthoredPointInDeck, drawEastLowerAuthoredStatic, drawEastLowerAuthoredRail,
  eastLowerAuthoredRailDepth,
} from './east-lower-authored-art-proof-09.mjs';

const root=path.dirname(fileURLToPath(import.meta.url));
const pointInPolygon=(point,vertices)=>{
  let inside=false;
  for(let i=0,j=vertices.length-1;i<vertices.length;j=i++){
    const a=vertices[j],b=vertices[i];
    if((b.y>point.y)!==(a.y>point.y)&&point.x<((a.x-b.x)*(point.y-b.y))/(a.y-b.y)+b.x)inside=!inside;
  }
  return inside;
};

test('authored deck retains the two existing Director anchors and grounds both inside the inset deck',()=>{
  assert.deepEqual(EAST_LOWER_AUTHORED_09.actorIds,[8,12]);
  assert.deepEqual(EAST_LOWER_AUTHORED_09.actorAnchors.map(({id,world})=>({id,world})),[
    {id:8,world:{x:25,y:19}},{id:12,world:{x:25,y:22}},
  ]);
  for(const actor of EAST_LOWER_AUTHORED_09.actorAnchors){
    const foot=eastLowerAuthoredFoot(actor.world);
    assert.ok(foot,'each fixed world anchor has an authored screen projection');
    assert.ok(eastLowerAuthoredPointInDeck(foot,.06),`actor ${actor.id} foot must have deck inset support`);
  }
});

test('authored wall top meets the existing upper bay sill and the new deck has visible usable depth',()=>{
  const transform=EAST_LOWER_AUTHORED_09.sourceTransform;
  const at=(x,y)=>({x:transform.x+x*transform.scaleX,y:transform.y+y*transform.scaleY});
  const left=at(329,75),right=at(1310,376);
  assert.ok(Math.hypot(left.x-690,left.y-354)<1,'left wall cap meets the upper-bay sill');
  assert.ok(Math.hypot(right.x-941,right.y-404)<1,'right wall cap meets the upper-bay sill');
  const deckArea=Math.abs(EAST_LOWER_AUTHORED_DECK.reduce((area,p,i,points)=>{
    const q=points[(i+1)%points.length];return area+p.x*q.y-q.x*p.y;
  },0))/2;
  assert.ok(deckArea>3000,'the authored deck is a deep isometric plane, not a narrow facade strip');
  assert.ok(Math.hypot(EAST_LOWER_AUTHORED_DECK[0].x-EAST_LOWER_AUTHORED_DECK[3].x, EAST_LOWER_AUTHORED_DECK[0].y-EAST_LOWER_AUTHORED_DECK[3].y)>35);
});

test('front rail occupies the authored front edge behind both seated-in-place guests',()=>{
  const [p00,p10,p11,p01]=EAST_LOWER_AUTHORED_DECK;
  for(const actor of EAST_LOWER_AUTHORED_09.actorAnchors){
    const foot=eastLowerAuthoredFoot(actor.world);
    const v=(actor.world.x-EAST_LOWER_AUTHORED_09.worldBounds.minX)/(EAST_LOWER_AUTHORED_09.worldBounds.maxX-EAST_LOWER_AUTHORED_09.worldBounds.minX);
    const rail= {x:p01.x+(p11.x-p01.x)*((actor.world.y-EAST_LOWER_AUTHORED_09.worldBounds.minY)/(EAST_LOWER_AUTHORED_09.worldBounds.maxY-EAST_LOWER_AUTHORED_09.worldBounds.minY)),
      y:p01.y+(p11.y-p01.y)*((actor.world.y-EAST_LOWER_AUTHORED_09.worldBounds.minY)/(EAST_LOWER_AUTHORED_09.worldBounds.maxY-EAST_LOWER_AUTHORED_09.worldBounds.minY))};
    assert.ok(pointInPolygon(foot,EAST_LOWER_AUTHORED_DECK));
    assert.ok(Math.hypot(rail.x-foot.x,rail.y-foot.y)<18,`actor ${actor.id} remains close enough to the front rail for lower-body occlusion`);
    assert.ok(v>.75&&v<.95,'actors stand near, but inside, the balcony front edge');
  }
  assert.ok(eastLowerAuthoredRailDepth()>480,'the single rail draws in front of the fixed guests');
});

test('static assembly and foreground rail use separate authored layers in the registered order',()=>{
  assert.deepEqual(EAST_LOWER_AUTHORED_09.layerOrder,[
    'source-cutout-and-substrate','rear-wall-and-windows','deck-and-structural-fascia','fixed-director-guests','single-integrated-foreground-rail',
  ]);
  const events=[];
  const ctx={save(){events.push('save');},restore(){events.push('restore');},scale(){},drawImage(image){events.push(image.name);}};
  drawEastLowerAuthoredStatic(ctx,{substrate:{name:'substrate'},wall:{name:'wall'},deck:{name:'deck'}},{scaleX:1,scaleY:1});
  drawEastLowerAuthoredRail(ctx,{name:'rail'},{scaleX:1,scaleY:1});
  assert.deepEqual(events.filter(item=>['substrate','wall','deck','rail'].includes(item)),['substrate','wall','deck','rail']);
});

test('authored raster layers have genuine RGBA transparency and expected source dimensions',async()=>{
  for(const name of ['east-lower-wall-no-cap.png','east-lower-deck-fascia.png','east-lower-single-rail.png']){
    const data=await readFile(path.join(root,'assets/east-lower-authored-art-proof-09','source',name));
    assert.equal(data.toString('hex',0,8),'89504e470d0a1a0a',`${name} is a PNG`);
    assert.equal(data.readUInt32BE(16),1536);assert.equal(data.readUInt32BE(20),1024);
    assert.equal(data[25],6,`${name} uses RGBA color type with alpha channel`);
  }
  const substrate=await readFile(path.join(root,'assets/east-lower-authored-art-proof-09','source','east-lower-wall-substrate.svg'),'utf8');
  assert.match(substrate,/width="941" height="1672"/);
  assert.match(substrate,/M680 351 L941 403/);
});
