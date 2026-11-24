import { BALCONY_SUPPORT_SURFACES, balconyFrontRailY, groundSupportAt, roleSurfaceScreenPoint } from '../../experiments/standing-club-100-physics-entrance-04/preview/scene-support.mjs';
import { BALCONY_ROLE_ZONES } from '../../experiments/standing-club-100-physics-entrance-04/preview/club-space-roles.mjs';
import { customerCharacterForActorId, customerMaskPolygons } from '../../experiments/standing-club-100-physics-entrance-04/preview/customer-character-catalog.mjs';
import { createArticulatedRig, drawArticulatedRig, drawCircularPortrait, idlePose } from '../../experiments/standing-club-real-motion-02/preview/motion-library.mjs';

const REF={width:941,height:1672}, FULL={width:1080,height:1920}, SCALE=.68;
const ROOT='../../experiments/standing-club-100-physics-entrance-04/preview/';
const ART='./assets/east-lower/';
const LAYER_NAMES=['00-rear-wall','01-windows','02-deck-surface','03-architectural-trim','04-foreground-railing','05-structural-fascia'];
const LAYER_FILES=LAYER_NAMES.map(name=>`${ART}${name}.svg`);
const BASE1080=ROOT+'evidence/ncc-04f-east-lower-authored-art-proof-09-100-before-1080x1920.png';
const BASE360=ROOT+'evidence/ncc-04f-visual-architecture-reset-10-recovered-baseline-composition-off-360x640.png';
const MANIFEST=ROOT+'customer-character-runtime-manifest.json';
const q=selector=>document.querySelector(selector);
const status=q('#status');
const loadImage=src=>new Promise((resolve,reject)=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>resolve(im);im.onerror=()=>reject(new Error(`Image load failed: ${src}`));im.src=src;});
const polygon=(ctx,points)=>{ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(const point of points.slice(1))ctx.lineTo(point[0],point[1]);ctx.closePath();};
const surface=id=>BALCONY_SUPPORT_SURFACES.find(item=>item.id===id);
const zone=id=>BALCONY_ROLE_ZONES.find(item=>item.id===id);
const layerImages=await Promise.all(LAYER_FILES.map(loadImage));
const [base1080,base360,manifest]=await Promise.all([
  loadImage(BASE1080),loadImage(BASE360),fetch(MANIFEST,{cache:'no-store'}).then(res=>{if(!res.ok)throw new Error(`manifest ${res.status}`);return res.json();}),
]);

const placements=[
  {id:6,zoneId:'east-upper-balcony',world:{x:25,y:13}},
  {id:8,zoneId:'east-lower-balcony',world:{x:25,y:19}},
  {id:10,zoneId:'east-upper-balcony',world:{x:25,y:16}},
  {id:12,zoneId:'east-lower-balcony',world:{x:25,y:22}},
].map(item=>{
  const design=customerCharacterForActorId(item.id,manifest.characters);
  const spec=manifest.characters.find(entry=>entry.id===design.id);
  const support=surface(item.zoneId),worldZone=zone(item.zoneId);
  if(!design||!spec||!support||!worldZone?.starts.some(p=>p.x===item.world.x&&p.y===item.world.y))throw new Error(`Missing source actor/anchor ${item.id}`);
  return {...item,design,spec,support,foot:roleSurfaceScreenPoint(item.zoneId,item.world)};
});
const actorArt=await Promise.all(placements.map(async actor=>{
  const [body,portrait]=await Promise.all([loadImage(ROOT+actor.spec.bodyFile),loadImage(ROOT+actor.spec.portraitFile)]);
  const rig=createArticulatedRig(body,{width:actor.spec.frameWidthPx,height:actor.spec.frameHeightPx,footAnchorPx:actor.spec.footAnchorPx,neckAnchorPx:actor.spec.neckAnchorPx,renderHeightPx:actor.spec.renderHeightPx,portraitHead:true,maskPolygons:customerMaskPolygons(actor.spec.maskProfile)});
  return {...actor,body,portrait,rig};
}));
const actorById=id=>actorArt.find(actor=>actor.id===id);
const bodyRect=(actor,foot)=>{const k=actor.spec.renderHeightPx/actor.spec.frameHeightPx*SCALE,w=actor.spec.frameWidthPx*k,h=actor.spec.frameHeightPx*k;return {left:foot.x-w/2,top:foot.y-h,right:foot.x+w/2,bottom:foot.y,width:w,height:h};};

function composeBase(ctx,image){ctx.drawImage(image,0,0,ctx.canvas.width,ctx.canvas.height);}
function drawLayers(ctx){ctx.save();ctx.scale(ctx.canvas.width/REF.width,ctx.canvas.height/REF.height);for(const index of [0,1,3,2])ctx.drawImage(layerImages[index],0,0,REF.width,REF.height);ctx.restore();}
function drawActor(ctx,actor,world=actor.world){
  const foot=roleSurfaceScreenPoint(actor.zoneId,world),scale=actor.spec.renderHeightPx/actor.spec.frameHeightPx*SCALE;
  ctx.save();ctx.globalAlpha=.24;ctx.fillStyle='#0a0611';ctx.beginPath();ctx.ellipse(foot.x,foot.y+2,16,4.5,0,0,Math.PI*2);ctx.fill();ctx.restore();
  const anchors=drawArticulatedRig(ctx,actor.rig,foot,idlePose(),{scaleFactor:SCALE,flip:false});
  const neck=anchors.neck,center={x:neck.x+(actor.spec.portraitCenterPx.x-actor.spec.neckAnchorPx.x)*scale,y:neck.y+(actor.spec.portraitCenterPx.y-actor.spec.neckAnchorPx.y)*scale};
  drawCircularPortrait(ctx,actor.portrait,null,center,manifest.profileHeadRadiusPx,1,false);
  return {foot,railY:balconyFrontRailY(actor.support,foot.x),rect:bodyRect(actor,foot)};
}
function drawProposed(ctx,{actor8World={x:25,y:19},drawUpperActors=false}={}){
  drawLayers(ctx);
  ctx.save();ctx.scale(ctx.canvas.width/REF.width,ctx.canvas.height/REF.height);
  for(const id of drawUpperActors?[6,8,10,12]:[8,12])drawActor(ctx,actorById(id),id===8?actor8World:actorById(id).world);
  ctx.restore();
  // Rail and fascia are authored as separate files and sit in front of lower bodies.
  for(const image of layerImages.slice(4)){
    ctx.save();ctx.scale(ctx.canvas.width/REF.width,ctx.canvas.height/REF.height);ctx.drawImage(image,0,0,REF.width,REF.height);ctx.restore();
  }
}
function makeCanvas(width,height,draw){const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d');draw(ctx);return canvas;}
const before=makeCanvas(FULL.width,FULL.height,ctx=>composeBase(ctx,base1080));
const proposal=makeCanvas(FULL.width,FULL.height,ctx=>{composeBase(ctx,base1080);drawProposed(ctx);});
const mobile=makeCanvas(360,640,ctx=>{composeBase(ctx,base360);drawProposed(ctx);});
const mobileAlt=makeCanvas(360,640,ctx=>{composeBase(ctx,base360);drawProposed(ctx,{actor8World:{x:24.5,y:20}});});
const fullPair=document.createElement('canvas');fullPair.width=2160;fullPair.height=1920;fullPair.getContext('2d').drawImage(before,0,0);fullPair.getContext('2d').drawImage(proposal,1080,0);
const mobilePair=document.createElement('canvas');mobilePair.width=720;mobilePair.height=640;mobilePair.getContext('2d').drawImage(base360,0,0,360,640);mobilePair.getContext('2d').drawImage(mobile,360,0);
function cropCanvas(source,rect,scale){const output=document.createElement('canvas');output.width=rect.width*scale;output.height=rect.height*scale;const ctx=output.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(source,rect.x*source.width/REF.width,rect.y*source.height/REF.height,rect.width*source.width/REF.width,rect.height*source.height/REF.height,0,0,output.width,output.height);return output;}
const closeup=cropCanvas(proposal,{x:680,y:335,width:261,height:220},3);
const lowerCurrent=makeCanvas(FULL.width,FULL.height,ctx=>{composeBase(ctx,base1080);drawProposed(ctx);});
const lowerAlt=makeCanvas(FULL.width,FULL.height,ctx=>{composeBase(ctx,base1080);drawProposed(ctx,{actor8World:{x:24.5,y:20}});});
const lowerBox={x:680,y:350,width:261,height:155},currentCrop=cropCanvas(lowerCurrent,lowerBox,3),altCrop=cropCanvas(lowerAlt,lowerBox,3);
const actorPair=document.createElement('canvas');actorPair.width=currentCrop.width*2;actorPair.height=currentCrop.height;actorPair.getContext('2d').drawImage(currentCrop,0,0);actorPair.getContext('2d').drawImage(altCrop,currentCrop.width,0);
const labelCtx=actorPair.getContext('2d');labelCtx.fillStyle='rgba(12,5,20,.82)';labelCtx.fillRect(0,0,actorPair.width,24);labelCtx.font='bold 12px ui-monospace,Consolas,monospace';labelCtx.fillStyle='#fff';labelCtx.fillText('CURRENT · #8 W(25,19)',10,17);labelCtx.fillText('DESIGN ALT · #8 W(24.5,20)',currentCrop.width+10,17);

function drawAnchorDebug(ctx){
  composeBase(ctx,base1080);drawProposed(ctx,{drawUpperActors:false});
  ctx.save();ctx.scale(ctx.canvas.width/FULL.width,ctx.canvas.height/FULL.height);
  for(const id of ['east-upper-balcony','east-lower-balcony']){
    const s=surface(id),color=id.includes('upper')?'#62ecff':'#fff080';
    polygon(ctx,s.screenVertices);ctx.strokeStyle=color;ctx.lineWidth=1.2;ctx.setLineDash([5,3]);ctx.stroke();ctx.setLineDash([]);
    polygon(ctx,s.usableScreenVertices);ctx.strokeStyle='#ff5fdf';ctx.lineWidth=1;ctx.setLineDash([3,3]);ctx.stroke();ctx.setLineDash([]);
    const rail=s.frontRailLine;ctx.beginPath();ctx.moveTo(...rail[0]);ctx.lineTo(...rail[1]);ctx.strokeStyle='#fff';ctx.lineWidth=1.1;ctx.stroke();
  }
  for(const id of [6,10,8,12]){
    const actor=actorById(id),point=actor.foot,rect=bodyRect(actor,point),color=actor.zoneId.includes('upper')?'#62ecff':'#fff080';
    ctx.strokeStyle=color;ctx.lineWidth=1;ctx.strokeRect(rect.left,rect.top,rect.width,rect.height);
    ctx.beginPath();ctx.arc(point.x,point.y,3.3,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
    ctx.font='bold 8px ui-monospace,Consolas,monospace';ctx.lineWidth=2.4;ctx.strokeStyle='#09040e';ctx.fillStyle='#fff';
    const text=`#${id} ${actor.zoneId.includes('upper')?'UPPER':'LOWER'} W(${actor.world.x},${actor.world.y})`;
    ctx.strokeText(text,point.x+4,point.y-4);ctx.fillText(text,point.x+4,point.y-4);
  }
  ctx.restore();
}
const debugSource=makeCanvas(FULL.width,FULL.height,drawAnchorDebug),debug=cropCanvas(debugSource,{x:680,y:260,width:261,height:250},3);

function drawToCanvas(id,source){const target=q(`#${id}`);target.width=source.width;target.height=source.height;target.getContext('2d').drawImage(source,0,0);}
drawToCanvas('before',before);drawToCanvas('proposed',proposal);drawToCanvas('mobile',mobile);drawToCanvas('actor8',actorPair);drawToCanvas('closeup',closeup);drawToCanvas('debug',debug);

const actor8=actorById(8),actor12=actorById(12),actor6=actorById(6),actor10=actorById(10),altWorld={x:24.5,y:20},altFoot=roleSurfaceScreenPoint('east-lower-balcony',altWorld);
const supportAt=placements.map(actor=>{const support=groundSupportAt(actor.world,0);return {id:actor.id,zone:actor.zoneId,world:actor.world,foot:actor.foot,elevation:actor.support.elevation,supported:support?.surfaceId===actor.zoneId};});
q('#facts').textContent=[
  'Tooling: hand-authored SVG source + standards-based browser renderer; no external authoring package or runtime module was installed.',
  'Six architecture source layers are separately editable and exported as transparent 941×1672 PNGs. Composition order: wall → windows → trim → deck → actor sprites → one foreground rail → fascia.',
  `Actor 6 East Upper W(25,13) foot (${actor6.foot.x.toFixed(2)},${actor6.foot.y.toFixed(2)}); actor 10 East Upper W(25,16) foot (${actor10.foot.x.toFixed(2)},${actor10.foot.y.toFixed(2)}). Upper source artwork is preserved without redesign.`,
  `Actor 8 current W(25,19) foot (${actor8.foot.x.toFixed(2)},${actor8.foot.y.toFixed(2)}), deck inset ${edgeMargin(actor8.support,actor8.foot).toFixed(2)} px; alternative W(24.5,20) foot (${altFoot.x.toFixed(2)},${altFoot.y.toFixed(2)}), deck inset ${edgeMargin(actor8.support,altFoot).toFixed(2)} px. Alternative is a design-only comparison.`,
  `Actor 12 W(25,22) foot (${actor12.foot.x.toFixed(2)},${actor12.foot.y.toFixed(2)}), deck inset ${edgeMargin(actor12.support,actor12.foot).toFixed(2)} px.`,
  ...supportAt.map(row=>`#${row.id} ${row.zone}: elevation ${row.elevation}; support ${row.supported?'valid':'INVALID'}.`),
  'Source is flattened; this prototype replaces only the existing East Lower bay geometry in a static composite. Context captures are not runtime output and use the documented historical 1080 baseline.',
].join('\n');
function edgeMargin(s,point){let best=Infinity;const pts=s.usableScreenVertices;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],vx=b[0]-a[0],vy=b[1]-a[1],t=Math.max(0,Math.min(1,((point.x-a[0])*vx+(point.y-a[1])*vy)/(vx*vx+vy*vy)));best=Math.min(best,Math.hypot(point.x-a[0]-t*vx,point.y-a[1]-t*vy));}return best;}

function blankLayer(image){const canvas=document.createElement('canvas');canvas.width=REF.width;canvas.height=REF.height;canvas.getContext('2d').drawImage(image,0,0,REF.width,REF.height);return canvas;}
const captures=new Map([
  ['ncc-04f-source-feasibility-1080x1920.png',proposal],['ncc-04f-source-feasibility-360x640.png',mobile],
  ['ncc-04f-source-feasibility-current-vs-proposed-2160x1920.png',fullPair],['ncc-04f-source-feasibility-mobile-comparison-720x640.png',mobilePair],
  ['ncc-04f-source-feasibility-east-lower-closeup.png',closeup],['ncc-04f-source-feasibility-actor8-anchor-comparison.png',actorPair],
  ['ncc-04f-source-feasibility-anchors-debug.png',debug],
  ...layerImages.map((image,index)=>[`ncc-04f-source-feasibility-layer-${LAYER_NAMES[index]}.png`,blankLayer(image)]),
]);
async function saveCanvas(canvas,name){const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('PNG encoding failed')),'image/png'));const response=await fetch(`/__capture__/${name}`,{method:'POST',headers:{'Content-Type':'image/png'},body:blob});if(!response.ok)throw new Error(`Capture failed (${response.status}): ${await response.text()}`);const result=await response.json();status.textContent=`Saved ${result.file} · ${result.width}×${result.height} · ${result.bytes} bytes`;}
for(const button of document.querySelectorAll('[data-capture]'))button.addEventListener('click',()=>saveCanvas(captures.get(button.dataset.capture),button.dataset.capture).catch(error=>status.textContent=error.message));
status.textContent='Loaded original context, six independent SVG layers, current balcony roles and existing customer sprites. Static source-feasibility board ready.';
window.__ART_SOURCE_FEASIBILITY_11__=Object.freeze({layers:LAYER_NAMES,actors:placements,sourceFrame:REF,mode:'design-only'});
