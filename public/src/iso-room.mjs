/** One nightclub room. Placements and motion are pure functions of show time. */

import { lookFor } from './party-look.mjs';
import { worldPoint } from './iso-project.mjs';

export const ROOM = Object.freeze({
  cols: 12,
  rows: 10,
  porch: 1,
  wallH: 118,
  avatarH: 62,
  doorH: 86,
  seatH: 22,
  tableH: 26,
  barH: 34,
});

const WALK_SECONDS = 4.4;
const SIT_SECONDS = 3.4;

const CAST = Object.freeze([
  Object.freeze({ id: 0, name: 'คุณพลอย', role: 'walker', gx: 5.5, gy: 10.4 }),
  Object.freeze({ id: 1, name: 'เจ้นสบ', role: 'dance', gx: 8.7, gy: 3.55 }),
  Object.freeze({ id: 2, name: 'ลุงหลุด', role: 'dance', gx: 10.15, gy: 3.35 }),
  Object.freeze({ id: 3, name: 'แมวแว่น', role: 'bar', gx: 2.35, gy: 3.35 }),
  Object.freeze({ id: 4, name: 'ข้าวเหนียว', role: 'table', gx: 7.55, gy: 7.55 }),
]);

/** Front-most ground corner of each solid footprint. The seat cell is the interaction. */
const BLOCKS = Object.freeze([
  Object.freeze({ id: 'bar', gx: 0.4, gy: 0.35, tw: 3.2, td: 1.45 }),
  Object.freeze({ id: 'dj', gx: 8.2, gy: 0.3, tw: 3.3, td: 1.45 }),
  Object.freeze({ id: 'sofa', gx: 1.15, gy: 4.15, tw: 3.3, td: 1.15 }),
  Object.freeze({ id: 'table-a', gx: 7.35, gy: 5.85, tw: 1.35, td: 1.15 }),
  Object.freeze({ id: 'table-b', gx: 9.2, gy: 6.7, tw: 1.25, td: 1.05 }),
]);

const ROUTE = Object.freeze([
  Object.freeze({ gx: 5.5, gy: 10.45 }),
  Object.freeze({ gx: 5.5, gy: 8.7 }),
  Object.freeze({ gx: 5.5, gy: 6.7 }),
  Object.freeze({ gx: 5.15, gy: 6.05 }),
  Object.freeze({ gx: 4.25, gy: 5.45 }),
]);

const SEAT = Object.freeze({ gx: 4.25, gy: 5.45, z: ROOM.seatH });

export function roomBounds() {
  const samples = [
    [0, 0, ROOM.wallH],
    [ROOM.cols, 0, ROOM.wallH],
    [0, ROOM.rows + ROOM.porch, 0],
    [ROOM.cols, ROOM.rows + ROOM.porch, 0],
  ];
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [gx, gy, z] of samples) {
    const point = worldPoint(gx, gy, z);
    minX = Math.min(minX, point.x);
    minY = Math.min(minY, point.y);
    maxX = Math.max(maxX, point.x);
    maxY = Math.max(maxY, point.y);
  }
  return { minX, minY, maxX, maxY };
}

export function blockedCells() {
  const cells = [];
  for (const block of BLOCKS) {
    const x0 = Math.floor(block.gx);
    const y0 = Math.floor(block.gy);
    const x1 = Math.ceil(block.gx + block.tw);
    const y1 = Math.ceil(block.gy + block.td);
    for (let gx = x0; gx < x1; gx += 1) {
      for (let gy = y0; gy < y1; gy += 1) cells.push(`${gx},${gy}`);
    }
  }
  return cells;
}

export function routePoints() {
  return ROUTE.map((point) => ({ gx: point.gx, gy: point.gy }));
}

function smooth(u) {
  const t = Math.max(0, Math.min(1, u));
  return t * t * (3 - 2 * t);
}

function along(points, u) {
  const spans = [];
  let total = 0;
  for (let index = 1; index < points.length; index += 1) {
    const length = Math.hypot(points[index].gx - points[index - 1].gx, points[index].gy - points[index - 1].gy);
    spans.push(length);
    total += length;
  }
  const target = smooth(u) * total;
  let covered = 0;
  for (let index = 0; index < spans.length; index += 1) {
    const length = spans[index];
    if (covered + length >= target || index === spans.length - 1) {
      const local = length === 0 ? 0 : (target - covered) / length;
      const from = points[index];
      const to = points[index + 1];
      return {
        gx: from.gx + (to.gx - from.gx) * local,
        gy: from.gy + (to.gy - from.gy) * local,
        facing: to.gx - from.gx >= 0 ? 1 : -1,
      };
    }
    covered += length;
  }
  const last = points[points.length - 1];
  return { gx: last.gx, gy: last.gy, facing: 1 };
}

function walkerAt(time) {
  const cycle = WALK_SECONDS * 2 + SIT_SECONDS;
  const local = ((Number(time) || 0) % cycle + cycle) % cycle;
  if (local < WALK_SECONDS) {
    const step = along(ROUTE, local / WALK_SECONDS);
    return { ...step, z: 0, state: 'WALKING', pose: local };
  }
  if (local < WALK_SECONDS + SIT_SECONDS) {
    return { gx: SEAT.gx, gy: SEAT.gy, z: SEAT.z, facing: 1, state: 'SITTING', pose: local };
  }
  const back = local - WALK_SECONDS - SIT_SECONDS;
  const step = along([...ROUTE].reverse(), back / WALK_SECONDS);
  return { ...step, z: 0, state: 'WALKING', pose: back };
}

function resident(person, time) {
  const bob = Math.sin(time * 2.2 + person.id) * 0.04;
  if (person.role === 'dance') {
    return {
      gx: person.gx + Math.sin(time * 3 + person.id) * 0.08,
      gy: person.gy + bob,
      z: 0,
      facing: person.id % 2 === 0 ? -1 : 1,
      state: 'DANCING',
      pose: time + person.id,
    };
  }
  return {
    gx: person.gx,
    gy: person.gy + bob,
    z: person.role === 'bar' ? 8 : 0,
    facing: person.role === 'bar' ? -1 : 1,
    state: person.role === 'bar' ? 'BAR' : 'SOCIALIZING',
    pose: time * 0.6 + person.id,
  };
}

/** Five avatar instances. Identity stays on the record. Position comes from the room clock. */
export function occupants(time) {
  const now = Math.max(0, Number(time) || 0);
  return CAST.map((person) => {
    const body = person.role === 'walker' ? walkerAt(now) : resident(person, now);
    return {
      id: person.id,
      name: person.name,
      role: person.role,
      look: lookFor({ id: person.id, color: ['#ffb15a', '#7fd0ff', '#ff8fb8', '#d7c6ff', '#b9ff7a'][person.id] }),
      ...body,
      height: ROOM.avatarH,
    };
  });
}

function sortY(gx, gy) {
  return worldPoint(gx, gy, 0).y;
}

function prop(id, kind, gx, gy, tw, td, height, sortGx, sortGy) {
  return {
    id,
    kind,
    gx,
    gy,
    tw,
    td,
    height,
    sortY: sortY(sortGx, sortGy),
  };
}

/** Sprites in painter order once sorted by sortY. Floors and back walls are separate. */
export function roomSprites(time) {
  const people = occupants(time);
  const sprites = [
    prop('bar-shelf', 'bar-shelf', 0.45, 0.25, 2.9, 0.55, 72, 3.35, 0.8),
    prop('bar-counter', 'bar-counter', 0.55, 0.8, 2.7, 0.85, ROOM.barH, 3.25, 1.65),
    prop('dj-back', 'dj-back', 8.3, 0.25, 3.1, 0.6, 64, 11.4, 0.85),
    prop('dj-deck', 'dj-deck', 8.55, 0.85, 2.6, 0.7, 18, 11.15, 1.55),
    prop('sofa-back', 'sofa-back', 1.2, 4.2, 3.1, 0.55, 38, 4.3, 4.75),
    prop('sofa-seat', 'sofa-seat', 1.2, 4.2, 3.1, 1.35, ROOM.seatH, 2.4, 4.5),
    prop('sofa-lip', 'sofa-lip', 1.25, 5.35, 3.0, 0.28, 10, 4.25, 5.63),
    prop('table-a', 'table', 8.15, 6.15, 1.15, 0.95, ROOM.tableH, 9.3, 7.1),
    prop('table-b', 'table', 9.55, 7.15, 1.05, 0.9, ROOM.tableH, 10.6, 8.05),
    prop('door-left', 'post', 4.35, 10.05, 0.22, 0.22, 74, 4.57, 10.27),
    prop('door-right', 'post', 6.7, 10.05, 0.22, 0.22, 74, 6.92, 10.27),
  ];
  for (const person of people) {
    sprites.push({
      id: `avatar-${person.id}`,
      kind: 'avatar',
      person,
      sortY: sortY(person.gx, person.gy),
    });
  }
  return sprites.sort((left, right) => left.sortY - right.sortY || left.id.localeCompare(right.id));
}

export function sofaOcclusion(time) {
  const sprites = roomSprites(time);
  const order = sprites.map((sprite) => sprite.id);
  return {
    back: order.indexOf('sofa-back'),
    avatar: order.indexOf('avatar-0'),
    lip: order.indexOf('sofa-lip'),
  };
}
