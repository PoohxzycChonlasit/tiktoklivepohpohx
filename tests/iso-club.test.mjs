import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { clubNodes, clubPoint, floorCells, CLUB_PROPS, CLUB_SIGNS, CLUB_WORDMARK } from '../public/src/iso-club.mjs';
import { aimClubCamera } from '../public/src/club-stage.mjs';
import { HOME_IDS, loungeLife } from '../public/src/lounge-life.mjs';
import { worldPoint } from '../public/src/iso-project.mjs';

test('the nightclub keeps one 2:1 floor and every zone', () => {
  const origin = worldPoint(0, 0, 0);
  const east = worldPoint(1, 0, 0);
  const south = worldPoint(0, 1, 0);
  assert.equal(east.x - origin.x, 32);
  assert.equal(east.y - origin.y, 16);
  assert.equal(south.x - origin.x, -32);
  assert.equal(south.y - origin.y, 16);
  const screen = clubPoint(1, 0);
  const back = clubPoint(0, 0);
  assert.ok(screen.x - back.x > 40);
  assert.ok(Math.abs((screen.y - back.y) / (screen.x - back.x) - 0.5) < 0.02);
  const kinds = new Set(floorCells().map((cell) => cell.kind));
  for (const kind of ['walk-light', 'walk-dark', 'dance-light', 'dance-dark', 'carpet']) {
    assert.equal(kinds.has(kind), true);
  }
  const zones = new Set(Object.values(clubNodes()).map((node) => node.zone));
  for (const zone of ['dj', 'vip', 'bar', 'couch', 'front']) assert.equal(zones.has(zone), true);
  for (const label of ['DJ', 'VIP', 'BAR', 'WELCOME']) {
    assert.equal(CLUB_SIGNS.some((sign) => sign.text === label), true);
  }
  const chairs = CLUB_PROPS.filter((prop) => prop.asset === 'chair');
  assert.equal(chairs.length, 2);
  assert.equal(new Set(chairs.map((prop) => prop.asset)).size, 1);
  assert.equal(HOME_IDS.length, 20);
  const homes = HOME_IDS.map((id) => clubNodes()[id]);
  let closest = Infinity;
  for (let i = 0; i < homes.length; i += 1) {
    for (let j = i + 1; j < homes.length; j += 1) {
      closest = Math.min(closest, Math.hypot(homes[i].x - homes[j].x, homes[i].y - homes[j].y));
    }
  }
  assert.ok(closest >= 36, `home spacing ${closest}`);
  const seated = loungeLife({ id: 11, user: 'demo', lastActive: 0 }, 0);
  assert.equal(['couch', 'vip', 'bar', 'dj', 'front'].includes(seated.zone), true);
  const title = clubPoint(CLUB_WORDMARK.gx, CLUB_WORDMARK.gy, CLUB_WORDMARK.z);
  assert.ok(title.y > 680, `wordmark y ${title.y}`);
  const dance = floorCells().filter((cell) => cell.kind.startsWith('dance'));
  assert.ok(dance.length >= 20);
  const sender = { x: 420, y: 1460 };
  const solo = aimClubCamera('solo', sender, { scale: 1.85, x: 540, y: 1340 });
  assert.equal(solo.scale, 1.85);
  assert.equal(solo.x, sender.x + 36);
  assert.equal(solo.y, sender.y - 24);
  const other = aimClubCamera('solo', { x: 800, y: 900 }, { scale: 1.85, x: 540, y: 1340 });
  assert.notEqual(other.x, solo.x);
  assert.equal(aimClubCamera(null, sender, { scale: 1, x: 540, y: 980 }).scale, 1);
});

test('the overlay still has one director path and the iso club draw', async () => {
  const [stage, app] = await Promise.all([
    readFile(new URL('../public/src/club-stage.mjs', import.meta.url), 'utf8'),
    readFile(new URL('../public/src/console-app.mjs', import.meta.url), 'utf8'),
  ]);
  assert.match(stage, /drawIsoClub/);
  assert.match(stage, /aimCamera/);
  assert.match(stage, /danceStyleAt/);
  const css = await readFile(new URL('../public/styles.css', import.meta.url), 'utf8');
  assert.match(css, /gift-feature\{[^}]*right:/);
  assert.doesNotMatch(css, /gift-feature\{[^}]*top:34%/);
  assert.equal(app.match(/new WorldDirector\(/g).length, 1);
  assert.equal(stage.includes('new WorldDirector'), false);
});
