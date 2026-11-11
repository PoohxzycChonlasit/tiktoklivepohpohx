import { AudioDirector } from './audio-director.mjs';
import { createClubStage } from './club-stage.mjs';
import { createLoopbackSubscriber } from './loopback-client.mjs';
import { createSnapshotApplier } from './snapshot-apply.mjs';
import { createStandbyProjection, MAX_CHARACTERS, spotlightIds } from './world-director.mjs';

const W = 432, H = 768;
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
let latest = createStandbyProjection();
latest.worldMode = 'AUTOPILOT: STANDBY';
latest.subtitle = 'เฮ้ย แก๊งมาแล้ว! กด START แล้วมาดูใครจะป่วนก่อน';
let scene = latest;
let bots = scene.characters;
let lastReceivedAt = performance.now();
let staleStopped = false;
const broadcastAudio = new AudioDirector();
const applier = createSnapshotApplier();
const club = createClubStage();

function updateText(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = String(value);
}
function setProjection(value) {
  if (!value || value.protocol !== 'no-chill-world/v1' || !Array.isArray(value.characters)) return;
  if (value.characters.length > MAX_CHARACTERS || (value.current?.actors?.length || 0) > 4) return;
  latest = {
    ...value,
    characters:value.characters.map((character) => ({ ...character })),
    current:value.current ? { ...value.current, actors:[...(value.current.actors || [])] } : null,
    flashes:Array.isArray(value.flashes) ? value.flashes.slice(0, 80) : [],
  };
  lastReceivedAt = performance.now();
  updateText('gameStateLabel', latest.state === 'running' ? 'AUTOPILOT ON' : latest.state === 'paused' ? 'PAUSED' : 'READY TO PLAY');
  updateText('screenActiveCount', 1);
  updateText('screenGiftCount', latest.giftCount);
  updateText('screenChaosCount', latest.chaosCount);
  updateText('subtitle', latest.subtitle);
  updateText('spotlightTag', latest.focusLabel);
  updateText('worldModeText', latest.worldMode);
}

function noteApplied(envelope, unlocked) {
  subscriber.noteApplied({
    revision:envelope.revision,
    cueId:envelope.projection?.cue?.id || 0,
    audioUnlocked:unlocked,
    sessionId:envelope.sessionId,
  });
  if (channel) channel.postMessage({ kind:'overlay-ack', revision:envelope.revision, cueId:envelope.projection?.cue?.id || 0 });
}

async function syncBroadcastAudio(envelope, speak) {
  const running = envelope.projection.state === 'running';
  const paused = envelope.projection.state === 'paused';
  if (!running && !paused) {
    if (broadcastAudio.programLocal || broadcastAudio.enabled || broadcastAudio.ac) broadcastAudio.stop();
    broadcastAudio.setProgramLocal(false);
    noteApplied(envelope, false);
    return;
  }
  const unlocked = await broadcastAudio.probe() === 'running';
  noteApplied(envelope, unlocked);
  if (!unlocked || envelope.audioRoute !== 'overlay') {
    broadcastAudio.setProgramLocal(false);
    return;
  }
  broadcastAudio.setProgramLocal(true);
  broadcastAudio.setVoiceEnabled(envelope.audio?.voice !== false);
  broadcastAudio.setLevel(envelope.audio?.level ?? 32);
  if (paused) {
    broadcastAudio.pause();
    return;
  }
  broadcastAudio.setMusicEnabled(envelope.audio?.music !== false);
  if (speak && envelope.audio?.voice !== false && envelope.projection.cue) {
    broadcastAudio.say(envelope.projection.cue.text, envelope.projection.cue.urgent, envelope.projection.cue.id);
  }
}

function applyEnvelope(envelope) {
  const result = applier.apply(envelope);
  if (!result.applied || !result.projection) return;
  staleStopped = false;
  setProjection(result.projection);
  void syncBroadcastAudio(envelope, result.speak);
}

const channel = 'BroadcastChannel' in window ? new BroadcastChannel('no-chill-world-v1') : null;
if (channel) {
  channel.addEventListener('message', (message) => {
    const data = message.data;
    if (data?.kind === 'projection') applyEnvelope(data);
  });
  channel.postMessage({ kind:'overlay-ready' });
  channel.postMessage({ kind:'request-projection' });
  setInterval(() => channel.postMessage({ kind:'overlay-ready' }), 2000);
}
const subscriber = createLoopbackSubscriber({
  onEnvelope:applyEnvelope,
  onStatus() {},
});
subscriber.start();

function fitCanvas() {
  const frame = canvas.parentElement;
  const width = frame?.clientWidth || canvas.clientWidth || W;
  const scale = Math.max(1, Math.min(3, width / W));
  document.querySelector('.overlay-page')?.style.setProperty('--broadcast-scale', scale.toFixed(4));
  const nextW = Math.round(W * scale), nextH = Math.round(H * scale);
  if (canvas.width !== nextW || canvas.height !== nextH) {
    canvas.width = nextW;
    canvas.height = nextH;
  }
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const portraits = new Map();
function portraitFor(label) {
  const cached = portraits.get(label);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = 184;
  canvas.height = 184;
  const paint = canvas.getContext('2d');
  let hash = 0;
  for (const unit of label) hash = (hash * 33 + unit.codePointAt(0)) >>> 0;
  const accent = `hsl(${hash % 360} 78% 58%)`;
  const fill = paint.createLinearGradient(0, 0, 184, 184);
  fill.addColorStop(0, accent);
  fill.addColorStop(1, '#1a1030');
  paint.fillStyle = fill;
  paint.fillRect(0, 0, 184, 184);
  paint.fillStyle = '#fff6e4';
  paint.beginPath();
  paint.arc(92, 78, 26, 0, Math.PI * 2);
  paint.fill();
  paint.fillStyle = accent;
  paint.beginPath();
  paint.arc(82, 74, 4, 0, Math.PI * 2);
  paint.arc(102, 74, 4, 0, Math.PI * 2);
  paint.fill();
  paint.fillStyle = '#fff6e4';
  paint.font = '700 40px system-ui, sans-serif';
  paint.textAlign = 'center';
  paint.textBaseline = 'middle';
  paint.fillText([...label].slice(0, 2).join(''), 92, 124);
  portraits.set(label, canvas);
  return canvas;
}

function heroActor() {
  const ids = spotlightIds(scene);
  return bots[ids[0]] || null;
}

function heroLabel() {
  const actor = heroActor();
  return actor?.user || actor?.alias || 'ไอ้ส้มจี๊ด';
}

function spotlightText() {
  const current = scene.current;
  if (current?.type === 'join' && current.who) return `✦ ${current.who} JOINED ✦`;
  return scene.focusLabel;
}

function drawScene(time) {
  const scaleX = canvas.width / 1080;
  const scaleY = canvas.height / 1920;
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  const label = heroLabel();
  club.setProfileBadge(portraitFor(label));
  updateText('spotlightTag', spotlightText());
  club.draw(ctx, scene, time);
  ctx.textAlign = 'center';
  ctx.font = '700 28px system-ui';
  const shown = [...label].length > 16 ? `${[...label].slice(0, 14).join('')}…` : label;
  const width = Math.min(360, ctx.measureText(shown).width + 28);
  ctx.fillStyle = '#120c1eeb';
  ctx.beginPath();
  ctx.roundRect(540 - width / 2, 1572, width, 36, 18);
  ctx.fill();
  ctx.fillStyle = '#fff6e4';
  ctx.fillText(shown, 540, 1598);
  if (scene.current?.demo) {
    ctx.font = '800 16px system-ui';
    ctx.fillStyle = '#ff466e';
    ctx.beginPath();
    ctx.roundRect(498, 1616, 84, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText('DEMO', 540, 1633);
  }
}

function measure(element) {
  if (!element) return null;
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  return {
    x:rect.x, y:rect.y, width:rect.width, height:rect.height, bottom:rect.bottom, right:rect.right,
    fontSize:Number.parseFloat(style.fontSize),
  };
}
const paintMs = [];
let lastFrameAt = 0;
let frameDt = 0;
function drawFrame(now) {
  frameDt = lastFrameAt ? now - lastFrameAt : 0;
  lastFrameAt = now;
  fitCanvas();
  const stale = now - lastReceivedAt > 1500;
  if (stale && !staleStopped) {
    staleStopped = true;
    broadcastAudio.stop();
    subscriber.noteApplied({ audioUnlocked:false });
  }
  const base = stale && latest.state !== 'stopped'
    ? { ...latest, state:'stopped', current:null, flashes:[], focusLabel:'✦ THE FLOOR IS YOURS ✦', worldMode:'AUTOPILOT: STANDBY', subtitle:'คลับพักก่อน กด START เมื่ออยากป่วนต่อ' }
    : latest;
  const elapsed = base.state === 'running' && !stale ? Math.min((now - lastReceivedAt) / 1000, 1.4) : 0;
  scene = { ...base, sceneTime:base.sceneTime + elapsed };
  bots = scene.characters;
  document.body.classList.toggle('show-running', scene.state === 'running');
  if (stale) updateText('gameStateLabel', 'READY TO PLAY');
  const paintStart = performance.now();
  drawScene(scene.sceneTime);
  paintMs.push(performance.now() - paintStart);
  if (paintMs.length > 360) paintMs.shift();
  requestAnimationFrame(drawFrame);
}
window.NO_CHILL_OVERLAY = {
  getState:() => ({
    state:latest.state, giftCount:latest.giftCount, chaosCount:latest.chaosCount, subtitle:latest.subtitle,
    worldMode:latest.worldMode, focusLabel:latest.focusLabel, characters:latest.characters?.length || 0,
    programLocal:broadcastAudio.programLocal, audioEnabled:broadcastAudio.enabled, audioState:broadcastAudio.ac?.state || 'none',
  }),
  getLayout:() => ({
    frame:measure(document.querySelector('.overlay-frame')),
    subtitle:measure(document.getElementById('subtitle')),
    score:measure(document.getElementById('screenGiftCount')),
    stamp:measure(document.querySelector('.live-stamp')),
    spotlight:measure(document.getElementById('spotlightTag')),
    canvas:{ width:canvas.width, height:canvas.height },
  }),
  setProfileBadge:(source) => club.setProfileBadge(source),
  getTiming:() => ({
    sceneTime:scene.sceneTime,
    state:scene.state,
    current:scene.current?.type || null,
    who:scene.current?.who || null,
    focusLabel:scene.focusLabel,
    worldMode:scene.worldMode,
    giftCount:scene.giftCount,
    characters:scene.characters?.length || 0,
    camera:club.getCamera(),
    motion:club.getMotion(),
    tee:club.tee.status(),
    frameDt,
    paintMs:paintMs.slice(),
    audio:broadcastAudio.ac?.state || 'none',
    bpm:broadcastAudio.bpm,
    programLocal:broadcastAudio.programLocal,
  }),
  startCapture() {
    const video = canvas.captureStream(30);
    const track = video.getVideoTracks()[0];
    const stream = broadcastAudio.captureMix(track) || video;
    const types = ['video/webm;codecs=vp8,opus', 'video/webm;codecs=vp8', 'video/webm'];
    const mimeType = types.find((type) => MediaRecorder.isTypeSupported(type)) || '';
    const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks = [];
    rec.addEventListener('dataavailable', (event) => {
      if (event.data && event.data.size) chunks.push(event.data);
    });
    rec.start(200);
    this._rec = rec;
    this._chunks = chunks;
    return mimeType || rec.mimeType;
  },
  stopCapture() {
    const rec = this._rec;
    const chunks = this._chunks || [];
    if (!rec || rec.state === 'inactive') return Promise.resolve(0);
    return new Promise((resolve) => {
      rec.addEventListener('stop', async () => {
        const blob = new Blob(chunks, { type: rec.mimeType || 'video/webm' });
        const bytes = new Uint8Array(await blob.arrayBuffer());
        window.__webm = bytes;
        resolve(bytes.length);
      }, { once: true });
      rec.stop();
    });
  },
};
requestAnimationFrame(drawFrame);
