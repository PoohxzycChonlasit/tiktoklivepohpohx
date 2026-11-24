import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import { decodePngRgba } from './png-rgba.mjs';
import { BALCONY_SUPPORT_SURFACES } from './scene-support.mjs';
import { balconyRailPixelClip } from './balcony-art-integration-06.mjs';

const scriptPreview=path.dirname(fileURLToPath(import.meta.url));
const preview=process.argv[2]?path.resolve(process.argv[2]):scriptPreview;
const assetDir=path.join(preview,'assets','balcony-art-integration-06');
const sourceFile=path.resolve(preview,'../../full-environment-asset-rebuild-01/assets/architecture-layer.png');
const reference={width:941,height:1670};
const outputPixels=Buffer.from(decodePngRgba(await readFile(sourceFile)).pixels);

const patches=[
  {file:'west-wing-265x280.png',x:0,y:245,width:265,height:280},
  {file:'east-wing-265x280.png',x:676,y:245,width:265,height:280},
];
for(const patch of patches){
  const image=decodePngRgba(await readFile(path.join(assetDir,patch.file)));
  if(image.width!==patch.width||image.height!==patch.height)throw new Error(`${patch.file} must be exactly ${patch.width}x${patch.height}`);
  for(let y=0;y<patch.height;y++){
    const from=y*patch.width*4,to=((patch.y+y)*reference.width+patch.x)*4;
    image.pixels.copy(outputPixels,to,from,from+patch.width*4);
  }
}

const pointInPolygon=(x,y,points)=>{
  let inside=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [xi,yi]=points[i],[xj,yj]=points[j];
    if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))inside=!inside;
  }
  return inside;
};
const candidateMask=new Uint8Array(reference.width*reference.height),candidates=[];
for(const surface of BALCONY_SUPPORT_SURFACES){
  const clip=balconyRailPixelClip(surface);
  const xs=surface.frontRailLine.map(point=>point[0]),ys=surface.frontRailLine.map(point=>point[1]);
  const minX=Math.max(0,Math.floor(Math.min(...xs))),maxX=Math.min(reference.width-1,Math.ceil(Math.max(...xs)));
  const slope=(ys[1]-ys[0])/(xs[1]-xs[0]);
  for(let x=minX;x<=maxX;x++){
    const centerY=ys[0]+slope*(x-xs[0]);
    const minY=Math.max(0,Math.floor(centerY-43)),maxY=Math.min(reference.height-1,Math.ceil(centerY+8));
    for(let y=minY;y<=maxY;y++){
      if(!pointInPolygon(x+.5,y+.5,clip))continue;
      const offset=(y*reference.width+x)*4;
      const [red,green,blue,alpha]=outputPixels.subarray(offset,offset+4);
      if(alpha>180&&red>195&&green>90&&green<235&&blue<155&&red>green*1.08){
        const index=y*reference.width+x;candidateMask[index]=1;candidates.push(index);
      }
    }
  }
}

// Keep connected railing structures while dropping detached facade glints.
const visited=new Uint8Array(candidateMask.length),railPixels=Buffer.alloc(outputPixels.length),queue=[];
let retainedRailComponents=0,retainedRailPixelCount=0;
for(const start of candidates){
  if(visited[start])continue;
  visited[start]=1;queue.length=0;queue.push(start);
  const component=[];let minX=reference.width,minY=reference.height,maxX=0,maxY=0;
  for(let cursor=0;cursor<queue.length;cursor++){
    const index=queue[cursor],x=index%reference.width,y=Math.floor(index/reference.width);
    component.push(index);minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      if(dx===0&&dy===0)continue;
      const nx=x+dx,ny=y+dy;
      if(nx<0||ny<0||nx>=reference.width||ny>=reference.height)continue;
      const neighbor=ny*reference.width+nx;
      if(candidateMask[neighbor]&&!visited[neighbor]){visited[neighbor]=1;queue.push(neighbor);}
    }
  }
  if(component.length<8||((maxX-minX)<3&&(maxY-minY)<3))continue;
  retainedRailComponents++;
  for(const index of component){
    const offset=index*4;railPixels[offset]=outputPixels[offset];railPixels[offset+1]=outputPixels[offset+1];
    railPixels[offset+2]=outputPixels[offset+2];railPixels[offset+3]=outputPixels[offset+3];retainedRailPixelCount++;
  }
}

const crcTable=Uint32Array.from({length:256},(_,n)=>{
  let value=n;for(let bit=0;bit<8;bit++)value=(value&1)?(0xedb88320^(value>>>1)):(value>>>1);return value>>>0;
});
function crc32(buffer){let crc=0xffffffff;for(const byte of buffer)crc=crcTable[(crc^byte)&0xff]^(crc>>>8);return (crc^0xffffffff)>>>0;}
function chunk(type,payload){
  const name=Buffer.from(type,'ascii'),length=Buffer.alloc(4);length.writeUInt32BE(payload.length);
  const checksum=Buffer.alloc(4);checksum.writeUInt32BE(crc32(Buffer.concat([name,payload])));
  return Buffer.concat([length,name,payload,checksum]);
}
function encodePng(width,height,pixels){
  const header=Buffer.alloc(13);header.writeUInt32BE(width,0);header.writeUInt32BE(height,4);header[8]=8;header[9]=6;
  const rows=Buffer.alloc(height*(width*4+1));
  for(let y=0;y<height;y++)pixels.copy(rows,y*(width*4+1)+1,y*width*4,(y+1)*width*4);
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(rows,{level:9})),chunk('IEND',Buffer.alloc(0))]);
}

await writeFile(path.join(assetDir,'architecture-integrated.png'),encodePng(reference.width,reference.height,outputPixels));
await writeFile(path.join(assetDir,'front-rails.png'),encodePng(reference.width,reference.height,railPixels));
console.log(JSON.stringify({source:sourceFile,architecture:'architecture-integrated.png',railAtlas:'front-rails.png',patches:patches.map(({file,x,y,width,height})=>({file,x,y,width,height})),
  railCandidatePixels:candidates.length,retainedRailComponents,retainedRailPixelCount},null,2));
