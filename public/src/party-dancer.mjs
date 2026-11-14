/** Shared nightclub dancer. One geometry definition. Instances supply color, phase, and portrait. */

export const PARTY_BPM = 120;

/** Local space: feet at the origin, canvas y grows downward. */
export const CHARACTER = Object.freeze({
  reachX: 86,
  top: -172,
  bottom: 14,
  headY: -132,
  shoulderY: -104,
  hipY: -46,
  armLength: 42,
  torsoHeight: 72,
  portraitRadius: 14,
});

const SKIN = '#f3c7a8';
const INK = '#1b1210';

/** Walk, rest, social, and react poses share the dancer. Dance stays on the 120 BPM loop. */
export function poseFor(kind, time, phase = 0, speed = 0) {
  if (kind === 'DANCING') return poseAt(time, phase);
  const seconds = Number.isFinite(time) ? time : 0;
  const turn = Number.isFinite(phase) ? phase : 0;
  if (kind === 'WALKING' || kind === 'ENTERING') {
    const rate = 1.35 + Math.max(0, Math.min(2.4, (Number(speed) || 0) / 64));
    const step = Math.sin(seconds * rate * Math.PI * 2 + turn);
    const lift = Math.max(0, step);
    const other = Math.max(0, -step);
    return {
      weight: step * 10,
      bob: -Math.abs(step) * 4,
      torso: step * 0.05,
      head: step * 0.08,
      armL: -0.28 - lift * 0.85,
      armR: 0.28 + other * 0.85,
      legL: step * 0.58,
      legR: -step * 0.58,
      liftL: lift * 11,
      liftR: other * 11,
    };
  }
  if (kind === 'REACTING') {
    return {
      weight: 3, bob: -8, torso: -0.06, head: 0.12,
      armL: -1.25, armR: 0.35, legL: 0.08, legR: -0.04, liftL: 4, liftR: 0,
    };
  }
  if (kind === 'RESTING') {
    const breath = Math.sin(seconds * 1.3 + turn);
    return {
      weight: breath * 2, bob: breath, torso: 0.05, head: breath * 0.04,
      armL: -0.12, armR: 0.16, legL: 0.2, legR: -0.12, liftL: 0, liftR: 0,
    };
  }
  if (kind === 'SOCIALIZING') {
    const talk = Math.sin(seconds * 2.1 + turn);
    return {
      weight: talk * 4, bob: -2, torso: talk * 0.08, head: talk * 0.1,
      armL: -0.15 - Math.max(0, talk) * 0.75, armR: 0.32,
      legL: 0.04, legR: -0.04, liftL: 0, liftR: 0,
    };
  }
  const breath = Math.sin(seconds * 1.15 + turn);
  return {
    weight: breath * 3, bob: -Math.abs(breath) * 2, torso: breath * 0.04, head: breath * 0.05,
    armL: -0.18, armR: 0.2, legL: 0.02, legR: -0.02, liftL: 0, liftR: 0,
  };
}

/**
 * Five coherent dance poses on the shared limb model.
 * Style is chosen by the caller from the roster id. This is not a skeleton.
 */
export function danceStyleAt(time, phase = 0, style = 0) {
  const base = poseAt(time, phase);
  const step = Math.sin(base.cycle);
  const lift = Math.max(0, step);
  const other = Math.max(0, -step);
  const index = ((Number(style) % 5) + 5) % 5;
  if (index === 0) {
    return {
      ...base,
      armL: -2.7 + lift * 0.15,
      armR: 2.7 - other * 0.15,
      legL: step * 0.35,
      legR: -step * 0.35,
      liftL: lift * 10,
      liftR: other * 10,
      weight: step * 8,
      torso: -0.02,
      bob: -14 - Math.abs(step) * 4,
    };
  }
  if (index === 1) {
    return {
      ...base,
      armL: -0.05,
      armR: 1.7 + other * 0.2,
      legL: 0.85,
      legR: -0.35,
      liftL: 6,
      liftR: other * 22,
      weight: 22,
      torso: 0.28,
      bob: -4,
    };
  }
  if (index === 2) {
    return {
      ...base,
      armL: -1.35,
      armR: 0.15,
      legL: -0.2,
      legR: 0.4,
      liftL: other * 34,
      liftR: 2,
      weight: -18,
      torso: -0.2,
      bob: -8,
    };
  }
  if (index === 3) {
    return {
      ...base,
      armL: 1.15 + step * 0.15,
      armR: 2.15,
      legL: -0.7,
      legR: 0.15,
      liftL: 8,
      liftR: lift * 12,
      weight: -14,
      torso: -0.3,
      head: -0.16,
      bob: -3,
    };
  }
  return base;
}

export function poseAt(time, phase = 0) {
  const seconds = Number.isFinite(time) ? time : 0;
  const turn = Number.isFinite(phase) ? phase : 0;
  const cycle = seconds * (PARTY_BPM / 60) * Math.PI * 2 + turn;
  const step = Math.sin(cycle);
  const lift = Math.max(0, step);
  const other = Math.max(0, -step);
  return {
    cycle,
    weight: step * 14,
    bob: -Math.abs(step) * 7,
    torso: step * 0.1,
    head: step * 0.16,
    armL: -0.42 - lift * 0.92,
    armR: 0.42 + other * 0.92,
    legL: step * 0.5,
    legR: -step * 0.5,
    liftL: lift * 14,
    liftR: other * 14,
  };
}

export function silhouetteBox(dancer, pose) {
  return spanBox(dancer, pose, CHARACTER.reachX, CHARACTER.top, CHARACTER.bottom);
}

/** Torso and head core. Arms may cross a neighbor in a dense row. */
export function bodyBox(dancer, pose) {
  const shift = Math.abs(pose?.weight || 0) * 0.35;
  return spanBox(dancer, pose, 32 + shift, -150, 8);
}

function spanBox(dancer, pose, reachX, topLocal, bottomLocal) {
  const scale = dancer.scale || 1;
  const reach = reachX * scale;
  const top = dancer.y + (topLocal + Math.min(0, pose?.bob || 0)) * scale;
  const bottom = dancer.y + bottomLocal * scale;
  return {
    id: dancer.id,
    left: dancer.x - reach,
    right: dancer.x + reach,
    top,
    bottom,
  };
}

export function boxesOverlap(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function channel(hex) {
  const raw = String(hex || '#FFAA25').replace('#', '');
  const full = raw.length === 3 ? raw.split('').map((unit) => unit + unit).join('') : raw;
  const value = Number.parseInt(full, 16);
  if (!Number.isFinite(value)) return { r: 255, g: 170, b: 37 };
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
}

function tint(hex, amount) {
  const color = channel(hex);
  const scale = (part) => Math.max(0, Math.min(255, Math.round(part * amount)));
  return `rgb(${scale(color.r)} ${scale(color.g)} ${scale(color.b)})`;
}

function roundedTop(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height);
  ctx.lineTo(x, y + height);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawLeg(ctx, side, angle, lift, shift, bob, look) {
  const hipX = side * 12 + shift;
  const hipY = CHARACTER.hipY + bob;
  const footX = side * 16 + Math.sin(angle) * 12;
  const footY = -2 - lift;
  const pants = look?.pants || 'slim';
  const cloth = tint(look?.palette || '#24182f', 0.42);
  const skin = look?.skin || SKIN;
  const kneeX = (hipX + footX) / 2 + Math.sin(angle) * 7;
  const kneeY = (hipY + footY) / 2;
  ctx.lineCap = 'round';
  ctx.strokeStyle = skin;
  ctx.lineWidth = pants === 'wide' ? 12 : 9;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.quadraticCurveTo(kneeX, kneeY, footX, footY);
  ctx.stroke();
  ctx.strokeStyle = cloth;
  ctx.lineWidth = pants === 'wide' ? 16 : 11;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  if (pants === 'shorts') ctx.quadraticCurveTo(hipX + side * 4, hipY + 16, kneeX, kneeY - 6);
  else ctx.quadraticCurveTo(kneeX, kneeY, footX, footY + 2);
  ctx.stroke();
  ctx.fillStyle = '#f6f1ea';
  ctx.beginPath();
  ctx.ellipse(footX + side * 5, footY + 1, 12, 5, side * 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1224';
  ctx.fillRect(footX - 6, footY + 3, 16, 3);
}

function drawArm(ctx, side, angle, color) {
  ctx.save();
  ctx.translate(side * 20, CHARACTER.shoulderY);
  ctx.rotate(angle * 0.72);
  ctx.strokeStyle = tint(color, 0.88);
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.lineTo(0, 22);
  ctx.stroke();
  ctx.fillStyle = tint(color, 0.7);
  ctx.beginPath();
  ctx.arc(0, 22, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(0, 22);
  ctx.rotate(angle * 0.48);
  ctx.strokeStyle = tint(color, 0.78);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 18);
  ctx.stroke();
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.arc(0, 22, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPortrait(ctx, portrait) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, -78, 13, 0, Math.PI * 2);
  ctx.clip();
  if (portrait && portrait.width) {
    ctx.drawImage(portrait, -13, -91, 26, 26);
  } else {
    ctx.fillStyle = '#fff1cf';
    ctx.fillRect(-13, -91, 26, 26);
  }
  ctx.restore();
  ctx.strokeStyle = '#fff6e4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -78, 13, 0, Math.PI * 2);
  ctx.stroke();
}

function drawHair(ctx, look) {
  const style = look?.hair || 'crop';
  const y = CHARACTER.headY;
  ctx.fillStyle = look?.hairColor || '#2a1c18';
  if (style === 'shaved') {
    ctx.beginPath();
    ctx.ellipse(0, y - 16, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (style === 'spikes') {
    ctx.beginPath();
    ctx.moveTo(-18, y - 2);
    ctx.lineTo(-12, y - 30);
    ctx.lineTo(-2, y - 4);
    ctx.lineTo(4, y - 32);
    ctx.lineTo(12, y - 4);
    ctx.lineTo(18, y - 26);
    ctx.lineTo(18, y + 2);
    ctx.fill();
    return;
  }
  if (style === 'bun') {
    ctx.beginPath();
    ctx.arc(2, y - 28, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  if (style === 'long') {
    ctx.beginPath();
    ctx.ellipse(-16, y + 16, 7, 22, 0.1, 0, Math.PI * 2);
    ctx.ellipse(16, y + 16, 7, 22, -0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  if (style === 'bob') {
    ctx.beginPath();
    ctx.ellipse(-16, y + 10, 7, 16, 0.15, 0, Math.PI * 2);
    ctx.ellipse(16, y + 10, 7, 16, -0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(0, y - 8, style === 'bob' ? 22 : 20, 16, 0, Math.PI, Math.PI * 2);
  ctx.fill();
}

function clothFill(ctx, color) {
  const shade = ctx.createLinearGradient(-24, -120, 18, -40);
  shade.addColorStop(0, tint(color, 1.08));
  shade.addColorStop(0.55, color);
  shade.addColorStop(1, tint(color, 0.62));
  ctx.fillStyle = shade;
}

function drawTop(ctx, color, look) {
  const top = look?.top || 'tee';
  clothFill(ctx, color);
  if (top === 'jacket') {
    roundedTop(ctx, -26, -116, 52, 76, 14);
    ctx.fill();
    ctx.fillStyle = tint(color, 0.55);
    ctx.fillRect(-5, -108, 10, 64);
    return;
  }
  if (top === 'vest') {
    roundedTop(ctx, -22, -114, 44, 72, 16);
    ctx.fill();
    ctx.fillStyle = '#24182f';
    ctx.fillRect(-22, -104, 7, 48);
    ctx.fillRect(15, -104, 7, 48);
    return;
  }
  roundedTop(ctx, -22, -114, 44, 70, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 214, 255, 0.28)';
  ctx.lineWidth = 2;
  roundedTop(ctx, -22, -114, 44, 70, 18);
  ctx.stroke();
  if (top === 'tee') {
    ctx.fillStyle = tint(color, 0.72);
    ctx.fillRect(-18, -58, 36, 12);
  }
}

function drawChestBadge(ctx, portrait, spotlight) {
  const y = -78;
  const radius = 11;
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, y, radius, 0, Math.PI * 2);
  ctx.clip();
  if (portrait && portrait.width) ctx.drawImage(portrait, -radius, y - radius, radius * 2, radius * 2);
  else {
    ctx.fillStyle = '#fff1cf';
    ctx.fillRect(-radius, y - radius, radius * 2, radius * 2);
  }
  ctx.restore();
  ctx.strokeStyle = spotlight ? '#ffe08a' : '#fff6e8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, y, radius, 0, Math.PI * 2);
  ctx.stroke();
}

function drawHead(ctx, look) {
  const y = CHARACTER.headY;
  ctx.fillStyle = look?.skin || SKIN;
  ctx.beginPath();
  ctx.ellipse(0, y, 20, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  drawHair(ctx, look);
  if (look?.accessory === 'cap-band') {
    ctx.fillStyle = tint(look.palette, 1);
    ctx.fillRect(-20, y - 12, 40, 6);
  }
  ctx.fillStyle = INK;
  ctx.save();
  ctx.translate(-7, y + 2);
  ctx.rotate(-0.45);
  ctx.beginPath();
  ctx.ellipse(0, 0, 3.4, 2.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(7, y + 2);
  ctx.rotate(0.45);
  ctx.beginPath();
  ctx.ellipse(0, 0, 3.4, 2.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (look?.accessory === 'shades') {
    ctx.fillStyle = '#14141c';
    ctx.fillRect(-15, y - 2, 12, 6);
    ctx.fillRect(3, y - 2, 12, 6);
    ctx.fillRect(-3, y, 6, 2);
  }
  if (look?.accessory === 'earring') {
    ctx.fillStyle = '#f4d35e';
    ctx.beginPath();
    ctx.arc(18, y + 10, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#9a534c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, y + 6, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

function drawFaceBadge(ctx, portrait, spotlight) {
  const y = CHARACTER.headY;
  const radius = CHARACTER.portraitRadius;
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, y, radius, 0, Math.PI * 2);
  ctx.clip();
  if (portrait && portrait.width) ctx.drawImage(portrait, -radius, y - radius, radius * 2, radius * 2);
  else {
    ctx.fillStyle = '#fff1cf';
    ctx.fillRect(-radius, y - radius, radius * 2, radius * 2);
  }
  ctx.restore();
  ctx.strokeStyle = spotlight ? '#ffe08a' : '#fff6e8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, y, radius, 0, Math.PI * 2);
  ctx.stroke();
}

const AVATAR_FILES = Object.freeze(['pose-up.png', 'pose-dance.png', 'pose-walk.png']);
let avatarFrames = [];
const tintCache = new Map();
const paintParts = { tint: 0, blit: 0, badge: 0, shadow: 0, misses: 0, hits: 0, dancers: 0 };

function profileOn() {
  return globalThis.__NCC_PROFILE === true;
}

/** Section totals since the last read. Used by the performance bench. */
export function readPaintParts(reset = false) {
  const copy = { ...paintParts, tinted: tintCache.size, frames: avatarFrames.length };
  if (reset) {
    paintParts.tint = 0;
    paintParts.blit = 0;
    paintParts.badge = 0;
    paintParts.shadow = 0;
    paintParts.misses = 0;
    paintParts.hits = 0;
    paintParts.dancers = 0;
  }
  return copy;
}

/** Painted pose frames. Empty until the stage loads the shared set. */
export function setAvatarFrames(frames) {
  avatarFrames = Array.isArray(frames) ? frames.filter((frame) => frame && frame.width) : [];
  tintCache.clear();
}

export function loadAvatarFrames() {
  const root = new URL('../assets/iso-club/avatar/', import.meta.url);
  return Promise.all(AVATAR_FILES.map((name) => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`avatar failed: ${name}`));
    image.src = new URL(name, root).href;
  })));
}

/**
 * Three shared poses. The beat picks a frame. This is not a jointed skeleton.
 * 0 arms up, 1 dance, 2 walk.
 */
export function avatarPoseIndex(kind, pose, style = 0) {
  if (kind === 'WALKING' || kind === 'ENTERING') return 2;
  const beat = Math.sin(pose?.cycle || 0) > 0 ? 1 : 0;
  if (kind !== 'DANCING') return beat;
  const index = ((Number(style) % 5) + 5) % 5;
  return [[0, 1], [1, 2], [0, 2], [2, 1], [1, 0]][index][beat];
}

function tintAvatar(source, look, index) {
  if (typeof document === 'undefined' || !look) return source;
  const key = `${index}|${look.palette}|${look.hairColor}|${look.skin}|${look.top}`;
  const cached = tintCache.get(key);
  if (cached) {
    if (profileOn()) paintParts.hits += 1;
    return cached;
  }
  if (profileOn()) paintParts.misses += 1;
  const tintStart = profileOn() ? performance.now() : 0;
  const height = 220;
  const width = Math.max(1, Math.round(source.width * (height / source.height)));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const local = canvas.getContext('2d');
  local.drawImage(source, 0, 0, width, height);
  const image = local.getImageData(0, 0, width, height);
  const data = image.data;
  const skin = channel(look.skin || SKIN);
  const hair = channel(look.hairColor || '#2a1c18');
  const cloth = channel(look.palette || '#FFAA25');
  for (let y = 0; y < height; y += 1) {
    const band = y / height;
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 4;
      const alpha = data[offset + 3];
      if (alpha < 20) continue;
      const r = data[offset];
      const g = data[offset + 1];
      const b = data[offset + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const luma = max / 255;
      if (r > 145 && r > g + 12 && g > b && band < 0.8) {
        data[offset] = Math.min(255, Math.round(skin.r * (0.55 + luma * 0.7)));
        data[offset + 1] = Math.min(255, Math.round(skin.g * (0.55 + luma * 0.7)));
        data[offset + 2] = Math.min(255, Math.round(skin.b * (0.55 + luma * 0.7)));
      } else if (band < 0.32 && max < 130 && r <= g + 18) {
        data[offset] = Math.min(255, Math.round(hair.r * (0.28 + luma)));
        data[offset + 1] = Math.min(255, Math.round(hair.g * (0.28 + luma)));
        data[offset + 2] = Math.min(255, Math.round(hair.b * (0.28 + luma)));
      } else if (band > 0.3 && band < 0.58 && max - min < 48 && max > 45 && max < 200) {
        const gain = look.top === 'vest' ? 0.7 : 1;
        data[offset] = Math.min(255, Math.round(cloth.r * (0.4 + luma * 0.85) * gain));
        data[offset + 1] = Math.min(255, Math.round(cloth.g * (0.4 + luma * 0.85) * gain));
        data[offset + 2] = Math.min(255, Math.round(cloth.b * (0.4 + luma * 0.85) * gain));
      } else if (band > 0.5 && max < 110 && max - min < 42) {
        data[offset] = Math.min(255, Math.round(cloth.r * (0.18 + luma * 0.35)));
        data[offset + 1] = Math.min(255, Math.round(cloth.g * (0.18 + luma * 0.35)));
        data[offset + 2] = Math.min(255, Math.round(cloth.b * (0.18 + luma * 0.35)));
      }
    }
  }
  local.putImageData(image, 0, 0);
  tintCache.set(key, canvas);
  if (profileOn()) paintParts.tint += performance.now() - tintStart;
  return canvas;
}

function drawPaintedDancer(ctx, dancer, pose, frame) {
  const bodyStart = profileOn() ? performance.now() : 0;
  const look = dancer.look || { palette: dancer.color, skin: SKIN, accessory: 'none', top: 'tee' };
  const color = look.palette || dancer.color || '#FFAA25';
  ctx.save();
  ctx.translate(dancer.x, dancer.y);
  const face = dancer.facing === -1 ? -1 : 1;
  ctx.scale((dancer.scale || 1) * face, dancer.scale || 1);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 28, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  if (dancer.spotlight) {
    ctx.fillStyle = 'rgba(255, 196, 92, 0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 40, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const mark = profileOn();
  let shadowStart = 0;
  if (mark) {
    paintParts.dancers += 1;
    shadowStart = performance.now();
  }
  ctx.translate((pose.weight || 0) * 0.2, (pose.bob || 0) * 0.45);
  const height = 186;
  const width = height * (frame.width / frame.height);
  if (mark) paintParts.shadow += performance.now() - shadowStart;
  if (look.top === 'hoodie') {
    ctx.strokeStyle = tint(color, 0.72);
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, -height * 0.72, height * 0.16, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  const blitStart = mark ? performance.now() : 0;
  ctx.drawImage(frame, -width / 2, -height + 10, width, height);
  if (mark) paintParts.blit += performance.now() - blitStart;
  if (look.accessory === 'shades') {
    ctx.fillStyle = '#14141c';
    ctx.fillRect(-16, -height * 0.7, 12, 6);
    ctx.fillRect(4, -height * 0.7, 12, 6);
  } else if (look.accessory === 'chain') {
    ctx.strokeStyle = '#f4d35e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -height * 0.5, 12, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else if (look.accessory === 'earring') {
    ctx.fillStyle = '#f4d35e';
    ctx.beginPath();
    ctx.arc(16, -height * 0.66, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (look.accessory === 'cap-band') {
    ctx.fillStyle = color;
    ctx.fillRect(-18, -height * 0.78, 36, 5);
  }
  const badgeStart = mark ? performance.now() : 0;
  drawChestBadge(ctx, dancer.portrait, dancer.spotlight);
  if (mark) paintParts.badge += performance.now() - badgeStart;
  ctx.restore();
  if (bodyStart) paintParts.shadow += performance.now() - bodyStart;
}

/** Draws one dancer. The caller owns the instance. Geometry stays in this module. */
export function drawDancer(ctx, dancer, pose) {
  if (avatarFrames.length >= 3) {
    const index = avatarPoseIndex(dancer.poseKind, pose, dancer.danceStyle ?? 0);
    const frame = tintAvatar(avatarFrames[index] || avatarFrames[1], dancer.look, index);
    if (frame) {
      drawPaintedDancer(ctx, dancer, pose, frame);
      return;
    }
  }
  const look = dancer.look || { palette: dancer.color, skin: SKIN, hair: 'crop', top: 'tee', pants: 'slim', accessory: 'none' };
  const color = look.palette || dancer.color || '#FFAA25';
  ctx.save();
  ctx.translate(dancer.x, dancer.y);
  const face = dancer.facing === -1 ? -1 : 1;
  ctx.scale((dancer.scale || 1) * face, dancer.scale || 1);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  if (dancer.spotlight) {
    ctx.fillStyle = 'rgba(255, 196, 92, 0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 46, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const shift = pose.weight;
  const bob = pose.bob;
  drawLeg(ctx, -1, pose.legL, pose.liftL, shift, bob, look);
  drawLeg(ctx, 1, pose.legR, pose.liftR, shift, bob, look);
  ctx.save();
  ctx.translate(shift, bob);
  ctx.rotate(pose.torso);
  if (look.top === 'hoodie') {
    ctx.fillStyle = tint(color, 0.78);
    ctx.beginPath();
    ctx.arc(0, CHARACTER.headY + 6, 26, Math.PI, 0);
    ctx.fill();
  }
  drawTop(ctx, color, look);
  drawChestBadge(ctx, dancer.portrait, dancer.spotlight);
  if (look.accessory === 'chain') {
    ctx.strokeStyle = '#f4d35e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -96, 14, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  }
  drawArm(ctx, -1, pose.armL, color);
  drawArm(ctx, 1, pose.armR, color);
  ctx.translate(pose.head * 8, 0);
  ctx.rotate(pose.head);
  ctx.fillStyle = look.skin || SKIN;
  ctx.fillRect(-6, -116, 12, 10);
  drawHead(ctx, look);
  ctx.restore();
  ctx.restore();
}
