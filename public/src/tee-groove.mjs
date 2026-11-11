/** Planted white-shirt groove. Frame 01 only. The bend stops above the feet. */

export const LOOP = 4;
export const LEAD_DEG = 22;
export const FOLLOW_DEG = 10;
export const WARP_MAX_Y = 1160;
export const FOOT_SOURCE_Y = 1360;
export const CLUB = Object.freeze({ scale: 1, x: 540, y: 980 });
export const SOLO_SCALE = 1.85;
export const JOIN_SCALE = 1.14;
const HOLE = { cx: 603, cy: 1024, r: 96 };
const FOOT_Y = 1560;
const DRAW_H = 980;
const PIVOT_L = { x: 352, y: 872 };
const PIVOT_R = { x: 848, y: 872 };
const FRAME_W = 1200;
const FRAME_H = 1500;

export function grooveAt(sceneTime) {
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

export function soloCameraY() {
  return FOOT_Y + (HOLE.cy - FOOT_SOURCE_Y) * (DRAW_H / FRAME_H);
}

export function cameraTarget(type) {
  if (type === 'solo') return { scale: SOLO_SCALE, x: 540, y: soloCameraY() };
  if (type === 'join') return { scale: JOIN_SCALE, x: 540, y: 1020 };
  return { scale: CLUB.scale, x: CLUB.x, y: CLUB.y };
}

export function glideCamera(camera, target, dt) {
  const step = Number.isFinite(dt) ? Math.max(0, dt) : 0;
  const glide = 1 - Math.exp(-6 * Math.min(0.05, step));
  return {
    scale: camera.scale + (target.scale - camera.scale) * glide,
    x: camera.x + (target.x - camera.x) * glide,
    y: camera.y + (target.y - camera.y) * glide,
  };
}

function sleeveSeam() {
  const seam = new Int16Array(FRAME_H);
  const ys = [800, 860, 920, 980, 1040, 1100, 1160];
  const xs = [390, 355, 350, 348, 338, 328, 320];
  seam.fill(360);
  for (let i = 0; i < ys.length - 1; i += 1) {
    for (let y = ys[i]; y < ys[i + 1] && y < FRAME_H; y += 1) {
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

function isOrange(r, g, b, a) {
  return a > 24 && r > 160 && g < 180 && r > g + 28 && r > b + 28;
}

function collectSleeve(pixels, pivot, side) {
  const seam = sleeveSeam();
  const sx = [];
  const sy = [];
  const step = [];
  const color = [];
  const occupied = new Uint8Array(FRAME_W * FRAME_H);
  let maxY = 0;
  const push = (x, y, weightStep) => {
    const cell = y * FRAME_W + x;
    if (occupied[cell]) return;
    occupied[cell] = 1;
    const p = (y * FRAME_W + x) * 4;
    sx.push(x);
    sy.push(y);
    step.push(weightStep);
    color.push(pixels[p], pixels[p + 1], pixels[p + 2], pixels[p + 3]);
    if (y > maxY) maxY = y;
  };
  for (let y = 820; y <= WARP_MAX_Y; y += 1) {
    const leftLimit = seam[y];
    const rightLimit = FRAME_W - seam[y];
    for (let x = 0; x < FRAME_W; x += 1) {
      const onLeft = side === 'left' && x < leftLimit;
      const onRight = side === 'right' && x > rightLimit;
      if (!onLeft && !onRight) continue;
      const p = (y * FRAME_W + x) * 4;
      if (pixels[p + 3] <= 20) continue;
      const dist = Math.hypot(x - pivot.x, y - pivot.y);
      push(x, y, Math.max(0, Math.min(64, (weightAt(dist) * 64 + 0.5) | 0)));
    }
  }
  for (let y = 960; y <= 1145; y += 1) {
    for (let x = 140; x < 1060; x += 1) {
      const onLeft = side === 'left' && x >= seam[y] && x < seam[y] + 36 && x < 480;
      const onRight = side === 'right' && x <= FRAME_W - seam[y] && x > FRAME_W - seam[y] - 36 && x > 720;
      if (!onLeft && !onRight) continue;
      const p = (y * FRAME_W + x) * 4;
      const r = pixels[p];
      const g = pixels[p + 1];
      const b = pixels[p + 2];
      const a = pixels[p + 3];
      if (!isOrange(r, g, b, a)) continue;
      push(x, y, 64);
    }
  }
  const fringeBase = sx.length;
  for (let i = 0; i < fringeBase; i += 1) {
    if (step[i] === 0) continue;
    const x = sx[i];
    const y = sy[i];
    const weightStep = step[i];
    for (let oy = -2; oy <= 2; oy += 1) {
      for (let ox = -2; ox <= 2; ox += 1) {
        if (ox === 0 && oy === 0) continue;
        const nx = x + ox;
        const ny = y + oy;
        if (nx < 0 || ny < 820 || nx >= FRAME_W || ny > WARP_MAX_Y) continue;
        const outward = side === 'left' ? nx <= x : nx >= x;
        if (!outward && ny < y) continue;
        const p = (ny * FRAME_W + nx) * 4;
        const a = pixels[p + 3];
        if (a <= 8 || a > 180) continue;
        push(nx, ny, weightStep);
      }
    }
  }
  for (let i = 0; i < sx.length; i += 1) {
    if (sy[i] >= 980 && step[i] > 0) step[i] = 64;
  }
  return {
    n: sx.length,
    sx: Int16Array.from(sx),
    sy: Int16Array.from(sy),
    step: Uint8Array.from(step),
    color: Uint8ClampedArray.from(color),
    px: pivot.x,
    py: pivot.y,
    maxY,
  };
}

function paintLiner(frame, pixels, arm, side) {
  const seam = sleeveSeam();
  let painted = 0;
  for (let i = 0; i < arm.n; i += 1) {
    if (arm.step[i] === 0) continue;
    const x = arm.sx[i];
    const y = arm.sy[i];
    const s = i * 4;
    if (arm.color[s + 3] < 220) continue;
    const orange = isOrange(arm.color[s], arm.color[s + 1], arm.color[s + 2], arm.color[s + 3]);
    if (orange) {
      if (y < 990 || y > 1100) continue;
    } else if (y < 900 || y > 1080) continue;
    const seamX = side === 'left' ? seam[y] : FRAME_W - seam[y];
    const fromSeam = side === 'left' ? seamX - x : x - seamX;
    if (fromSeam < 2 || fromSeam > (orange ? 90 : 120)) continue;
    if (!orange) {
      const outwardX = side === 'left' ? x - 2 : x + 2;
      if (outwardX < 0 || outwardX >= FRAME_W) continue;
      if (pixels[(y * FRAME_W + outwardX) * 4 + 3] < 40) continue;
      if (y + 2 <= WARP_MAX_Y && pixels[((y + 2) * FRAME_W + x) * 4 + 3] < 40) continue;
    }
    const dir = side === 'left' ? 1 : -1;
    let sr = 0;
    let sg = 0;
    let sb = 0;
    let found = false;
    for (let k = 2; k <= 36; k += 1) {
      const nx = seamX + dir * k;
      if (nx < 1 || nx >= FRAME_W - 1) break;
      const p = (y * FRAME_W + nx) * 4;
      const rr = pixels[p];
      const gg = pixels[p + 1];
      const bb = pixels[p + 2];
      const aa = pixels[p + 3];
      if (aa > 200 && rr > 175 && gg > 175 && bb > 165 && !isOrange(rr, gg, bb, aa)) {
        sr = pixels[p - 4] * 0.25 + rr * 0.5 + pixels[p + 4] * 0.25;
        sg = pixels[p - 3] * 0.25 + gg * 0.5 + pixels[p + 5] * 0.25;
        sb = pixels[p - 2] * 0.25 + bb * 0.5 + pixels[p + 6] * 0.25;
        found = true;
        break;
      }
    }
    if (!found) continue;
    const o = (y * FRAME_W + x) * 4;
    frame.data[o] = sr;
    frame.data[o + 1] = sg;
    frame.data[o + 2] = sb;
    frame.data[o + 3] = 255;
    painted += 1;
  }
  return painted;
}

function boundsFor(arm, degrees, predicate) {
  const rad = (degrees * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  let minX = 10_000;
  let minY = 10_000;
  let maxX = 0;
  let maxY = 0;
  for (let i = 0; i < arm.n; i += 1) {
    if (!predicate(arm.step[i])) continue;
    const dx = arm.sx[i] - arm.px;
    const dy = arm.sy[i] - arm.py;
    const xs = [arm.sx[i], arm.px + dx * cos - dy * sin];
    const ys = [arm.sy[i], arm.py + dx * sin + dy * cos];
    for (const x of xs) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
    }
    for (const y of ys) {
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  const x = Math.max(0, Math.floor(minX) - 2);
  const y = Math.max(0, Math.floor(minY) - 2);
  const right = Math.min(FRAME_W, Math.ceil(maxX) + 3);
  const bottom = Math.min(FRAME_H, Math.ceil(maxY) + 3);
  return { x, y, w: Math.max(1, right - x), h: Math.max(1, bottom - y) };
}

function makeRigid(pixels, arm) {
  const box = boundsFor(arm, 0, (step) => step === 64);
  const canvas = document.createElement('canvas');
  canvas.width = box.w;
  canvas.height = box.h;
  const context = canvas.getContext('2d');
  const image = context.createImageData(box.w, box.h);
  const data = image.data;
  for (let i = 0; i < arm.n; i += 1) {
    if (arm.step[i] !== 64) continue;
    const lx = arm.sx[i] - box.x;
    const ly = arm.sy[i] - box.y;
    if (lx < 0 || ly < 0 || lx >= box.w || ly >= box.h) continue;
    const p = (ly * box.w + lx) * 4;
    const s = i * 4;
    data[p] = arm.color[s];
    data[p + 1] = arm.color[s + 1];
    data[p + 2] = arm.color[s + 2];
    data[p + 3] = arm.color[s + 3];
  }
  context.putImageData(image, 0, 0);
  return { canvas, x: box.x, y: box.y, px: arm.px, py: arm.py };
}

function makeSoft(arm, degrees) {
  const box = boundsFor(arm, degrees, (step) => step > 0 && step < 64);
  const canvas = document.createElement('canvas');
  canvas.width = box.w;
  canvas.height = box.h;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const image = context.createImageData(box.w, box.h);
  const cells = box.w * box.h;
  return {
    canvas,
    context,
    image,
    ox: box.x,
    oy: box.y,
    w: box.w,
    h: box.h,
    acc: new Float32Array(cells * 4),
    cover: new Float32Array(cells),
    dirty: [],
    tableC: new Float32Array(65),
    tableS: new Float32Array(65),
  };
}

function splat(soft, x, y, sr, sg, sb, sa, wt) {
  if (wt <= 0.001) return;
  if (x < soft.ox || y < soft.oy || x >= soft.ox + soft.w || y >= soft.oy + soft.h) return;
  const di = (y - soft.oy) * soft.w + (x - soft.ox);
  const o = di * 4;
  if (soft.cover[di] === 0) soft.dirty.push(di);
  soft.acc[o] += sr * wt;
  soft.acc[o + 1] += sg * wt;
  soft.acc[o + 2] += sb * wt;
  soft.acc[o + 3] += sa * wt;
  soft.cover[di] += wt;
}

function warpSoft(arm, soft, degrees) {
  const rad = (degrees * Math.PI) / 180;
  const { tableC, tableS } = soft;
  for (let step = 1; step <= 63; step += 1) {
    const ang = rad * (step / 64);
    tableC[step] = Math.cos(ang);
    tableS[step] = Math.sin(ang);
  }
  soft.image.data.fill(0);
  for (let i = 0; i < arm.n; i += 1) {
    const step = arm.step[i];
    if (step === 0 || step === 64) continue;
    const dx = arm.sx[i] - arm.px;
    const dy = arm.sy[i] - arm.py;
    const cos = tableC[step];
    const sin = tableS[step];
    const x = arm.px + dx * cos - dy * sin;
    const y = arm.py + dx * sin + dy * cos;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const s = i * 4;
    const sr = arm.color[s];
    const sg = arm.color[s + 1];
    const sb = arm.color[s + 2];
    const sa = arm.color[s + 3];
    const w00 = (1 - fx) * (1 - fy);
    const w10 = fx * (1 - fy);
    const w01 = (1 - fx) * fy;
    const w11 = fx * fy;
    splat(soft, x0, y0, sr, sg, sb, sa, w00);
    splat(soft, x0 + 1, y0, sr, sg, sb, sa, w10);
    splat(soft, x0, y0 + 1, sr, sg, sb, sa, w01);
    splat(soft, x0 + 1, y0 + 1, sr, sg, sb, sa, w11);
  }
  const data = soft.image.data;
  const { acc, cover, dirty } = soft;
  for (let k = 0; k < dirty.length; k += 1) {
    const di = dirty[k];
    const c = cover[di];
    const o = di * 4;
    if (c > 0.12) {
      const inv = 1 / c;
      data[o] = acc[o] * inv + 0.5;
      data[o + 1] = acc[o + 1] * inv + 0.5;
      data[o + 2] = acc[o + 2] * inv + 0.5;
      data[o + 3] = acc[o + 3] * inv + 0.5;
    }
    acc[o] = 0;
    acc[o + 1] = 0;
    acc[o + 2] = 0;
    acc[o + 3] = 0;
    cover[di] = 0;
  }
  dirty.length = 0;
  soft.context.putImageData(soft.image, 0, 0);
}

function drawRigid(ctx, rigid, degrees) {
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.translate(rigid.px, rigid.py);
  ctx.rotate((degrees * Math.PI) / 180);
  ctx.translate(-rigid.px, -rigid.py);
  ctx.drawImage(rigid.canvas, rigid.x, rigid.y);
  ctx.restore();
}

export function createTeeDancer() {
  const status = { ready: false, failed: false, note: 'loading', warpMaxY: 0, pixels: 0 };
  let body = null;
  let left = null;
  let right = null;
  let leftSoft = null;
  let rightSoft = null;
  let leftRigid = null;
  let rightRigid = null;
  let motion = grooveAt(0);

  const ready = (async () => {
    if (typeof document === 'undefined') {
      status.failed = true;
      status.note = 'no document';
      return;
    }
    try {
      const url = new URL('../assets/club/tee/frame-01.png', import.meta.url).href;
      const image = await loadImage(url);
      if (image.naturalWidth !== FRAME_W || image.naturalHeight !== FRAME_H) {
        throw new Error(`frame-01 is ${image.naturalWidth}x${image.naturalHeight}`);
      }
      const source = document.createElement('canvas');
      source.width = FRAME_W;
      source.height = FRAME_H;
      const sourceCtx = source.getContext('2d', { willReadFrequently: true });
      sourceCtx.drawImage(image, 0, 0);
      const pixels = sourceCtx.getImageData(0, 0, FRAME_W, FRAME_H).data;
      left = collectSleeve(pixels, PIVOT_L, 'left');
      right = collectSleeve(pixels, PIVOT_R, 'right');
      const warpMaxY = Math.max(left.maxY, right.maxY);
      if (warpMaxY > WARP_MAX_Y) throw new Error(`bend reached y ${warpMaxY}`);
      const frame = sourceCtx.getImageData(0, 0, FRAME_W, FRAME_H);
      const clearAt = (arm) => {
        for (let i = 0; i < arm.n; i += 1) {
          if (arm.step[i] === 0) continue;
          frame.data[(arm.sy[i] * FRAME_W + arm.sx[i]) * 4 + 3] = 0;
        }
      };
      clearAt(left);
      clearAt(right);
      const linerCount = paintLiner(frame, pixels, left, 'left') + paintLiner(frame, pixels, right, 'right');
      sourceCtx.putImageData(frame, 0, 0);
      body = source;
      leftSoft = makeSoft(left, LEAD_DEG);
      rightSoft = makeSoft(right, -FOLLOW_DEG);
      leftRigid = makeRigid(pixels, left);
      rightRigid = makeRigid(pixels, right);
      status.warpMaxY = warpMaxY;
      status.pixels = left.n + right.n;
      status.note = `sleeves ready, left ${left.n} px, right ${right.n} px, warp below y ${warpMaxY}, liner ${linerCount}`;
      status.ready = true;
    } catch (error) {
      status.failed = true;
      status.note = error instanceof Error ? error.message : 'tee failed';
      console.error(error);
    }
  })();

  return {
    ready,
    status: () => ({ ...status }),
    motion: () => motion,
    draw(ctx, sceneTime, badge) {
      if (!status.ready || !body) return;
      motion = grooveAt(sceneTime);
      const scaleS = DRAW_H / FRAME_H;
      ctx.save();
      ctx.translate(540, FOOT_Y);
      ctx.rotate(motion.sway);
      ctx.scale(scaleS * (1 + motion.squash * 0.35), scaleS * (1 - motion.squash));
      ctx.translate(-600, -FOOT_SOURCE_Y);
      ctx.save();
      ctx.beginPath();
      ctx.arc(HOLE.cx, HOLE.cy, HOLE.r, 0, Math.PI * 2);
      ctx.clip();
      if (badge && badge.width) {
        ctx.drawImage(badge, HOLE.cx - HOLE.r, HOLE.cy - HOLE.r, HOLE.r * 2, HOLE.r * 2);
      } else {
        ctx.fillStyle = '#ff8a2a';
        ctx.fillRect(HOLE.cx - HOLE.r, HOLE.cy - HOLE.r, HOLE.r * 2, HOLE.r * 2);
      }
      ctx.restore();
      ctx.drawImage(body, 0, 0);
      warpSoft(left, leftSoft, motion.lead);
      warpSoft(right, rightSoft, motion.follow);
      ctx.drawImage(leftSoft.canvas, leftSoft.ox, leftSoft.oy);
      ctx.drawImage(rightSoft.canvas, rightSoft.ox, rightSoft.oy);
      drawRigid(ctx, leftRigid, motion.lead);
      drawRigid(ctx, rightRigid, motion.follow);
      ctx.restore();
    },
  };
}
