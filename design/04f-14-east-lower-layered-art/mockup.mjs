const ROOT='../../';
const REF={w:941,h:1672};
const CROP={x:650,y:330,w:291,h:220,scale:3};
const WALL_QUAD=[[650,330],[941,388],[941,445],[650,387]];
const WINDOW_QUAD=[[678,336],[930,386],[930,427],[678,377]];
const DECK_QUAD=[[690,387],[941,437],[941,504],[690,454]];
const RAIL_QUAD=[[690,418],[941,468],[941,492],[690,442]];
const FASCIA_QUAD=[[690,442],[941,492],[941,512],[690,462]];
const TRIM_QUAD=[[690,454],[941,504],[941,516],[690,466]];
const ACTOR8={x:715.1,y:435.684,neck:{x:133.12,y:103.68},portrait:{x:133.12,y:42.24}};
const ACTOR8_ALT={x:765.3,y:432.284,neck:ACTOR8.neck,portrait:ACTOR8.portrait};
const ACTOR12={x:865.7,y:465.684,neck:{x:130.56,y:96},portrait:{x:130.56,y:34.56}};
const SCALE=.68*100/384;
const PROFILE_RADIUS=12;
const $=id=>document.getElementById(id);
let actor8Anchor='current', showDebug=false, architectureOnly=false;
const urls={
 master:ROOT+'experiments/full-2d-isometric-club-01/preview/evidence/approved-full-club-master-copy.png',
 wall:'./assets/generated/01-rear-wall.png',
 windows:'./assets/generated/02-windows-illumination.png',
 deck:'./assets/generated/03-standing-deck.png',
 fascia:'./assets/generated/04-structural-fascia.png',
 rail:'./assets/generated/05-ornamental-front-rail.png',
 trim:'./assets/generated/06-foreground-occlusion-trim.png',
 body8:ROOT+'experiments/standing-club-100-physics-entrance-04/preview/assets/customer-redesign-02/runtime/08-fantasy-fairy-body.png',
 portrait8:ROOT+'experiments/standing-club-100-physics-entrance-04/preview/assets/customer-redesign-02/runtime/08-fantasy-fairy-portrait.png',
 body12:ROOT+'experiments/standing-club-100-physics-entrance-04/preview/assets/customer-redesign-02/runtime/12-modern-clubwear-body.png',
 portrait12:ROOT+'experiments/standing-club-100-physics-entrance-04/preview/assets/customer-redesign-02/runtime/12-modern-clubwear-portrait.png'
};

function canvas(w=REF.w,h=REF.h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function loadImage(url){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(new Error('Could not load '+url));i.src=url;});}
function alphaBounds(image){
 const c=canvas(image.naturalWidth,image.naturalHeight),x=c.getContext('2d',{willReadFrequently:true});
 x.drawImage(image,0,0);const d=x.getImageData(0,0,c.width,c.height).data;
 let minX=c.width,minY=c.height,maxX=-1,maxY=-1;
 for(let y=0;y<c.height;y++)for(let xx=0;xx<c.width;xx++)if(d[(y*c.width+xx)*4+3]>8){if(xx<minX)minX=xx;if(xx>maxX)maxX=xx;if(y<minY)minY=y;if(y>maxY)maxY=y;}
 return maxX<0?{x:0,y:0,w:1,h:1}:{x:minX,y:minY,w:maxX-minX+1,h:maxY-minY+1};
}
function pathQuad(ctx,q){ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);for(let i=1;i<q.length;i++)ctx.lineTo(q[i][0],q[i][1]);ctx.closePath();}
function drawImageQuad(ctx,image,b,q){
 const p0=q[0],p1=q[1],p3=q[3],a=(p1[0]-p0[0])/b.w,bb=(p1[1]-p0[1])/b.w,c=(p3[0]-p0[0])/b.h,d=(p3[1]-p0[1])/b.h;
 ctx.save();pathQuad(ctx,q);ctx.clip();ctx.transform(a,bb,c,d,p0[0],p0[1]);
 ctx.drawImage(image,b.x,b.y,b.w,b.h,0,0,b.w,b.h);ctx.restore();
}
function makeLayer(image,b,q){const c=canvas(),x=c.getContext('2d');drawImageQuad(x,image,b,q);return c;}
function drawActor(ctx,body,portrait,meta,foot){
 const px=foot.x,py=foot.y;
 ctx.save();ctx.fillStyle='rgba(9,2,17,.34)';ctx.beginPath();ctx.ellipse(px,py+2,14,4,0,0,Math.PI*2);ctx.fill();ctx.restore();
 ctx.drawImage(body,px-128*SCALE,py-375*SCALE,256*SCALE,384*SCALE);
 const center={x:px+(meta.portrait.x-128)*SCALE,y:py+(meta.portrait.y-375)*SCALE};
 ctx.save();ctx.beginPath();ctx.arc(center.x,center.y,PROFILE_RADIUS,0,Math.PI*2);ctx.clip();ctx.drawImage(portrait,center.x-PROFILE_RADIUS,center.y-PROFILE_RADIUS,PROFILE_RADIUS*2,PROFILE_RADIUS*2);ctx.restore();
}
function drawGuides(ctx,anchor){
 ctx.save();ctx.lineWidth=1.3;ctx.strokeStyle='#7ff9ff';ctx.fillStyle='rgba(72,247,255,.13)';pathQuad(ctx,DECK_QUAD);ctx.fill();ctx.stroke();
 ctx.strokeStyle='#ffdc68';pathQuad(ctx,RAIL_QUAD);ctx.stroke();
 for(const [n,p] of [['8',anchor],['12',ACTOR12]]){ctx.beginPath();ctx.arc(p.x,p.y,3.2,0,Math.PI*2);ctx.fillStyle='#fff46c';ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 10px system-ui';ctx.fillText('FOOT '+n,p.x+5,p.y-4);}
 ctx.restore();
}
function buildScene({actors=true,anchor8='current',debug=false}={}){
 const c=canvas(),ctx=c.getContext('2d');
 ctx.drawImage(images.master,0,0,REF.w,REF.h);
 drawImageQuad(ctx,images.wall,bounds.wall,WALL_QUAD);
 drawImageQuad(ctx,images.windows,bounds.windows,WINDOW_QUAD);
 drawImageQuad(ctx,images.deck,bounds.deck,DECK_QUAD);
 const a8=anchor8==='alternative'?ACTOR8_ALT:ACTOR8;
 if(actors){drawActor(ctx,images.body8,images.portrait8,a8,a8);drawActor(ctx,images.body12,images.portrait12,ACTOR12,ACTOR12);}
 drawImageQuad(ctx,images.rail,bounds.rail,RAIL_QUAD);
 drawImageQuad(ctx,images.fascia,bounds.fascia,FASCIA_QUAD);
 drawImageQuad(ctx,images.trim,bounds.trim,TRIM_QUAD);
 if(debug)drawGuides(ctx,a8);
 return c;
}
function renderFull(source,w,h,smooth=true){
 const c=canvas(w,h),ctx=c.getContext('2d');ctx.imageSmoothingEnabled=smooth;ctx.imageSmoothingQuality='high';ctx.drawImage(source,0,0,w,h);return c;
}
function crop(source,x,y,w,h,scale){
 const c=canvas(w*scale,h*scale),ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(source,x,y,w,h,0,0,c.width,c.height);return c;
}
function compare(left,right,w,h,eachW,eachH){
 const c=canvas(w,h),ctx=c.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(left,0,0,eachW,eachH);ctx.drawImage(right,eachW,0,eachW,eachH);return c;
}
function layerCanvases(){
 return [
  ['01-rear-wall',makeLayer(images.wall,bounds.wall,WALL_QUAD)],
  ['02-windows-illumination',makeLayer(images.windows,bounds.windows,WINDOW_QUAD)],
  ['03-standing-deck',makeLayer(images.deck,bounds.deck,DECK_QUAD)],
  ['04-structural-fascia',makeLayer(images.fascia,bounds.fascia,FASCIA_QUAD)],
  ['05-ornamental-front-rail',makeLayer(images.rail,bounds.rail,RAIL_QUAD)],
  ['06-foreground-occlusion-trim',makeLayer(images.trim,bounds.trim,TRIM_QUAD)]
 ];
}
function toBlob(c){return new Promise(resolve=>c.toBlob(resolve,'image/png'));}
async function postCapture(name,c){
 const b=await toBlob(c);const r=await fetch('/capture/'+encodeURIComponent(name),{method:'POST',headers:{'Content-Type':'image/png'},body:b});
 if(!r.ok)throw new Error(name+': capture receiver returned '+r.status);
 return r.text();
}
function actorAnchorComparison(){
 const left=crop(buildScene({actors:true,anchor8:'current'}),CROP.x,CROP.y,CROP.w,CROP.h,CROP.scale);
 const right=crop(buildScene({actors:true,anchor8:'alternative'}),CROP.x,CROP.y,CROP.w,CROP.h,CROP.scale);
 return compare(left,right,left.width*2,left.height,left.width,left.height);
}
async function exportEvidence(){
 $('status').textContent='Rendering transparent layers and matched captures…';
 const architecture=buildScene({actors:false}),current=buildScene({actors:true,anchor8:'current'}),alt=buildScene({actors:true,anchor8:'alternative'}),debug=buildScene({actors:true,anchor8:'alternative',debug:true});
 const archCrop=crop(architecture,CROP.x,CROP.y,CROP.w,CROP.h,CROP.scale);
 const currentCrop=crop(current,CROP.x,CROP.y,CROP.w,CROP.h,CROP.scale);
 const altCrop=crop(alt,CROP.x,CROP.y,CROP.w,CROP.h,CROP.scale);
 const master1080=renderFull(images.master,1080,1920),architecture1080=renderFull(architecture,1080,1920),current1080=renderFull(current,1080,1920),alt1080=renderFull(alt,1080,1920);
 const master360=renderFull(images.master,360,640),alt360=renderFull(alt,360,640);
 const pairClose=compare(crop(images.master,CROP.x,CROP.y,CROP.w,CROP.h,CROP.scale),altCrop,altCrop.width*2,altCrop.height,altCrop.width,altCrop.height);
 const pairFull=compare(master1080,alt1080,2160,1920,1080,1920);
 const pairMobile=compare(master360,renderFull(alt,360,640),720,640,360,640);
 const payload=[
  ['ncc14-proposed-over-master-no-added-actors-closeup-873x660.png',archCrop],
  ['ncc14-actors-current-closeup-873x660.png',currentCrop],
  ['ncc14-actors-design-alt-closeup-873x660.png',altCrop],
  ['ncc14-current-vs-alt-actors-closeup-1746x660.png',actorAnchorComparison()],
  ['ncc14-master-vs-proposed-closeup-1746x660.png',pairClose],
  ['ncc14-full-club-master-1080x1920.png',master1080],
  ['ncc14-proposed-over-master-no-added-actors-1080x1920.png',architecture1080],
  ['ncc14-full-club-proposed-1080x1920.png',alt1080],
  ['ncc14-full-club-master-vs-proposed-2160x1920.png',pairFull],
  ['ncc14-mobile-master-360x640.png',master360],
  ['ncc14-mobile-proposed-360x640.png',renderFull(alt,360,640)],
  ['ncc14-mobile-master-vs-proposed-720x640.png',pairMobile],
  ['ncc14-anchor-deck-rail-debug-873x660.png',crop(debug,CROP.x,CROP.y,CROP.w,CROP.h,CROP.scale)],
  ...layerCanvases().map(([name,c])=>['layer-'+name+'-941x1672.png',c])
 ];
 for(let i=0;i<payload.length;i++){await postCapture(payload[i][0],payload[i][1]);$('status').textContent='Saved '+(i+1)+' / '+payload.length+': '+payload[i][0];}
 $('status').textContent='Saved '+payload.length+' PNG captures and transparent layer exports. Review at mobile scale before treating this as acceptable.';
}
let images={},bounds={};
async function start(){
 for(const [key,url] of Object.entries(urls))images[key]=await loadImage(url);
 for(const key of ['wall','windows','deck','fascia','rail','trim'])bounds[key]=alphaBounds(images[key]);
 const c=buildScene({actors:true});const preview=$('preview');const ctx=preview.getContext('2d');ctx.drawImage(renderFull(c,360,640),0,0);
 $('status').textContent='Loaded all source art and actual actor sprites. Anchor: current.';
}
function show(){
 const c=buildScene({actors:!architectureOnly,anchor8:actor8Anchor,debug:showDebug});
 const preview=$('preview');preview.getContext('2d').clearRect(0,0,preview.width,preview.height);preview.getContext('2d').drawImage(renderFull(c,360,640),0,0);
 $('status').textContent='Preview updated: '+(architectureOnly?'no added actors (master crowd is baked)':('actors '+actor8Anchor))+(showDebug?' with guides':'');
}
$('current').addEventListener('click',()=>{actor8Anchor='current';architectureOnly=false;show();});
$('alternative').addEventListener('click',()=>{actor8Anchor='alternative';architectureOnly=false;show();});
$('architecture').addEventListener('click',()=>{architectureOnly=true;show();});
$('debug').addEventListener('click',()=>{showDebug=!showDebug;show();});
$('export').addEventListener('click',()=>exportEvidence().catch(e=>{$('status').textContent='Capture failed: '+e.message;}));
start().catch(e=>{$('status').textContent='Load failed: '+e.message;});
