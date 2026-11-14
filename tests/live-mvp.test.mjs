import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { AudioDirector } from '../public/src/audio-director.mjs';
import {
  CLUB,
  FOOT_SOURCE_Y,
  SOLO_SCALE,
  WARP_MAX_Y,
  cameraTarget,
  glideCamera,
  grooveAt,
} from '../public/src/tee-groove.mjs';

test('grounded groove meets itself in position and speed', () => {
  const start = grooveAt(0);
  const seam = grooveAt(4);
  assert.equal(start.lead, 0);
  assert.equal(seam.lead, 0);
  assert.equal(Math.abs(start.follow), 0);
  assert.equal(Math.abs(seam.follow), 0);
  assert.equal(start.sway, 0);
  assert.ok(Math.abs(seam.sway) < 1e-12);
  const slope = (t) => (grooveAt(t + 0.0005).lead - grooveAt(t - 0.0005).lead) / 0.001;
  assert.ok(Math.abs(slope(0)) < 0.02);
  assert.ok(Math.abs(slope(4)) < 0.02);
  assert.ok(Math.abs(grooveAt(2).lead - 22) < 1e-9);
  assert.ok(Math.abs(grooveAt(2).follow + 10) < 1e-9);
  assert.ok(WARP_MAX_Y < FOOT_SOURCE_Y);
});

test('solo camera glides out and returns to club wide', () => {
  let camera = { scale: CLUB.scale, x: CLUB.x, y: CLUB.y };
  const solo = cameraTarget('solo');
  assert.equal(solo.scale, SOLO_SCALE);
  assert.ok(solo.y < CLUB.y + 500);
  for (let i = 0; i < 90; i += 1) camera = glideCamera(camera, solo, 0.016);
  assert.ok(camera.scale > 1.7);
  const club = cameraTarget(null);
  assert.equal(club.scale, 1);
  for (let i = 0; i < 90; i += 1) camera = glideCamera(camera, club, 0.016);
  assert.ok(camera.scale < 1.2);
  assert.equal(cameraTarget('join').scale, 1.14);
});

test('overlay keeps the hoodie rollback and the planted tee groove', async () => {
  const [stage, club, groove, manifest] = await Promise.all([
    readFile(new URL('../public/src/stage-renderer.mjs', import.meta.url), 'utf8'),
    readFile(new URL('../public/src/club-stage.mjs', import.meta.url), 'utf8'),
    readFile(new URL('../public/src/tee-groove.mjs', import.meta.url), 'utf8'),
    readFile(new URL('../public/assets/club/manifest.json', import.meta.url), 'utf8'),
  ]);
  const parsed = JSON.parse(manifest);
  assert.equal(parsed.hero.id, 'orange-hoodie');
  assert.match(club, /createTeeDancer/);
  assert.match(club, /drawHoodie/);
  assert.match(stage, /createClubStage/);
  assert.match(stage, /setProfileBadge/);
  assert.match(stage, /'DEMO'/);
  assert.match(stage, /gift-focus/);
  assert.match(stage, /stageNameplate/);
  assert.doesNotMatch(stage, /roundRect\(540 - width \/ 2, 1572/);
  assert.match(stage, /screenActiveCount', club.getDancerCount\(\)/);
  assert.match(club, /crowdStatus/);
  assert.match(club, /drawDancer/);
  assert.match(club, /drawForegroundLights/);
  assert.doesNotMatch(stage, /screenActiveCount', 1/);
  assert.match(groove, /paintLiner/);
  assert.match(groove, /r: 96/);
  const overlay = await readFile(new URL('../public/overlay/index.html', import.meta.url), 'utf8');
  assert.match(overlay, /ON STAGE/);
  assert.match(overlay, /id="stageNameplate"/);
  assert.match(overlay, /id="nameRow"/);
  assert.doesNotMatch(overlay, /ON THE FLOOR/);
  assert.doesNotMatch(stage, /roundRect\(540 - width \/ 2, 1288/);
  assert.match(groove, /WARP_MAX_Y = 1160/);
  assert.match(groove, /y <= WARP_MAX_Y/);
  assert.match(groove, /y <= 1145/);
  assert.doesNotMatch(groove, /frame-0[234]/);
  const file = await stat(new URL('../public/assets/club/tee/frame-01.png', import.meta.url));
  assert.equal(file.size, 672410);
  assert.equal(new AudioDirector().bpm, 120);
});
