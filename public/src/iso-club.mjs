/** Nightclub layout on the shared 2:1 grid. Navigation reads these anchors. No show clock. */

import { worldPoint } from './iso-project.mjs';

export const CLUB_SIZE = Object.freeze({ cols: 24, rows: 16 });
export const CLUB_CAMERA = Object.freeze({ zoom: 2.2, originX: 540, originY: 500 });
export const WALL_H = 120;

const GRID = Object.freeze({
  entry: Object.freeze({ gx: 12.0, gy: 14.2, zone: 'front', activity: 'IDLE' }),
  promA: Object.freeze({ gx: 10.6, gy: 13.8, zone: 'front', activity: 'SOCIALIZING' }),
  promB: Object.freeze({ gx: 11.2, gy: 13.0, zone: 'front', activity: 'IDLE' }),
  promC: Object.freeze({ gx: 13.0, gy: 12.4, zone: 'front', activity: 'SOCIALIZING' }),
  promD: Object.freeze({ gx: 13.6, gy: 12.8, zone: 'front', activity: 'RESTING' }),
  gateA: Object.freeze({ gx: 6.4, gy: 11.6, zone: 'couch', activity: 'IDLE' }),
  gateB: Object.freeze({ gx: 8.6, gy: 11.0, zone: 'couch', activity: 'IDLE' }),
  gateC: Object.freeze({ gx: 10.8, gy: 10.6, zone: 'couch', activity: 'IDLE' }),
  gateD: Object.freeze({ gx: 12.6, gy: 10.2, zone: 'couch', activity: 'IDLE' }),
  westA: Object.freeze({ gx: 3.6, gy: 9.0, zone: 'couch', activity: 'IDLE' }),
  eastA: Object.freeze({ gx: 11.6, gy: 7.4, zone: 'couch', activity: 'IDLE' }),
  sofaL: Object.freeze({ gx: 7.0, gy: 11.2, zone: 'couch', activity: 'SOCIALIZING' }),
  sofaA: Object.freeze({ gx: 8.8, gy: 11.6, zone: 'couch', activity: 'RESTING' }),
  sofaC: Object.freeze({ gx: 10.2, gy: 12.0, zone: 'couch', activity: 'SOCIALIZING' }),
  sofaB: Object.freeze({ gx: 12.0, gy: 11.0, zone: 'couch', activity: 'SOCIALIZING' }),
  sofaR: Object.freeze({ gx: 13.4, gy: 10.4, zone: 'couch', activity: 'RESTING' }),
  upL: Object.freeze({ gx: 2.2, gy: 6.6, zone: 'vip', activity: 'SOCIALIZING' }),
  vipA: Object.freeze({ gx: 4.2, gy: 7.4, zone: 'vip', activity: 'SOCIALIZING' }),
  vipB: Object.freeze({ gx: 2.6, gy: 8.6, zone: 'vip', activity: 'RESTING' }),
  vipC: Object.freeze({ gx: 4.8, gy: 8.8, zone: 'vip', activity: 'SOCIALIZING' }),
  upC: Object.freeze({ gx: 4.6, gy: 4.4, zone: 'dj', activity: 'IDLE' }),
  barA: Object.freeze({ gx: 7.6, gy: 4.6, zone: 'bar', activity: 'SOCIALIZING' }),
  barB: Object.freeze({ gx: 9.8, gy: 5.4, zone: 'bar', activity: 'SOCIALIZING' }),
  barC: Object.freeze({ gx: 8.6, gy: 6.8, zone: 'bar', activity: 'RESTING' }),
  upR: Object.freeze({ gx: 11.2, gy: 6.2, zone: 'bar', activity: 'SOCIALIZING' }),
  danceL: Object.freeze({ gx: 3.6, gy: 5.2, zone: 'dj', activity: 'DANCING' }),
  danceR: Object.freeze({ gx: 5.8, gy: 6.0, zone: 'dj', activity: 'DANCING' }),
  tableL: Object.freeze({ gx: 8.4, gy: 13.6, zone: 'front', activity: 'SOCIALIZING' }),
  tableC: Object.freeze({ gx: 12.2, gy: 13.4, zone: 'front', activity: 'SOCIALIZING' }),
  tableR: Object.freeze({ gx: 14.8, gy: 12.2, zone: 'front', activity: 'SOCIALIZING' }),
});

const BLOCKS = Object.freeze([
  Object.freeze({ gx: 2.7, gy: 1.5, gw: 1.5, gd: 1.15 }),
  Object.freeze({ gx: 8.7, gy: 2.15, gw: 1.7, gd: 1.15 }),
]);

export function clubPoint(gx, gy, z = 0) {
  const world = worldPoint(gx, gy, z);
  const zoom = CLUB_CAMERA.zoom;
  return {
    x: CLUB_CAMERA.originX + world.x * zoom,
    y: CLUB_CAMERA.originY + world.y * zoom,
  };
}

export function clubNodes() {
  const nodes = {};
  for (const [id, node] of Object.entries(GRID)) {
    const screen = clubPoint(node.gx, node.gy);
    nodes[id] = Object.freeze({
      x: screen.x,
      y: screen.y,
      zone: node.zone,
      activity: node.activity,
      gx: node.gx,
      gy: node.gy,
    });
  }
  return Object.freeze(nodes);
}

export function clubWalkBounds() {
  return Object.freeze({ minX: -80, maxX: 1280, minY: 620, maxY: 1860 });
}

export function clubBlocked(x, y) {
  for (const block of BLOCKS) {
    const near = clubPoint(block.gx, block.gy);
    const far = clubPoint(block.gx + block.gw, block.gy + block.gd);
    const minX = Math.min(near.x, far.x);
    const maxX = Math.max(near.x, far.x);
    const minY = Math.min(near.y, far.y);
    const maxY = Math.max(near.y, far.y);
    if (x > minX && x < maxX && y > minY && y < maxY) return true;
  }
  return false;
}

/** One definition, many cells. Dance, carpet, and walkway are kinds of the same diamond. */
export function floorCells() {
  const cells = [];
  for (let gy = 0; gy < CLUB_SIZE.rows; gy += 1) {
    for (let gx = 0; gx < CLUB_SIZE.cols; gx += 1) {
      let kind = (gx + gy) % 2 === 0 ? 'walk-light' : 'walk-dark';
      const dance = gx >= 3 && gx <= 7 && gy >= 4 && gy <= 8;
      const carpet = gy >= 12 && gx >= 9 && gx <= 15;
      const runner = gy >= 9 && gy <= 12 && gx >= 6 && gx <= 9 && Math.abs(gx - gy) < 5;
      if (dance) kind = (gx + gy) % 2 === 0 ? 'dance-light' : 'dance-dark';
      if (carpet || runner) kind = 'carpet';
      cells.push(Object.freeze({ gx, gy, kind }));
    }
  }
  return cells;
}

export function wallCells() {
  const cells = [];
  for (let gx = 0; gx < CLUB_SIZE.cols; gx += 1) cells.push(Object.freeze({ edge: 'right', gx, gy: 0 }));
  for (let gy = 0; gy < CLUB_SIZE.rows; gy += 1) cells.push(Object.freeze({ edge: 'left', gx: 0, gy }));
  return cells;
}

/** Neon title on the booth fascia. Kept below the score line in the wide camera. */
export const CLUB_WORDMARK = Object.freeze({ text: 'NO CHILL CLUB', gx: 4.9, gy: 4.95, z: 12 });

export const CLUB_PROPS = Object.freeze([
  Object.freeze({ id: 'dj-booth', asset: 'dj-booth', gx: 3.35, gy: 3.35 }),
  Object.freeze({ id: 'bar', asset: 'bar', gx: 9.7, gy: 3.15 }),
  Object.freeze({ id: 'stool-a', asset: 'stool', gx: 8.3, gy: 4.15 }),
  Object.freeze({ id: 'stool-b', asset: 'stool', gx: 9.5, gy: 4.55 }),
  Object.freeze({ id: 'stool-c', asset: 'stool', gx: 10.6, gy: 4.35 }),
  Object.freeze({ id: 'stool-d', asset: 'stool', gx: 11.3, gy: 5.05 }),
  Object.freeze({ id: 'vip-sofa', asset: 'sofa', gx: 3.1, gy: 7.15 }),
  Object.freeze({ id: 'vip-sofa-b', asset: 'sofa', gx: 2.5, gy: 8.35 }),
  Object.freeze({ id: 'social-sofa-a', asset: 'sofa', gx: 8.4, gy: 11.15 }),
  Object.freeze({ id: 'social-sofa-b', asset: 'sofa', gx: 11.5, gy: 10.55 }),
  Object.freeze({ id: 'chair-a', asset: 'chair', gx: 9.2, gy: 12.7 }),
  Object.freeze({ id: 'chair-b', asset: 'chair', gx: 12.9, gy: 12.15 }),
  Object.freeze({ id: 'table-a', asset: 'table', gx: 8.7, gy: 13.15 }),
  Object.freeze({ id: 'table-b', asset: 'table', gx: 11.9, gy: 12.55 }),
  Object.freeze({ id: 'table-c', asset: 'table', gx: 4.5, gy: 8.15 }),
  Object.freeze({ id: 'rope-a', asset: 'rope', gx: 10.1, gy: 13.15 }),
  Object.freeze({ id: 'rope-b', asset: 'rope', gx: 12.5, gy: 13.25 }),
  Object.freeze({ id: 'rope-c', asset: 'rope', gx: 9.4, gy: 14.15 }),
  Object.freeze({ id: 'rope-d', asset: 'rope', gx: 13.3, gy: 13.85 }),
  Object.freeze({ id: 'plant-a', asset: 'plant', gx: 1.8, gy: 6.3 }),
  Object.freeze({ id: 'plant-b', asset: 'plant', gx: 6.1, gy: 3.5 }),
  Object.freeze({ id: 'plant-c', asset: 'plant', gx: 14.2, gy: 8.2 }),
  Object.freeze({ id: 'plant-d', asset: 'plant', gx: 5.4, gy: 12.2 }),
]);

export const CLUB_SIGNS = Object.freeze([
  Object.freeze({ text: 'DJ', gx: 3.6, gy: 1.25, fill: '#3a1860' }),
  Object.freeze({ text: 'VIP', gx: 2.3, gy: 6.15, fill: '#6d2a78' }),
  Object.freeze({ text: 'BAR', gx: 10.3, gy: 2.15, fill: '#1d4d74' }),
  Object.freeze({ text: 'WELCOME', gx: 12.1, gy: 14.55, fill: '#6a2848' }),
]);
