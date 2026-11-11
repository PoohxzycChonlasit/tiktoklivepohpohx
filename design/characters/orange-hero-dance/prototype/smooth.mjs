import { MockEventSource } from '../../../../public/src/mock-event-source.mjs';
import { WorldDirector } from '../../../../public/src/world-director.mjs';

const VIEW_W = 1080;
const VIEW_H = 1920;
const BPM = 120;
const LOOP = 4;
const HOLE = { cx: 603, cy: 1024, r: 92 };
const CLUB = { scale: 1, x: 540, y: 980 };
const SOLO_SCALE = 1.85;
const FOOT_Y = 1560;
const DRAW_H = 980;
const LEAD_DEG = 22;
const FOLLOW_DEG = 10;
const PIVOT_L = { x: 352, y: 872 };
const PIVOT_R = { x: 848, y: 872 };

const clubRoot = new URL('../../../../public/assets/club/', import.meta.url);
const PLATES = [
  { id: 'backdrop', src: 'backdrop.png', x: 0, y: 0, w: 1080, h: 1920 },
  { id: 'beams', src: 'beams.png', x: 150, y: 0, w: 780, h: 1080, blend: 'screen', alpha: 0.55 },
  { id: 'stage', src: 'stage.png', x: 90, y: 900, w: 900, h: 540 },
  { id: 'disco', src: 'disco.png', x: 400, y: 168, w: 280, h: 370 },
];

function loadImage(url, attempt = 0) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => {
      if (attempt >= 4) reject(new Error(`asset failed: ${url}`));
      else setTimeout(() => resolve(loadImage(url, attempt + 1)), 80 * (attempt + 1));
    };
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

function sleeveSeam() {
  const seam = new Int16Array(1500);
  const ys = [800, 860, 920, 980, 1040, 1100, 1160];
  const xs = [390, 355, 350, 348, 338, 328, 320];
  seam.fill(360);
  for (let i = 0; i < ys.length - 1; i += 1) {
    for (let y = ys[i]; y < ys[i + 1] && y < 1500; y += 1) {
      const t = (y - ys[i]) / (ys[i + 1] - ys[i]);
      seam[y] = (xs[i] + (xs[i + 1] - xs[i]) * t) | 0;
    }
  }
  return seam;
}

function weightAt(dist) {
  if (dist <= 36) return 0;
  if (dist >= 168) return 1;
  const t = (dist - 36) / 132;
  return t * t * (3 - 2 * t);
}

function buildSleeve(pixels, pivot, side) {
  const seam = sleeveSeam();
  const idx = [];
  const dx = [];
  const dy = [];
  const stepW = [];
  let maxY = 0;
  for (let y = 820; y <= 1160; y += 1) {
    const row = y * 1200;
    const leftLimit = seam[y];
    const rightLimit = 1200 - seam[y];
    for (let x = 0; x < 1200; x += 1) {
      const onLeft = side === 'left' && x < leftLimit;
      const onRight = side === 'right' && x > rightLimit;
      if (!onLeft && !onRight) continue;
      const p = (row + x) * 4;
      if (pixels[p + 3] <= 20) continue;
      const ox = x - pivot.x;
      const oy = y - pivot.y;
      const dist = Math.hypot(ox, oy);
      idx.push(row + x);
      dx.push(ox);
      dy.push(oy);
      stepW.push(Math.max(0, Math.min(64, (weightAt(dist) * 64 + 0.5) | 0)));
      if (y > maxY) maxY = y;
    }
  }
  for (let y = 960; y <= 1145; y += 1) {
    const row = y * 1200;
    for (let x = 140; x < 1060; x += 1) {
      const onLeft = side === 'left' && x >= seam[y] && x < seam[y] + 36 && x < 480;
      const onRight = side === 'right' && x <= 1200 - seam[y] && x > 1200 - seam[y] - 36 && x > 720;
      if (!onLeft && !onRight) continue;
      const p = (row + x) * 4;
      const r = pixels[p];
      const g = pixels[p + 1];
      const b = pixels[p + 2];
      const a = pixels[p + 3];
      if (!(a > 24 && r > 160 && g < 180 && r > g + 28 && r > b + 28)) continue;
      const ox = x - pivot.x;
      const oy = y - pivot.y;
      idx.push(row + x);
      dx.push(ox);
      dy.push(oy);
      stepW.push(64);
      if (y > maxY) maxY = y;
    }
  }
  return {
    idx: Int32Array.from(idx),
    dx: Float32Array.from(dx),
    dy: Float32Array.from(dy),
    stepW: Uint8Array.from(stepW),
    n: idx.length,
    px: pivot.x,
    py: pivot.y,
    maxY,
    tableC: new Float32Array(65),
    tableS: new Float32Array(65),
  };
}

function bendSleeve(src, dst, acc, cover, dirty, arm, degrees) {
  const rad = degrees * Math.PI / 180;
  const { tableC, tableS, idx, dx, dy, stepW, n, px, py } = arm;
  for (let step = 0; step <= 64; step += 1) {
    const ang = rad * (step / 64);
    tableC[step] = Math.cos(ang);
    tableS[step] = Math.sin(ang);
  }
  for (let i = 0; i < n; i += 1) {
    if (stepW[i] === 0) continue;
    const p = idx[i] * 4;
    dst[p] = 0;
    dst[p + 1] = 0;
    dst[p + 2] = 0;
    dst[p + 3] = 0;
  }
  for (let i = 0; i < n; i += 1) {
    const step = stepW[i];
    if (step === 0 || step === 64) continue;
    const cos = tableC[step];
    const sin = tableS[step];
    const ox = px + dx[i] * cos - dy[i] * sin;
    const oy = py + dx[i] * sin + dy[i] * cos;
    const x0 = Math.floor(ox);
    const y0 = Math.floor(oy);
    if (x0 < 0 || y0 < 0 || x0 >= 1199 || y0 >= 1499) continue;
    const fx = ox - x0;
    const fy = oy - y0;
    const si = idx[i] * 4;
    const sr = src[si];
    const sg = src[si + 1];
    const sb = src[si + 2];
    const sa = src[si + 3];
    const w00 = (1 - fx) * (1 - fy);
    const w10 = fx * (1 - fy);
    const w01 = (1 - fx) * fy;
    const w11 = fx * fy;
    const d00 = y0 * 1200 + x0;
    const d10 = d00 + 1;
    const d01 = d00 + 1200;
    const d11 = d01 + 1;
    splat(acc, cover, dirty, d00, sr, sg, sb, sa, w00);
    splat(acc, cover, dirty, d10, sr, sg, sb, sa, w10);
    splat(acc, cover, dirty, d01, sr, sg, sb, sa, w01);
    splat(acc, cover, dirty, d11, sr, sg, sb, sa, w11);
  }
}

function rigidLayer(pixels, arm) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1500;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(1200, 1500);
  const data = image.data;
  for (let i = 0; i < arm.n; i += 1) {
    if (arm.stepW[i] !== 64) continue;
    const p = arm.idx[i] * 4;
    data[p] = pixels[p];
    data[p + 1] = pixels[p + 1];
    data[p + 2] = pixels[p + 2];
    data[p + 3] = pixels[p + 3];
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

function drawRigid(ctx, canvas, px, py, degrees) {
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.translate(px, py);
  ctx.rotate((degrees * Math.PI) / 180);
  ctx.translate(-px, -py);
  ctx.drawImage(canvas, 0, 0);
  ctx.restore();
}

function splat(acc, cover, dirty, di, sr, sg, sb, sa, wt) {
  if (wt <= 0.001) return;
  const o = di * 4;
  if (cover[di] === 0) dirty.push(di);
  acc[o] += sr * wt;
  acc[o + 1] += sg * wt;
  acc[o + 2] += sb * wt;
  acc[o + 3] += sa * wt;
  cover[di] += wt;
}

function grooveAt(sceneTime) {
  const u = ((sceneTime % LOOP) + LOOP) % LOOP;
  const raised = Math.sin((Math.PI * u) / LOOP);
  const hump = raised * raised;
  const beat = Math.sin(2 * Math.PI * u);
  return {
    u,
    hump,
    lead: LEAD_DEG * hump,
    follow: -FOLLOW_DEG * hump,
    sway: 0.005 * Math.sin(Math.PI * u),
    squash: 0.012 * beat * beat,
  };
}

export function mountSmooth(canvas) {
  const ctx = canvas.getContext('2d');
  const director = new WorldDirector({ random: () => 0.2 });
  const sourceEvents = new MockEventSource();
  sourceEvents.start();
  sourceEvents.subscribe(({ event, error }) => {
    if (error) director.rejectInvalid(error);
    else director.ingest(event);
  });
  const portraits = {
    floor: paintPortrait('ส้ม', '#ff7a18'),
    guest: paintPortrait('มิ้น', '#ff4f8b'),
  };
  let portrait = portraits.floor;
  let portraitName = 'floor';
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
  let arms = null;
  let sourcePixels = null;
  let warpedPixels = null;
  let frameCanvas = null;
  let frameCtx = null;
  let warpMaxY = 0;
  let cover = null;
  let acc = null;
  const dirty = [];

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

  function commitBend() {
    for (let i = 0; i < dirty.length; i += 1) {
      const di = dirty[i];
      const c = cover[di];
      const o = di * 4;
      if (c > 0.12) {
        const k = 1 / c;
        warpedPixels[o] = acc[o] * k + 0.5;
        warpedPixels[o + 1] = acc[o + 1] * k + 0.5;
        warpedPixels[o + 2] = acc[o + 2] * k + 0.5;
        warpedPixels[o + 3] = acc[o + 3] * k + 0.5;
      }
      acc[o] = 0;
      acc[o + 1] = 0;
      acc[o + 2] = 0;
      acc[o + 3] = 0;
      cover[di] = 0;
    }
    dirty.length = 0;
  }

  function warp(motion) {
    warpedPixels.set(sourcePixels);
    bendSleeve(sourcePixels, warpedPixels, acc, cover, dirty, arms.left, motion.lead);
    bendSleeve(sourcePixels, warpedPixels, acc, cover, dirty, arms.right, motion.follow);
    commitBend();
    frameCtx.putImageData(new ImageData(warpedPixels, 1200, 1500), 0, 0);
    drawRigid(frameCtx, arms.left.rigid, arms.left.px, arms.left.py, motion.lead);
    drawRigid(frameCtx, arms.right.rigid, arms.right.px, arms.right.py, motion.follow);
  }

  function drawWorld(scene, time) {
    const current = scene.current;
    const solo = current?.type === 'solo';
    const motion = grooveAt(scene.sceneTime);
    const scaleS = DRAW_H / 1500;
    const target = solo
      ? { scale: SOLO_SCALE, x: 540, y: FOOT_Y + (HOLE.cy - 1360) * scaleS }
      : CLUB;
    const glide = 1 - Math.exp(-6 * Math.min(0.05, time));
    camera = {
      scale: camera.scale + (target.scale - camera.scale) * glide,
      x: camera.x + (target.x - camera.x) * glide,
      y: camera.y + (target.y - camera.y) * glide,
    };
    if (frameCtx) warp(motion);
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
    ctx.rotate(motion.sway);
    ctx.scale(1 + motion.squash * 0.35, 1 - motion.squash);
    ctx.beginPath();
    ctx.arc((HOLE.cx - 600) * scaleS, (HOLE.cy - 1360) * scaleS, HOLE.r * scaleS, 0, Math.PI * 2);
    ctx.save();
    ctx.clip();
    ctx.drawImage(
      portrait,
      (HOLE.cx - HOLE.r - 600) * scaleS,
      (HOLE.cy - HOLE.r - 1360) * scaleS,
      HOLE.r * 2 * scaleS,
      HOLE.r * 2 * scaleS,
    );
    ctx.restore();
    if (frameCanvas) ctx.drawImage(frameCanvas, -600 * scaleS, -1360 * scaleS, 1200 * scaleS, 1500 * scaleS);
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
    ctx.fillText('SMOOTH · 4s grounded · 120 BPM', VIEW_W - 28, 40);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff6e4';
    ctx.font = '700 26px system-ui, sans-serif';
    ctx.fillText(scene.focusLabel || '', VIEW_W / 2, 120);
    const mode = solo ? 'SOLO CLOSE' : 'CLUB WIDE';
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.fillStyle = '#ffd56a';
    ctx.fillText(`${mode}  ·  lead ${motion.lead.toFixed(1)}°  ·  ${scene.worldMode}`, VIEW_W / 2, VIEW_H - 48);
    const previous = poseLog[poseLog.length - 1];
    if (!previous || scene.sceneTime - previous.t >= 0.2) {
      poseLog.push({
        t: Number(scene.sceneTime.toFixed(3)),
        lead: Number(motion.lead.toFixed(2)),
        follow: Number(motion.follow.toFixed(2)),
        sway: Number(motion.sway.toFixed(4)),
        squash: Number(motion.squash.toFixed(4)),
        loopU: Number((motion.u / LOOP).toFixed(3)),
      });
      if (poseLog.length > 80) poseLog.shift();
    }
    return {
      poseId: `lead ${motion.lead.toFixed(1)}°`,
      mode,
      loopU: Number((motion.u / LOOP).toFixed(3)),
      sway: Number(motion.sway.toFixed(4)),
      squash: Number(motion.squash.toFixed(4)),
      lead: Number(motion.lead.toFixed(2)),
      follow: Number(motion.follow.toFixed(2)),
    };
  }

  function snapshot(extra) {
    const scene = director.projectStage();
    const sorted = samples.slice().sort((a, b) => a - b);
    return {
      ready,
      failed,
      variant: 'smooth',
      loopSeconds: LOOP,
      phase: phaseOf(scene.current),
      pose: extra?.poseId || '',
      loopU: extra?.loopU ?? 0,
      sway: extra?.sway ?? 0,
      squash: extra?.squash ?? 0,
      lead: extra?.lead ?? 0,
      follow: extra?.follow ?? 0,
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
      warpMaxY,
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
      sourceEvents.emitChat('JOIN', 'คุณมิ้นท์');
      portrait = portraits.guest;
      portraitName = 'guest';
      note('mock JOIN คุณมิ้นท์');
    }
    if (!soloSent && scene.sceneTime >= 4.6) {
      soloSent = true;
      sourceEvents.emitGift('solo', 'คุณมิ้นท์');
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
    const rest = await loadImage(new URL('../frames/frame-01.png', import.meta.url).href);
    const plateJobs = PLATES.map(async (plate) => {
      plates.set(plate.id, await loadImage(new URL(plate.src, clubRoot).href));
    });
    await Promise.all(plateJobs);
    const sourceCanvas = document.createElement('canvas');
    sourceCanvas.width = 1200;
    sourceCanvas.height = 1500;
    const sourceCtx = sourceCanvas.getContext('2d', { willReadFrequently: true });
    sourceCtx.drawImage(rest, 0, 0);
    sourcePixels = sourceCtx.getImageData(0, 0, 1200, 1500).data;
    warpedPixels = new Uint8ClampedArray(sourcePixels.length);
    cover = new Float32Array(1200 * 1500);
    acc = new Float32Array(1200 * 1500 * 4);
    frameCanvas = document.createElement('canvas');
    frameCanvas.width = 1200;
    frameCanvas.height = 1500;
    frameCtx = frameCanvas.getContext('2d');
    const left = buildSleeve(sourcePixels, PIVOT_L, 'left');
    const right = buildSleeve(sourcePixels, PIVOT_R, 'right');
    left.rigid = rigidLayer(sourcePixels, left);
    right.rigid = rigidLayer(sourcePixels, right);
    arms = { left, right };
    warpMaxY = Math.max(left.maxY, right.maxY);
    director.start();
    director.nextWorldAt = 80;
    director.nextSubtitleAt = 80;
    ready = true;
    note(`sleeves ready, left ${left.n} px, right ${right.n} px, warp below y ${warpMaxY}`);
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
