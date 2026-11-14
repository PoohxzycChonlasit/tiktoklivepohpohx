import { WorldDirector } from '../../public/src/world-director.mjs';
import { MockEventSource } from '../../public/src/mock-event-source.mjs';
import { createLivingClubConfig } from './autonomy-config.mjs';
import { drawViewer } from '../full-2d-isometric-club-01/avatar-renderer.mjs';
import { project, seedSceneActors } from '../full-2d-isometric-club-01/scene-geometry.mjs';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
const status = document.querySelector('#status');
const mode = document.querySelector('#render-mode');
const counter = { source: null, viewer: 'asset-registration-demo' };
const runtimeDiagnostics = [];
window.addEventListener('error', event => runtimeDiagnostics.push({ type:'error', message:String(event.message || 'runtime error') }));
window.addEventListener('unhandledrejection', event => runtimeDiagnostics.push({ type:'unhandledrejection', message:String(event.reason?.message || event.reason || 'unhandled rejection') }));
const refScale = [canvas.width / 941, canvas.height / 1672];
  const [assetManifest, environmentManifest, npcSpriteManifest, sofaPoseManifest] = await Promise.all([
  fetch('../asset-registration-02/asset-manifest.json').then(response => {
    if (!response.ok) throw new Error('registered asset manifest failed to load');
    return response.json();
  }),
  fetch('./asset-manifest.json').then(response => {
    if (!response.ok) throw new Error('empty environment manifest failed to load');
    return response.json();
  }),
  fetch('./assets/npc-art-correction-01/manifest.json').then(response => {
    if (!response.ok) throw new Error('original NPC sprite manifest failed to load');
    return response.json();
  }),
    fetch('./assets/npc-art-correction-01/sofa-pose-manifest.json').then(response => {
      if (!response.ok) throw new Error('registered Maya sofa pose failed to load');
      return response.json();
    }),
]);

const loadImage = src => new Promise((resolve, reject) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = () => reject(new Error(`Image failed to load: ${src}`));
  image.src = src;
});
const npcSprites = new Map();
for (const character of npcSpriteManifest.characters || []) {
  const frames = {};
  for (const state of ['idle', 'walk', 'dance']) {
    const metadata = character.poses?.[state];
    if (!metadata?.file || !metadata?.footAnchorPx || !metadata?.frameSizePx) {
      throw new Error(`NPC sprite metadata missing: ${character.id}/${state}`);
    }
    const url = new URL(`./assets/npc-art-correction-01/${metadata.file}`, import.meta.url);
    frames[state] = { ...metadata, image: await loadImage(url.href) };
  }
  if (npcSprites.has(character.directorActorId)) throw new Error(`Duplicate NPC art mapping for Director actor ${character.directorActorId}`);
  npcSprites.set(character.directorActorId, { ...character, frames });
}
if (npcSprites.size !== 5 || [1, 2, 3, 4, 5].some(id => !npcSprites.has(id))) {
  throw new Error('The preview requires original sprite art for Director NPC IDs 1–5');
}
const sofaCharacter = npcSprites.get(sofaPoseManifest.directorActorId);
if (!sofaCharacter || sofaPoseManifest.character !== sofaCharacter.name) throw new Error('The registered sofa pose must map to the approved Maya Director actor');
sofaCharacter.frames.sofa = {
  ...sofaPoseManifest,
  image:await loadImage(new URL(`./assets/npc-art-correction-01/${sofaPoseManifest.file}`, import.meta.url)),
};
const environmentAsset = id => environmentManifest.assets.find(asset => asset.id === id);
const envImages = new Map();
for (const id of ['floor', 'architecture', 'vegetation', 'entrance']) {
  const asset = environmentAsset(id);
  envImages.set(id, { meta: asset, image: await loadImage(`./${asset.file}`) });
}

const registrationAssets = new Map();
for (const file of Object.keys(assetManifest.alphaAudit)) {
  registrationAssets.set(file, await loadImage(new URL(`../asset-registration-02/assets/${file}`, import.meta.url)));
}
const bodySheet = await loadImage(new URL('../full-2d-isometric-club-01/assets/body-sheet-bar-v2.png?v=sofa-seated-sprite-cleanup-02', import.meta.url));
const fallbackSheet = await loadImage(new URL('../full-2d-isometric-club-01/assets/character-sheet.png', import.meta.url));
const samplePortrait = await loadImage(new URL('../full-2d-isometric-club-01/assets/mock-portrait-v1.png', import.meta.url));

const bar = assetManifest.objects.bar;
const sofa = assetManifest.objects.vipSofa;
const images = {
  vipBase: await loadImage(new URL('../asset-registration-02/assets/vip-layer-registered-base.png', import.meta.url)),
  sofaBack: registrationAssets.get('vip-sofa-back-seat.png'),
  sofaFront: registrationAssets.get('vip-sofa-foreground-occluder.png'),
  barShelves: registrationAssets.get('bar-shelves.png'),
  barTop: registrationAssets.get('bar-counter-top.png'),
  barFront: registrationAssets.get('bar-fascia.png'),
  barStools: bar.subLayers.find(layer => layer.id === 'independent-stools').instances.map(instance => ({
    ...instance,
    image: registrationAssets.get(instance.file.split('/').at(-1)),
    rect: assetManifest.objects.bar.subLayers.find(layer => layer.id === 'independent-stools')?.sourceSizePx,
  })),
};

// This is the existing director with a scene-local layout registered to the
// approved bar art. Identity, event processing, routing, occupancy and action
// state remain entirely inside this one WorldDirector instance.
const livingConfig = createLivingClubConfig(bar, sofa);
const director = new WorldDirector({ barLayout: livingConfig.layout, sofaLayout: livingConfig.sofaLayout });
seedSceneActors(director);
director.configureAutonomy(livingConfig);
const eventSource = new MockEventSource();
eventSource.subscribe(({ event, error }) => {
  if (event) director.ingest(event);
  if (error) director.rejectInvalid(error);
});
director.start();
eventSource.start();

let eventSequence = 0;
let activeMode = 'live';
let nextBarTimer = 0;
let nextVipTimer = 0;
const actorTransitions = new Map();
const frameIntervals = [];
const motionTrace = [];
const stateTransitions = [];
const previousActorStates = new Map();
let lastFrame = 0;
let sampleClock = 0;
let latestReport = null;

function mockComment(text) {
  eventSequence += 1;
  return eventSource.emit({
    type: 'chat',
    eventId: `registration-02:${eventSequence}`,
    timestampMs: Date.now(),
    viewer: {
      providerUserId: counter.viewer,
      displayName: 'Demo Viewer',
      avatarRef: 'assets/mock-portrait-v1.png',
    },
    text,
  });
}

function emitJoinThenBar() {
  window.clearTimeout(nextBarTimer);
  const join = mockComment('JOIN');
  nextBarTimer = window.setTimeout(() => mockComment('BAR'), 750);
  return join;
}

function emitJoinThenVip() {
  window.clearTimeout(nextVipTimer);
  const join = mockComment('JOIN');
  nextVipTimer = window.setTimeout(() => mockComment('vip'), 750);
  return join;
}

document.querySelector('#join').addEventListener('click', () => mockComment('JOIN'));
document.querySelector('#bar').addEventListener('click', () => mockComment('BAR'));
document.querySelector('#vip').addEventListener('click', () => mockComment('vip'));
document.querySelector('#replay').addEventListener('click', emitJoinThenBar);
document.querySelector('#replay-vip').addEventListener('click', emitJoinThenVip);
mode.addEventListener('change', () => { activeMode = mode.value; });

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
  const sourceX0 = band.sourceX[0], sourceX1 = band.sourceX[1];
  const screenX0 = origin[0] + sourceX0 * scale[0];
  const screenX1 = origin[0] + sourceX1 * scale[0];
  ctx.save();
  ctx.beginPath();
  ctx.rect(screenX0, 0, screenX1 - screenX0, canvas.height);
  ctx.clip();
  drawRegisteredFull(image, origin, scale);
  ctx.restore();
}

function drawBarStool(instance) {
  const [w, h] = instance.rect || [80, 158];
  const origin = bar.render.originScreenPx;
  const scale = bar.render.sourceScale;
  const srcRect = instance.sourceRectPx;
  ctx.drawImage(instance.image,
    origin[0] + srcRect[0] * scale[0], origin[1] + srcRect[1] * scale[1],
    w * scale[0], h * scale[1]);
}

function drawFloorAndShell() {
  drawReferenceLayer('floor');
  drawReferenceLayer('architecture');
  // The top-left VIP lounge is replaced with its transparent depth planes.
  drawReferenceLayer('vip', images.vipBase);
  const [vipX, vipY] = sofa.renderOriginReferencePx || [0, 510];
  ctx.save();
  ctx.scale(refScale[0], refScale[1]);
  ctx.drawImage(images.sofaBack, vipX, vipY);
  // Compose the complete sofa behind actors. Reapply only its low foreground
  // edge at actor depth so the seated torso remains visible.
  ctx.drawImage(images.sofaFront, vipX, vipY);
  ctx.restore();
  // Shelves and counter surface are behind the director actor. The front
  // fascia and stools enter the same depth ordering as the actor below.
  drawRegisteredFull(images.barShelves, bar.render.originScreenPx, bar.render.sourceScale);
  drawRegisteredFull(images.barTop, bar.render.originScreenPx, bar.render.sourceScale);
  drawReferenceLayer('vegetation');
}

function portraitFor(actor) {
  return actor?.avatarRef === 'assets/mock-portrait-v1.png' ? samplePortrait : null;
}

function sofaCushionPoint() {
  const contact = sofa.seatedPose?.cushionContactSourcePx;
  if (!Array.isArray(contact) || contact.length !== 2) throw new Error('VIP sofa is missing its registered cushion contact point');
  const [originX, originY] = sofa.renderOriginReferencePx || [0, 510];
  return { x:(originX + contact[0]) * refScale[0], y:(originY + contact[1]) * refScale[1] };
}

function makeActorRenderItem(actor, screenPoint, now, label = 'director-actor') {
  const isSeated = actor.action?.objectId === 'vip-sofa' && actor.action.state === 'sitting';
  const registeredSofaPoint = actor.action?.objectId === 'vip-sofa' && ['sitting','standing'].includes(actor.action.state)
    ? sofaCushionPoint()
    : screenPoint;
  return {
    kind: 'actor',
    depth: screenPoint.y,
    draw() {
      if (!isSeated) {
        ctx.save();
        ctx.globalAlpha = 0.24;
        ctx.fillStyle = '#08020f';
        ctx.beginPath();
        ctx.ellipse(screenPoint.x, screenPoint.y, 30, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      drawViewer(ctx, actor, screenPoint, now, {
        bodies: bodySheet,
        portrait: portraitFor(actor),
        fallback: fallbackSheet,
      }, actorTransitions, registeredSofaPoint);
    },
    label,
  };
}

function drawAutonomousSprite(actor, screenPoint) {
  const character = npcSprites.get(actor.id);
  if (!character) throw new Error(`No original NPC art registered for Director actor ${actor.id}`);
  const state = actor.action?.objectId === 'vip-sofa' && actor.action.state === 'sitting' && character.frames.sofa
    ? 'sofa'
    : actor.autonomy?.state === 'navigating'
    ? 'walk'
    : actor.autonomy?.state === 'dancing' ? 'dance' : 'idle';
  const frame = character.frames[state];
  const { width, height } = frame.frameSizePx;
  const scale = npcSpriteManifest.renderHeightPx / height;
  ctx.drawImage(
    frame.image,
    screenPoint.x - frame.footAnchorPx.x * scale,
    screenPoint.y - frame.footAnchorPx.y * scale,
    width * scale,
    height * scale,
  );
}

function makeAutonomousRenderItem(actor, screenPoint) {
  const autonomy = actor.autonomy;
  return {
    kind:'autonomous-actor',
    actorId:actor.id,
    depth:screenPoint.y,
    draw() {
      ctx.save();
      ctx.globalAlpha = 0.24;
      ctx.fillStyle = '#08020f';
      ctx.beginPath();
      ctx.ellipse(screenPoint.x, screenPoint.y + 6, 30, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawAutonomousSprite(actor, screenPoint);
    },
  };
}

function renderModeActor(state, now) {
  const viewer = state.characters.find(character => character.user === 'Demo Viewer');
  if (activeMode === 'bar-back') {
    return { viewer, fixture: true, actor: viewer && { ...viewer, action: { state: 'idle' }, position: { x: 7, y: 0 } } };
  }
  if (activeMode === 'bar-front') {
    return { viewer, fixture: true, actor: viewer && {
      ...viewer,
      action: { state: 'idle' },
      // A read-only render point inside the fascia's projected span shows
      // foreground ordering without moving the director-owned viewer.
      position: { x: 12, y: 3 },
    } };
  }
  return { viewer, fixture: false, actor: viewer };
}

function renderDepthItems(state, now) {
  const selection = renderModeActor(state, now);
  const items = [];
  if (!selection.fixture) {
    for (const actor of state.characters.filter(character => character.autonomy)) {
      items.push(makeAutonomousRenderItem(actor, project(actor.position.x, actor.position.y)));
    }
  }
  if (selection.actor) items.push(makeActorRenderItem(selection.actor, project(selection.actor.position.x, selection.actor.position.y), now));
  for (const band of bar.counterSurfaceDepthBands) items.push({ kind: 'bar-top', depth: band.depthScreenY, band, draw: () => drawRegisteredBand(images.barTop, bar.render.originScreenPx, bar.render.sourceScale, band) });
  for (const band of bar.fasciaDepthBands) items.push({ kind: 'bar-front', depth: band.depthScreenY, band, draw: () => drawRegisteredBand(images.barFront, bar.render.originScreenPx, bar.render.sourceScale, band) });
  for (const stool of images.barStools) items.push({ kind: 'bar-stool', depth: stool.screenPx[1], stool, draw: () => drawBarStool(stool) });
  const [vipX, vipY] = sofa.renderOriginReferencePx || [0, 510];
  const [sofaWidth, sofaHeight] = sofa.sourceSizePx;
  const frontStartY = sofa.seatedPose?.foregroundOcclusionStartSourceY ?? sofaHeight;
  const frontHeight = Math.max(0, sofaHeight - frontStartY);
  const sofaFrontDepth = (vipY + frontStartY) * refScale[1];
  items.push({ kind: 'sofa-front', depth: sofaFrontDepth, draw: () => {
    ctx.save(); ctx.scale(refScale[0], refScale[1]);
    ctx.drawImage(images.sofaFront, 0, frontStartY, sofaWidth, frontHeight, vipX, vipY + frontStartY, sofaWidth, frontHeight);
    ctx.restore();
  }});
  items.sort((a, b) => a.depth - b.depth || a.kind.localeCompare(b.kind) || (a.actorId ?? -1) - (b.actorId ?? -1));
  for (const item of items) item.draw();
  return { ...selection, items: items.map(item => ({ kind: item.kind, actorId:item.actorId ?? null, depth: item.depth })) };
}

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  return sorted[Math.floor((sorted.length - 1) * p)];
}

function updateStatus(state, selection) {
  const viewer = selection.viewer;
  const npcs = state.characters.filter(character => character.autonomy);
  const activityCounts = npcs.reduce((counts, actor) => {
    counts[actor.autonomy.state] = (counts[actor.autonomy.state] || 0) + 1;
    return counts;
  }, {});
  if (!viewer) {
    status.textContent = `Zero viewers · ${npcs.length} Director-owned NPCs · idle ${activityCounts.idle || 0} · walking ${activityCounts.navigating || 0} · dancing ${activityCounts.dancing || 0} · bar free`;
    return;
  }
  const sameIdentity = state.characters.filter(character => character.user === 'Demo Viewer');
  const screen = project(viewer.position.x, viewer.position.y);
  status.textContent = selection.fixture
    ? `READ-ONLY ${activeMode} fixture · director actor ${viewer.id} · director position (${viewer.position.x.toFixed(2)}, ${viewer.position.y.toFixed(2)}) · ${viewer.action?.state || 'idle'} · bar ${state.bar.occupantId === null ? 'free' : 'reserved'}`
    : `Demo Viewer · actor ${viewer.id} · ${viewer.action?.state || 'idle'} · world (${viewer.position.x.toFixed(2)}, ${viewer.position.y.toFixed(2)}) · screen (${screen.x.toFixed(0)}, ${screen.y.toFixed(0)}) · bar ${state.bar.occupantId === null ? 'free' : 'reserved'} · avatar ${portraitFor(viewer) ? 'photo' : 'fallback'} · matching actors ${sameIdentity.length} · ${npcs.length} autonomous NPCs`;
}

function drawFixtureBadge() {
  if (activeMode === 'live') return;
  const label = activeMode === 'bar-back'
    ? 'BAR REAR DEPTH · READ-ONLY FIXTURE'
    : 'BAR FRONT DEPTH · READ-ONLY FIXTURE';
  ctx.save();
  ctx.font = 'bold 22px system-ui';
  const width = ctx.measureText(label).width + 32;
  ctx.fillStyle = 'rgba(16,7,27,.88)';
  ctx.strokeStyle = '#ffcb47';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect((canvas.width - width) / 2, 26, width, 42, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe7b4'; ctx.textAlign = 'center'; ctx.fillText(label, canvas.width / 2, 54);
  ctx.restore();
}

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = name; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const preparedCaptures = new Map();

function captureScene(width, height, button) {
  const prepared = preparedCaptures.get(width);
  if (prepared?.blob) {
    download(prepared.blob, `sims-sofa-interaction-01-${width}x${height}.png`);
    preparedCaptures.delete(width);
    button.textContent = `Capture scene · ${width}×${height}`;
    return;
  }
  if (prepared?.preparing) return;

  const capture = document.createElement('canvas');
  capture.width = width; capture.height = height;
  const captureContext = capture.getContext('2d');
  captureContext.imageSmoothingEnabled = true;
  captureContext.imageSmoothingQuality = 'high';
  captureContext.drawImage(canvas, 0, 0, width, height);
  preparedCaptures.set(width, { preparing: true });
  button.disabled = true;
  button.textContent = `Preparing capture · ${width}×${height}…`;
  capture.toBlob((blob) => {
    if (!blob) {
      preparedCaptures.delete(width);
      button.disabled = false;
      button.textContent = `Capture scene · ${width}×${height}`;
      return;
    }
    preparedCaptures.set(width, { blob });
    button.disabled = false;
    button.textContent = `Download capture · ${width}×${height}`;
  }, 'image/png');
}

document.querySelector('#export-capture').addEventListener('click', (event) => captureScene(1080, 1920, event.currentTarget));
document.querySelector('#export-capture-360').addEventListener('click', (event) => captureScene(360, 640, event.currentTarget));

document.querySelector('#export-trace').addEventListener('click', () => {
  const contents = JSON.stringify({
    mission: 'SIMS-SOFA-INTERACTION-01',
    captureViewport: { width: window.innerWidth, height: window.innerHeight, devicePixelRatio: window.devicePixelRatio },
    report: latestReport,
    motionTrace,
    stateTransitions,
  }, null, 2);
  download(new Blob([contents], { type: 'application/json' }), 'sims-sofa-interaction-01-motion-trace.json');
});

function frame(now) {
  const interval = lastFrame ? now - lastFrame : 0;
  const dt = Math.min(0.1, interval / 1000);
  lastFrame = now;
  director.advance(dt);
  const state = director.project();
  ctx.fillStyle = '#12091b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawFloorAndShell();
  const render = renderDepthItems(state, state.sceneTime);
  drawFixtureBadge();
  drawReferenceLayer('entrance');
  updateStatus(state, render);

  if (interval > 0) frameIntervals.push(interval);
  if (frameIntervals.length > 1200) frameIntervals.shift();
  sampleClock += dt;
  if (sampleClock >= 0.1) {
    sampleClock = 0;
    const actors = state.characters.filter(character => character.autonomy || character.user);
    const projectedActors = actors.map(actor => {
      const screen = project(actor.position.x, actor.position.y);
      const actorState = actor.autonomy?.state || actor.action?.state || 'idle';
      const previous = previousActorStates.get(actor.id);
      if (previous && previous.state !== actorState) {
        stateTransitions.push({
          sceneTime:Number(state.sceneTime.toFixed(3)), actorId:actor.id,
          from:previous.state, to:actorState,
          world:{ x:Number(actor.position.x.toFixed(3)), y:Number(actor.position.y.toFixed(3)) },
          activityId:actor.autonomy?.activityId || null,
          actionObjectId:actor.action?.objectId || null,
          actionPhase:actor.action?.phase || null,
        });
        if (stateTransitions.length > 1200) stateTransitions.shift();
      }
      previousActorStates.set(actor.id, { state:actorState });
      return {
        actorId:actor.id,
        identity:actor.user ? 'viewer' : 'autonomous-npc',
        world:{ x:Number(actor.position.x.toFixed(3)), y:Number(actor.position.y.toFixed(3)) },
        screenPx:{ x:Number(screen.x.toFixed(1)), y:Number(screen.y.toFixed(1)) },
        state:actorState,
        activityId:actor.autonomy?.activityId || null,
        destination:actor.autonomy?.destination || null,
        action:actor.action?.state || null,
        actionObjectId:actor.action?.objectId || null,
        actionPhase:actor.action?.phase || null,
      };
    });
    if (actors.length) {
      motionTrace.push({
        sceneTime:Number(state.sceneTime.toFixed(3)),
        zeroViewers:!actors.some(actor => actor.user),
        actors:projectedActors,
        barOccupantId:state.bar.occupantId,
        sofaOccupantId:state.sofa?.occupantId ?? null,
      });
      if (motionTrace.length > 2400) motionTrace.shift();
    }
  }
  const sorted = [...frameIntervals].sort((a, b) => a - b);
  latestReport = {
    state: director.state,
    sceneTime:Number(state.sceneTime.toFixed(2)),
    viewer: state.characters.find(character => character.user === 'Demo Viewer') || null,
    autonomousActors:state.characters.filter(character => character.autonomy).map(actor => ({
      id:actor.id, state:actor.autonomy.state, activityId:actor.autonomy.activityId,
      position:{ ...actor.position }, destination:actor.autonomy.destination ? { ...actor.autonomy.destination } : null,
      action:actor.action ? { objectId:actor.action.objectId || null, state:actor.action.state, phase:actor.action.phase || null } : null,
    })),
    bar: state.bar,
    sofa: state.sofa,
    depthOrder:render.items?.filter(item => item.kind.includes('actor') || item.kind === 'bar-front' || item.kind === 'bar-stool') || [],
    barFrontOcclusion:state.characters.some(character => character.user && character.action?.state === 'resumed')
      ? (project(state.characters.find(character => character.user)?.position.x || 0, state.characters.find(character => character.user)?.position.y || 0).y
        > Math.max(...bar.fasciaDepthBands.map(band => band.depthScreenY)) ? 'viewer foreground of fascia' : 'fascia foreground of viewer')
      : null,
    frameIntervalMs: {
      p50: Number(percentile(sorted, 0.5).toFixed(2)),
      p95: Number(percentile(sorted, 0.95).toFixed(2)),
      p99: Number(percentile(sorted, 0.99).toFixed(2)),
      n: sorted.length,
    },
    mode: activeMode,
    motionSamples: motionTrace.length,
    transitionSamples:stateTransitions.length,
    zeroViewerSamples:motionTrace.filter(sample => sample.zeroViewers).length,
    runtimeDiagnostics:runtimeDiagnostics.slice(-20),
  };
  document.querySelector('#metrics').textContent = `Director time ${latestReport.sceneTime.toFixed(1)}s · frame interval ms: p50 ${latestReport.frameIntervalMs.p50} / p95 ${latestReport.frameIntervalMs.p95} / p99 ${latestReport.frameIntervalMs.p99} (n=${sorted.length})`;
  requestAnimationFrame(frame);
}

const previewApi = Object.freeze({
  replay: emitJoinThenBar,
  replayVip: emitJoinThenVip,
  join: () => mockComment('JOIN'),
  bar: () => mockComment('BAR'),
  vip: () => mockComment('vip'),
  setMode: value => { mode.value = value; activeMode = value; },
  report: () => ({ ...latestReport, motionTrace: motionTrace.slice(), stateTransitions:stateTransitions.slice() }),
  manifest: assetManifest,
});
window.__livingClub = previewApi;
window.__assetRegistration02 = previewApi;

console.info('[sims-sofa-interaction-01] preview ready', {
  director: 'existing WorldDirector',
  autonomousActors:livingConfig.actors.map(actor => actor.id),
  approach: bar.approach,
  sofaSeat: sofa.seatAnchor,
  sofaSmartObject:livingConfig.sofaLayout,
  objectLayers: 10 + 4,
});
requestAnimationFrame(frame);
