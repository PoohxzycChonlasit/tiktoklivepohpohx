/** One lounge corner. Placements reference shared asset ids. Motion is a pure function of time. */

import { worldPoint } from './iso-project.mjs';

export const ROOM = Object.freeze({
  cols: 6,
  rows: 5,
});

export const WALL_H = 96;

export const CORNER = Object.freeze({
  cols: ROOM.cols,
  rows: ROOM.rows,
  walkSeconds: 4.6,
  sitSeconds: 3.2,
});

/** Front foot of the painted sofa. */
export const SOFA_AT = Object.freeze({ gx: 1.25, gy: 1.45 });

/** Feet rest on the cushion front. Smaller gy is farther up the seat. */
export const SEAT = Object.freeze({
  gx: SOFA_AT.gx,
  gy: SOFA_AT.gy - 1.12,
});

const CHAIR = 'chair';
const LIGHT = 'floor-light';
const DARK = 'floor-dark';

/** One floor definition, many cells. Light and dark are the two painted variants. */
export function floorPlacements(cols = ROOM.cols, rows = ROOM.rows, origin = { gx: 0, gy: 0 }) {
  const tiles = [];
  for (let gy = 0; gy < rows; gy += 1) {
    for (let gx = 0; gx < cols; gx += 1) {
      tiles.push(Object.freeze({
        id: `floor-${origin.gx + gx}-${origin.gy + gy}`,
        asset: (gx + gy) % 2 === 0 ? LIGHT : DARK,
        gx: origin.gx + gx,
        gy: origin.gy + gy,
        layer: 'floor',
      }));
    }
  }
  return tiles;
}

/** Back walls, trims, and the inner corner. Origin moves the whole run. */
export function wallPlacements(cols = ROOM.cols, rows = ROOM.rows, origin = { gx: 0, gy: 0 }) {
  const items = [];
  const ox = origin.gx;
  const oy = origin.gy;
  for (let gx = 0; gx < cols; gx += 1) {
    items.push(Object.freeze({ id: `wall-r-${ox + gx}-${oy}`, asset: 'wall-right', gx: ox + gx, gy: oy, layer: 'wall' }));
    items.push(Object.freeze({ id: `trim-r-${ox + gx}-${oy}`, asset: 'trim-right', gx: ox + gx, gy: oy, layer: 'trim' }));
  }
  for (let gy = 0; gy < rows; gy += 1) {
    items.push(Object.freeze({ id: `wall-l-${ox}-${oy + gy}`, asset: 'wall-left', gx: ox, gy: oy + gy, layer: 'wall' }));
    items.push(Object.freeze({ id: `trim-l-${ox}-${oy + gy}`, asset: 'trim-left', gx: ox, gy: oy + gy, layer: 'trim' }));
  }
  items.push(Object.freeze({ id: `wall-c-${ox}-${oy}`, asset: 'wall-corner', gx: ox, gy: oy, layer: 'corner' }));
  items.push(Object.freeze({ id: `trim-c-${ox}-${oy}`, asset: 'trim-corner', gx: ox, gy: oy, layer: 'corner-trim' }));
  return items;
}

export const PLACEMENTS = Object.freeze([
  Object.freeze({ id: 'sofa-back', asset: 'sofa-back', gx: SOFA_AT.gx, gy: SOFA_AT.gy, sortGx: 0.3, sortGy: 0.15 }),
  Object.freeze({ id: 'sofa-base', asset: 'sofa-base', gx: SOFA_AT.gx, gy: SOFA_AT.gy, sortGx: SEAT.gx, sortGy: SEAT.gy - 0.2 }),
  Object.freeze({ id: 'sofa-front', asset: 'sofa-front', gx: SOFA_AT.gx, gy: SOFA_AT.gy, sortGx: SEAT.gx, sortGy: SEAT.gy + 0.35 }),
  Object.freeze({ id: 'table', asset: 'table', gx: 4.15, gy: 2.05, sortGx: 4.5, sortGy: 2.5 }),
  Object.freeze({ id: 'chair-a', asset: CHAIR, gx: 3.15, gy: 2.85, sortGx: 3.45, sortGy: 3.2 }),
  Object.freeze({ id: 'chair-b', asset: CHAIR, gx: 4.55, gy: 2.4, sortGx: 4.85, sortGy: 2.8 }),
]);

const ROUTE = Object.freeze([
  Object.freeze({ gx: 1.15, gy: 4.2 }),
  Object.freeze({ gx: 1.15, gy: 3.05 }),
  Object.freeze({ gx: 1.55, gy: 2.25 }),
  Object.freeze(SEAT),
]);

function smooth(value) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

export function routePoints() {
  return ROUTE.map((point) => ({ gx: point.gx, gy: point.gy }));
}

/** Tiles the walker should not cross. The seat itself is the destination. */
export function blockedCells() {
  const blocks = [];
  const mark = (gx, gy, tw, td) => {
    for (let y = Math.floor(gy); y <= Math.floor(gy + td - 0.01); y += 1) {
      for (let x = Math.floor(gx); x <= Math.floor(gx + tw - 0.01); x += 1) {
        blocks.push(`${x},${y}`);
      }
    }
  };
  mark(SOFA_AT.gx, SOFA_AT.gy, 1.15, 0.4);
  mark(4.15, 2.05, 0.7, 0.45);
  mark(3.15, 2.85, 0.4, 0.4);
  mark(4.55, 2.4, 0.4, 0.4);
  return blocks;
}

export function walkerAt(time) {
  const now = Math.max(0, Number(time) || 0);
  const cycle = CORNER.walkSeconds + CORNER.sitSeconds;
  const local = now % cycle;
  if (local >= CORNER.walkSeconds) {
    return { gx: SEAT.gx, gy: SEAT.gy, state: 'SITTING', pose: 'sit' };
  }
  const span = CORNER.walkSeconds / (ROUTE.length - 1);
  const index = Math.min(ROUTE.length - 2, Math.floor(local / span));
  const t = smooth((local - index * span) / span);
  const from = ROUTE[index];
  const to = ROUTE[index + 1];
  return {
    gx: from.gx + (to.gx - from.gx) * t,
    gy: from.gy + (to.gy - from.gy) * t,
    state: 'WALKING',
    pose: t > 0.12 && t < 0.88 ? 'walk' : 'stand',
  };
}

function sortY(gx, gy) {
  return worldPoint(gx, gy, 0).y;
}

export function cornerBounds() {
  const right = worldPoint(ROOM.cols, 0, 0);
  const left = worldPoint(0, ROOM.rows, 0);
  const front = worldPoint(ROOM.cols, ROOM.rows, 0);
  return {
    minX: left.x - 16,
    maxX: right.x + 20,
    minY: -WALL_H - 14,
    maxY: front.y + 22,
  };
}

/** Painter order for furniture and the walker. Ground modules are drawn first. */
export function cornerSprites(time) {
  const walker = walkerAt(time);
  const sprites = PLACEMENTS.map((item) => ({
    id: item.id,
    asset: item.asset,
    gx: item.gx,
    gy: item.gy,
    sortY: sortY(item.sortGx, item.sortGy),
  }));
  sprites.push({
    id: 'avatar',
    asset: walker.pose === 'sit' ? 'avatar-sit' : walker.pose === 'walk' ? 'avatar-walk' : 'avatar-stand',
    gx: walker.gx,
    gy: walker.gy,
    sortY: sortY(walker.gx, walker.gy),
    walker,
  });
  return sprites.sort((leftSprite, rightSprite) => leftSprite.sortY - rightSprite.sortY || leftSprite.id.localeCompare(rightSprite.id));
}

export function sofaOcclusion(time) {
  const order = cornerSprites(time).map((sprite) => sprite.id);
  return {
    back: order.indexOf('sofa-back'),
    base: order.indexOf('sofa-base'),
    avatar: order.indexOf('avatar'),
    front: order.indexOf('sofa-front'),
  };
}
