import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { cameraFor, projectPoint, worldPoint } from '../public/src/iso-project.mjs';
import { ROOM, blockedCells, occupants, roomBounds, roomSprites, routePoints, sofaOcclusion } from '../public/src/iso-room.mjs';

test('the floor uses a fixed 2:1 projection and one camera', () => {
  const camera = { originX: 400, originY: 200, zoom: 1 };
  const origin = projectPoint(0, 0, 0, camera);
  const east = projectPoint(1, 0, 0, camera);
  const south = projectPoint(0, 1, 0, camera);
  const front = projectPoint(1, 1, 0, camera);
  assert.deepEqual(origin, { x: 400, y: 200 });
  assert.equal(east.x - origin.x, 32);
  assert.equal(east.y - origin.y, 16);
  assert.equal(south.x - origin.x, -32);
  assert.equal(south.y - origin.y, 16);
  assert.equal(front.x - origin.x, 0);
  assert.equal(front.y - origin.y, 32);
  const raised = projectPoint(0, 0, 20, camera);
  assert.equal(raised.y, origin.y - 20);
  const wide = cameraFor(roomBounds(), 1080, 1920, { zoom: 2 });
  const fitted = cameraFor(roomBounds(), 1080, 1920, { zoom: 1 });
  const wideSpan = projectPoint(1, 0, 0, wide).x - projectPoint(0, 0, 0, wide).x;
  const fitSpan = projectPoint(1, 0, 0, fitted).x - projectPoint(0, 0, 0, fitted).x;
  assert.ok(wideSpan > fitSpan * 1.9);
});

test('five small avatars share the room scale and one walker uses the sofa', () => {
  const people = occupants(0.2);
  assert.equal(people.length, 5);
  assert.equal(new Set(people.map((person) => person.id)).size, 5);
  const walker = people.find((person) => person.role === 'walker');
  assert.equal(walker.state, 'WALKING');
  assert.equal(walker.name, 'คุณพลอย');
  assert.ok(walker.gy > 9);
  const sitting = occupants(5).find((person) => person.role === 'walker');
  assert.equal(sitting.state, 'SITTING');
  assert.equal(sitting.z, ROOM.seatH);
  const later = occupants(2).find((person) => person.role === 'walker');
  assert.ok(later.gy < walker.gy);
  assert.ok(ROOM.avatarH > ROOM.seatH);
  assert.ok(ROOM.avatarH > ROOM.tableH);
  assert.ok(ROOM.avatarH < ROOM.doorH);
  assert.ok(ROOM.avatarH < ROOM.wallH);
  assert.ok(ROOM.avatarH / 64 < 1.2);
  const blocked = new Set(blockedCells());
  for (const point of routePoints().slice(0, -1)) {
    assert.equal(blocked.has(`${Math.floor(point.gx)},${Math.floor(point.gy)}`), false);
  }
  const order = sofaOcclusion(5);
  assert.ok(order.back < order.avatar);
  assert.ok(order.avatar < order.lip);
  const again = roomSprites(5).map((sprite) => [sprite.id, sprite.sortY]);
  assert.deepEqual(again, roomSprites(5).map((sprite) => [sprite.id, sprite.sortY]));
});

test('the isometric proof does not open a second world director', async () => {
  const files = await Promise.all([
    readFile(new URL('../public/src/iso-project.mjs', import.meta.url), 'utf8'),
    readFile(new URL('../public/src/iso-room.mjs', import.meta.url), 'utf8'),
    readFile(new URL('../public/src/iso-draw.mjs', import.meta.url), 'utf8'),
    readFile(new URL('../public/iso/index.html', import.meta.url), 'utf8'),
  ]);
  for (const source of files) assert.equal(source.includes('WorldDirector'), false);
  assert.equal(worldPoint(2, 1, 0).y > worldPoint(2, 0, 0).y, true);
});
