import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { cameraFor, projectPoint } from '../public/src/iso-project.mjs';
import { CORNER, PLACEMENTS, ROOM, SEAT, SOFA_AT, blockedCells, cornerBounds, cornerSprites, floorPlacements, routePoints, sofaOcclusion, walkerAt, wallPlacements } from '../public/src/iso-corner.mjs';

test('the lounge corner walks one avatar onto the sofa and keeps the front apron in front', () => {
  const early = walkerAt(0.2);
  assert.equal(early.state, 'WALKING');
  assert.ok(early.gy > 3.5);
  const mid = walkerAt(2);
  assert.equal(mid.state, 'WALKING');
  assert.ok(mid.gy < early.gy);
  const sitting = walkerAt(CORNER.walkSeconds + 0.4);
  assert.equal(sitting.state, 'SITTING');
  assert.equal(sitting.pose, 'sit');
  assert.equal(sitting.gx, SEAT.gx);
  assert.equal(sitting.gy, SEAT.gy);
  const order = sofaOcclusion(CORNER.walkSeconds + 0.4);
  assert.ok(order.back < order.base);
  assert.ok(order.base < order.avatar);
  assert.ok(order.avatar < order.front);
  const chairs = PLACEMENTS.filter((item) => item.asset === 'chair');
  assert.equal(chairs.length, 2);
  assert.equal(new Set(chairs.map((item) => item.asset)).size, 1);
  const floor = floorPlacements();
  assert.equal(floor.length, ROOM.cols * ROOM.rows);
  assert.ok(floor.filter((item) => item.asset === 'floor-light').length > 1);
  assert.ok(floor.filter((item) => item.asset === 'floor-dark').length > 1);
  const walls = wallPlacements();
  assert.equal(walls.filter((item) => item.asset === 'wall-right').length, ROOM.cols);
  assert.equal(walls.filter((item) => item.asset === 'wall-left').length, ROOM.rows);
  assert.equal(walls.filter((item) => item.asset === 'wall-corner').length, 1);
  const grown = wallPlacements(8, 6, { gx: 2, gy: 1 });
  assert.equal(grown.filter((item) => item.asset === 'wall-right').length, 8);
  assert.equal(floorPlacements(8, 6).length, 48);
  assert.equal(PLACEMENTS.find((item) => item.id === 'sofa-back').gx, SOFA_AT.gx);
  const blocked = new Set(blockedCells());
  for (const point of routePoints().slice(0, -1)) {
    assert.equal(blocked.has(`${Math.floor(point.gx)},${Math.floor(point.gy)}`), false);
  }
  const again = cornerSprites(3).map((sprite) => [sprite.id, sprite.asset, sprite.sortY]);
  assert.deepEqual(again, cornerSprites(3).map((sprite) => [sprite.id, sprite.asset, sprite.sortY]));
});

test('shared iso sprites exist and the corner page does not open a world director', async () => {
  const manifest = JSON.parse(await readFile(new URL('../public/assets/iso-painted/manifest.json', import.meta.url), 'utf8'));
  assert.equal(manifest.projection, '2:1');
  assert.equal(manifest.unitPx, 32);
  assert.equal(manifest.method, 'painted-isometric');
  const ids = manifest.assets.map((asset) => asset.id);
  for (const id of ['shell', 'floor-light', 'floor-dark', 'wall-left', 'wall-right', 'wall-corner', 'trim-left', 'trim-right', 'trim-corner', 'sofa-back', 'sofa-base', 'sofa-front', 'table', 'chair', 'avatar-stand', 'avatar-walk', 'avatar-sit', 'shadow']) {
    assert.equal(ids.includes(id), true, id);
  }
  const chair = manifest.assets.find((asset) => asset.id === 'chair');
  const users = PLACEMENTS.filter((item) => item.asset === 'chair');
  assert.equal(users.length, 2);
  assert.ok(chair.pixelScale > 0 && chair.pixelScale <= 1);
  for (const asset of manifest.assets) {
    assert.ok(asset.width > 8);
    assert.ok(asset.height > 8);
    const png = await readFile(new URL(`../public/assets/iso-painted/${asset.file}`, import.meta.url));
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  }
  const page = await readFile(new URL('../public/iso/index.html', import.meta.url), 'utf8');
  const draw = await readFile(new URL('../public/src/iso-corner-draw.mjs', import.meta.url), 'utf8');
  assert.equal(page.includes('WorldDirector'), false);
  assert.equal(draw.includes('WorldDirector'), false);
  assert.equal(draw.includes('iso-painted'), true);
  assert.equal(draw.includes('imageSmoothingEnabled = false'), true);
  assert.equal(page.includes('drawCorner'), true);
  const camera = cameraFor(cornerBounds(), 1080, 1920, { zoom: 1 });
  const step = projectPoint(1, 0, 0, camera).x - projectPoint(0, 0, 0, camera).x;
  assert.ok(step > 20);
});
