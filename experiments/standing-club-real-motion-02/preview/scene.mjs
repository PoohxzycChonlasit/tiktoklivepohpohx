import { WorldDirector } from '../../../public/src/world-director.mjs?mission=standing-club-real-motion-02';
import { MockEventSource } from '../../../public/src/mock-event-source.mjs';
import { project, seedSceneActors } from '../../full-2d-isometric-club-01/scene-geometry.mjs';
import { createStandingClubConfig, STANDING_TABLES } from './standing-config.mjs';
import {
  DANCE_BPM, DANCE_ROUTINES, WALK_CYCLE, advanceActorMotion, createArticulatedRig,
  danceSelection, direction8FromWorldDelta, drawArticulatedRig, drawCircularPortrait,
  idlePose, sampleDancePose, sampleWalkPose,
} from './motion-library.mjs';

const canvas=document.querySelector('#club');
const ctx=canvas.getContext('2d',{alpha:false,desynchronized:true});
const status=document.querySelector('#status');
const feed=document.querySelector('#event-feed');
const metrics=document.querySelector('#metrics');
const evidenceStatus=document.querySelector('#evidence-status');
const refScale={x:canvas.width/941,y:canvas.height/1672};
const VIEWER=Object.freeze({providerUserId:'mock:viewer:minoz',displayName:'MinoZ',avatarRef:'assets/mock-portrait-v1.png'});
const diagnostics=[];
const frameIntervals=[];
const motionTrace=[];
const transitions=[];
const actorMotion=new Map();
const renderState=new Map();
const eventReceipts=new Map();
const eventJournal=[];
const seenCrossingPairs=new Set();
let crossingPasses=0;
let eventSequence=0;
let lastFrame=0;
let sampleClock=0;
let recorder=null;
let recordingChunks=[];
let giftTimer=0;
let report=null;

window.addEventListener('error',event=>diagnostics.push({type:'error',message:String(event.message||'runtime error')}));
window.addEventListener('unhandledrejection',event=>diagnostics.push({type:'unhandledrejection',message:String(event.reason?.message||event.reason||'unhandled rejection')}));

const assetURL=path=>new URL(path,import.meta.url);
async function fetchJSON(path){const response=await fetch(assetURL(path));if(!response.ok)throw new Error(`Could not load ${path} (${response.status})`);return response.json();}
function loadImage(path){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error(`Could not load image ${path}`));image.src=assetURL(path).href;});}

const [environmentManifest,registrationManifest,npcManifest]=await Promise.all([
  fetchJSON('../../full-environment-asset-rebuild-01/asset-manifest.json'),
  fetchJSON('../../asset-registration-02/asset-manifest.json'),
  fetchJSON('../../full-environment-asset-rebuild-01/assets/npc-art-correction-01/manifest.json'),
]);
const environment=new Map();
for(const id of ['floor','architecture','vegetation','entrance']){
  const metadata=environmentManifest.assets.find(item=>item.id===id);
  if(!metadata)throw new Error(`Approved environment layer is missing: ${id}`);
  environment.set(id,{metadata,image:await loadImage(`../../full-environment-asset-rebuild-01/${metadata.file}`)});
}
const bar=registrationManifest.objects.bar;
const [barStanding,roundTable,hexTable,squareTable,portrait,fallback,viewerAtlas]=await Promise.all([
  loadImage('./assets/bar-counter-front-standing.png'),
  loadImage('./assets/cocktail-table-round.png'),
  loadImage('./assets/cocktail-table-hex.png'),
  loadImage('./assets/cocktail-table-square.png'),
  loadImage('../../full-2d-isometric-club-01/assets/mock-portrait-v1.png'),
  loadImage('../../full-2d-isometric-club-01/assets/character-sheet.png'),
  loadImage('../../full-2d-isometric-club-01/preview/assets/viewer-body-atlas.png'),
]);
const tableImages={round:roundTable,hex:hexTable,square:squareTable};
const npcRigs=new Map();
for(const definition of npcManifest.characters||[]){
  const source=await loadImage(`../../full-environment-asset-rebuild-01/assets/npc-art-correction-01/${definition.poses.idle.file}`);
  npcRigs.set(definition.directorActorId,createArticulatedRig(source,{
    width:definition.poses.idle.frameSizePx.width,
    height:definition.poses.idle.frameSizePx.height,
    footAnchorPx:definition.poses.idle.footAnchorPx,
    neckAnchorPx:{x:256,y:230},
    renderHeightPx:npcManifest.renderHeightPx,
  }));
}
if(npcRigs.size!==5||[1,2,3,4,5].some(id=>!npcRigs.has(id)))throw new Error('Expected five existing approved Director NPC identities.');

const viewerSource=document.createElement('canvas');viewerSource.width=512;viewerSource.height=896;
viewerSource.getContext('2d').drawImage(viewerAtlas,0,0,627,627,0,0,512,896);
const viewerRig=createArticulatedRig(viewerSource,{
  width:512,height:896,footAnchorPx:{x:268,y:827},neckAnchorPx:{x:267,y:131},renderHeightPx:120,portraitHead:true,
});
if(!bar?.directorLayout||STANDING_TABLES.length<3)throw new Error('Standing bar/table data did not register.');
const config=createStandingClubConfig(bar);
const director=new WorldDirector({barLayout:config.layout});
seedSceneActors(director);
director.configureAutonomy(config);
const events=new MockEventSource();
events.subscribe(({event,error})=>{
  if(error){director.rejectInvalid(error);diagnostics.push({type:'event',message:String(error?.message||error)});return;}
  if(event)eventReceipts.set(event.eventId,director.ingest(event));
});
director.start();events.start();

function drawReferenceLayer(id){
  const {metadata,image}=environment.get(id);
  const size=metadata.renderSize||[941,1672];
  ctx.save();ctx.scale(refScale.x,refScale.y);ctx.drawImage(image,...metadata.anchor,...size);ctx.restore();
}
function drawRegistered(image,origin,scale){ctx.drawImage(image,origin[0],origin[1],image.width*scale[0],image.height*scale[1]);}
function emitComment(text){
  eventSequence+=1;const eventId=`mock:standing:${eventSequence}`;
  const receipt=events.emit({type:'chat',eventId,timestampMs:Date.now(),viewer:{...VIEWER},text});
  eventJournal.unshift(`${VIEWER.displayName}: ${text} · ${receipt?.accepted?'sent':receipt?.reason||'rejected'}`);eventJournal.length=Math.min(5,eventJournal.length);
  feed.replaceChildren(...eventJournal.map(value=>{const li=document.createElement('li');li.textContent=value;return li;}));
  return receipt;
}
function emitGift(effect){
  eventSequence+=1;const labels={solo:'Solo Dance',party:'Party Mode',chaos:'Chaos Drop'};const eventId=`mock:standing:gift:${eventSequence}`;
  const receipt=events.emit({type:'gift',eventId,timestampMs:Date.now(),viewer:{...VIEWER},giftId:`mock:${effect}`,giftName:`Mock ${labels[effect]}`,count:1,streakFinal:true});
  eventJournal.unshift(`${VIEWER.displayName}: ${labels[effect]} Gift · ${receipt?.accepted?'sent':receipt?.reason||'rejected'}`);eventJournal.length=Math.min(5,eventJournal.length);
  feed.replaceChildren(...eventJournal.map(value=>{const li=document.createElement('li');li.textContent=value;return li;}));return receipt;
}
function replayJoinBar(){window.clearTimeout(giftTimer);emitComment('JOIN');giftTimer=window.setTimeout(()=>emitComment('BAR'),900);}

document.querySelector('#join').addEventListener('click',()=>emitComment('JOIN'));
document.querySelector('#bar').addEventListener('click',()=>emitComment('BAR'));
document.querySelector('#dance').addEventListener('click',()=>emitComment('DANCE'));
document.querySelector('#replay').addEventListener('click',replayJoinBar);
document.querySelector('#gift-solo').addEventListener('click',()=>emitGift('solo'));
document.querySelector('#gift-party').addEventListener('click',()=>emitGift('party'));
document.querySelector('#gift-chaos').addEventListener('click',()=>emitGift('chaos'));
document.querySelector('#pause').addEventListener('click',()=>director.pause());
document.querySelector('#resume').addEventListener('click',()=>director.start());
document.querySelector('#stop').addEventListener('click',()=>director.stop());
document.querySelector('#mobile-replay').addEventListener('click',replayJoinBar);
document.querySelector('#mobile-join').addEventListener('click',()=>emitComment('JOIN'));
document.querySelector('#mobile-bar').addEventListener('click',()=>emitComment('BAR'));
document.querySelector('#mobile-gift').addEventListener('click',()=>emitGift('solo'));

function poseForActor(actor,state,sceneTime,motion){
  const viewer=Boolean(actor.user);
  const giftActive=state.current?.source==='gift'&&(state.current.actors||[]).includes(actor.id);
  const danceRequested=viewer&&actor.specialUntil>sceneTime;
  const mode=motion.moving?'walk':actor.action?.state==='interacting'&&actor.action?.objectId==='bar'?'bar':giftActive||danceRequested||actor.autonomy?.state==='dancing'?'dance':'idle';
  let target=idlePose(),routineId=null,clipEpoch=null;
  if(mode==='walk')target=sampleWalkPose(motion.phase);
  if(mode==='bar')target={torso:-.04,leftArm:.28,rightArm:-.72,leftLeg:0,rightLeg:0,leftKnee:0,rightKnee:0,bounce:0};
  if(mode==='dance'){
    const selected=danceSelection(actor.id,sceneTime,actor.id*.39);
    routineId=selected.routine.id;clipEpoch=selected.clipEpoch;
    target=sampleDancePose(routineId,sceneTime,selected.phaseOffset);
  }
  let blend=renderState.get(actor.id);
  if(!blend){blend={mode,from:target,start:sceneTime,last:target};renderState.set(actor.id,blend);}
  else if(blend.mode!==mode){blend={mode,from:blend.last||idlePose(),start:sceneTime,last:blend.last};renderState.set(actor.id,blend);}
  const amount=Math.max(0,Math.min(1,(sceneTime-blend.start)/.18));
  const eased=amount*amount*(3-2*amount);
  const poseValue={};for(const key of Object.keys(target))poseValue[key]=(blend.from?.[key]||0)*(1-eased)+target[key]*eased;
  blend.last=poseValue;
  return {mode,pose:poseValue,routineId,clipEpoch};
}

function drawActor(actor,point,state){
  const movement=advanceActorMotion(actorMotion,actor.id,actor.position,actor.autonomy?.state==='navigating'||['requested','navigating'].includes(actor.action?.state));
  const rig=actor.user?viewerRig:npcRigs.get(actor.id);
  if(!rig)return;
  const animation=poseForActor(actor,state,state.sceneTime,movement);
  const flip=movement.direction8>=3&&movement.direction8<=5;
  ctx.save();ctx.globalAlpha=.25;ctx.fillStyle='#08020f';ctx.beginPath();ctx.ellipse(point.x,point.y+3,actor.user?27:24,8,0,0,Math.PI*2);ctx.fill();ctx.restore();
  const anchors=drawArticulatedRig(ctx,rig,point,animation.pose,{flip});
  if(actor.user)drawCircularPortrait(ctx,portrait,fallback,{x:anchors.neck.x,y:anchors.neck.y-16},18,1);
  return {mode:animation.mode,routineId:animation.routineId,clipEpoch:animation.clipEpoch,walkFrame:movement.moving?Math.floor(movement.phase*WALK_CYCLE.length)%WALK_CYCLE.length:null,direction8:movement.direction8,worldDistance:movement.distance};
}

function drawStandingTable(table){
  const point=project(table.world.x,table.world.y);const image=tableImages[table.variant];
  const scale=table.renderHeight/image.height;const footX=image.width*.5;const footY=image.height;
  ctx.drawImage(image,point.x-footX*scale,point.y-footY*scale,image.width*scale,image.height*scale);
}
function drawDepthComposition(state){
  const actors=state.characters.filter(character=>character.autonomy||character.user);
  const items=[];
  for(const table of STANDING_TABLES){const point=project(table.world.x,table.world.y);items.push({kind:`standing-table-${table.variant}`,depth:point.y,draw:()=>drawStandingTable(table)});}
  for(const actor of actors){const point=project(actor.position.x,actor.position.y);items.push({kind:actor.user?'viewer':'npc',actorId:actor.id,depth:point.y,draw:()=>drawActor(actor,point,state)});}
  items.sort((a,b)=>a.depth-b.depth||(a.actorId??-1)-(b.actorId??-1));
  for(const item of items)item.draw();
  return {actors,items};
}

function drawSpotlight(state){
  if(state.current?.source!=='gift'||state.sceneTime>=state.current.endsAt)return;
  for(const id of state.current.actors||[]){const actor=state.characters.find(item=>item.id===id);if(!actor)continue;const p=project(actor.position.x,actor.position.y);
    const radius=42+Math.sin(state.sceneTime*8+id)*5;ctx.save();ctx.globalAlpha=.18+.08*Math.sin(state.sceneTime*7+id);
    const light=ctx.createRadialGradient(p.x,p.y,1,p.x,p.y,radius*2);light.addColorStop(0,'rgba(255,226,87,.7)');light.addColorStop(.45,'rgba(236,44,226,.26)');light.addColorStop(1,'rgba(236,44,226,0)');
    ctx.fillStyle=light;ctx.beginPath();ctx.arc(p.x,p.y,radius*2,0,Math.PI*2);ctx.fill();ctx.restore();
  }
}
function drawOverlay(state,actors){
  ctx.save();const top=ctx.createLinearGradient(0,0,0,230);top.addColorStop(0,'rgba(12,5,25,.9)');top.addColorStop(1,'rgba(12,5,25,0)');ctx.fillStyle=top;ctx.fillRect(0,0,canvas.width,240);
  ctx.fillStyle='#fff';ctx.font='bold 31px system-ui';ctx.fillText('NO CHILL CLUB',34,52);
  ctx.font='bold 18px system-ui';ctx.fillStyle='#ff5488';ctx.fillText('● MOCK LIVE',35,89);ctx.fillStyle='#f1dcff';ctx.fillText(`● ${actors.filter(a=>a.user).length} VIEWER`,180,89);ctx.fillStyle='#ffe34d';ctx.fillText('● 5 NPCs ACTIVE',340,89);
  ctx.restore();
  const viewer=state.characters.find(character=>character.user===VIEWER.displayName);
  const barState=state.bar.occupantId===null?'bar free':`bar reserved · actor ${state.bar.occupantId}`;
  const seated=state.characters.filter(character=>character.action?.state==='sitting').length;
  const legacySeatActivity=state.characters.filter(character=>character.autonomy?.activityKind==='sofa'||character.action?.objectId==='vip-sofa').length;
  status.textContent=`${state.state} · ${viewer?`MinoZ actor ${viewer.id} ${viewer.action?.state||'idle'} · world (${viewer.position.x.toFixed(2)}, ${viewer.position.y.toFixed(2)}) · photo head attached`:'0 viewers'} · 5 original NPCs · ${barState} · seats ${seated} · old seat actions ${legacySeatActivity}`;
}
function percentile(values,p){if(!values.length)return 0;const sorted=[...values].sort((a,b)=>a-b);return sorted[Math.floor((sorted.length-1)*p)]||0;}

function recordSamples(state,actors){
  const projected=actors.map(actor=>{
    const movement=actorMotion.get(actor.id);const last=motionTrace.at(-1)?.actors?.find(item=>item.id===actor.id);
    const animation=renderState.get(actor.id);
    const sample={id:actor.id,identity:actor.user?'viewer':'npc',world:{...actor.position},state:actor.autonomy?.state||actor.action?.state||'idle',activityId:actor.autonomy?.activityId||null,actionObjectId:actor.action?.objectId||null,animationMode:animation?.mode||'idle',walkPhase:movement?.phase??0,walkFrame:movement?.moving?Math.floor(movement.phase*WALK_CYCLE.length)%WALK_CYCLE.length:null,direction8:movement?.direction8??null,worldDistance:movement?.distance??0,routineId:animation?.mode==='dance'?danceSelection(actor.id,state.sceneTime,actor.id*.39).routine.id:null};
    if(last&&last.identity==='npc'&&sample.identity==='npc'&&Math.abs(last.world.y-sample.world.y)<.25&&last.world.x!==sample.world.x){
      const other=motionTrace.at(-1)?.actors?.find(item=>item.identity==='npc'&&item.id!==actor.id);
      if(other&&Math.abs(other.world.y-sample.world.y)<.25&&((last.world.x-other.world.x)*(sample.world.x-other.world.x)<0)){
        const key=[actor.id,other.id].sort((a,b)=>a-b).join(':');if(!seenCrossingPairs.has(key)){seenCrossingPairs.add(key);crossingPasses+=1;}
      }
    }
    return sample;
  });
  const previous=new Map(actors.map(actor=>[actor.id,actor.autonomy?.state||actor.action?.state||'idle']));
  for(const actor of actors){const old=previousActorState.get(actor.id);const now=actor.autonomy?.state||actor.action?.state||'idle';if(old&&old!==now)transitions.push({time:Number(state.sceneTime.toFixed(2)),actorId:actor.id,from:old,to:now,world:{...actor.position},activityId:actor.autonomy?.activityId||null,action:actor.action?.state||null});previousActorState.set(actor.id,now);}
  motionTrace.push({sceneTime:Number(state.sceneTime.toFixed(2)),zeroViewers:!actors.some(actor=>actor.user),actors:projected,barOccupantId:state.bar.occupantId,crossingPasses});
  if(motionTrace.length>3600)motionTrace.shift();if(transitions.length>1200)transitions.shift();
}
const previousActorState=new Map();

function frame(now){
  const interval=lastFrame?now-lastFrame:0;lastFrame=now;const dt=Math.min(.1,interval/1000);director.advance(dt);
  const state=director.project();ctx.fillStyle='#10061c';ctx.fillRect(0,0,canvas.width,canvas.height);
  drawReferenceLayer('floor');drawReferenceLayer('architecture');drawReferenceLayer('vegetation');
  // The edited full-length bar has no stools; it remains behind the standing approach lane.
  drawRegistered(barStanding,bar.render.originScreenPx,bar.render.sourceScale);
  const depth=drawDepthComposition(state);drawSpotlight(state);drawReferenceLayer('entrance');drawOverlay(state,depth.actors);
  if(interval>0)frameIntervals.push(interval);if(frameIntervals.length>1200)frameIntervals.shift();
  sampleClock+=dt;if(sampleClock>=.1){sampleClock=0;recordSamples(state,depth.actors);}
  const seated=state.characters.filter(actor=>actor.action?.state==='sitting'||actor.autonomy?.activityKind==='sofa');
  report={mission:'STANDING-CLUB-REAL-MOTION-02',director:director.state,sceneTime:Number(state.sceneTime.toFixed(2)),viewer:state.characters.find(actor=>actor.user===VIEWER.displayName)||null,actorCount:depth.actors.length,npcCount:depth.actors.filter(actor=>actor.autonomy).length,autonomousActors:depth.actors.filter(actor=>actor.autonomy).map(actor=>({id:actor.id,state:actor.autonomy.state,activityId:actor.autonomy.activityId,position:{...actor.position},action:actor.action?.state||null,animation:renderState.get(actor.id)?.mode||'idle',routineId:renderState.get(actor.id)?.mode==='dance'?danceSelection(actor.id,state.sceneTime,actor.id*.39).routine.id:null})),bar:state.bar,frameIntervalMs:{p50:Number(percentile(frameIntervals,.5).toFixed(2)),p95:Number(percentile(frameIntervals,.95).toFixed(2)),p99:Number(percentile(frameIntervals,.99).toFixed(2)),n:frameIntervals.length},runtimeDiagnostics:diagnostics.slice(-20),assetFailures:[],seatedActorCount:seated.length,oldSeatingActionCount:seated.length,crossingPasses,walkPoseKeys:WALK_CYCLE.length,danceRoutineCount:DANCE_ROUTINES.length,zeroViewerSamples:motionTrace.filter(sample=>sample.zeroViewers).length,motionSamples:motionTrace.length,transitions:transitions.length};
  metrics.textContent=`Director ${report.director} · ${DANCE_BPM} BPM · frame p50/p95/p99 ${report.frameIntervalMs.p50}/${report.frameIntervalMs.p95}/${report.frameIntervalMs.p99} ms · ${report.actorCount} active actors`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

async function sendEvidence(name,blob){
  if(!blob)throw new Error('Browser could not encode the requested evidence.');
  const response=await fetch(`/__capture__/${name}`,{method:'POST',headers:{'Content-Type':blob.type||'application/octet-stream'},body:blob});
  if(!response.ok)throw new Error(`Evidence server returned ${response.status} for ${name}`);
  return response.json();
}
async function capturePng(width,height,name){
  const output=document.createElement('canvas');output.width=width;output.height=height;const out=output.getContext('2d');out.imageSmoothingEnabled=true;out.imageSmoothingQuality='high';out.drawImage(canvas,0,0,width,height);
  const blob=await new Promise(resolve=>output.toBlob(resolve,'image/png'));return sendEvidence(name,blob);
}
document.querySelector('#capture-360').addEventListener('click',()=>capturePng(360,640,'standing-club-runtime-360x640.png').then(r=>evidenceStatus.textContent=`Saved ${r.file} · ${r.bytes} bytes`).catch(e=>evidenceStatus.textContent=e.message));
document.querySelector('#capture-1080').addEventListener('click',()=>capturePng(1080,1920,'standing-club-runtime-1080x1920.png').then(r=>evidenceStatus.textContent=`Saved ${r.file} · ${r.bytes} bytes`).catch(e=>evidenceStatus.textContent=e.message));
document.querySelector('#capture-trace').addEventListener('click',()=>sendEvidence('standing-club-motion-trace.json',new Blob([JSON.stringify({report,motionTrace,transitions,walkCycle:WALK_CYCLE,danceRoutines:DANCE_ROUTINES.map(({id,label,poses})=>({id,label,poses}))},null,2)],{type:'application/json'})).then(r=>evidenceStatus.textContent=`Saved ${r.file} · ${r.bytes} bytes`).catch(e=>evidenceStatus.textContent=e.message));
document.querySelector('#record').addEventListener('click',async()=>{
  if(recorder?.state==='recording'){recorder.stop();return;}
  const stream=canvas.captureStream(30);recordingChunks=[];recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9'});
  recorder.ondataavailable=event=>{if(event.data.size)recordingChunks.push(event.data);};
  recorder.onstop=async()=>{stream.getTracks().forEach(track=>track.stop());try{const blob=new Blob(recordingChunks,{type:'video/webm'});const result=await sendEvidence('standing-club-motion.webm',blob);evidenceStatus.textContent=`Saved ${result.file} · ${result.bytes} bytes`;}catch(error){evidenceStatus.textContent=error.message;}};
  recorder.start(250);document.querySelector('#record').textContent='Stop recording';setTimeout(()=>{if(recorder?.state==='recording')recorder.stop();document.querySelector('#record').textContent='Record 30s gameplay';},30000);
});

function exportContactSheet(){
  const sheet=document.createElement('canvas');sheet.width=1680;sheet.height=1170;const c=sheet.getContext('2d');c.fillStyle='#10061c';c.fillRect(0,0,sheet.width,sheet.height);c.fillStyle='#ffdc69';c.font='bold 25px system-ui';c.fillText('MAYA VALE · ARTICULATED MOTION FRAME KEYS',24,33);
  const cellW=210,cellH=140,top=54,scaleFactor=.64;
  for(let i=0;i<WALK_CYCLE.length;i++){const x=i*cellW;c.strokeStyle='#6c397e';c.strokeRect(x+5,top,cellW-10,cellH-5);c.fillStyle='#eedaf6';c.font='bold 15px system-ui';c.fillText(`WALK ${String(i+1).padStart(2,'0')}`,x+12,top+19);drawArticulatedRig(c,npcRigs.get(1),{x:x+105,y:top+cellH-13},sampleWalkPose(i/WALK_CYCLE.length),{scaleFactor});}
  const danceTop=top+cellH+20,tileW=210,tileH=134;
  DANCE_ROUTINES.forEach((routine,index)=>{const x=(index%8)*tileW,y=danceTop+Math.floor(index/8)*tileH;c.strokeStyle='#5d326e';c.strokeRect(x+5,y,tileW-10,tileH-4);c.fillStyle='#ffe55f';c.font='bold 13px system-ui';c.fillText(`${index+1}. ${routine.label}`,x+11,y+18);routine.poses.slice(0,3).forEach((_,poseIndex)=>{const poseValue=sampleDancePose(routine.id,poseIndex*(routine.beats*60/DANCE_BPM/3),0);drawArticulatedRig(c,npcRigs.get(1),{x:x+42+poseIndex*58,y:y+tileH-12},poseValue,{scaleFactor:.42});});});
  return new Promise(resolve=>sheet.toBlob(resolve,'image/png'));
}
document.querySelector('#capture-contact').addEventListener('click',()=>exportContactSheet().then(blob=>sendEvidence('standing-motion-contact-sheet.png',blob)).then(r=>evidenceStatus.textContent=`Saved ${r.file} · ${r.bytes} bytes`).catch(e=>evidenceStatus.textContent=e.message));

window.__standingClub=Object.freeze({
  replay:replayJoinBar,join:()=>emitComment('JOIN'),bar:()=>emitComment('BAR'),dance:()=>emitComment('DANCE'),gift:emitGift,
  report:()=>({report,motionTrace:motionTrace.slice(),transitions:transitions.slice(),crossingPasses}),
  manifest:Object.freeze({tables:STANDING_TABLES,walkCycle:WALK_CYCLE.length,danceRoutines:DANCE_ROUTINES.map(({id,label})=>({id,label})),autonomyActors:config.actors}),
  pause:()=>director.pause(),resume:()=>director.start(),stop:()=>director.stop(),
  captureContactSheet:exportContactSheet,
});
