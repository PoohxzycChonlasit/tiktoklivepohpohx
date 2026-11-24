import { WorldDirector } from '../../../public/src/world-director.mjs?mission=full-2d-isometric-club-01-route-fix-02';
import { MockEventSource } from '../../../public/src/mock-event-source.mjs';
import { createLivingClubConfig } from '../../full-environment-asset-rebuild-01/autonomy-config.mjs';
import { drawViewer, VIEWER_FRAME_METADATA } from './viewer-renderer.mjs';
import { project, seedSceneActors } from '../scene-geometry.mjs';

const canvas = document.querySelector('#club');
const ctx = canvas.getContext('2d', { alpha:false, desynchronized:true });
const status = document.querySelector('#status');
const feed = document.querySelector('#event-feed');
const metrics = document.querySelector('#metrics');
const evidenceStatus = document.querySelector('#evidence-status');
const refScale = [canvas.width / 941, canvas.height / 1672];
const VIEWER = Object.freeze({
  providerUserId:'mock:viewer:minoz',
  displayName:'MinoZ',
  avatarRef:'assets/mock-portrait-v1.png',
});
const runtimeDiagnostics = [];
const eventJournal = [];
const frameIntervals = [];
const motionTrace = [];
const stateTransitions = [];
const previousActorStates = new Map();
const actorTransitions = new Map();
const directorReceipts = new Map();
let eventSequence = 0;
let nextBarTimer = 0;
let lastFrame = 0;
let sampleClock = 0;
let latestReport = null;
let recorder = null;
let recorderChunks = [];
let recordingStream = null;

window.addEventListener('error', event => runtimeDiagnostics.push({ type:'error', message:String(event.message || 'runtime error') }));
window.addEventListener('unhandledrejection', event => runtimeDiagnostics.push({ type:'unhandledrejection', message:String(event.reason?.message || event.reason || 'unhandled rejection') }));

const url = path => new URL(path, import.meta.url);
async function fetchJSON(path) {
  const response = await fetch(url(path));
  if (!response.ok) throw new Error(`Failed to load ${path}: HTTP ${response.status}`);
  return response.json();
}
const loadImage = src => new Promise((resolve, reject) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = () => reject(new Error(`Image failed to load: ${src}`));
  image.src = src;
});

const [assetManifest, environmentManifest, npcSpriteManifest, sofaPoseManifest] = await Promise.all([
  fetchJSON('../../asset-registration-02/asset-manifest.json'),
  fetchJSON('../../full-environment-asset-rebuild-01/asset-manifest.json'),
  fetchJSON('../../full-environment-asset-rebuild-01/assets/npc-art-correction-01/manifest.json'),
  fetchJSON('../../full-environment-asset-rebuild-01/assets/npc-art-correction-01/sofa-pose-manifest.json'),
]);

const npcSprites = new Map();
for (const character of npcSpriteManifest.characters || []) {
  const frames = {};
  for (const state of ['idle', 'walk', 'dance']) {
    const metadata = character.poses?.[state];
    if (!metadata?.file || !metadata?.footAnchorPx || !metadata?.frameSizePx) {
      throw new Error(`NPC frame metadata missing: ${character.id}/${state}`);
    }
    const file = `../../full-environment-asset-rebuild-01/assets/npc-art-correction-01/${metadata.file}`;
    frames[state] = { ...metadata, image:await loadImage(url(file).href) };
  }
  if (npcSprites.has(character.directorActorId)) throw new Error(`Duplicate art for Director actor ${character.directorActorId}`);
  npcSprites.set(character.directorActorId, { ...character, frames });
}
if (npcSprites.size !== 5 || [1,2,3,4,5].some(id => !npcSprites.has(id))) {
  throw new Error('Exactly five Director-owned NPCs must map to the approved original sprite identities');
}
const sofaCharacter = npcSprites.get(sofaPoseManifest.directorActorId);
if (!sofaCharacter || sofaPoseManifest.character !== sofaCharacter.name) throw new Error('Sofa pose does not map to its existing Director NPC identity');
sofaCharacter.frames.sofa = {
  ...sofaPoseManifest,
  image:await loadImage(url(`../../full-environment-asset-rebuild-01/assets/npc-art-correction-01/${sofaPoseManifest.file}`).href),
};

const environmentAsset = id => {
  const asset = environmentManifest.assets.find(item => item.id === id);
  if (!asset) throw new Error(`Missing environment layer: ${id}`);
  return asset;
};
const envImages = new Map();
for (const id of ['floor','architecture','vegetation','entrance']) {
  const asset = environmentAsset(id);
  envImages.set(id, { meta:asset, image:await loadImage(url(`../../full-environment-asset-rebuild-01/${asset.file}`).href) });
}

const registrationAssets = new Map();
for (const file of Object.keys(assetManifest.alphaAudit)) {
  const path = `../../asset-registration-02/assets/${file}`;
  registrationAssets.set(file, await loadImage(url(path).href));
}
const bodyAtlas = await loadImage(url('./assets/viewer-body-atlas.png').href);
if (bodyAtlas.width !== VIEWER_FRAME_METADATA.cellPx[0] * 2 || bodyAtlas.height !== VIEWER_FRAME_METADATA.cellPx[1] * 2) {
  throw new Error('Viewer body atlas cell dimensions do not match its anchor manifest');
}
const fallbackSheet = await loadImage(url('../assets/character-sheet.png').href);
const samplePortrait = await loadImage(url('../assets/mock-portrait-v1.png').href);

const bar = assetManifest.objects.bar;
const sofa = assetManifest.objects.vipSofa;
const images = {
  vipBase:await loadImage(url('../../asset-registration-02/assets/vip-layer-registered-base.png').href),
  sofaBack:registrationAssets.get('vip-sofa-back-seat.png'),
  sofaFront:registrationAssets.get('vip-sofa-foreground-occluder.png'),
  barShelves:registrationAssets.get('bar-shelves.png'),
  barTop:registrationAssets.get('bar-counter-top.png'),
  barFront:registrationAssets.get('bar-fascia.png'),
  barStools:bar.subLayers.find(layer => layer.id === 'independent-stools').instances.map(instance => ({
    ...instance,
    image:registrationAssets.get(instance.file.split('/').at(-1)),
    rect:assetManifest.objects.bar.subLayers.find(layer => layer.id === 'independent-stools')?.sourceSizePx,
  })),
};

// The existing WorldDirector owns every actor coordinate, identity, activity,
// navigation step, BAR reservation and action transition in this preview.
const livingConfig = createLivingClubConfig(bar, sofa);
const director = new WorldDirector({ barLayout:livingConfig.layout, sofaLayout:livingConfig.sofaLayout });
seedSceneActors(director);
director.configureAutonomy(livingConfig);
const eventSource = new MockEventSource();
eventSource.subscribe(({ event, error }) => {
  if (event) directorReceipts.set(event.eventId, director.ingest(event));
  if (error) director.rejectInvalid(error);
});
director.start();
eventSource.start();

function addEventJournal(kind, label, result, eventId = null) {
  const receipt = eventId ? directorReceipts.get(eventId) : null;
  eventJournal.unshift({ time:new Date().toLocaleTimeString(), kind, label, accepted:Boolean(result?.accepted), reason:receipt?.reason || result?.reason || null });
  eventJournal.length = Math.min(eventJournal.length, 6);
  feed.replaceChildren(...eventJournal.slice(0, 4).map(entry => {
    const li = document.createElement('li');
    li.textContent = `${entry.time} · ${entry.label}${entry.accepted ? ' · sent' : ` · ${entry.reason || 'rejected'}`}`;
    return li;
  }));
}

function emitComment(text) {
  eventSequence += 1;
  const eventId = `mock:full2d:${eventSequence}`;
  const result = eventSource.emit({
    type:'chat', eventId, timestampMs:Date.now(),
    viewer:{ ...VIEWER },
    text,
  });
  addEventJournal('comment', `${VIEWER.displayName}: ${text}`, result, eventId);
  return result;
}

function emitGift(effect) {
  eventSequence += 1;
  const label = ({ solo:'Solo Dance', party:'Party Mode', chaos:'Chaos Drop' })[effect];
  const eventId = `mock:full2d:gift:${eventSequence}`;
  const result = eventSource.emit({
    type:'gift', eventId, timestampMs:Date.now(), viewer:{ ...VIEWER },
    giftId:`mock:${effect}`, giftName:`Mock ${label}`, count:1, streakFinal:true,
  });
  addEventJournal('gift', `${VIEWER.displayName}: ${label} Gift`, result, eventId);
  return result;
}

function replayJoinBar() {
  window.clearTimeout(nextBarTimer);
  const result = emitComment('JOIN');
  nextBarTimer = window.setTimeout(() => emitComment('BAR'), 1000);
  return result;
}

document.querySelector('#join').addEventListener('click', () => emitComment('JOIN'));
document.querySelector('#bar').addEventListener('click', () => emitComment('BAR'));
document.querySelector('#replay').addEventListener('click', replayJoinBar);
document.querySelector('#gift-solo').addEventListener('click', () => emitGift('solo'));
document.querySelector('#gift-party').addEventListener('click', () => emitGift('party'));
document.querySelector('#gift-chaos').addEventListener('click', () => emitGift('chaos'));
document.querySelector('#mobile-join').addEventListener('click', () => emitComment('JOIN'));
document.querySelector('#mobile-bar').addEventListener('click', () => emitComment('BAR'));
document.querySelector('#mobile-replay').addEventListener('click', replayJoinBar);
document.querySelector('#mobile-gift').addEventListener('click', () => emitGift('solo'));

function drawReferenceLayer(id, imageOverride = null) {
  const { meta, image } = envImages.get(id) || {};
  const asset = id === 'vip' ? environmentAsset('vip') : meta;
  const bitmap = imageOverride || image;
  const size = asset.renderSize || [941, 1672];
  ctx.save();
  ctx.scale(refScale[0], refScale[1]);
  ctx.drawImage(bitmap, ...asset.anchor, ...size);
  ctx.restore();
}

function drawRegisteredFull(image, origin, scale) {
  ctx.drawImage(image, origin[0], origin[1], image.width * scale[0], image.height * scale[1]);
}

function drawRegisteredBand(image, origin, scale, band) {
  const [sourceX0, sourceX1] = band.sourceX;
  const screenX0 = origin[0] + sourceX0 * scale[0];
  const screenX1 = origin[0] + sourceX1 * scale[0];
  ctx.save();
  ctx.beginPath(); ctx.rect(screenX0, 0, screenX1 - screenX0, canvas.height); ctx.clip();
  drawRegisteredFull(image, origin, scale);
  ctx.restore();
}

function drawBarStool(instance) {
  const [w, h] = instance.rect || [80,158];
  const origin = bar.render.originScreenPx;
  const scale = bar.render.sourceScale;
  const sourceRect = instance.sourceRectPx;
  ctx.drawImage(instance.image,
    origin[0] + sourceRect[0] * scale[0], origin[1] + sourceRect[1] * scale[1],
    w * scale[0], h * scale[1]);
}

function drawFloorAndShell() {
  drawReferenceLayer('floor');
  drawReferenceLayer('architecture');
  drawReferenceLayer('vip', images.vipBase);
  const [vipX, vipY] = sofa.renderOriginReferencePx || [0,510];
  ctx.save(); ctx.scale(refScale[0], refScale[1]);
  ctx.drawImage(images.sofaBack, vipX, vipY);
  ctx.drawImage(images.sofaFront, vipX, vipY);
  ctx.restore();
  drawRegisteredFull(images.barShelves, bar.render.originScreenPx, bar.render.sourceScale);
  drawRegisteredFull(images.barTop, bar.render.originScreenPx, bar.render.sourceScale);
  drawReferenceLayer('vegetation');
}

function portraitFor(actor) {
  return actor?.avatarRef === VIEWER.avatarRef ? samplePortrait : null;
}

function sofaCushionPoint() {
  const contact = sofa.seatedPose?.cushionContactSourcePx;
  if (!Array.isArray(contact) || contact.length !== 2) throw new Error('Registered sofa is missing its cushion contact point');
  const [originX, originY] = sofa.renderOriginReferencePx || [0,510];
  return { x:(originX + contact[0]) * refScale[0], y:(originY + contact[1]) * refScale[1] };
}

function makeViewerRenderItem(actor, screenPoint, now) {
  return {
    kind:'viewer-actor', actorId:actor.id, depth:screenPoint.y,
    draw() {
      ctx.save(); ctx.globalAlpha = 0.24; ctx.fillStyle = '#08020f';
      ctx.beginPath(); ctx.ellipse(screenPoint.x, screenPoint.y, 29, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      drawViewer(ctx, actor, screenPoint, now, { bodyAtlas, portrait:portraitFor(actor), fallback:fallbackSheet }, actorTransitions);
    },
  };
}

function drawAutonomousSprite(actor, screenPoint) {
  const character = npcSprites.get(actor.id);
  if (!character) throw new Error(`No approved original NPC art mapped to Director actor ${actor.id}`);
  const state = actor.action?.objectId === 'vip-sofa' && actor.action.state === 'sitting' && character.frames.sofa
    ? 'sofa'
    : actor.autonomy?.state === 'navigating' ? 'walk'
      : actor.autonomy?.state === 'dancing' ? 'dance' : 'idle';
  const frame = character.frames[state];
  const { width, height } = frame.frameSizePx;
  const scale = npcSpriteManifest.renderHeightPx / height;
  ctx.drawImage(frame.image, screenPoint.x - frame.footAnchorPx.x * scale, screenPoint.y - frame.footAnchorPx.y * scale, width * scale, height * scale);
}

function makeAutonomousRenderItem(actor, screenPoint) {
  const seated = actor.action?.objectId === 'vip-sofa' && actor.action.state === 'sitting';
  const posePoint = seated ? sofaCushionPoint() : screenPoint;
  return {
    kind:'autonomous-actor', actorId:actor.id, depth:screenPoint.y,
    draw() {
      if (!seated) {
        ctx.save(); ctx.globalAlpha = 0.24; ctx.fillStyle = '#08020f';
        ctx.beginPath(); ctx.ellipse(screenPoint.x, screenPoint.y + 6, 30, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      drawAutonomousSprite(actor, posePoint);
    },
  };
}

function renderDepthItems(state, now) {
  const viewer = state.characters.find(character => character.user === VIEWER.displayName);
  const items = [];
  for (const actor of state.characters.filter(character => character.autonomy)) items.push(makeAutonomousRenderItem(actor, project(actor.position.x, actor.position.y)));
  if (viewer) items.push(makeViewerRenderItem(viewer, project(viewer.position.x, viewer.position.y), now));
  for (const band of bar.counterSurfaceDepthBands) items.push({ kind:'bar-top', depth:band.depthScreenY, draw:() => drawRegisteredBand(images.barTop, bar.render.originScreenPx, bar.render.sourceScale, band) });
  for (const band of bar.fasciaDepthBands) items.push({ kind:'bar-front', depth:band.depthScreenY, draw:() => drawRegisteredBand(images.barFront, bar.render.originScreenPx, bar.render.sourceScale, band) });
  for (const stool of images.barStools) items.push({ kind:'bar-stool', depth:stool.screenPx[1], draw:() => drawBarStool(stool) });
  const [vipX, vipY] = sofa.renderOriginReferencePx || [0,510];
  const [sofaWidth, sofaHeight] = sofa.sourceSizePx;
  const frontStartY = sofa.seatedPose?.foregroundOcclusionStartSourceY ?? sofaHeight;
  const frontHeight = Math.max(0, sofaHeight - frontStartY);
  items.push({ kind:'sofa-front', depth:(vipY + frontStartY) * refScale[1], draw:() => {
    ctx.save(); ctx.scale(refScale[0], refScale[1]);
    ctx.drawImage(images.sofaFront, 0, frontStartY, sofaWidth, frontHeight, vipX, vipY + frontStartY, sofaWidth, frontHeight);
    ctx.restore();
  }});
  items.sort((a,b) => a.depth - b.depth || a.kind.localeCompare(b.kind) || (a.actorId ?? -1) - (b.actorId ?? -1));
  for (const item of items) item.draw();
  return { viewer, items:items.map(({ kind, actorId, depth }) => ({ kind, actorId:actorId ?? null, depth })) };
}

function drawGiftSpotlight(state) {
  const current = state.current;
  if (current?.source !== 'gift' || state.sceneTime >= current.endsAt) return;
  const remaining = current.endsAt - state.sceneTime;
  const pulse = 0.72 + Math.sin(state.sceneTime * 8) * 0.18;
  const actors = new Set(current.actors || []);
  for (const actor of state.characters) {
    if (!actors.has(actor.id)) continue;
    const point = project(actor.position.x, actor.position.y);
    const x = point.x * refScale[0], y = point.y * refScale[1];
    const radius = (46 + Math.sin(state.sceneTime * 5 + actor.id) * 7) * ((refScale[0] + refScale[1]) / 2);
    ctx.save(); ctx.globalAlpha = pulse * Math.min(1, remaining * 2.4);
    const sourceX = 540 * refScale[0], sourceY = 430 * refScale[1];
    const beam = ctx.createLinearGradient(sourceX,sourceY,x,y);
    beam.addColorStop(0,'rgba(255,70,225,.25)'); beam.addColorStop(.55,'rgba(196,88,255,.12)'); beam.addColorStop(1,'rgba(255,228,80,.22)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(sourceX - 92 * refScale[0],sourceY); ctx.lineTo(x + radius * .58,y);
    ctx.lineTo(x - radius * .58,y); ctx.lineTo(sourceX + 92 * refScale[0],sourceY); ctx.closePath(); ctx.fill();
    const glow = ctx.createRadialGradient(x,y,2,x,y,radius * 2.3);
    glow.addColorStop(0,'rgba(255,224,77,.30)'); glow.addColorStop(1,'rgba(255,70,225,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x,y,radius * 2.3,0,Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffe65c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x,y - radius * .18,radius,radius * .34,0,0,Math.PI * 2); ctx.stroke();
    for (let i=0;i<6;i+=1) {
      const angle = state.sceneTime * 1.5 + i * Math.PI / 3;
      const sx = x + Math.cos(angle) * radius * 1.2;
      const sy = y - radius * .35 + Math.sin(angle) * radius * .75;
      ctx.fillStyle = i % 2 ? '#ff58ed' : '#fff2a0'; ctx.font = 'bold 27px system-ui';
      ctx.fillText('✦',sx,sy);
    }
    ctx.restore();
  }
}

function drawBroadcastOverlay(state, viewer) {
  const w = canvas.width, h = canvas.height;
  ctx.save();
  const top = ctx.createLinearGradient(0,0,0,260);
  top.addColorStop(0,'rgba(11,5,22,.94)'); top.addColorStop(1,'rgba(11,5,22,0)');
  ctx.fillStyle = top; ctx.fillRect(0,0,w,270);
  ctx.fillStyle = '#fff'; ctx.font = '700 38px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('NO CHILL CLUB',32,55);
  ctx.font = '700 22px system-ui';
  ctx.fillStyle = '#ff315f'; ctx.beginPath(); ctx.roundRect(32,72,150,48,24); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillText('● MOCK LIVE',49,104);
  ctx.fillStyle = 'rgba(42,18,62,.88)'; ctx.beginPath(); ctx.roundRect(195,72,236,48,24); ctx.fill();
  ctx.fillStyle = '#f4defe'; ctx.fillText(viewer ? '1 VIEWER ACTOR' : 'ZERO VIEWERS',214,104);
  ctx.fillStyle = 'rgba(42,18,62,.88)'; ctx.beginPath(); ctx.roundRect(445,72,186,48,24); ctx.fill();
  ctx.fillStyle = '#ffe77d'; ctx.fillText('5 NPCs ACTIVE',465,104);
  const gift = state.current?.source === 'gift' ? state.current.label : null;
  if (gift) {
    const width = Math.min(660,ctx.measureText(`${gift} · MOCK SHOW`).width + 80);
    const x = (w-width)/2;
    ctx.fillStyle = 'rgba(36,8,53,.91)'; ctx.strokeStyle = '#ffe263'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x,145,width,58,28); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff19a'; ctx.textAlign = 'center'; ctx.fillText(`${gift} · MOCK SHOW`,w/2,183);
  }
  const icons = [{y:1045,label:'♡'},{y:1160,label:'•••'},{y:1275,label:'↗'}];
  for (const item of icons) {
    ctx.fillStyle = 'rgba(19,8,29,.80)'; ctx.beginPath(); ctx.arc(w-74,item.y,42,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#f4c9ff'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#fff';
    ctx.font = item.label === '•••' ? '700 21px system-ui' : '700 37px system-ui'; ctx.textAlign = 'center'; ctx.fillText(item.label,w-74,item.y+12);
  }
  const bottom = ctx.createLinearGradient(0,h-410,0,h);
  bottom.addColorStop(0,'rgba(9,4,20,0)'); bottom.addColorStop(.42,'rgba(9,4,20,.72)'); bottom.addColorStop(1,'rgba(9,4,20,.95)');
  ctx.fillStyle = bottom; ctx.fillRect(0,h-410,w,410);
  ctx.textAlign = 'left'; ctx.font = '700 24px system-ui'; ctx.fillStyle = '#f8dbff';
  const comments = eventJournal.slice(0,3).reverse();
  if (!comments.length) ctx.fillText('Mock gateway ready · JOIN to enter the club',30,h-150);
  else comments.forEach((item,index) => {
    ctx.fillStyle = item.kind === 'gift' ? '#ffe566' : '#fff';
    ctx.fillText(item.label.slice(0,54),30,h-210 + index*42);
  });
  ctx.fillStyle = 'rgba(51,24,69,.87)'; ctx.strokeStyle = '#bd78d6'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(24,h-88,w-48,54,27); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#dcc6e7'; ctx.font = '22px system-ui'; ctx.fillText('MOCK EVENTS ONLY · LOCAL PREVIEW',48,h-53);
  ctx.restore();
}

function percentile(sorted, p) { return sorted.length ? sorted[Math.floor((sorted.length - 1) * p)] : 0; }

function updateStatus(state, selection) {
  const viewer = selection.viewer;
  const npcs = state.characters.filter(character => character.autonomy);
  const counts = npcs.reduce((out, actor) => { out[actor.autonomy.state] = (out[actor.autonomy.state] || 0) + 1; return out; }, {});
  const activeShow = state.current?.source === 'gift' ? ` · mock show ${state.current.label}` : '';
  if (!viewer) {
    status.textContent = `0 viewer actors · ${npcs.length} Director NPCs · idle ${counts.idle || 0} · walking ${counts.navigating || 0} · dancing ${counts.dancing || 0} · bar ${state.bar.occupantId === null ? 'free' : 'reserved'}${activeShow}`;
    return;
  }
  const sameIdentity = state.characters.filter(character => character.identityKey === `id:${VIEWER.providerUserId}`);
  const screen = project(viewer.position.x,viewer.position.y);
  status.textContent = `${viewer.user} · actor ${viewer.id} · ${viewer.action?.state || 'idle'} · world (${viewer.position.x.toFixed(2)}, ${viewer.position.y.toFixed(2)}) · screen (${screen.x.toFixed(0)}, ${screen.y.toFixed(0)}) · bar ${state.bar.occupantId === null ? 'free' : `reserved by ${state.bar.occupantId}`} · avatar ${portraitFor(viewer) ? 'photo attached' : 'fallback'} · identity matches ${sameIdentity.length} · ${npcs.length} autonomous NPCs${activeShow}`;
}

const evidenceUrls = new Map();
function prepareEvidenceDownload(id, blob, filename, label) {
  const link=document.querySelector(`#${id}`);
  if (!link) throw new Error(`Missing evidence download link: ${id}`);
  const previous=evidenceUrls.get(id);
  if (previous) URL.revokeObjectURL(previous);
  const objectUrl=URL.createObjectURL(blob);
  evidenceUrls.set(id,objectUrl);
  link.href=objectUrl;
  link.download=filename;
  link.textContent=label;
  link.hidden=false;
  void persistEvidenceArtifact(filename,blob).catch(error => {
    runtimeDiagnostics.push({type:'evidence-save',message:error.message});
    evidenceStatus.textContent=`Evidence save failed for ${filename}: ${error.message}`;
  });
}

async function persistEvidenceArtifact(filename, blob) {
  const response=await fetch(new URL(`/__capture__/${filename}`,location.origin),{
    method:'POST',headers:{'Content-Type':blob.type || 'application/octet-stream'},body:blob,
  });
  if (!response.ok) throw new Error(`local receiver returned HTTP ${response.status}`);
  const receipt=await response.json();
  evidenceStatus.textContent=`Saved ${receipt.bytes} bytes · preview/evidence/${receipt.file}`;
}

function captureScene(width,height) {
  const output = document.createElement('canvas');
  output.width = width; output.height = height;
  const capture = output.getContext('2d');
  capture.imageSmoothingEnabled = true; capture.imageSmoothingQuality = 'high';
  capture.drawImage(canvas,0,0,width,height);
  output.toBlob(blob => {
    if (!blob) return;
    const shortSide=width === 360 ? '360' : '1080';
    prepareEvidenceDownload(`download-${shortSide}`,blob,`no-chill-club-runtime-${width}x${height}.png`,`Download ${width}×${height} PNG`);
  },'image/png');
}

function recordMotion() {
  if (!canvas.captureStream || !window.MediaRecorder) throw new Error('Browser does not support canvas WebM recording');
  if (recorder?.state === 'recording') return false;
  recorderChunks = [];
  recordingStream = canvas.captureStream(30);
  const mimeType = ['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(type => MediaRecorder.isTypeSupported(type));
  if (!mimeType) throw new Error('Browser has no supported WebM encoder');
  recorder = new MediaRecorder(recordingStream,{ mimeType, videoBitsPerSecond:4_000_000 });
  recorder.ondataavailable = event => { if (event.data.size) recorderChunks.push(event.data); };
  recorder.onstop = () => {
    const blob = new Blob(recorderChunks,{type:mimeType});
    prepareEvidenceDownload('download-video',blob,'full-2d-isometric-club-01-final-viewer-bar.webm','Download completed 15s BAR replay WebM');
    recordingStream?.getTracks().forEach(track => track.stop());
    recordingStream = null;
    document.querySelector('#record').textContent = 'Record 15s full replay';
  };
  recorder.start(250);
  document.querySelector('#record').textContent = 'Recording…';
  replayJoinBar();
  window.setTimeout(() => { if (recorder?.state === 'recording') recorder.stop(); },15000);
  return true;
}

document.querySelector('#capture-360').addEventListener('click',() => captureScene(360,640));
document.querySelector('#capture-1080').addEventListener('click',() => captureScene(1080,1920));
document.querySelector('#record').addEventListener('click',() => { try { recordMotion(); } catch (error) { runtimeDiagnostics.push({type:'recording',message:error.message}); } });
document.querySelector('#trace').addEventListener('click',() => {
  const trace = { mission:'FULL-2D-ISOMETRIC-CLUB-01', sourceCheckpoint:'89865f97f9bd0be32cd9986671cb99bb5ad5a0a0', report:latestReport, eventJournal, motionTrace, stateTransitions };
  prepareEvidenceDownload('download-trace',new Blob([JSON.stringify(trace,null,2)],{type:'application/json'}),'full-2d-isometric-club-01-final-motion-trace.json','Download motion trace JSON');
});

function drawFrame(now) {
  const interval = lastFrame ? now - lastFrame : 0;
  const dt = Math.min(0.1,interval/1000);
  lastFrame = now;
  director.advance(dt);
  const state = director.project();
  ctx.fillStyle = '#12091b'; ctx.fillRect(0,0,canvas.width,canvas.height);
  drawFloorAndShell();
  drawGiftSpotlight(state);
  const render = renderDepthItems(state,state.sceneTime);
  drawReferenceLayer('entrance');
  drawBroadcastOverlay(state,render.viewer);
  updateStatus(state,render);

  if (interval > 0) frameIntervals.push(interval);
  if (frameIntervals.length > 1200) frameIntervals.shift();
  sampleClock += dt;
  if (sampleClock >= 0.1) {
    sampleClock = 0;
    const actors = state.characters.filter(character => character.autonomy || character.user);
    const projectedActors = actors.map(actor => {
      const screen = project(actor.position.x,actor.position.y);
      const actorState = actor.autonomy?.state || actor.action?.state || 'idle';
      const previous = previousActorStates.get(actor.id);
      if (previous && previous.state !== actorState) {
        stateTransitions.push({
          sceneTime:Number(state.sceneTime.toFixed(3)),actorId:actor.id,from:previous.state,to:actorState,
          world:{x:Number(actor.position.x.toFixed(3)),y:Number(actor.position.y.toFixed(3))},
          activityId:actor.autonomy?.activityId || null,actionObjectId:actor.action?.objectId || null,actionPhase:actor.action?.phase || null,
        });
        if (stateTransitions.length > 2400) stateTransitions.shift();
      }
      previousActorStates.set(actor.id,{state:actorState});
      return {
        actorId:actor.id,identity:actor.user ? 'viewer' : 'autonomous-npc',
        identityKey:actor.identityKey || null,
        world:{x:Number(actor.position.x.toFixed(3)),y:Number(actor.position.y.toFixed(3))},
        screenPx:{x:Number(screen.x.toFixed(1)),y:Number(screen.y.toFixed(1))},
        state:actorState,activityId:actor.autonomy?.activityId || null,
        destination:actor.autonomy?.destination || null,action:actor.action?.state || null,
        actionObjectId:actor.action?.objectId || null,actionPhase:actor.action?.phase || null,
      };
    });
    if (actors.length) {
      motionTrace.push({
        sceneTime:Number(state.sceneTime.toFixed(3)),zeroViewers:!actors.some(actor => actor.user),
        actors:projectedActors,barOccupantId:state.bar.occupantId,sofaOccupantId:state.sofa?.occupantId ?? null,
      });
      if (motionTrace.length > 3600) motionTrace.shift();
    }
  }

  const sorted = [...frameIntervals].sort((a,b) => a-b);
  latestReport = {
    state:director.state,sceneTime:Number(state.sceneTime.toFixed(2)),
    viewer:state.characters.find(character => character.user === VIEWER.displayName) || null,
    viewerBarNavigation:(() => {
      const actor=director.characters.find(character => character.user === VIEWER.displayName);
      const action=actor?.action;
      return action?.state === 'navigating' && Array.isArray(action.route) ? {
        index:action.index,routeLength:action.route?.length || 0,
        nextWaypoint:action.route?.[action.index] || null,
        blockedWaypoints:action.blockedBarSteps || [],
      } : null;
    })(),
    viewerIdentityMatches:state.characters.filter(character => character.identityKey === `id:${VIEWER.providerUserId}`).length,
    autonomousActors:state.characters.filter(character => character.autonomy).map(actor => ({
      id:actor.id,state:actor.autonomy.state,activityId:actor.autonomy.activityId,position:{...actor.position},
      destination:actor.autonomy.destination ? {...actor.autonomy.destination} : null,
      action:actor.action ? {objectId:actor.action.objectId || null,state:actor.action.state,phase:actor.action.phase || null} : null,
    })),
    current:state.current,bar:state.bar,sofa:state.sofa,
    depthOrder:render.items.filter(item => item.kind.includes('actor') || item.kind === 'bar-front' || item.kind === 'bar-stool'),
    frameIntervalMs:{p50:Number(percentile(sorted,.50).toFixed(2)),p95:Number(percentile(sorted,.95).toFixed(2)),p99:Number(percentile(sorted,.99).toFixed(2)),n:sorted.length},
    motionSamples:motionTrace.length,transitionSamples:stateTransitions.length,
    zeroViewerSamples:motionTrace.filter(sample => sample.zeroViewers).length,
    eventCount:eventJournal.length,runtimeDiagnostics:runtimeDiagnostics.slice(-20),
  };
  metrics.textContent = `Frame interval · p50 ${latestReport.frameIntervalMs.p50} / p95 ${latestReport.frameIntervalMs.p95} / p99 ${latestReport.frameIntervalMs.p99} ms · ${sorted.length} samples`;
  requestAnimationFrame(drawFrame);
}

const previewAPI = Object.freeze({
  replay:replayJoinBar,
  join:() => emitComment('JOIN'),
  bar:() => emitComment('BAR'),
  gift:effect => emitGift(effect),
  report:() => ({...latestReport,motionTrace:motionTrace.slice(),stateTransitions:stateTransitions.slice(),eventJournal:eventJournal.slice()}),
  captureDataURL:(width,height) => {
    const output = document.createElement('canvas'); output.width = width; output.height = height;
    output.getContext('2d').drawImage(canvas,0,0,width,height); return output.toDataURL('image/png');
  },
  record:recordMotion,
  manifest:assetManifest,
  sceneManifestUrl:url('./scene-manifest.json').href,
});
window.__NO_CHILL_PREVIEW__ = previewAPI;
window.__livingClub = previewAPI;

console.info('[full-2d-isometric-club-01] preview ready',{
  director:'existing WorldDirector',
  eventGateway:'existing MockEventSource → existing event normalizer → same WorldDirector',
  autonomousActors:livingConfig.actors.map(actor => actor.id),
  viewer:VIEWER,
  barApproach:bar.approach,
  viewerFrames:VIEWER_FRAME_METADATA,
  environmentLayers:environmentManifest.assets.filter(asset => ['floor','architecture','vip','vegetation','entrance'].includes(asset.id)).map(asset => asset.id),
});
requestAnimationFrame(drawFrame);
