import {
  BALCONY_SUPPORT_SURFACES,
  balconyFrontRailY,
  groundSupportAt,
  roleSurfaceScreenPoint,
} from '../../experiments/standing-club-100-physics-entrance-04/preview/scene-support.mjs';
import {
  customerCharacterForActorId,
  customerMaskPolygons,
} from '../../experiments/standing-club-100-physics-entrance-04/preview/customer-character-catalog.mjs';
import {
  createArticulatedRig,
  drawArticulatedRig,
  drawCircularPortrait,
  idlePose,
} from '../../experiments/standing-club-real-motion-02/preview/motion-library.mjs';

const REF={width:941,height:1672},FULL={width:1080,height:1920};
const ROOT='../../experiments/standing-club-100-physics-entrance-04/preview/';
const SOURCE='../../experiments/full-environment-asset-rebuild-01/assets/empty-source.png';
const MASK='./assets/original-east-lower-rail-band-mask.svg';
const SCALE=.68;
const q=selector=>document.querySelector(selector);
const status=q('#status');
const surface=BALCONY_SUPPORT_SURFACES.find(item=>item.id==='east-lower-balcony');
if(!surface)throw new Error('East Lower support surface missing');

const loadImage=src=>new Promise((resolve,reject)=>{
  const image=new Image();image.crossOrigin='anonymous';
  image.onload=()=>resolve(image);image.onerror=()=>reject(new Error(`Image load failed: ${src}`));image.src=src;
});
const [source,maskImage,manifest]=await Promise.all([
  loadImage(SOURCE),loadImage(MASK),
  fetch(ROOT+'customer-character-runtime-manifest.json',{cache:'no-store'}).then(response=>{
    if(!response.ok)throw new Error(`character manifest ${response.status}`);return response.json();
  }),
]);
if(source.naturalWidth!==REF.width||source.naturalHeight!==REF.height)throw new Error('Original source size mismatch');

const actorSeeds=[
  {id:8,world:{x:25,y:19}},
  {id:12,world:{x:25,y:22}},
];
const actors=await Promise.all(actorSeeds.map(async seed=>{
  const design=customerCharacterForActorId(seed.id,manifest.characters);
  const spec=manifest.characters.find(item=>item.id===design.id);
  if(!spec)throw new Error(`Character spec missing for actor ${seed.id}`);
  const [body,portrait]=await Promise.all([loadImage(ROOT+spec.bodyFile),loadImage(ROOT+spec.portraitFile)]);
  const rig=createArticulatedRig(body,{
    width:spec.frameWidthPx,height:spec.frameHeightPx,
    footAnchorPx:spec.footAnchorPx,neckAnchorPx:spec.neckAnchorPx,
    renderHeightPx:spec.renderHeightPx,portraitHead:true,
    maskPolygons:customerMaskPolygons(spec.maskProfile),
  });
  const foot=roleSurfaceScreenPoint(surface.id,seed.world);
  const support=groundSupportAt(seed.world,0);
  if(!foot||support?.surfaceId!==surface.id)throw new Error(`Invalid existing actor anchor ${seed.id}`);
  const scale=spec.renderHeightPx/spec.frameHeightPx*SCALE;
  return {...seed,design,spec,body,portrait,rig,foot,scale};
}));

const maskCanvas=document.createElement('canvas');maskCanvas.width=REF.width;maskCanvas.height=REF.height;
const maskCtx=maskCanvas.getContext('2d',{willReadFrequently:true});
maskCtx.drawImage(maskImage,0,0,REF.width,REF.height);
const cutoutCanvas=document.createElement('canvas');cutoutCanvas.width=REF.width;cutoutCanvas.height=REF.height;
const cutoutCtx=cutoutCanvas.getContext('2d',{willReadFrequently:true});
cutoutCtx.drawImage(source,0,0,REF.width,REF.height);
cutoutCtx.globalCompositeOperation='destination-in';cutoutCtx.drawImage(maskCanvas,0,0);
cutoutCtx.globalCompositeOperation='source-over';

const gestures={
  idle:()=>idlePose(),
  sway:()=>({torso:.035,leftArm:.10,rightArm:-.10,leftLeg:0,rightLeg:0,leftKnee:0,rightKnee:0,bounce:0}),
  wave:()=>({torso:0,leftArm:-1.15,rightArm:.08,leftLeg:0,rightLeg:0,leftKnee:0,rightKnee:0,bounce:0}),
  clap:()=>({torso:0,leftArm:.58,rightArm:-.58,leftLeg:0,rightLeg:0,leftKnee:0,rightKnee:0,bounce:0}),
  cheer:()=>({torso:-.035,leftArm:-1.08,rightArm:1.08,leftLeg:0,rightLeg:0,leftKnee:0,rightKnee:0,bounce:0}),
};
let gesture='idle';

function drawOriginal(ctx){ctx.drawImage(source,0,0,ctx.canvas.width,ctx.canvas.height);}
function actorBounds(actor){
  const width=actor.spec.frameWidthPx*actor.scale;
  const height=actor.spec.frameHeightPx*actor.scale;
  return {left:actor.foot.x-width/2,top:actor.foot.y-height-16,right:actor.foot.x+width/2,bottom:actor.foot.y};
}
function drawActors(ctx){
  for(const actor of actors){
    const anchors=drawArticulatedRig(ctx,actor.rig,actor.foot,gestures[gesture](),{scaleFactor:SCALE,flip:false});
    const neck=anchors.neck;
    const center={
      x:neck.x+(actor.spec.portraitCenterPx.x-actor.spec.neckAnchorPx.x)*actor.scale,
      y:neck.y+(actor.spec.portraitCenterPx.y-actor.spec.neckAnchorPx.y)*actor.scale,
    };
    drawCircularPortrait(ctx,actor.portrait,null,center,manifest.profileHeadRadiusPx,1,false);
  }
}
function drawResult(ctx){drawOriginal(ctx);drawActors(ctx);ctx.drawImage(cutoutCanvas,0,0);}
function makeCanvas(width,height,draw){const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;draw(canvas.getContext('2d'));return canvas;}
function cropCanvas(sourceImage,x,y,width,height,scale){
  return makeCanvas(width*scale,height*scale,ctx=>{
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(sourceImage,x,y,width,height,0,0,width*scale,height*scale);
  });
}
function pointInPolygon(point,vertices){
  let inside=false;
  for(let i=0,j=vertices.length-1;i<vertices.length;j=i++){
    const [xi,yi]=vertices[i],[xj,yj]=vertices[j];
    if(((yi>point.y)!==(yj>point.y))&&point.x<(xj-xi)*(point.y-yi)/(yj-yi)+xi)inside=!inside;
  }
  return inside;
}
function drawDiagnostic(ctx){
  drawResult(ctx);
  const sx=ctx.canvas.width/REF.width,sy=ctx.canvas.height/REF.height;
  ctx.save();ctx.scale(sx,sy);
  const poly=(vertices,color)=>{ctx.beginPath();ctx.moveTo(...vertices[0]);for(const p of vertices.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.setLineDash([5,3]);ctx.stroke();ctx.setLineDash([]);};
  poly(surface.screenVertices,'#64eaff');poly(surface.usableScreenVertices,'#ff8ce6');poly(surface.railScreenVertices,'#ffd45b');
  for(const actor of actors){
    const foot=actor.foot;const bounds=actorBounds(actor);
    ctx.strokeStyle='#fff';ctx.lineWidth=.8;ctx.strokeRect(bounds.left,bounds.top,bounds.right-bounds.left,bounds.bottom-bounds.top);
    ctx.beginPath();ctx.arc(foot.x,foot.y,3,0,Math.PI*2);ctx.fillStyle='#fff36f';ctx.fill();
    ctx.font='bold 9px ui-monospace,Consolas,monospace';ctx.lineWidth=2.5;ctx.strokeStyle='#07030b';ctx.fillStyle='#fff';
    ctx.strokeText(`#${actor.id} W(${actor.world.x},${actor.world.y})`,foot.x+5,foot.y-5);
    ctx.fillText(`#${actor.id} W(${actor.world.x},${actor.world.y})`,foot.x+5,foot.y-5);
  }
  // The coral outline shows the extracted mask polygon only; it is not new rail artwork.
  const rail=surface.railScreenVertices;poly(rail,'#ff554f');
  ctx.restore();
}

const before=makeCanvas(REF.width,REF.height,drawOriginal);
const after=makeCanvas(REF.width,REF.height,drawResult);
const sourcePair=document.createElement('canvas');sourcePair.width=REF.width*2;sourcePair.height=REF.height;
sourcePair.getContext('2d').drawImage(before,0,0);sourcePair.getContext('2d').drawImage(after,REF.width,0);
const closeup=cropCanvas(after,650,330,291,220,3);
const diagnosticSource=makeCanvas(REF.width,REF.height,drawDiagnostic);
const diagnostic=cropCanvas(diagnosticSource,650,330,291,220,3);
const full1080=makeCanvas(FULL.width,FULL.height,ctx=>{ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(after,0,0,FULL.width,FULL.height);});
const mobile=makeCanvas(360,640,ctx=>{ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(after,0,0,360,640);});

// Verify all non-actor pixels remain identical to the original source after the masked source band is restored.
const baseData=before.getContext('2d',{willReadFrequently:true}).getImageData(0,0,REF.width,REF.height).data;
const afterData=after.getContext('2d',{willReadFrequently:true}).getImageData(0,0,REF.width,REF.height).data;
const bounds=actors.map(actor=>actorBounds(actor));let outsideActorPixels=0,changedOutsideActorPixels=0;
for(let y=0;y<REF.height;y++)for(let x=0;x<REF.width;x++){
  if(bounds.some(b=>x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom))continue;
  outsideActorPixels++;
  const index=(y*REF.width+x)*4;
  if(baseData[index]!==afterData[index]||baseData[index+1]!==afterData[index+1]||baseData[index+2]!==afterData[index+2]||baseData[index+3]!==afterData[index+3])changedOutsideActorPixels++;
}
const sourceData=baseData,cutoutData=cutoutCanvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,REF.width,REF.height).data;
let cutoutPixels=0,changedCutoutRgb=0;
for(let i=0;i<cutoutData.length;i+=4){if(cutoutData[i+3]===0)continue;cutoutPixels++;if(cutoutData[i]!==sourceData[i]||cutoutData[i+1]!==sourceData[i+1]||cutoutData[i+2]!==sourceData[i+2])changedCutoutRgb++;}

const screenRailY=actor=>balconyFrontRailY(surface,actor.foot.x);
const supports=actors.map(actor=>({
  id:actor.id,world:actor.world,foot:actor.foot,elevation:surface.elevation,
  directorSupport:groundSupportAt(actor.world,0)?.surfaceId===surface.id,
  rasterQuad:pointInPolygon(actor.foot,surface.screenVertices),
  usableQuad:pointInPolygon(actor.foot,surface.usableScreenVertices),
  footYMinusRailBase:+(actor.foot.y-screenRailY(actor)).toFixed(2),
  footYMinusRailTop:+(actor.foot.y-(screenRailY(actor)-surface.railHeightPx)).toFixed(2),
  fixedGestureRoots:true,
}));
q('#facts').textContent=[
  'Source: original experiments/full-environment-asset-rebuild-01/assets/empty-source.png; 941×1672 RGB; used unchanged as the base.',
  'Rail mask: editable four-point source-band selection from the existing East Lower rail projection. The extracted RGBA pixels are copied from the same original image; the mask also contains fused background pixels and is not a semantic rail layer.',
  ...supports.map(a=>`Actor ${a.id}: W(${a.world.x},${a.world.y}) foot (${a.foot.x.toFixed(2)},${a.foot.y.toFixed(2)}); support=${a.directorSupport}; screen quad=${a.rasterQuad}; usable quad=${a.usableQuad}; foot−rail base=${a.footYMinusRailBase}px; foot−rail top=${a.footYMinusRailTop}px; root fixed.`),
  `Pixel check: changed pixels outside actor frame bounds ${changedOutsideActorPixels}/${outsideActorPixels}; copied cutout source pixels ${cutoutPixels}, RGB mismatches ${changedCutoutRgb}.`,
  'The support polygon and numeric projection do not establish that the original purple band is a usable deck. Judge the clean raster composition visually.',
].join('\n');

for(const [id,canvas] of [['before',before],['after',after],['closeup',closeup],['diagnostic',diagnostic],['full1080',full1080],['mobile',mobile]]){
  const target=q(`#${id}`);target.width=canvas.width;target.height=canvas.height;target.getContext('2d').drawImage(canvas,0,0);
}
window.__ORIGINAL_BALCONY_PROOF_12__=Object.freeze({actors:supports,gesture,sourceSize:REF,changedOutsideActorPixels,cutoutPixels,changedCutoutRgb});

const captures=new Map([
  ['ncc-04f12-full-1080x1920.png',full1080],
  ['ncc-04f12-mobile-360x640.png',mobile],
  ['ncc-04f12-source-comparison-1882x1672.png',sourcePair],
  ['ncc-04f12-east-lower-closeup-873x660.png',closeup],
  ['ncc-04f12-mask-diagnostic-873x660.png',diagnostic],
  ['ncc-04f12-original-rail-band-cutout-941x1672.png',cutoutCanvas],
]);
async function saveCanvas(canvas,name){
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error('PNG encoding failed')),'image/png'));
  const response=await fetch(`/__capture__/${name}`,{method:'POST',headers:{'Content-Type':'image/png'},body:blob});
  if(!response.ok)throw new Error(`Capture failed (${response.status}): ${await response.text()}`);
  const data=await response.json();status.textContent=`Saved ${data.file} · ${data.width}×${data.height} · ${data.bytes} bytes`;
}
for(const button of document.querySelectorAll('[data-capture]'))button.addEventListener('click',()=>saveCanvas(captures.get(button.dataset.capture),button.dataset.capture).catch(error=>status.textContent=error.message));
for(const button of document.querySelectorAll('[data-gesture]'))button.addEventListener('click',()=>{
  gesture=button.dataset.gesture;
  for(const item of document.querySelectorAll('[data-gesture]'))item.setAttribute('aria-pressed',String(item===button));
  const refreshed=makeCanvas(REF.width,REF.height,drawResult);
  const target=q('#after');target.getContext('2d').clearRect(0,0,target.width,target.height);target.getContext('2d').drawImage(refreshed,0,0);
  const fullCtx=q('#full1080').getContext('2d');fullCtx.clearRect(0,0,FULL.width,FULL.height);fullCtx.drawImage(refreshed,0,0,FULL.width,FULL.height);
  const mobileCtx=q('#mobile').getContext('2d');mobileCtx.clearRect(0,0,360,640);mobileCtx.drawImage(refreshed,0,0,360,640);
});
status.textContent='Loaded original flattened source, original-band mask and actual actor 8/12 sprites. Design-only proof ready.';
