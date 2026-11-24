/** Intact-artwork party motion. Whole sprite only. No limb rig. */

export const LOOP = 2;
export const BPM = 120;
export const CHEST = { cx: 519, cy: 626, r: 104 };

const LEAN = 0.055;
const SQUASH = 0.028;

export function wrap01(value) {
  return value - Math.floor(value);
}

export function poseAt(time, phase = 0) {
  const u = wrap01(time / LOOP + phase);
  const lean = Math.sin(u * Math.PI * 2) * LEAN;
  const beat = Math.sin(u * Math.PI * 4);
  const squash = beat * beat * SQUASH;
  return {
    u,
    lean,
    sx: 1 + squash * 0.4,
    sy: 1 - squash,
  };
}

export const CAST = [
  { id: 'left', phase: 0.17, hue: -14, slot: 'a' },
  { id: 'center', phase: 0, hue: 0, slot: 'b' },
  { id: 'right', phase: 0.38, hue: 12, slot: 'c' },
];

const LAYOUT = {
  wide: {
    w: 1920,
    h: 1080,
    spots: [
      { id: 'left', x: 0.30, foot: 0.86, h: 0.58 },
      { id: 'right', x: 0.70, foot: 0.86, h: 0.58 },
      { id: 'center', x: 0.50, foot: 0.92, h: 0.70 },
    ],
  },
  mobile: {
    w: 1080,
    h: 1920,
    spots: [
      { id: 'left', x: 0.30, foot: 0.70, h: 0.36 },
      { id: 'right', x: 0.70, foot: 0.70, h: 0.36 },
      { id: 'center', x: 0.50, foot: 0.82, h: 0.44 },
    ],
  },
};

export function layoutFor(view) {
  return LAYOUT[view] || LAYOUT.wide;
}

export function measureOpaque(image) {
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);
  const data = ctx.getImageData(0, 0, image.width, image.height).data;
  let minX = image.width;
  let minY = image.height;
  let maxX = 0;
  let maxY = 0;
  let n = 0;
  for (let y = 0; y < image.height; y += 1) {
    for (let x = 0; x < image.width; x += 1) {
      if (data[(y * image.width + x) * 4 + 3] < 16) continue;
      n += 1;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  return { minX, minY, maxX, maxY, n, footX: (minX + maxX) / 2, footY: maxY };
}

function isOrange(r, g, b, a) {
  return a > 24 && r > 155 && g > 40 && r > g + 28 && r > b + 36;
}

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return { h: h / 6, s, l };
}

function hueToRgb(p, q, t) {
  let u = t;
  if (u < 0) u += 1;
  if (u > 1) u -= 1;
  if (u < 1 / 6) return p + (q - p) * 6 * u;
  if (u < 1 / 2) return q;
  if (u < 2 / 3) return p + (q - p) * (2 / 3 - u) * 6;
  return p;
}

function hslToRgb(h, s, l) {
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hueToRgb(p, q, h + 1 / 3) * 255),
    Math.round(hueToRgb(p, q, h) * 255),
    Math.round(hueToRgb(p, q, h - 1 / 3) * 255),
  ];
}

export function tintOrange(image, degrees) {
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);
  const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = frame.data;
  const shift = degrees / 360;
  let changed = 0;
  let lumDrift = 0;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (!isOrange(r, g, b, a)) continue;
    const hsl = rgbToHsl(r, g, b);
    const next = hslToRgb(wrap01(hsl.h + shift), hsl.s, hsl.l);
    lumDrift += Math.abs(0.299 * (next[0] - r) + 0.587 * (next[1] - g) + 0.114 * (next[2] - b));
    data[i] = next[0];
    data[i + 1] = next[1];
    data[i + 2] = next[2];
    changed += 1;
  }
  ctx.putImageData(frame, 0, 0);
  canvas.tintReport = {
    changed,
    meanLumDrift: changed ? lumDrift / changed : 0,
  };
  return canvas;
}

function cover(ctx, image, w, h) {
  const scale = Math.max(w / image.width, h / image.height);
  const dw = image.width * scale;
  const dh = image.height * scale;
  ctx.drawImage(image, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

function drawPortrait(ctx, photo, dw, dh) {
  const sx = dw / 1024;
  const cx = CHEST.cx * sx;
  const cy = CHEST.cy * (dh / 1024);
  const r = CHEST.r * sx;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const scale = Math.max((r * 2) / photo.width, (r * 2) / photo.height) * 1.35;
  const pw = photo.width * scale;
  const ph = photo.height * scale;
  ctx.drawImage(photo, cx - pw * 0.5, cy - ph * 0.42, pw, ph);
  ctx.restore();
}

function drawDancer(ctx, dancer, spot, images, bounds, time, stageW, stageH) {
  const pose = poseAt(time, dancer.phase);
  const contentH = bounds.maxY - bounds.minY;
  const scale = (stageH * spot.h) / contentH;
  const dw = 1024 * scale;
  const dh = 1024 * scale;
  const sprite = dancer.hue === 0 ? images.body : images.tints[dancer.id];
  const photo = images.portraits[dancer.slot];
  ctx.save();
  ctx.translate(stageW * spot.x, stageH * spot.foot);
  ctx.rotate(pose.lean);
  ctx.scale(pose.sx, pose.sy);
  ctx.translate(-bounds.footX * scale, -bounds.footY * scale);
  ctx.drawImage(sprite, 0, 0, dw, dh);
  if (photo) drawPortrait(ctx, photo, dw, dh);
  ctx.restore();
  return pose;
}

export function drawParty(ctx, images, bounds, time, view) {
  const layout = layoutFor(view);
  const { w, h } = layout;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  cover(ctx, images.backdrop, w, h);
  const discW = w * (view === 'mobile' ? 0.92 : 0.62);
  const discH = discW * (images.stage.height / images.stage.width);
  const discX = (w - discW) / 2;
  const discY = h * (view === 'mobile' ? 0.58 : 0.62);
  ctx.drawImage(images.stage, discX, discY, discW, discH);
  const beat = Math.sin(wrap01(time / LOOP) * Math.PI * 4);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = 0.38 + 0.22 * beat * beat;
  const beamW = w * 0.72;
  const beamH = beamW * (images.beams.height / images.beams.width);
  ctx.drawImage(images.beams, (w - beamW) / 2, h * 0.02, beamW, beamH);
  ctx.restore();
  const discoW = w * (view === 'mobile' ? 0.22 : 0.12);
  const discoH = discoW * (images.disco.height / images.disco.width);
  const discoX = w / 2;
  const discoY = h * (view === 'mobile' ? 0.1 : 0.08);
  ctx.save();
  ctx.translate(discoX, discoY);
  ctx.rotate(Math.sin(wrap01(time / LOOP) * Math.PI * 2) * 0.06);
  ctx.drawImage(images.disco, -discoW / 2, 0, discoW, discoH);
  ctx.restore();
  const byId = Object.fromEntries(CAST.map((dancer) => [dancer.id, dancer]));
  const poses = [];
  layout.spots.forEach((spot) => {
    poses.push(drawDancer(ctx, byId[spot.id], spot, images, bounds, time, w, h));
  });
  ctx.restore();
  return { w, h, poses };
}
