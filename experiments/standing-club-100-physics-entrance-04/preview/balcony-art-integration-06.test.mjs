import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { decodePngRgba, alphaSummary } from './png-rgba.mjs';
import { BALCONY_SUPPORT_SURFACES } from './scene-support.mjs';
import { BALCONY_ART_INTEGRATION_REGIONS, balconyRailPixelClip, drawIntegratedBalconyArchitecture } from './balcony-art-integration-06.mjs';

const root=path.dirname(fileURLToPath(import.meta.url));
const assetDir=path.join(root,'assets','balcony-art-integration-06');
const pixel=(image,x,y)=>image.pixels[(y*image.width+x)*4+3];
const insidePolygon=(x,y,points)=>{
  let inside=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [xi,yi]=points[i],[xj,yj]=points[j];
    if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))inside=!inside;
  }
  return inside;
};

test('04F-06 replaces only the two calibrated balcony-wing regions',async()=>{
  assert.deepEqual(BALCONY_ART_INTEGRATION_REGIONS.map(({id,destination})=>[id,destination]),[
    ['west-wing',{x:0,y:245,width:265,height:280}],['east-wing',{x:676,y:245,width:265,height:280}],
  ]);
  const [source,integrated]=await Promise.all([
    readFile(path.join(root,'../../full-environment-asset-rebuild-01/assets/architecture-layer.png')),
    readFile(path.join(assetDir,'architecture-integrated.png')),
  ]);
  const before=decodePngRgba(source),after=decodePngRgba(integrated);
  assert.deepEqual([before.width,before.height],[941,1670]);
  assert.deepEqual([after.width,after.height],[941,1670]);
  let changedOutsidePatches=0,changedInsidePatches=0;
  for(let y=0;y<after.height;y++)for(let x=0;x<after.width;x++){
    const offset=(y*after.width+x)*4;
    const beforeAlpha=before.pixels[offset+3],afterAlpha=after.pixels[offset+3];
    const changed=beforeAlpha!==afterAlpha||((beforeAlpha>0||afterAlpha>0)&&(before.pixels[offset]!==after.pixels[offset]
      ||before.pixels[offset+1]!==after.pixels[offset+1]||before.pixels[offset+2]!==after.pixels[offset+2]));
    if(changed){
      const inPatch=BALCONY_ART_INTEGRATION_REGIONS.some(({destination:d})=>x>=d.x&&x<d.x+d.width&&y>=d.y&&y<d.y+d.height);
      if(inPatch)changedInsidePatches++;else changedOutsidePatches++;
    }
  }
  assert.equal(changedOutsidePatches,0,'replacement art must not alter pixels outside the two documented wing patches');
  assert.ok(changedInsidePatches>10000,'the four-bay source art should be materially replaced');
});

test('04F-06 has four transparent, depth-split rails within their own registered clips',async()=>{
  const data=decodePngRgba(await readFile(path.join(assetDir,'front-rails.png')));
  assert.deepEqual([data.width,data.height],[941,1670]);
  const bounds=alphaSummary(data).bounds;
  assert.ok(bounds&&bounds.minX>=0&&bounds.maxX<941&&bounds.minY>=0&&bounds.maxY<1670);
  assert.equal(pixel(data,470,800),0,'rail atlas background must remain transparent');
  assert.equal(BALCONY_SUPPORT_SURFACES.length,4);
  for(const surface of BALCONY_SUPPORT_SURFACES){
    const clip=balconyRailPixelClip(surface);
    assert.equal(clip.length,4,`${surface.id} needs one registered foreground rail clip`);
    let alphaPixels=0;
    for(let y=0;y<data.height;y++)for(let x=0;x<data.width;x++)if(pixel(data,x,y)>0&&insidePolygon(x+.5,y+.5,clip))alphaPixels++;
    assert.ok(alphaPixels>30,`${surface.id} must have actual source-art rail pixels in its occlusion region`);
  }
  let outsideClipPixels=0;const firstOutside=[];
  const clips=BALCONY_SUPPORT_SURFACES.map(surface=>balconyRailPixelClip(surface));
  for(let y=0;y<data.height;y++)for(let x=0;x<data.width;x++)if(pixel(data,x,y)>0&&!clips.some(clip=>insidePolygon(x+.5,y+.5,clip))){outsideClipPixels++;if(firstOutside.length<12)firstOutside.push([x,y,pixel(data,x,y)]);}
  assert.equal(outsideClipPixels,0,`rail split must not retain unrelated facade glints or trim; first outside pixels ${JSON.stringify(firstOutside)}`);
});

test('04F-06 rail clips follow the measured front edges in all four image bays',()=>{
  const expected=new Map([
    ['west-upper-balcony',[[0,385],[250,335]]],
    ['east-upper-balcony',[[690,342],[941,392]]],
    ['west-lower-balcony',[[0,492],[250,442]]],
    ['east-lower-balcony',[[690,442],[941,492]]],
  ]);
  for(const surface of BALCONY_SUPPORT_SURFACES){
    const line=expected.get(surface.id);
    assert.ok(line,`missing measured rail line for ${surface.id}`);
    for(let endpoint=0;endpoint<2;endpoint++)for(let axis=0;axis<2;axis++){
      assert.ok(Math.abs(surface.frontRailLine[endpoint][axis]-line[endpoint][axis])<=1,
        `${surface.id} endpoint ${endpoint} axis ${axis} must follow source-art rail pixels`);
    }
  }
});

test('04F-06 integrated source art uses the same reference-plane scaling as actors and layers',()=>{
  const calls=[];
  const ctx={save:()=>calls.push('save'),scale:(x,y)=>calls.push(['scale',x,y]),
    drawImage:(image,x,y,width,height)=>calls.push(['draw',x,y,width,height]),restore:()=>calls.push('restore')};
  const image={naturalWidth:941,naturalHeight:1670};
  drawIntegratedBalconyArchitecture(ctx,image,{scaleX:1080/941,scaleY:1920/1672});
  assert.deepEqual(calls,['save',['scale',1080/941,1920/1672],['draw',0,0,941,1670],'restore']);
});

test('04F-06 runtime art retains alpha and records the flattened-source constraint',async()=>{
  const [west,east,manifest]=await Promise.all([
    readFile(path.join(assetDir,'west-wing-generated.png')),
    readFile(path.join(assetDir,'east-wing-generated.png')),
    readFile(path.join(assetDir,'asset-manifest.json'),'utf8'),
  ]);
  for(const [name,bytes] of [['west',west],['east',east]]){
    const image=decodePngRgba(bytes);assert.deepEqual([image.width,image.height],[1220,1289],`${name} art must retain its generated canvas and transparency`);
    assert.ok(alphaSummary(image).count>0);
  }
  const spec=JSON.parse(manifest);
  assert.match(spec.sourceLimitation,/flattened/);
  assert.equal(spec.patches.length,2);
  assert.equal(spec.runtimeOutputs.length,2);
  assert.equal(spec.directorChanges,false);
  assert.equal(spec.worldGeometryChanges,false);
  assert.match(spec.ownerApproval,/pending/);
});
