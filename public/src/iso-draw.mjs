/** Draws the isolated isometric room. The caller owns the canvas and the camera. */

import { cameraFor, projectPoint } from './iso-project.mjs';
import { ROOM, roomBounds, roomSprites } from './iso-room.mjs';

export function viewCamera(viewW, viewH, options) {
  return cameraFor(roomBounds(), viewW, viewH, options);
}

function diamond(ctx, gx, gy, camera) {
  const back = projectPoint(gx, gy, 0, camera);
  const right = projectPoint(gx + 1, gy, 0, camera);
  const front = projectPoint(gx + 1, gy + 1, 0, camera);
  const left = projectPoint(gx, gy + 1, 0, camera);
  ctx.beginPath();
  ctx.moveTo(back.x, back.y);
  ctx.lineTo(right.x, right.y);
  ctx.lineTo(front.x, front.y);
  ctx.lineTo(left.x, left.y);
  ctx.closePath();
}

function fillDiamond(ctx, gx, gy, camera, fill, stroke) {
  diamond(ctx, gx, gy, camera);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(1, camera.zoom);
    ctx.stroke();
  }
}

function face(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let index = 1; index < points.length; index += 1) ctx.lineTo(points[index].x, points[index].y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function prism(ctx, sprite, camera, top, leftColor, rightColor) {
  const { gx, gy, tw, td, height } = sprite;
  const base = sprite.z || 0;
  const p = (x, y, z) => projectPoint(x, y, z, camera);
  const frontLeft = p(gx, gy + td, base);
  const front = p(gx + tw, gy + td, base);
  const frontRight = p(gx + tw, gy, base);
  const frontLeftTop = p(gx, gy + td, base + height);
  const frontTop = p(gx + tw, gy + td, base + height);
  const frontRightTop = p(gx + tw, gy, base + height);
  const backTop = p(gx, gy, base + height);
  face(ctx, [frontLeft, front, frontTop, frontLeftTop], leftColor);
  face(ctx, [front, frontRight, frontRightTop, frontTop], rightColor);
  face(ctx, [frontLeftTop, frontTop, frontRightTop, backTop], top);
}

function drawFloor(ctx, camera) {
  for (let gy = 0; gy < ROOM.rows + ROOM.porch; gy += 1) {
    for (let gx = 0; gx < ROOM.cols; gx += 1) {
      const porch = gy >= ROOM.rows;
      const aisle = gx >= 5 && gx <= 6;
      const dance = gx >= 7 && gx <= 10 && gy >= 2 && gy <= 4;
      let fill = (gx + gy) % 2 === 0 ? '#2c2348' : '#241c3c';
      if (porch) fill = '#3a2d22';
      else if (dance) fill = (gx + gy) % 2 === 0 ? '#3c2d62' : '#342654';
      else if (aisle) fill = (gx + gy) % 2 === 0 ? '#342a52' : '#2b2346';
      fillDiamond(ctx, gx, gy, camera, fill, 'rgba(255, 226, 186, 0.14)');
    }
  }
}

function drawWalls(ctx, camera) {
  const p = (gx, gy, z) => projectPoint(gx, gy, z, camera);
  for (let gx = 0; gx < ROOM.cols; gx += 1) {
    const groundA = p(gx, 0, 0);
    const groundB = p(gx + 1, 0, 0);
    const topB = p(gx + 1, 0, ROOM.wallH);
    const topA = p(gx, 0, ROOM.wallH);
    face(ctx, [groundA, groundB, topB, topA], gx % 2 === 0 ? '#3a2d58' : '#342850');
  }
  for (let gy = 0; gy < ROOM.rows; gy += 1) {
    const groundA = p(0, gy, 0);
    const groundB = p(0, gy + 1, 0);
    const topB = p(0, gy + 1, ROOM.wallH);
    const topA = p(0, gy, ROOM.wallH);
    face(ctx, [groundA, groundB, topB, topA], gy % 2 === 0 ? '#2a3358' : '#243050');
  }
  ctx.strokeStyle = 'rgba(255, 214, 150, 0.45)';
  ctx.lineWidth = Math.max(2, camera.zoom * 2);
  ctx.beginPath();
  const capA = p(0, 0, ROOM.wallH);
  const capB = p(ROOM.cols, 0, ROOM.wallH);
  const capC = p(0, ROOM.rows, ROOM.wallH);
  ctx.moveTo(capB.x, capB.y);
  ctx.lineTo(capA.x, capA.y);
  ctx.lineTo(capC.x, capC.y);
  ctx.stroke();
}

function drawAvatar(ctx, person, camera) {
  const feet = projectPoint(person.gx, person.gy, person.z, camera);
  const height = person.height * camera.zoom;
  const width = height * 0.34;
  const sit = person.state === 'SITTING';
  const step = person.state === 'WALKING' ? Math.sin(person.pose * 7) : Math.sin(person.pose * 2) * 0.35;
  const face = person.facing === -1 ? -1 : 1;
  ctx.save();
  ctx.translate(feet.x, feet.y);
  ctx.scale(face, 1);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, width * 0.7, width * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
  const leg = sit ? height * 0.18 : height * 0.38;
  ctx.strokeStyle = person.look.skin;
  ctx.lineWidth = Math.max(2, width * 0.18);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-width * 0.16, -leg);
  ctx.lineTo(-width * 0.22, -4 + (sit ? 0 : step * 4));
  ctx.moveTo(width * 0.16, -leg);
  ctx.lineTo(width * 0.22, -4 - (sit ? 0 : step * 4));
  ctx.stroke();
  ctx.fillStyle = person.look.palette;
  const bodyTop = sit ? height * 0.72 : height * 0.86;
  ctx.fillRect(-width * 0.42, -bodyTop, width * 0.84, bodyTop - leg + width * 0.2);
  ctx.strokeStyle = person.look.palette;
  ctx.beginPath();
  ctx.moveTo(-width * 0.4, -bodyTop + width * 0.4);
  ctx.lineTo(-width * 0.7, -bodyTop + width * 0.9 + step * 5);
  ctx.moveTo(width * 0.4, -bodyTop + width * 0.4);
  ctx.lineTo(width * 0.7, -bodyTop + width * 0.9 - step * 5);
  ctx.stroke();
  ctx.fillStyle = person.look.skin;
  ctx.beginPath();
  ctx.arc(0, -bodyTop - width * 0.15, width * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = person.look.hairColor;
  ctx.fillRect(-width * 0.34, -bodyTop - width * 0.5, width * 0.68, width * 0.22);
  ctx.restore();
  if (person.role === 'walker') {
    ctx.font = `${Math.max(11, 13 * camera.zoom)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1a1028';
    const label = person.state === 'SITTING' ? `${person.name} · นั่ง` : person.name;
    const box = Math.min(148, ctx.measureText(label).width + 16);
    ctx.fillRect(feet.x - box / 2, feet.y - height - 28 * camera.zoom, box, 18 * Math.max(camera.zoom, 0.8));
    ctx.fillStyle = '#fff8ef';
    ctx.fillText(label, feet.x, feet.y - height - 15 * camera.zoom);
  }
}

function drawSprite(ctx, sprite, camera) {
  if (sprite.kind === 'avatar') {
    drawAvatar(ctx, sprite.person, camera);
    return;
  }
  const colors = {
    'bar-shelf': ['#1a2740', '#142033', '#101828'],
    'bar-counter': ['#8a5a34', '#6b4226', '#a87448'],
    'dj-back': ['#17324a', '#102033', '#1d4d62'],
    'dj-deck': ['#2fe0d0', '#14786f', '#8ff6ee'],
    'sofa-back': ['#8d63b8', '#5a3c86', '#b48ad4'],
    'sofa-seat': ['#d7b4ef', '#8d63b8', '#f0def8'],
    'sofa-lip': ['#6a458f', '#4d3270', '#8d63b8'],
    table: ['#e7d3a1', '#b89262', '#f3e4c4'],
    post: ['#6a4a22', '#3a2a18', '#c9a36a'],
    rail: ['#e1b15a', '#8a6230', '#f0d7a0'],
  };
  const [top, left, right] = colors[sprite.kind] || colors[sprite.kind === 'table' ? 'table' : 'post'];
  if (sprite.kind === 'table') {
    const foot = projectPoint(sprite.gx + sprite.tw / 2, sprite.gy + sprite.td / 2, 0, camera);
    const cap = projectPoint(sprite.gx + sprite.tw / 2, sprite.gy + sprite.td / 2, sprite.height, camera);
    ctx.strokeStyle = left;
    ctx.lineWidth = Math.max(3, 5 * camera.zoom);
    ctx.beginPath();
    ctx.moveTo(foot.x, foot.y);
    ctx.lineTo(cap.x, cap.y);
    ctx.stroke();
    prism(ctx, { ...sprite, z: Math.max(0, sprite.height - 7), height: 7 }, camera, top, left, right);
  } else {
    prism(ctx, sprite, camera, top, left, right);
  }
  if (sprite.kind === 'bar-shelf') {
    for (let index = 0; index < 5; index += 1) {
      const bottle = projectPoint(sprite.gx + 0.45 + index * 0.5, sprite.gy + 0.35, sprite.height, camera);
      ctx.fillStyle = ['#57d2ff', '#ffd36a', '#ff7aa2', '#b9ff7a', '#d7c6ff'][index];
      ctx.fillRect(bottle.x - 3 * camera.zoom, bottle.y - 16 * camera.zoom, 6 * camera.zoom, 16 * camera.zoom);
    }
  }
}

export function drawIsoRoom(ctx, viewW, viewH, time, options = {}) {
  const camera = options.camera || viewCamera(viewW, viewH, options);
  ctx.clearRect(0, 0, viewW, viewH);
  ctx.fillStyle = '#100a1c';
  ctx.fillRect(0, 0, viewW, viewH);
  const glow = ctx.createRadialGradient(viewW * 0.5, viewH * 0.42, 20, viewW * 0.5, viewH * 0.42, viewW * 0.55);
  glow.addColorStop(0, 'rgba(120, 90, 180, 0.35)');
  glow.addColorStop(1, 'rgba(16, 10, 28, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, viewW, viewH);
  drawFloor(ctx, camera);
  drawWalls(ctx, camera);
  for (const sprite of roomSprites(time)) drawSprite(ctx, sprite, camera);
  ctx.fillStyle = '#fff6e8';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('DEMO · ISO ROOM', 16, 28);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#d9c7ee';
  ctx.fillText('NO CHILL CLUB', 16, 46);
  return camera;
}
