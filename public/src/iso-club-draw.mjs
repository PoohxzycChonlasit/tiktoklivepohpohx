/** Paints the nightclub from shared sprites and one floor definition. */

import {
  CLUB_CAMERA,
  CLUB_PROPS,
  CLUB_SIGNS,
  CLUB_WORDMARK,
  WALL_H,
  clubPoint,
  floorCells,
  wallCells,
} from './iso-club.mjs';

const FLOOR = Object.freeze({
  'walk-light': [48, 32, 72],
  'walk-dark': [28, 22, 48],
  'dance-light': [118, 42, 168],
  'dance-dark': [46, 28, 128],
  carpet: [156, 36, 78],
});

let plate = null;

function hash(x, y, salt) {
  let n = (x * 374761393 + y * 668265263 + salt * 1442695041) | 0;
  n = Math.imul(n ^ (n >> 13), 1274126177);
  return (n ^ (n >> 16)) >>> 0;
}

function diamond(ctx, gx, gy) {
  const back = clubPoint(gx, gy);
  const right = clubPoint(gx + 1, gy);
  const front = clubPoint(gx + 1, gy + 1);
  const left = clubPoint(gx, gy + 1);
  ctx.beginPath();
  ctx.moveTo(back.x, back.y);
  ctx.lineTo(right.x, right.y);
  ctx.lineTo(front.x, front.y);
  ctx.lineTo(left.x, left.y);
  ctx.closePath();
}

function fillFloor(ctx, cell) {
  const [r, g, b] = FLOOR[cell.kind];
  const jitter = (hash(cell.gx, cell.gy, 3) & 11) - 5;
  ctx.fillStyle = `rgb(${r + jitter} ${g + jitter} ${b + Math.max(-20, jitter)})`;
  diamond(ctx, cell.gx, cell.gy);
  ctx.fill();
  if (cell.kind === 'carpet' && (cell.gx + cell.gy) % 2 === 0) {
    const mid = clubPoint(cell.gx + 0.5, cell.gy + 0.5);
    ctx.fillStyle = 'rgba(255, 186, 120, 0.28)';
    ctx.beginPath();
    ctx.ellipse(mid.x, mid.y, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (cell.kind.startsWith('dance')) {
    ctx.fillStyle = cell.kind === 'dance-light' ? 'rgba(255, 64, 186, 0.72)' : 'rgba(64, 36, 168, 0.78)';
    insetDiamond(ctx, cell.gx, cell.gy, 0.16);
    ctx.fill();
    const glossA = clubPoint(cell.gx + 0.22, cell.gy + 0.62);
    const glossB = clubPoint(cell.gx + 0.78, cell.gy + 0.38);
    ctx.strokeStyle = 'rgba(255, 236, 255, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(glossA.x, glossA.y);
    ctx.lineTo(glossB.x, glossB.y);
    ctx.stroke();
  }
  const grout = cell.kind.startsWith('dance') ? 'rgba(255, 120, 220, 0.95)' : 'rgba(18, 10, 28, 0.85)';
  ctx.strokeStyle = cell.kind === 'carpet' ? 'rgba(92, 18, 42, 0.9)' : grout;
  ctx.lineWidth = cell.kind === 'carpet' ? 2.2 : cell.kind.startsWith('dance') ? 2.4 : 1.6;
  diamond(ctx, cell.gx, cell.gy);
  ctx.stroke();
}

function insetDiamond(ctx, gx, gy, amount) {
  const back = clubPoint(gx + amount, gy + amount);
  const right = clubPoint(gx + 1 - amount, gy + amount);
  const front = clubPoint(gx + 1 - amount, gy + 1 - amount);
  const left = clubPoint(gx + amount, gy + 1 - amount);
  ctx.beginPath();
  ctx.moveTo(back.x, back.y);
  ctx.lineTo(right.x, right.y);
  ctx.lineTo(front.x, front.y);
  ctx.lineTo(left.x, left.y);
  ctx.closePath();
}

function fillWall(ctx, cell) {
  const z = WALL_H;
  const footA = clubPoint(cell.gx, cell.gy);
  const footB = cell.edge === 'right' ? clubPoint(cell.gx + 1, cell.gy) : clubPoint(cell.gx, cell.gy + 1);
  const topA = clubPoint(cell.gx, cell.gy, z);
  const topB = cell.edge === 'right' ? clubPoint(cell.gx + 1, cell.gy, z) : clubPoint(cell.gx, cell.gy + 1, z);
  const lit = cell.edge === 'right';
  ctx.beginPath();
  ctx.moveTo(footA.x, footA.y);
  ctx.lineTo(footB.x, footB.y);
  ctx.lineTo(topB.x, topB.y);
  ctx.lineTo(topA.x, topA.y);
  ctx.closePath();
  ctx.fillStyle = lit ? '#241432' : '#140c22';
  ctx.fill();
  const pane = (hash(cell.gx, cell.gy, 9) % 3) !== 0;
  if (pane) {
    const inset = 0.22;
    const lift = 0.38;
    const a = clubPoint(cell.gx + (lit ? inset : 0), cell.gy + (lit ? 0 : inset), z * lift);
    const b = clubPoint(cell.gx + (lit ? 1 - inset : 0), cell.gy + (lit ? 0 : 1 - inset), z * lift);
    const c = clubPoint(cell.gx + (lit ? 1 - inset : 0), cell.gy + (lit ? 0 : 1 - inset), z * 0.78);
    const d = clubPoint(cell.gx + (lit ? inset : 0), cell.gy + (lit ? 0 : inset), z * 0.78);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineTo(d.x, d.y);
    ctx.closePath();
    const night = ctx.createLinearGradient(a.x, c.y, b.x, a.y);
    night.addColorStop(0, lit ? 'rgba(18, 28, 72, 0.92)' : 'rgba(10, 16, 48, 0.94)');
    night.addColorStop(1, lit ? 'rgba(255, 120, 170, 0.35)' : 'rgba(70, 140, 255, 0.28)');
    ctx.fillStyle = night;
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 214, 140, 0.85)';
    const dots = 2 + (hash(cell.gx, cell.gy, 4) % 3);
    for (let dot = 0; dot < dots; dot += 1) {
      const u = 0.25 + ((hash(cell.gx, cell.gy, 11 + dot) % 50) / 100);
      const v = 0.2 + ((hash(cell.gx, cell.gy, 19 + dot) % 50) / 100);
      const px = a.x + (b.x - a.x) * u + (d.x - a.x) * v * 0.15;
      const py = a.y + (c.y - a.y) * v;
      ctx.fillRect(px, py, 7, 10);
    }
  }
  ctx.beginPath();
  ctx.moveTo(footA.x, footA.y);
  ctx.lineTo(footB.x, footB.y);
  ctx.lineTo(footB.x, footB.y - 10);
  ctx.lineTo(footA.x, footA.y - 10);
  ctx.closePath();
  ctx.fillStyle = '#5a2a48';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(topA.x, topA.y);
  ctx.lineTo(topB.x, topB.y);
  ctx.strokeStyle = lit ? 'rgba(255, 90, 180, 0.95)' : 'rgba(90, 210, 255, 0.8)';
  ctx.lineWidth = 4;
  ctx.stroke();
}

function buildPlate() {
  const canvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  if (!canvas) return null;
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  for (const cell of floorCells()) fillFloor(ctx, cell);
  for (const cell of wallCells()) fillWall(ctx, cell);
  const corner = clubPoint(0, 0, WALL_H);
  const foot = clubPoint(0, 0);
  ctx.fillStyle = '#1a1028';
  ctx.fillRect(corner.x - 10, corner.y, 20, foot.y - corner.y);
  return canvas;
}

const scaledProps = new Map();

function downscaledProp(image, asset, scale, sourceY, sourceH) {
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(sourceH * scale));
  const key = `${asset.id}|${width}x${height}|${sourceY}`;
  let cached = scaledProps.get(key);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const local = canvas.getContext('2d');
  local.imageSmoothingEnabled = true;
  local.imageSmoothingQuality = 'high';
  local.drawImage(image, 0, sourceY, image.naturalWidth, sourceH, 0, 0, width, height);
  scaledProps.set(key, canvas);
  return canvas;
}

function drawVine(ctx, gx, gy) {
  const top = clubPoint(gx, gy, 78);
  const tip = clubPoint(gx + 0.2, gy + 0.25, 34);
  ctx.save();
  ctx.strokeStyle = '#1c6a42';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(top.x, top.y);
  ctx.quadraticCurveTo(top.x + 10, (top.y + tip.y) / 2, tip.x, tip.y);
  ctx.stroke();
  ctx.fillStyle = '#37a15c';
  for (let leaf = 0; leaf < 4; leaf += 1) {
    const t = 0.28 + leaf * 0.18;
    ctx.beginPath();
    ctx.ellipse(
      top.x + (tip.x - top.x) * t,
      top.y + (tip.y - top.y) * t,
      8,
      4,
      0.5 + leaf * 0.2,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.restore();
}

function drawWordmark(ctx, time) {
  const point = clubPoint(CLUB_WORDMARK.gx, CLUB_WORDMARK.gy, CLUB_WORDMARK.z);
  const pulse = 0.75 + Math.sin((Number(time) || 0) * 3.2) * 0.25;
  ctx.save();
  ctx.font = '900 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const width = ctx.measureText(CLUB_WORDMARK.text).width + 26;
  ctx.fillStyle = 'rgba(32, 6, 40, 0.92)';
  roundRect(ctx, point.x - width / 2, point.y - 15, width, 30, 8);
  ctx.fill();
  ctx.strokeStyle = `rgba(255, 70, 180, ${pulse})`;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.shadowColor = `rgba(255, 60, 170, ${pulse})`;
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#ffe6fb';
  ctx.fillText(CLUB_WORDMARK.text, point.x, point.y);
  ctx.restore();
}

function isoQuad(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let index = 1; index < points.length; index += 1) ctx.lineTo(points[index].x, points[index].y);
  ctx.closePath();
}

function isoBox(ctx, gx, gy, gw, gd, h, fills) {
  const back = clubPoint(gx, gy, h);
  const right = clubPoint(gx + gw, gy, h);
  const front = clubPoint(gx + gw, gy + gd, h);
  const left = clubPoint(gx, gy + gd, h);
  const footLeft = clubPoint(gx, gy + gd, 0);
  const footFront = clubPoint(gx + gw, gy + gd, 0);
  const footRight = clubPoint(gx + gw, gy, 0);
  ctx.fillStyle = fills.left;
  isoQuad(ctx, [left, front, footFront, footLeft]);
  ctx.fill();
  ctx.fillStyle = fills.right;
  isoQuad(ctx, [right, front, footFront, footRight]);
  ctx.fill();
  ctx.fillStyle = fills.top;
  isoQuad(ctx, [back, right, front, left]);
  ctx.fill();
}

function drawSpeakers(ctx) {
  const body = { top: '#2a2430', left: '#16121c', right: '#3a3344' };
  isoBox(ctx, 2.45, 4.05, 0.58, 0.42, 42, body);
  isoBox(ctx, 4.95, 4.22, 0.58, 0.42, 42, body);
  for (const spec of [{ gx: 2.74, gy: 4.42 }, { gx: 5.24, gy: 4.59 }]) {
    const cone = clubPoint(spec.gx, spec.gy, 30);
    ctx.fillStyle = '#121016';
    ctx.beginPath();
    ctx.ellipse(cone.x, cone.y, 14, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6a6274';
    ctx.beginPath();
    ctx.ellipse(cone.x, cone.y, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDecks(ctx, time) {
  isoBox(ctx, 3.05, 4.15, 1.85, 0.78, 18, { top: '#1a1424', left: '#120e1c', right: '#2a2038' });
  const lipA = clubPoint(3.1, 4.88, 16);
  const lipB = clubPoint(4.85, 5.0, 16);
  ctx.strokeStyle = 'rgba(255, 70, 190, 0.95)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(lipA.x, lipA.y);
  ctx.lineTo(lipB.x, lipB.y);
  ctx.stroke();
  const seconds = Number(time) || 0;
  for (const wheel of [{ gx: 3.5, gy: 4.48 }, { gx: 4.4, gy: 4.62 }]) {
    const center = clubPoint(wheel.gx, wheel.gy, 24);
    ctx.fillStyle = '#0e0c14';
    ctx.beginPath();
    ctx.ellipse(center.x, center.y, 16, 9, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d8d2e6';
    ctx.lineWidth = 2;
    ctx.stroke();
    const mark = clubPoint(wheel.gx + Math.sin(seconds * 4) * 0.08, wheel.gy, 24);
    ctx.strokeStyle = '#ff4fd8';
    ctx.beginPath();
    ctx.moveTo(center.x, center.y);
    ctx.lineTo(mark.x, mark.y - 6);
    ctx.stroke();
  }
}

function drawEqualizer(ctx, time) {
  const seconds = Number(time) || 0;
  ctx.save();
  ctx.lineCap = 'round';
  for (let index = 0; index < 12; index += 1) {
    const height = 12 + Math.abs(Math.sin(seconds * 5.2 + index * 0.85)) * 28;
    const gx = 3.2 + index * 0.14;
    const gy = 3.85 + index * 0.03;
    const foot = clubPoint(gx, gy, 22);
    const head = clubPoint(gx, gy, 22 + height);
    ctx.strokeStyle = index % 2 === 0 ? '#ff4fd8' : '#5ce1ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(foot.x, foot.y);
    ctx.lineTo(head.x, head.y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawDanceSheen(ctx, time) {
  const band = Math.floor(((Number(time) || 0) % 3.2) / 3.2 * 6);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const cell of floorCells()) {
    if (!cell.kind.startsWith('dance')) continue;
    if ((cell.gx + cell.gy + band) % 6 !== 0) continue;
    ctx.fillStyle = 'rgba(255, 186, 255, 0.16)';
    insetDiamond(ctx, cell.gx, cell.gy, 0.22);
    ctx.fill();
  }
  ctx.restore();
}

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawSign(ctx, sign) {
  const point = clubPoint(sign.gx, sign.gy, 8);
  ctx.save();
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const width = ctx.measureText(sign.text).width + 22;
  ctx.fillStyle = sign.fill;
  roundRect(ctx, point.x - width / 2, point.y - 16, width, 32, 8);
  ctx.fill();
  ctx.fillStyle = '#fff6ea';
  ctx.fillText(sign.text, point.x, point.y);
  ctx.restore();
}

function blitProp(ctx, image, asset, gx, gy) {
  if (!image || !asset) return;
  const point = clubPoint(gx, gy);
  const scale = asset.scale || 1;
  const sourceY = Number(asset.sourceY) || 0;
  const sourceH = image.naturalHeight - sourceY;
  const destW = image.naturalWidth * scale;
  const destH = sourceH * scale;
  const smoothing = ctx.imageSmoothingEnabled;
  const quality = ctx.imageSmoothingQuality;
  let source = image;
  let sx = 0;
  let sy = sourceY;
  let sw = image.naturalWidth;
  let sh = sourceH;
  const cacheRope = asset.id === 'rope' && scale < 0.5 && typeof document !== 'undefined';
  if (cacheRope) {
    source = downscaledProp(image, asset, scale, sourceY, sourceH);
    sx = 0;
    sy = 0;
    sw = source.width;
    sh = source.height;
  }
  ctx.imageSmoothingEnabled = cacheRope ? false : scale < 0.5;
  ctx.imageSmoothingQuality = cacheRope ? 'low' : 'high';
  ctx.drawImage(
    source,
    sx,
    sy,
    sw,
    sh,
    point.x - asset.anchorX * scale,
    point.y - (asset.anchorY - sourceY) * scale,
    destW,
    destH,
  );
  ctx.imageSmoothingEnabled = smoothing;
  ctx.imageSmoothingQuality = quality;
}

export function loadClubArt(base = new URL('../assets/iso-club/', import.meta.url)) {
  const manifestUrl = new URL('manifest.json', base);
  return fetch(manifestUrl).then((response) => {
    if (!response.ok) throw new Error(`club manifest ${response.status}`);
    return response.json();
  }).then((manifest) => {
    const images = {};
    return Promise.all(manifest.assets.map((asset) => new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => {
        images[asset.id] = image;
        resolve();
      };
      image.onerror = () => reject(new Error(asset.file));
      image.src = new URL(asset.file, manifestUrl).href;
    }))).then(() => ({ manifest, images }));
  });
}

/** Room, props, and the supplied people, painter-sorted by foot height. */
const clubParts = { plate: 0, scene: 0, people: 0, frames: 0, kinds: {} };

export function readClubParts(reset = false) {
  const copy = { ...clubParts, kinds: { ...clubParts.kinds } };
  if (reset) {
    clubParts.plate = 0;
    clubParts.scene = 0;
    clubParts.people = 0;
    clubParts.frames = 0;
    clubParts.kinds = {};
  }
  return copy;
}

export function drawIsoClub(ctx, time, people, art, drawLights) {
  const mark = globalThis.__NCC_PROFILE === true;
  if (!plate) plate = buildPlate();
  const plateStart = mark ? performance.now() : 0;
  if (plate) ctx.drawImage(plate, 0, 0);
  if (mark) clubParts.plate += performance.now() - plateStart;
  drawDanceSheen(ctx, time);
  if (typeof drawLights === 'function') drawLights(ctx, time);
  const byId = new Map((art?.manifest?.assets || []).map((asset) => [asset.id, asset]));
  const queue = CLUB_PROPS.map((prop) => ({
    y: clubPoint(prop.gx, prop.gy).y,
    kind: prop.asset,
    paint: () => blitProp(ctx, art?.images?.[prop.asset], byId.get(prop.asset), prop.gx, prop.gy),
  }));
  queue.push({ y: clubPoint(2.4, 1.4).y, kind: 'vine', paint: () => drawVine(ctx, 2.4, 1.35) });
  queue.push({ y: clubPoint(6.4, 1.55).y, kind: 'vine', paint: () => drawVine(ctx, 6.4, 1.5) });
  queue.push({ y: clubPoint(10.2, 1.3).y, kind: 'vine', paint: () => drawVine(ctx, 10.2, 1.25) });
  queue.push({ y: clubPoint(3.9, 4.05).y, kind: 'eq', paint: () => drawEqualizer(ctx, time) });
  queue.push({ y: clubPoint(3.9, 4.5).y, kind: 'speakers', paint: () => drawSpeakers(ctx) });
  queue.push({ y: clubPoint(4.0, 4.95).y, kind: 'decks', paint: () => drawDecks(ctx, time) });
  queue.push({
    y: clubPoint(CLUB_WORDMARK.gx, CLUB_WORDMARK.gy).y + 36,
    kind: 'word',
    paint: () => drawWordmark(ctx, time),
  });
  for (const sign of CLUB_SIGNS) {
    queue.push({ y: clubPoint(sign.gx, sign.gy).y, kind: 'sign', paint: () => drawSign(ctx, sign) });
  }
  for (const person of people || []) {
    queue.push({ y: person.y, person: true, paint: person.paint });
  }
  queue.sort((left, right) => left.y - right.y);
  for (const item of queue) {
    const itemStart = mark ? performance.now() : 0;
    item.paint();
    if (!mark) continue;
    const spent = performance.now() - itemStart;
    const kind = item.kind || (item.person ? 'person' : 'other');
    clubParts.kinds[kind] = (clubParts.kinds[kind] || 0) + spent;
    if (item.person) clubParts.people += spent;
    else clubParts.scene += spent;
  }
  if (mark) clubParts.frames += 1;
}
