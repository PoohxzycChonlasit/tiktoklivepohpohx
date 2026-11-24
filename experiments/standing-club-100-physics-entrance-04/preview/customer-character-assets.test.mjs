import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { alphaSummary, decodePngRgba } from './png-rgba.mjs';
import { CUSTOMER_MASK_PROFILE_IDS, customerDesignIndexForActorId, customerMaskPolygons } from './customer-character-catalog.mjs';

const root=dirname(fileURLToPath(import.meta.url));
const readJson=async name=>JSON.parse(await readFile(resolve(root,name),'utf8'));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const alphaAt=(image,x,y)=>image.pixels[(y*image.width+x)*4+3];

test('04F customer assets contain twelve original independent silhouettes with transparent head holes',async()=>{
  const manifest=await readJson('customer-character-manifest.json'),runtime=await readJson('customer-character-runtime-manifest.json');
  assert.equal(manifest.characters.length,12);assert.equal(runtime.characters.length,12);
  assert.equal(new Set(manifest.characters.map(item=>item.id)).size,12);
  assert.equal(new Set(manifest.characters.map(item=>item.category)).size,12);
  const sourceHashes=new Set(),bodyHashes=new Set(),portraitHashes=new Set();let preservedEllipseEdgePixels=0;
  for(const [index,design] of manifest.characters.entries()){
    const runtimeDesign=runtime.characters[index];
    assert.equal(runtimeDesign.id,design.id);assert.equal(runtimeDesign.maskProfile,design.maskProfile);
    assert.ok(CUSTOMER_MASK_PROFILE_IDS.includes(design.maskProfile));
    const sourceBytes=await readFile(resolve(root,design.sourceFile));
    const bodyBytes=await readFile(resolve(root,design.bodyFile));
    const portraitBytes=await readFile(resolve(root,design.portraitFile));
    sourceHashes.add(sha(sourceBytes));bodyHashes.add(sha(bodyBytes));portraitHashes.add(sha(portraitBytes));
    const source=decodePngRgba(sourceBytes),body=decodePngRgba(bodyBytes),portrait=decodePngRgba(portraitBytes);
    assert.equal(source.width>0&&source.height>0,true,`${design.id}: original source must be nonempty`);
    assert.deepEqual([body.width,body.height],[256,384]);
    assert.deepEqual([portrait.width,portrait.height],[128,128]);
    const bodyAlpha=alphaSummary(body),portraitAlpha=alphaSummary(portrait);
    assert.ok(bodyAlpha.count>10000,`${design.id}: body source is empty`);
    assert.ok(bodyAlpha.bounds.minY<60&&bodyAlpha.bounds.maxY>350,`${design.id}: body is not foot-anchored across the frame`);
    const {x,y}=runtimeDesign.headCutoutCenterPx||manifest.characters[index].headCutoutCenterPx||{x:Math.round(design.headCutout.cx*512),y:Math.round(design.headCutout.cy*768)};
    assert.equal(alphaAt(body,x,y),0,`${design.id}: normal head was not cleared from body art`);
    const cut=design.headCutout,transform=runtimeDesign.sourceTransformPx;
    const rx=cut.rxW*transform.width,ry=cut.ryH*transform.height,cx=transform.x+cut.cx*transform.width,cy=transform.y+cut.cy*transform.height;
    let edgeCandidates=0;
    for(let py=Math.max(0,Math.floor(cy-ry));py<=Math.min(body.height-1,Math.ceil(cy+ry));py++)for(let px=Math.max(0,Math.floor(cx-rx));px<=Math.min(body.width-1,Math.ceil(cx+rx));px++){
      const nx=(px-cx)/rx,ny=(py-cy)/ry,d2=nx*nx+ny*ny;
      if(d2<.95)assert.equal(alphaAt(body,px,py),0,`${design.id}: normal head cutout must have a transparent elliptical interior`);
      else if(d2>1.05){
        const sx=Math.max(0,Math.min(source.width-1,Math.round((px-transform.x)/transform.width*source.width)));
        const sy=Math.max(0,Math.min(source.height-1,Math.round((py-transform.y)/transform.height*source.height)));
        if(alphaAt(source,sx,sy)>192){edgeCandidates++;assert.ok(alphaAt(body,px,py)>0,`${design.id}: source artwork outside the elliptical head cutout was erased at ${px},${py} (ellipse d2=${d2.toFixed(2)}, source ${sx},${sy} alpha=${alphaAt(source,sx,sy)})`);}
      }
    }
    preservedEllipseEdgePixels+=edgeCandidates;
    for(const [px,py] of [[0,0],[255,0],[0,383],[255,383]])assert.equal(alphaAt(body,px,py),0,`${design.id}: body has a rectangular background remnant`);
    for(const [px,py] of [[0,0],[127,0],[0,127],[127,127]])assert.equal(alphaAt(portrait,px,py),0,`${design.id}: portrait crop is not circular/transparent`);
    assert.ok(portraitAlpha.count>5000,`${design.id}: circular portrait is empty`);
    assert.ok(alphaAt(portrait,64,64)>0,`${design.id}: portrait face center is transparent`);
    assert.ok(runtimeDesign.neckAnchorPx.y>runtimeDesign.portraitCenterPx.y,`${design.id}: neck anchor must sit below the attached portrait center`);
  }
  assert.ok(preservedEllipseEdgePixels>0,'transparent cutout should preserve opaque source pixels in its four rectangular corner regions');
  assert.equal(sourceHashes.size,12,'new customer source art must not reuse one base sprite');
  assert.equal(bodyHashes.size,12,'runtime customer bodies must remain visually independent');
  assert.equal(portraitHashes.size,12,'synthetic customer heads must be unique');
});

test('04F customer profiles have twelve distinct joint masks and stable nonstaff assignment',()=>{
  const masks=CUSTOMER_MASK_PROFILE_IDS.map(id=>JSON.stringify(customerMaskPolygons(id)));
  assert.equal(new Set(masks).size,12);
  for(let actorId=3;actorId<=99;actorId++){
    if(actorId===4)continue;
    assert.ok(customerDesignIndexForActorId(actorId)>=0&&customerDesignIndexForActorId(actorId)<12);
    if(actorId<99&&actorId+1!==4)assert.notEqual(customerDesignIndexForActorId(actorId),customerDesignIndexForActorId(actorId+1));
  }
  assert.equal(customerDesignIndexForActorId(0),11);
});
