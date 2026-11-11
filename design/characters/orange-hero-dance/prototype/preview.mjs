import { MockEventSource } from '../../../../public/src/mock-event-source.mjs';
import { WorldDirector } from '../../../../public/src/world-director.mjs';

const VIEW_W = 1080;
const VIEW_H = 1920;
const BPM = 120;
const FRAMES = [
  { id: '01-rest', src: '../frames/frame-01.png', hole: { cx: 603, cy: 1024, r: 92 } },
  { id: '02-wave-low', src: '../frames/frame-02.png', hole: { cx: 563, cy: 1012, r: 92 } },
  { id: '03-wave-mid', src: '../frames/frame-03.png', hole: { cx: 551, cy: 946, r: 92 } },
  { id: '04-wave-high', src: '../frames/frame-04.png', hole: { cx: 562, cy: 958, r: 92 } },
  { id: '05-groove', src: '../frames/frame-05.png', hole: { cx: 531, cy: 953, r: 92 } },
  { id: '06-shoulders', src: '../frames/frame-06.png', hole: { cx: 606, cy: 1004, r: 93 } },
  { id: '07-cheer', src: '../frames/frame-07.png', hole: { cx: 605, cy: 1001, r: 93 } },
  { id: '08-arms-high', src: '../frames/frame-08.png', hole: { cx: 605, cy: 1007, r: 94 } },
  { id: '09-arms-out', src: '../frames/frame-09.png', hole: { cx: 599, cy: 925, r: 93 } },
  { id: '10-hop', src: '../frames/frame-10.png', hole: { cx: 579, cy: 853, r: 92 } },
  { id: '11-jump', src: '../frames/frame-11.png', hole: { cx: 578, cy: 802, r: 92 } },
  { id: '12-arms-in', src: '../frames/frame-12.png', hole: { cx: 605, cy: 1003, r: 92 } },
];
// Planted poses only, in an order where each neighbor already overlaps the next.
// Jump, hop, cheer, and the lifted-foot groove stay out of this loop.
const GROOVE = [
  FRAMES[0],
  FRAMES[11],
  FRAMES[1],
  FRAMES[2],
  FRAMES[3],
  FRAMES[2],
  FRAMES[1],
  FRAMES[11],
];
const CLUB = { scale: 1, x: 540, y: 980 };
const SOLO_SCALE = 1.85;
const FOOT_Y = 1560;
const DRAW_H = 980;

const clubRoot = new URL('../../../../public/assets/club/', import.meta.url);
const PLATES = [
  { id: 'backdrop', src: 'backdrop.png', x: 0, y: 0, w: 1080, h: 1920 },
  { id: 'beams', src: 'beams.png', x: 150, y: 0, w: 780, h: 1080, blend: 'screen', alpha: 0.55 },
  { id: 'stage', src: 'stage.png', x: 90, y: 900, w: 900, h: 540 },
  { id: 'disco', src: 'disco.png', x: 400, y: 168, w: 280, h: 370 },
];

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`asset failed: ${url}`));
    image.src = url;
  });
}

function paintPortrait(label, accent) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const fill = ctx.createLinearGradient(0, 0, 256, 256);
  fill.addColorStop(0, accent);
  fill.addColorStop(1, '#1a1030');
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#fff6e4';
  ctx.beginPath();
  ctx.arc(128, 108, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(112, 100, 6, 0, Math.PI * 2);
  ctx.arc(144, 100, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6e4';
  ctx.font = '700 42px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 128, 210);
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText('DEMO', 128, 242);
  return canvas;
}

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * p) - 1));
  return sorted[index];
}

export function mountPreview(canvas, variant = 'a') {
  const loopSeconds = variant === 'b' ? 4 : 2;
  const ctx = canvas.getContext('2d');
  const director = new WorldDirector({ random: () => 0.2 });
  const source = new MockEventSource();
  source.start();
  source.subscribe(({ event, error }) => {
    if (error) director.rejectInvalid(error);
    else director.ingest(event);
  });
  const portraits = {
    floor: paintPortrait('ส้ม', '#ff7a18'),
    guest: paintPortrait('มิ้น', '#ff4f8b'),
  };
  let portrait = portraits.floor;
  let portraitName = 'floor';
  const images = new Map();
  const plates = new Map();
  const samples = [];
  const log = [];
  const poseLog = [];
  let ready = false;
  let failed = '';
  let last = 0;
  let camera = { scale: 1, x: CLUB.x, y: CLUB.y };
  let soloSeen = false;
  let soloEnded = false;
  let joinSent = false;
  let soloSent = false;
  let recorder = null;
  let videoReady = false;
  let videoError = '';
  let videoBlob = null;
  let videoParts = [];

  function note(text) {
    log.push({ t: director.sceneTime, text });
  }

  function phaseOf(current) {
    if (!ready) return 'boot';
    if (current?.type === 'solo') return 'solo';
    if (soloEnded) return 'return';
    if (current?.type === 'join') return 'join';
    if (joinSent && !soloSent) return 'after-join';
    return 'groove';
  }

  function poseAt(sceneTime) {
    const loopU = ((sceneTime % loopSeconds) + loopSeconds) % loopSeconds / loopSeconds;
    const index = Math.min(GROOVE.length - 1, Math.floor(loopU * GROOVE.length));
    return { index, loopU };
  }

  function motionAt(sceneTime) {
    const beats = sceneTime * (BPM / 60);
    const beatPhase = ((beats % 1) + 1) % 1;
    const pulse = Math.sin(beatPhase * Math.PI);
    const eased = pulse * pulse * (3 - 2 * pulse);
    return {
      sway: Math.sin(beats * Math.PI) * 0.045,
      squash: 0.02 * eased,
    };
  }

  function drawWorld(scene, time) {
    const current = scene.current;
    const solo = current?.type === 'solo';
    const { index, loopU } = poseAt(scene.sceneTime);
    const pose = GROOVE[index];
    const poseId = pose.id;
    const sprite = images.get(poseId);
    const { sway, squash } = motionAt(scene.sceneTime);
    const scaleS = DRAW_H / 1500;
    const target = solo
      ? { scale: SOLO_SCALE, x: 540, y: FOOT_Y + (FRAMES[0].hole.cy - 1360) * scaleS }
      : CLUB;
    const glide = 1 - Math.exp(-6 * Math.min(0.05, time));
    camera = {
      scale: camera.scale + (target.scale - camera.scale) * glide,
      x: camera.x + (target.x - camera.x) * glide,
      y: camera.y + (target.y - camera.y) * glide,
    };
    ctx.setTransform(
      camera.scale, 0, 0, camera.scale,
      VIEW_W / 2 - camera.x * camera.scale,
      VIEW_H / 2 - camera.y * camera.scale,
    );
    ctx.fillStyle = '#07060f';
    ctx.fillRect(-200, -200, VIEW_W + 400, VIEW_H + 400);
    for (const plate of PLATES) {
      const image = plates.get(plate.id);
      if (!image) continue;
      ctx.save();
      if (plate.id === 'disco') {
        const swayBall = Math.sin(scene.sceneTime * 0.8) * 0.06;
        ctx.translate(plate.x + plate.w / 2, plate.y + plate.h * 0.62);
        ctx.rotate(swayBall);
        ctx.drawImage(image, -plate.w / 2, -plate.h * 0.28, plate.w, plate.h * 0.84);
      } else {
        if (plate.blend) ctx.globalCompositeOperation = plate.blend;
        ctx.globalAlpha = plate.alpha ?? 1;
        ctx.drawImage(image, plate.x, plate.y, plate.w, plate.h);
      }
      ctx.restore();
    }
    ctx.save();
    ctx.translate(540, FOOT_Y);
    ctx.rotate(sway);
    ctx.scale(1 + squash, 1 - squash * 0.75);
    ctx.beginPath();
    ctx.arc((pose.hole.cx - 600) * scaleS, (pose.hole.cy - 1360) * scaleS, pose.hole.r * scaleS, 0, Math.PI * 2);
    ctx.save();
    ctx.clip();
    ctx.drawImage(
      portrait,
      (pose.hole.cx - pose.hole.r - 600) * scaleS,
      (pose.hole.cy - pose.hole.r - 1360) * scaleS,
      pose.hole.r * 2 * scaleS,
      pose.hole.r * 2 * scaleS,
    );
    ctx.restore();
    if (sprite) ctx.drawImage(sprite, -600 * scaleS, -1360 * scaleS, 1200 * scaleS, 1500 * scaleS);
    ctx.restore();

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#ff466e';
    ctx.fillRect(0, 0, VIEW_W, 64);
    ctx.fillStyle = '#fff';
    ctx.font = '800 28px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('PROTOTYPE ONLY', 28, 42);
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${variant.toUpperCase()} · ${loopSeconds}s grounded · 120 BPM`, VIEW_W - 28, 40);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff6e4';
    ctx.font = '700 26px system-ui, sans-serif';
    const focus = scene.focusLabel || '';
    ctx.fillText(focus, VIEW_W / 2, 120);
    const mode = solo ? 'SOLO CLOSE' : 'CLUB WIDE';
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.fillStyle = '#ffd56a';
    ctx.fillText(`${mode}  ·  ${poseId}  ·  ${scene.worldMode}`, VIEW_W / 2, VIEW_H - 48);
    if (!poseLog.length || poseLog[poseLog.length - 1].pose !== poseId) {
      poseLog.push({
        t: Number(scene.sceneTime.toFixed(3)),
        pose: poseId,
        index,
        loopU: Number(loopU.toFixed(3)),
        sway: Number(sway.toFixed(4)),
        squash: Number(squash.toFixed(4)),
      });
      if (poseLog.length > 80) poseLog.shift();
    }
    return {
      poseId,
      index,
      mode,
      loopU: Number(loopU.toFixed(3)),
      sway: Number(sway.toFixed(4)),
      squash: Number(squash.toFixed(4)),
    };
  }

  function snapshot(extra) {
    const scene = director.projectStage();
    const sorted = samples.slice().sort((a, b) => a - b);
    return {
      ready,
      failed,
      variant,
      loopSeconds,
      phase: phaseOf(scene.current),
      pose: extra?.poseId || '',
      loopU: extra?.loopU ?? 0,
      sway: extra?.sway ?? 0,
      squash: extra?.squash ?? 0,
      camera: extra?.mode || '',
      cameraScale: Number(camera.scale.toFixed(3)),
      worldMode: scene.worldMode,
      focusLabel: scene.focusLabel,
      current: scene.current?.type || '',
      demo: Boolean(scene.current?.demo),
      portrait: portraitName,
      sceneTime: Number(scene.sceneTime.toFixed(3)),
      giftCount: scene.giftCount,
      characters: scene.characters.length,
      frameMs: {
        n: samples.length,
        p50: Number(percentile(sorted, 0.5).toFixed(2)),
        p95: Number(percentile(sorted, 0.95).toFixed(2)),
        max: Number((sorted[sorted.length - 1] || 0).toFixed(2)),
      },
      log,
      poseLog,
      videoReady,
      videoError,
      videoPartCount: videoParts.length,
      videoPart(index) { return videoParts[index] || ''; },
    };
  }

  function frame(now) {
    const rawMs = last ? now - last : 0;
    last = now;
    if (rawMs > 0 && rawMs < 500) {
      samples.push(rawMs);
      if (samples.length > 360) samples.shift();
      director.advance(Math.min(0.05, rawMs / 1000));
    }
    const scene = director.projectStage();
    if (!joinSent && scene.sceneTime >= 2.2) {
      joinSent = true;
      source.emitChat('JOIN', 'คุณมิ้นท์');
      portrait = portraits.guest;
      portraitName = 'guest';
      note('mock JOIN คุณมิ้นท์');
    }
    if (!soloSent && scene.sceneTime >= 4.6) {
      soloSent = true;
      source.emitGift('solo', 'คุณมิ้นท์');
      note('mock Gift solo');
    }
    if (scene.current?.type === 'solo') soloSeen = true;
    if (soloSeen && scene.current?.type !== 'solo') soloEnded = true;
    const drawn = drawWorld(scene, rawMs > 0 ? Math.min(0.05, rawMs / 1000) : 0.016);
    const state = snapshot(drawn);
    window.PREVIEW = {
      ...state,
      async videoBase64() {
        if (!videoBlob) return '';
        const data = await videoBlob.arrayBuffer();
        let binary = '';
        const bytes = new Uint8Array(data);
        const chunk = 0x8000;
        for (let i = 0; i < bytes.length; i += chunk) {
          binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
        }
        return btoa(binary);
      },
    };
    if (recorder && recorder.state === 'recording' && scene.sceneTime >= 14.5) recorder.stop();
    if (scene.sceneTime < 15.2) requestAnimationFrame(frame);
  }

  const boot = (async () => {
    const poseJobs = GROOVE.filter((pose, poseIndex) => GROOVE.findIndex((item) => item.id === pose.id) === poseIndex)
      .map(async (pose) => {
        images.set(pose.id, await loadImage(new URL(pose.src, import.meta.url).href));
      });
    const plateJobs = PLATES.map(async (plate) => {
      plates.set(plate.id, await loadImage(new URL(plate.src, clubRoot).href));
    });
    await Promise.all([...poseJobs, ...plateJobs]);
    director.start();
    director.nextWorldAt = 80;
    director.nextSubtitleAt = 80;
    ready = true;
    note('director started, world events deferred for this timed proof');
    try {
      const stream = canvas.captureStream(30);
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp8')
        ? 'video/webm;codecs=vp8'
        : 'video/webm';
      recorder = new MediaRecorder(stream, { mimeType: mime });
      const chunks = [];
      recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      recorder.onstop = async () => {
        videoBlob = new Blob(chunks, { type: recorder.mimeType || 'video/webm' });
        const bytes = new Uint8Array(await videoBlob.arrayBuffer());
        const size = 24000;
        const parts = [];
        for (let i = 0; i < bytes.length; i += size) {
          const slice = bytes.subarray(i, Math.min(bytes.length, i + size));
          let binary = '';
          for (let j = 0; j < slice.length; j += 1) binary += String.fromCharCode(slice[j]);
          parts.push(btoa(binary));
        }
        videoParts = parts;
        videoReady = true;
      };
      recorder.start(200);
    } catch (error) {
      videoError = String(error?.message || error);
    }
    requestAnimationFrame(frame);
  })().catch((error) => {
    failed = String(error?.message || error);
    window.PREVIEW = snapshot();
  });

  return { boot };
}
