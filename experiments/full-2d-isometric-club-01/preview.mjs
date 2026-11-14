import { WorldDirector } from '../../public/src/world-director.mjs';
import { MockEventSource } from '../../public/src/mock-event-source.mjs';
import { drawViewer } from './avatar-renderer.mjs';
import { PREVIEW_BAR, BAR_FRONT, SCENE_PROPS, SPRITE_CROPS, project, sceneRenderOrder, seedSceneActors } from './scene-geometry.mjs';

const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d');
const status = document.querySelector('#status');
const director = new WorldDirector({barLayout:PREVIEW_BAR});
seedSceneActors(director);
const events = new MockEventSource();
events.subscribe(({event}) => { if (event) director.ingest(event); });
director.start(); events.start();
let mockSequence=0;
function mockComment(text){return events.emit({type:'chat',eventId:`mock:avatar-${++mockSequence}`,timestampMs:Date.now(),viewer:{providerUserId:'avatar-demo',displayName:'Mock Guest',...(document.querySelector('#fallback').checked ? {} : {avatarRef:'assets/mock-portrait-v1.png'})},text});}
document.querySelector('#join').onclick = () => mockComment('JOIN');
document.querySelector('#bar').onclick = () => mockComment('BAR');
document.querySelector('#gift').onclick = () => events.emit({type:'gift',eventId:`mock:avatar-${++mockSequence}`,timestampMs:Date.now(),viewer:{providerUserId:'avatar-demo',displayName:'Mock Guest'},giftId:'mock:solo',giftName:'Mock Solo Dance',count:1,streakFinal:true});

const image = src => new Promise((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = () => reject(new Error(`Asset failed: ${src}`)); i.src = src; });
const [architecture, furniture, people, bodies] = await Promise.all(['architecture.png','furniture-sheet.png','character-sheet.png','body-sheet-bar-v2.png'].map(name => image(`./assets/${name}`)));
// World coordinates are projected onto a fixed 2:1 isometric floor.
const avatars=new Map();
function portrait(ref){
  if (!ref) return null;
  if(!avatars.has(ref)){const img=new Image();img.src=`./${ref}`;avatars.set(ref,img)}
  const img=avatars.get(ref);return img.complete&&img.naturalWidth ? img : null;
}
const frameTimes=[];
const transitions=new Map();
function drawPart(img,sx,sy,sw,sh,x,y,w,h){ctx.drawImage(img,sx,sy,sw,sh,x,y,w,h)}
function drawFloor(ctx){
  for(let sum=-12;sum<=52;sum++) for(let x=-6;x<=26;x++) {let y=sum-x;if(y< -6||y>26)continue;
    const a=project(x,y),b=project(x+1,y),c=project(x+1,y+1),d=project(x,y+1);
    if(c.y<520 || a.y>1920 || Math.max(a.x,b.x,c.x,d.x)<0 || Math.min(a.x,b.x,c.x,d.x)>1080)continue;
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.closePath();
    ctx.fillStyle=(x+y)%2?'#45105d':'#681879';ctx.fill();ctx.strokeStyle='#ae40c9';ctx.lineWidth=1.5;ctx.stroke();
    if((x*7+y*11)%19===0){ctx.save();ctx.fillStyle=(x+y)%3?'#ff47ce':'#38dafa';ctx.globalAlpha=.25;ctx.beginPath();ctx.moveTo(a.x,a.y+7);ctx.lineTo(b.x-10,b.y);ctx.lineTo(c.x,c.y-7);ctx.lineTo(d.x+10,d.y);ctx.closePath();ctx.fill();ctx.restore();}
  }
}
const floorLayer=document.createElement('canvas');floorLayer.width=1080;floorLayer.height=1920;drawFloor(floorLayer.getContext('2d'));
function drawFoundation(){
  const glow=ctx.createLinearGradient(0,520,0,780);glow.addColorStop(0,'#4d125f');glow.addColorStop(1,'#210a32');ctx.fillStyle=glow;
  ctx.beginPath();ctx.moveTo(0,540);ctx.lineTo(1080,540);ctx.lineTo(1080,800);ctx.lineTo(0,800);ctx.closePath();ctx.fill();
}
function drawAccents(){
  // Isometric crown inlay and entrance carpet, not navigation geometry.
  const p=project(10,10);ctx.save();ctx.strokeStyle='#ffa838';ctx.shadowColor='#ff36cb';ctx.shadowBlur=24;ctx.lineWidth=5;
  ctx.beginPath();ctx.moveTo(p.x-52,p.y-5);ctx.lineTo(p.x-35,p.y+13);ctx.lineTo(p.x,p.y-12);ctx.lineTo(p.x+35,p.y+13);ctx.lineTo(p.x+52,p.y-5);ctx.lineTo(p.x+42,p.y+25);ctx.lineTo(p.x-42,p.y+25);ctx.closePath();ctx.stroke();ctx.restore();
  ctx.save();ctx.fillStyle='#6e195d';ctx.strokeStyle='#ffa538';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(460,1660);ctx.lineTo(620,1660);ctx.lineTo(675,1920);ctx.lineTo(405,1920);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
}
function drawProp(prop){const crop=SPRITE_CROPS[prop.kind];drawPart(furniture,...crop,prop.x,prop.y,prop.w,prop.h);}
function frame(now){
  const interval=frame.last ? now-frame.last : 0;const dt=Math.min(.1,interval/1000);frame.last=now;director.advance(dt);const state=director.project();const t=state.sceneTime;
  ctx.fillStyle='#160923';ctx.fillRect(0,0,1080,1920);
  drawFoundation();ctx.drawImage(floorLayer,0,0);ctx.drawImage(architecture,0,135,1080,540);drawAccents();
  for(const prop of SCENE_PROPS)if(prop.kind!=='entrance')drawProp(prop);
  const points=sceneRenderOrder(state.characters);
  for(const item of points){
    if(item.barFront){ctx.save();ctx.beginPath();ctx.rect(BAR_FRONT.x,BAR_FRONT.y,BAR_FRONT.w,BAR_FRONT.h);ctx.clip();drawPart(furniture,656,0,656,580,790,740,335,296);ctx.restore();continue;}
    const a=item.actor,p=project(a.position.x,a.position.y); const moving=a.action?.state==='navigating'; const pose=moving?1+Math.floor(t*3+a.id)%2:(a.action?.state==='interacting'?5:a.id%3===0?3:0);const cell=362;
    ctx.save();ctx.globalAlpha=.24;ctx.fillStyle='#08020f';ctx.beginPath();ctx.ellipse(p.x,p.y,30,9,0,0,Math.PI*2);ctx.fill();ctx.restore();
    if(a.user) drawViewer(ctx,a,p,t,{bodies,portrait:portrait(a.avatarRef),fallback:people},transitions);
    else drawPart(people,pose*cell,0,cell,724,p.x-48,p.y-162,96,192);
  }
  drawProp(SCENE_PROPS.find(prop=>prop.kind==='entrance'));
  if(state.current?.source==='gift') {ctx.save();ctx.strokeStyle='#ffe06a';ctx.shadowColor='#ffec66';ctx.shadowBlur=30;ctx.lineWidth=8;ctx.beginPath();ctx.ellipse(540,1195,110,45,0,0,7);ctx.stroke();ctx.restore();ctx.fillStyle='#fff';ctx.font='bold 28px system-ui';ctx.textAlign='center';ctx.fillText('GIFT SPOTLIGHT · MOCK',540,870)}
  const viewer=state.characters.find(c=>c.user==='Mock Guest');
  status.textContent=viewer ? `Mock Guest · actor ${viewer.id} · ${viewer.action?.state || 'idle'} · (${viewer.position.x.toFixed(2)}, ${viewer.position.y.toFixed(2)}) · bar ${state.bar.occupantId===null?'free':'reserved'} · portrait ${portrait(viewer.avatarRef)?'photo':'fallback'} (${viewer.avatarRef || 'none'}) · matching actors ${state.characters.filter(c=>c.user==='Mock Guest').length}` : `${state.characters.length} director actors · waiting for a mock comment`;
  if(interval>0){frameTimes.push(interval);if(frameTimes.length>600)frameTimes.shift();}
  if(frameTimes.length){const sorted=[...frameTimes].sort((a,b)=>a-b),q=n=>sorted[Math.floor((sorted.length-1)*n)].toFixed(1);document.querySelector('#metrics').textContent=`Frame interval ms: p50 ${q(.5)} / p95 ${q(.95)} / p99 ${q(.99)} (n=${sorted.length})`;}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
