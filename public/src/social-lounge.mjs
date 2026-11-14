/** Original lounge set and local speech. Zone furniture is drawn here. Avatars stay on the shared dancer. */

import { CHARACTER } from './party-dancer.mjs';

const AMBIENCE = Object.freeze(['โยกตามบีต', 'โซนนี้ไม่ว่าง', 'ขอเพลงต่อ', 'นั่งก่อนก็ได้']);

export function displayName(value) {
  const cleaned = String(value ?? '')
    .replace(/[\u0000-\u001f<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 22);
  return cleaned || 'DEMO';
}

/** Event lines belong to the actor. Ambience lines are labeled DEMO and are not live quotes. */
export function loungeLines(crowd, scene, time) {
  const now = Number(time) || 0;
  const current = scene?.current;
  const eventLines = [];
  for (const dancer of crowd) {
    const speaking = dancer.speechText && dancer.speechUntil > now;
    const acting = current && Array.isArray(current.actors) && current.actors.includes(dancer.id);
    if (speaking) {
      eventLines.push({
        id: dancer.id,
        text: String(dancer.speechText).slice(0, 42),
        kind: 'event',
        demo: Boolean(dancer.speechDemo),
      });
      continue;
    }
    if (!acting) continue;
    const giftText = current.source === 'gift' ? (current.label || 'GIFT') : '';
    const text = String(current.text || (current.type === 'join' ? 'มาแล้ว' : giftText)).slice(0, 42);
    if (text) eventLines.push({ id: dancer.id, text, kind: 'event', demo: Boolean(current.demo) });
  }
  if (eventLines.length) return eventLines;
  const beat = Math.floor(Math.max(0, Number(time) || 0) / 3.2);
  return crowd
    .filter((dancer) => (dancer.id + beat) % 6 === 0)
    .slice(0, 4)
    .map((dancer) => ({
      id: dancer.id,
      text: AMBIENCE[(dancer.id + beat) % AMBIENCE.length],
      kind: 'ambience',
      demo: true,
    }));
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

function sign(ctx, text, x, y, fill) {
  ctx.save();
  ctx.font = '800 28px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const width = ctx.measureText(text).width + 28;
  ctx.fillStyle = fill;
  roundRect(ctx, x - width / 2, y - 22, width, 44, 12);
  ctx.fill();
  ctx.fillStyle = '#fff8ef';
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Room shell and furniture. The circular stage plate is not used. */
export function drawLoungeRoom(ctx, time) {
  const seconds = Number.isFinite(time) ? time : 0;
  const pulse = 0.5 + Math.sin(seconds * Math.PI * 4) * 0.5;
  ctx.save();
  ctx.fillStyle = '#100a1c';
  ctx.fillRect(0, 470, 1080, 1280);
  ctx.fillStyle = '#1a1230';
  ctx.fillRect(36, 530, 1008, 1120);
  ctx.strokeStyle = 'rgba(186, 214, 255, 0.35)';
  ctx.lineWidth = 6;
  ctx.strokeRect(52, 548, 976, 64);
  for (let i = 0; i < 14; i += 1) {
    const x = 90 + i * 68;
    ctx.fillStyle = i % 2 === 0 ? `rgba(255, 214, 120, ${0.35 + pulse * 0.4})` : 'rgba(120, 220, 255, 0.45)';
    ctx.beginPath();
    ctx.arc(x, 580, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 18; i += 1) {
    const drift = (seconds * 40 + i * 90) % 700;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,180,220,0.7)' : 'rgba(180,230,255,0.65)';
    ctx.fillRect(80 + ((i * 53) % 920), 500 + (drift % 180), 6, 10);
  }

  ctx.fillStyle = '#3a2158';
  roundRect(ctx, 60, 900, 400, 130, 36);
  ctx.fill();
  ctx.fillStyle = '#ff8fb8';
  roundRect(ctx, 76, 916, 368, 78, 28);
  ctx.fill();
  sign(ctx, 'VIP', 170, 860, '#6d2a78');

  ctx.fillStyle = '#14243c';
  roundRect(ctx, 660, 860, 370, 190, 24);
  ctx.fill();
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      ctx.fillStyle = ['#57d2ff', '#ffd36a', '#ff7aa2', '#b9ff7a', '#d7c6ff'][(row + col) % 5];
      roundRect(ctx, 684 + col * 42, 900 + row * 40, 16, 28, 6);
      ctx.fill();
    }
  }
  sign(ctx, 'BAR', 900, 824, '#1d4d74');

  ctx.fillStyle = '#102033';
  roundRect(ctx, 400, 790, 280, 92, 20);
  ctx.fill();
  ctx.fillStyle = `rgba(70, 230, 255, ${0.35 + pulse * 0.35})`;
  ctx.beginPath();
  ctx.ellipse(540, 838, 92, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241433';
  roundRect(ctx, 470, 868, 140, 28, 10);
  ctx.fill();
  sign(ctx, 'DJ', 540, 748, '#17324a');

  ctx.fillStyle = '#5d3c86';
  roundRect(ctx, 170, 1168, 310, 70, 26);
  ctx.fill();
  roundRect(ctx, 600, 1168, 310, 70, 26);
  ctx.fill();
  sign(ctx, 'SOFA', 325, 1204, '#3a2458');
  ctx.strokeStyle = 'rgba(255, 236, 210, 0.16)';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(72, 1588);
  ctx.lineTo(960, 1588);
  ctx.moveTo(120, 1336);
  ctx.lineTo(960, 1336);
  ctx.moveTo(120, 1104);
  ctx.lineTo(960, 1104);
  ctx.moveTo(540, 1104);
  ctx.lineTo(540, 996);
  ctx.stroke();
  ctx.fillStyle = '#3a2a18';
  roundRect(ctx, 40, 1528, 56, 92, 10);
  ctx.fill();
  sign(ctx, 'IN', 68, 1504, '#6a4a22');

  ctx.fillStyle = '#e7d3a1';
  for (const x of [140, 340, 540, 740, 940]) {
    ctx.beginPath();
    ctx.ellipse(x, 1454, 78, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9a56a';
    ctx.fillRect(x - 8, 1462, 16, 36);
    ctx.fillStyle = '#e7d3a1';
  }
  ctx.restore();
}

/** Name under the feet. The portrait itself sits inside the shared head, smaller than the torso. */
export function drawLoungeHead(ctx, dancer) {
  ctx.save();
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#1a1028';
  const name = displayName(dancer.label).slice(0, 12);
  const width = Math.min(132, ctx.measureText(name).width + 14);
  roundRect(ctx, dancer.x - width / 2, dancer.y + 8, width, 22, 8);
  ctx.fill();
  ctx.fillStyle = '#fff8ef';
  ctx.fillText(name, dancer.x, dancer.y + 11);
  ctx.restore();
}

export function drawLoungeBubbles(ctx, crowd, lines) {
  const byId = new Map(lines.map((line) => [line.id, line]));
  ctx.save();
  ctx.font = '700 22px system-ui, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const dancer of crowd) {
    const line = byId.get(dancer.id);
    if (!line) continue;
    const scale = dancer.scale || 1;
    const headY = dancer.y + (CHARACTER.headY - 36) * scale;
    const text = line.kind === 'ambience' ? `DEMO · ${line.text}` : line.text;
    const width = Math.min(220, Math.max(96, ctx.measureText(text).width + 28));
    const side = dancer.x < 620 ? 1 : -1;
    const rawX = dancer.x + side * (36 + (side < 0 ? width : 0));
    const x = Math.max(16, Math.min(1080 - width - 16, rawX));
    const y = headY - 70;
    ctx.fillStyle = line.kind === 'event' ? '#fff4c8' : '#f4f7ff';
    roundRect(ctx, x, y, width, 42, 16);
    ctx.fill();
    const tailX = side > 0 ? x + 22 : x + width - 22;
    ctx.beginPath();
    ctx.moveTo(tailX - 8, y + 42);
    ctx.lineTo(tailX + 8, y + 42);
    ctx.lineTo(tailX, y + 54);
    ctx.fill();
    ctx.fillStyle = '#24182f';
    ctx.fillText(text, x + width / 2, y + 21);
  }
  ctx.restore();
}
