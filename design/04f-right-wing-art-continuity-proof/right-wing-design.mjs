import {
  BALCONY_SUPPORT_SURFACES,
  balconyFrontRailY,
  roleSurfaceScreenPoint,
} from '../../experiments/standing-club-100-physics-entrance-04/preview/scene-support.mjs';
import { BALCONY_ROLE_ZONES } from '../../experiments/standing-club-100-physics-entrance-04/preview/club-space-roles.mjs';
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

const REF={width:941,height:1670};
const CAPTURE={width:1080,height:1920};
const RENDER_SCALE=.68;
const PREVIEW='../../experiments/standing-club-100-physics-entrance-04/preview/';
const DESIGN='./';
const BASE_1080=PREVIEW+'evidence/ncc-04f-east-lower-authored-art-proof-09-100-before-1080x1920.png';
const BASE_360=PREVIEW+'evidence/ncc-04f-visual-architecture-reset-10-recovered-baseline-composition-off-360x640.png';
const MASTER= '../../experiments/full-environment-asset-rebuild-01/assets/architecture-layer.png';
const VEGETATION='../../experiments/full-environment-asset-rebuild-01/assets/vegetation-layer.png';
const PROPOSAL=DESIGN+'assets/right-wing-architecture-generated-rgb-942x1670.png?design=continuity-proof-2';
const RIGHT_MASK=DESIGN+'assets/right-wing-boundary.svg';

const q=s=>document.querySelector(s);
const status=q('#status');
const loadImage=src=>new Promise((resolve,reject)=>{const image=new Image();image.crossOrigin='anonymous';image.onload=()=>resolve(image);image.onerror=()=>reject(new Error(`Cannot load ${src}`));image.src=src;});
const surfaceById=id=>BALCONY_SUPPORT_SURFACES.find(surface=>surface.id===id);
const zoneById=id=>BALCONY_ROLE_ZONES.find(zone=>zone.id===id);
const polygon=(ctx,points)=>{ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(const p of points.slice(1))ctx.lineTo(p[0],p[1]);ctx.closePath();};
const bodyRect=(actor,foot)=>{
  const spec=actor.spec,scale=spec.renderHeightPx/spec.frameHeightPx*RENDER_SCALE;
  const width=spec.frameWidthPx*scale,height=spec.frameHeightPx*scale;
  return {left:foot.x-width/2,top:foot.y-height,right:foot.x+width/2,bottom:foot.y,width,height};
};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

const [base1080,base360,master,vegetation,proposal,maskImage,manifest]=await Promise.all([
  loadImage(BASE_1080),loadImage(BASE_360),loadImage(MASTER),loadImage(VEGETATION),loadImage(PROPOSAL),loadImage(RIGHT_MASK),
  fetch(PREVIEW+'customer-character-runtime-manifest.json',{cache:'no-store'}).then(response=>{if(!response.ok)throw new Error(`manifest ${response.status}`);return response.json();}),
]);

const eastActors=[
  {id:8,zoneId:'east-lower-balcony',world:{x:25,y:19}},
  {id:12,zoneId:'east-lower-balcony',world:{x:25,y:22}},
].map(item=>{
  const zone=zoneById(item.zoneId),surface=surfaceById(item.zoneId);
  const expected=zone.starts.find(point=>point.x===item.world.x&&point.y===item.world.y);
  if(!zone||!surface||!expected)throw new Error(`Missing existing anchor for actor ${item.id}`);
  const design=customerCharacterForActorId(item.id,manifest.characters);
  const spec=manifest.characters.find(character=>character.id===design.id);
  if(!spec)throw new Error(`Missing customer design for actor ${item.id}`);
  return {...item,design,spec,surface,foot:roleSurfaceScreenPoint(item.zoneId,item.world),railY:balconyFrontRailY(surface,roleSurfaceScreenPoint(item.zoneId,item.world).x)};
});

const actorArt=await Promise.all(eastActors.map(async actor=>{
  const [body,portrait]=await Promise.all([loadImage(PREVIEW+actor.spec.bodyFile),loadImage(PREVIEW+actor.spec.portraitFile)]);
  const rig=createArticulatedRig(body,{width:actor.spec.frameWidthPx,height:actor.spec.frameHeightPx,
    footAnchorPx:actor.spec.footAnchorPx,neckAnchorPx:actor.spec.neckAnchorPx,renderHeightPx:actor.spec.renderHeightPx,
    portraitHead:true,maskPolygons:customerMaskPolygons(actor.spec.maskProfile)});
  return {...actor,body,portrait,rig};
}));

function createRightWingLayer(){
  const canvas=document.createElement('canvas');canvas.width=REF.width;canvas.height=REF.height;
  const ctx=canvas.getContext('2d');ctx.clearRect(0,0,REF.width,REF.height);
  // The generator exported RGB with a black transparency preview. Reapply the
  // approved master alpha first, then the editable architectural boundary.
  ctx.drawImage(proposal,0,0,REF.width,REF.height);
  ctx.globalCompositeOperation='destination-in';ctx.drawImage(master,0,0,REF.width,REF.height);
  ctx.globalCompositeOperation='destination-in';ctx.drawImage(maskImage,0,0,REF.width,REF.height);
  ctx.globalCompositeOperation='source-over';
  return canvas;
}
const rightWingLayer=createRightWingLayer();

function makeRailLayer(surface){
  const canvas=document.createElement('canvas');canvas.width=REF.width;canvas.height=REF.height;
  const ctx=canvas.getContext('2d');ctx.drawImage(rightWingLayer,0,0);
  const [[ax,ay],[bx,by]]=surface.frontRailLine;
  const h=surface.railHeightPx||24;
  ctx.globalCompositeOperation='destination-in';
  polygon(ctx,[[ax,ay-h],[bx,by-h],[bx,by+2],[ax,ay+2]]);ctx.fillStyle='#fff';ctx.fill();
  ctx.globalCompositeOperation='source-over';
  return canvas;
}
const frontRails=new Map(['east-upper-balcony','east-lower-balcony'].map(id=>[id,makeRailLayer(surfaceById(id))]));

function positionFor(actor,anchorAlternative=false){
  if(anchorAlternative&&actor.id===8)return {x:24.5,y:20};
  return actor.world;
}

function drawOneActor(ctx,actor,world){
  const surface=actor.surface,foot=roleSurfaceScreenPoint(surface.id,world);
  const scale=actor.spec.renderHeightPx/actor.spec.frameHeightPx*RENDER_SCALE;
  ctx.save();ctx.globalAlpha=.25;ctx.fillStyle='#08020f';ctx.beginPath();ctx.ellipse(foot.x,foot.y+3,24*RENDER_SCALE,8*RENDER_SCALE,0,0,Math.PI*2);ctx.fill();ctx.restore();
  const anchors=drawArticulatedRig(ctx,actor.rig,foot,idlePose(),{scaleFactor:RENDER_SCALE,flip:false});
  const neck=anchors.neck;
  const center={x:neck.x+(actor.spec.portraitCenterPx.x-actor.spec.neckAnchorPx.x)*scale,
    y:neck.y+(actor.spec.portraitCenterPx.y-actor.spec.neckAnchorPx.y)*scale};
  drawCircularPortrait(ctx,actor.portrait,null,center,manifest.profileHeadRadiusPx,1,false);
  return {foot,rect:bodyRect(actor,foot),railY:balconyFrontRailY(surface,foot.x)};
}

function drawActors(ctx,{anchorAlternative=false,debug=false}={}){
  const details=[];ctx.save();ctx.scale(ctx.canvas.width/REF.width,ctx.canvas.height/REF.height);
  for(const actor of [...actorArt].sort((a,b)=>a.foot.y-b.foot.y)){
    const world=positionFor(actor,anchorAlternative),result=drawOneActor(ctx,actor,world);
    details.push({...actor,world,...result});
    if(debug){
      ctx.save();ctx.setLineDash([3,2]);ctx.lineWidth=1.3;ctx.strokeStyle=actor.id===8?'#50f7ff':'#ffe47b';
      ctx.strokeRect(result.rect.left,result.rect.top,result.rect.width,result.rect.height);ctx.setLineDash([]);
      ctx.beginPath();ctx.moveTo(result.foot.x-5,result.foot.y);ctx.lineTo(result.foot.x+5,result.foot.y);ctx.moveTo(result.foot.x,result.foot.y-5);ctx.lineTo(result.foot.x,result.foot.y+5);ctx.stroke();
      ctx.beginPath();ctx.setLineDash([3,2]);ctx.moveTo(result.foot.x,result.foot.y);ctx.lineTo(result.foot.x,result.railY);ctx.strokeStyle='#ff65ea';ctx.lineWidth=1.2;ctx.stroke();ctx.setLineDash([]);
      ctx.font='bold 7px ui-monospace,monospace';ctx.lineWidth=2;ctx.strokeStyle='#10071b';ctx.fillStyle='#fff';
      const clearance=result.railY-result.foot.y,label=`#${actor.id} (${world.x},${world.y}) · rail ${clearance.toFixed(1)} · edge ${nearEdge(actor.surface,result.foot).toFixed(1)}`;
      const labelX=actor.id===8?result.foot.x+6:result.foot.x-75,labelY=result.foot.y-10;
      ctx.strokeText(label,labelX,labelY);ctx.fillText(label,labelX,labelY);ctx.restore();
    }
  }
  ctx.restore();return details;
}

function nearEdge(surface,point){
  let best=Infinity;const vertices=surface.usableScreenVertices;
  for(let i=0;i<vertices.length;i+=1){const a=vertices[i],b=vertices[(i+1)%vertices.length],vx=b[0]-a[0],vy=b[1]-a[1];
    const t=Math.max(0,Math.min(1,((point.x-a[0])*vx+(point.y-a[1])*vy)/(vx*vx+vy*vy)));
    best=Math.min(best,Math.hypot(point.x-a[0]-t*vx,point.y-a[1]-t*vy));}
  return best;
}

function compose(canvas,{anchorAlternative=false,debug=false,background=base1080}={}){
  const ctx=canvas.getContext('2d',{alpha:false});ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(background,0,0,canvas.width,canvas.height);
  ctx.save();ctx.scale(canvas.width/REF.width,canvas.height/REF.height);ctx.drawImage(rightWingLayer,0,0);ctx.drawImage(vegetation,0,0,REF.width,REF.height);ctx.restore();
  if(debug)drawGeometry(ctx);
  const details=drawActors(ctx,{anchorAlternative,debug});
  ctx.save();ctx.scale(canvas.width/REF.width,canvas.height/REF.height);
  for(const id of ['east-upper-balcony','east-lower-balcony'])ctx.drawImage(frontRails.get(id),0,0);
  ctx.restore();
  return details;
}

function drawGeometry(ctx){
  const surface=surfaceById('east-lower-balcony');ctx.save();ctx.scale(ctx.canvas.width/REF.width,ctx.canvas.height/REF.height);
  polygon(ctx,surface.artScreenVertices);ctx.fillStyle='rgba(44,238,255,.08)';ctx.fill();ctx.strokeStyle='#42edff';ctx.lineWidth=1.2;ctx.stroke();
  polygon(ctx,surface.screenVertices);ctx.strokeStyle='#83ff8b';ctx.setLineDash([3,2]);ctx.stroke();ctx.setLineDash([]);
  polygon(ctx,surface.usableScreenVertices);ctx.strokeStyle='#ffe56c';ctx.lineWidth=1.2;ctx.stroke();
  ctx.beginPath();ctx.moveTo(...surface.frontRailLine[0]);ctx.lineTo(...surface.frontRailLine[1]);ctx.strokeStyle='#ff65ea';ctx.setLineDash([4,2]);ctx.stroke();ctx.setLineDash([]);
  ctx.font='bold 7px ui-monospace,monospace';ctx.lineWidth=2;ctx.strokeStyle='#10071b';ctx.fillStyle='#fff';
  for(const [label,x,y] of [['ART BAY',692,392],['SUPPORT / USABLE',692,401],['RAIL BASE',692,439]]){ctx.strokeText(label,x,y);ctx.fillText(label,x,y);}
  ctx.restore();
}

function makeCanvas(width,height,options){const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;compose(canvas,options);return canvas;}
const before=document.createElement('canvas');before.width=CAPTURE.width;before.height=CAPTURE.height;before.getContext('2d').drawImage(base1080,0,0);
const proposed=makeCanvas(CAPTURE.width,CAPTURE.height,{});
const mobile=makeCanvas(360,640,{background:base360});
const mobileAlt=makeCanvas(360,640,{background:base360,anchorAlternative:true});
const sourceScale=makeCanvas(REF.width,REF.height,{background:base1080});
const wingCrop={x:670,y:0,width:271,height:640};
function crop(canvas,cropRect,scale){const output=document.createElement('canvas');output.width=Math.round(cropRect.width*scale);output.height=Math.round(cropRect.height*scale);
  const ctx=output.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(canvas,cropRect.x*CAPTURE.width/REF.width,cropRect.y*CAPTURE.height/REF.height,cropRect.width*CAPTURE.width/REF.width,cropRect.height*CAPTURE.height/REF.height,0,0,output.width,output.height);return output;}
const wingClose=crop(proposed,wingCrop,3);
const wingCompare=document.createElement('canvas');wingCompare.width=wingClose.width*2;wingCompare.height=wingClose.height;
const wingCtx=wingCompare.getContext('2d');wingCtx.drawImage(crop(before,wingCrop,3),0,0);wingCtx.drawImage(wingClose,wingClose.width,0);
const fullCompare=document.createElement('canvas');fullCompare.width=2160;fullCompare.height=1920;
const fullCtx=fullCompare.getContext('2d');fullCtx.drawImage(before,0,0);fullCtx.drawImage(proposed,1080,0);
const lowerCrop={x:680,y:285,width:261,height:310};
const currentLower=makeCanvas(CAPTURE.width,CAPTURE.height,{}),alternativeLower=makeCanvas(CAPTURE.width,CAPTURE.height,{anchorAlternative:true});
const currentLowerCrop=crop(currentLower,lowerCrop,3),alternativeLowerCrop=crop(alternativeLower,lowerCrop,3);
const anchorCompare=document.createElement('canvas');anchorCompare.width=currentLowerCrop.width*2;anchorCompare.height=currentLowerCrop.height;
const ac=anchorCompare.getContext('2d');ac.drawImage(currentLowerCrop,0,0);ac.drawImage(alternativeLowerCrop,currentLowerCrop.width,0);
ac.fillStyle='rgba(13,5,21,.82)';ac.fillRect(0,0,anchorCompare.width,26);ac.font='bold 12px ui-monospace,Consolas,monospace';ac.fillStyle='#fff';ac.fillText('CURRENT · actor 8 (25,19)',12,18);ac.fillText('DESIGN ALT · actor 8 (24.5,20)',currentLowerCrop.width+12,18);
const debug=makeCanvas(CAPTURE.width,CAPTURE.height,{debug:true});
const debugCrop=crop(debug,{x:680,y:270,width:261,height:310},3);

function drawToCanvas(id,canvas){const target=q(`#${id}`);target.width=canvas.width;target.height=canvas.height;target.getContext('2d').drawImage(canvas,0,0);}
drawToCanvas('before',before);drawToCanvas('proposed',proposed);drawToCanvas('mobile',mobile);drawToCanvas('source-scale',sourceScale);drawToCanvas('wing-close',wingClose);drawToCanvas('anchor-compare',anchorCompare);

const actor8=actorArt.find(actor=>actor.id===8),actor12=actorArt.find(actor=>actor.id===12);
const current8={world:actor8.world,foot:actor8.foot,rect:bodyRect(actor8,actor8.foot),edge:nearEdge(actor8.surface,actor8.foot)};
const altWorld={x:24.5,y:20},altFoot=roleSurfaceScreenPoint('east-lower-balcony',altWorld),alt8={world:altWorld,foot:altFoot,rect:bodyRect(actor8,altFoot),edge:nearEdge(actor8.surface,altFoot)};
const plant={x:777.5,y:588};
q('#facts').textContent=[
  'STATIC DESIGN-ONLY COMPOSITE · no WorldDirector or runtime change',
  `Input architecture proposal: ${proposal.naturalWidth}×${proposal.naturalHeight} RGB; original alpha restored from the approved ${master.naturalWidth}×${master.naturalHeight} architecture master; editable wing mask limits replacement to the east wing.`,
  ...actorArt.map(actor=>{const box=bodyRect(actor,actor.foot);return `#${actor.id} ${actor.design.name} · ${actor.zoneId} · W(${actor.world.x},${actor.world.y}) · foot (${actor.foot.x.toFixed(2)},${actor.foot.y.toFixed(2)}) · body ${box.width.toFixed(2)}×${box.height.toFixed(2)} ref px · rail clearance ${(actor.railY-actor.foot.y).toFixed(2)} px`; }),
  `#8 current: frame left ${current8.rect.left.toFixed(2)} px; nearest usable-deck edge margin ${current8.edge.toFixed(2)} px; rail clearance ${(actor8.railY-current8.foot.y).toFixed(2)} px.`,
  `#8 design-only alternative W(${altWorld.x},${altWorld.y}): foot (${altFoot.x.toFixed(2)},${altFoot.y.toFixed(2)}); frame left ${alt8.rect.left.toFixed(2)} px; nearest usable-deck edge margin ${alt8.edge.toFixed(2)} px; rail clearance ${(balconyFrontRailY(actor8.surface,altFoot.x)-altFoot.y).toFixed(2)} px.`,
  `#12 remains W(${actor12.world.x},${actor12.world.y}) at (${actor12.foot.x.toFixed(2)},${actor12.foot.y.toFixed(2)}).`,
  `East floor palm source anchor (${plant.x},${plant.y}) ref px; the mockup redraws approved vegetation over the architecture, preserving foreground depth.`,
  `Actor 8 to actor 12 horizontal gap between body frames: ${(actor12.foot.x-actor8.foot.x-actor8.spec.frameWidthPx*actor8.spec.renderHeightPx/actor8.spec.frameHeightPx*RENDER_SCALE).toFixed(2)} px current; ${(actor12.foot.x-altFoot.x-actor8.spec.frameWidthPx*actor8.spec.renderHeightPx/actor8.spec.frameHeightPx*RENDER_SCALE).toFixed(2)} px in the alternative.`,
].join('\n');

const RECEIPTS=new Set([
  'ncc-04f-right-wing-proposed-1080x1920.png','ncc-04f-right-wing-proposed-360x640.png','ncc-04f-right-wing-source-scale-941x1670.png',
  'ncc-04f-right-wing-same-view-full-comparison-2160x1920.png','ncc-04f-right-wing-whole-wing-closeup.png',
  'ncc-04f-right-wing-same-view-wing-comparison.png','ncc-04f-right-wing-actor8-clearance-comparison.png',
  'ncc-04f-right-wing-anchor-alternative-360x640.png','ncc-04f-right-wing-actor-clearance-debug.png',
]);
const captures=new Map([
  ['ncc-04f-right-wing-proposed-1080x1920.png',proposed],['ncc-04f-right-wing-proposed-360x640.png',mobile],
  ['ncc-04f-right-wing-source-scale-941x1670.png',sourceScale],['ncc-04f-right-wing-same-view-full-comparison-2160x1920.png',fullCompare],
  ['ncc-04f-right-wing-whole-wing-closeup.png',wingClose],['ncc-04f-right-wing-same-view-wing-comparison.png',wingCompare],
  ['ncc-04f-right-wing-actor8-clearance-comparison.png',anchorCompare],['ncc-04f-right-wing-anchor-alternative-360x640.png',mobileAlt],
  ['ncc-04f-right-wing-actor-clearance-debug.png',debugCrop],
]);
async function saveCanvas(canvas,name){if(!RECEIPTS.has(name))throw new Error('Capture is not allowlisted.');
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('PNG encoding failed')),'image/png'));
  const response=await fetch(`/__capture__/${name}`,{method:'POST',headers:{'Content-Type':'image/png'},body:blob});
  if(!response.ok)throw new Error(`Capture failed (${response.status}): ${await response.text()}`);
  const receipt=await response.json();status.textContent=`Saved ${receipt.file} · ${receipt.width}×${receipt.height} · ${receipt.bytes} bytes`;
}
for(const button of document.querySelectorAll('[data-capture]'))button.addEventListener('click',()=>{
  const name=button.dataset.capture;saveCanvas(captures.get(name),name).catch(error=>status.textContent=error.message);
});
status.textContent='Loaded master alpha, right-wing concept, source projection, vegetation and existing East Lower sprites 8 and 12. Static proposal is ready.';

// Source-frame inspection values are exposed for browser evidence and review.
window.__RIGHT_WING_DESIGN__=Object.freeze({rightWingLayer,actors:actorArt,current8,alt8,plant,ref:REF});
