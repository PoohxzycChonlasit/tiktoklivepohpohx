import { inflateSync } from 'node:zlib';

const paeth=(a,b,c)=>{const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;};

export function decodePngRgba(input){
  const data=Buffer.from(input),signature=Buffer.from([137,80,78,71,13,10,26,10]);
  if(!data.subarray(0,8).equals(signature))throw new TypeError('Not a PNG image.');
  let offset=8,width=0,height=0,bitDepth=0,colorType=0;const chunks=[];
  while(offset+12<=data.length){
    const length=data.readUInt32BE(offset),type=data.toString('ascii',offset+4,offset+8),start=offset+8;
    if(type==='IHDR'){width=data.readUInt32BE(start);height=data.readUInt32BE(start+4);bitDepth=data[start+8];colorType=data[start+9];}
    else if(type==='IDAT')chunks.push(data.subarray(start,start+length));
    offset=start+length+4;if(type==='IEND')break;
  }
  if(!width||!height||bitDepth!==8||colorType!==6)throw new TypeError(`Unsupported PNG format ${width}x${height}, depth=${bitDepth}, color=${colorType}.`);
  const raw=inflateSync(Buffer.concat(chunks)),stride=width*4,out=Buffer.alloc(height*stride);let cursor=0;
  for(let y=0;y<height;y++){
    const filter=raw[cursor++],row=y*stride,prior=row-stride;
    for(let x=0;x<stride;x++){
      const value=raw[cursor++],left=x>=4?out[row+x-4]:0,up=y?out[prior+x]:0,upperLeft=y&&x>=4?out[prior+x-4]:0;
      let predictor=0;
      if(filter===1)predictor=left;else if(filter===2)predictor=up;
      else if(filter===3)predictor=Math.floor((left+up)/2);else if(filter===4)predictor=paeth(left,up,upperLeft);
      else if(filter!==0)throw new TypeError(`Unsupported PNG row filter ${filter}.`);
      out[row+x]=(value+predictor)&255;
    }
  }
  return {width,height,pixels:out};
}

export function alphaSummary({width,height,pixels}){
  let count=0,minX=width,minY=height,maxX=-1,maxY=-1;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(pixels[(y*width+x)*4+3]>0){
    count++;minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
  }
  return {count,bounds:count?{minX,minY,maxX,maxY}:null};
}
