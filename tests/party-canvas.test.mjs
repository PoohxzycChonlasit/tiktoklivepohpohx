import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { CHARACTER, PARTY_BPM, avatarPoseIndex, danceStyleAt, poseAt, poseFor } from '../public/src/party-dancer.mjs';
import { lookFor } from '../public/src/party-look.mjs';
import {
  CROWD_LIMITS,
  CROWD_ROTATE_SECONDS,
  LOUNGE_ZONES,
  crowdOverlaps,
  crowdStatus,
  layoutCrowd,
} from '../public/src/party-crowd.mjs';
import { displayName, loungeLines } from '../public/src/social-lounge.mjs';
import { entryDuration, loungeEdges, loungeLife, pointBlocked, segmentClear } from '../public/src/lounge-life.mjs';
import { clubNodes } from '../public/src/iso-club.mjs';
import { MockEventSource } from '../public/src/mock-event-source.mjs';
import { createStandbyProjection, spotlightIds, WorldDirector } from '../public/src/world-director.mjs';

function connect(source, director) {
  source.start();
  source.subscribe(({ event, error }) => (error ? director.rejectInvalid(error) : director.ingest(event)));
}

test('crowd benchmarks keep the social lounge zones at 5, 10, and 20', () => {
  const projection = createStandbyProjection();
  const hero = spotlightIds(projection)[0];
  assert.deepEqual(CROWD_LIMITS, [5, 10, 20]);
  assert.equal(LOUNGE_ZONES.reduce((sum, zone) => sum + zone.capacity, 0), 20);
  for (const limit of CROWD_LIMITS) {
    const status = crowdStatus(projection.characters, hero, { limit, time: 0 });
    assert.equal(status.drawn, limit);
    assert.equal(status.roster, 20);
    assert.equal(status.waiting, 20 - limit);
    assert.equal(status.drawn + status.waiting, status.roster);
  }
  const full = crowdStatus(projection.characters, hero, { limit: 20, time: 0 });
  assert.deepEqual(full.zones, { dj: 2, vip: 4, bar: 4, couch: 5, front: 5 });
  const dj = full.crowd.filter((dancer) => dancer.zone === 'dj');
  const front = full.crowd.filter((dancer) => dancer.zone === 'front');
  assert.ok(Math.max(...dj.map((dancer) => dancer.scale)) < Math.min(...front.map((dancer) => dancer.scale)));
  assert.ok(Math.max(...dj.map((dancer) => dancer.y)) < Math.min(...front.map((dancer) => dancer.y)));
  for (let step = 0; step < 4; step += 1) {
    assert.deepEqual(crowdOverlaps(projection.characters, hero, step * 0.25, { limit: 20, box: 'body' }), []);
  }
  for (let step = 0; step < 4; step += 1) {
    assert.deepEqual(crowdOverlaps(projection.characters, hero, step * 0.25, { limit: 5 }), []);
  }
});

test('a full floor rotates the wait list and keeps the spotlight', () => {
  const projection = createStandbyProjection();
  const hero = spotlightIds(projection)[0];
  const first = crowdStatus(projection.characters, hero, { limit: 5, time: 0 });
  const later = crowdStatus(projection.characters, hero, { limit: 5, time: CROWD_ROTATE_SECONDS });
  assert.equal(first.crowd.find((dancer) => dancer.spotlight).id, hero);
  assert.equal(later.crowd.find((dancer) => dancer.spotlight).id, hero);
  const firstIds = first.crowd.map((dancer) => dancer.id).sort((a, b) => a - b);
  const laterIds = later.crowd.map((dancer) => dancer.id).sort((a, b) => a - b);
  assert.notDeepEqual(firstIds, laterIds);
  const seen = new Set();
  for (let turn = 0; turn < 20; turn += 1) {
    for (const dancer of layoutCrowd(projection.characters, hero, { limit: 5, time: turn * CROWD_ROTATE_SECONDS })) {
      seen.add(dancer.id);
    }
  }
  assert.equal(seen.size, 20);
  const full = crowdStatus(projection.characters, hero, { limit: 20, time: 9 });
  assert.equal(full.waiting, 0);
  assert.equal(full.drawn, 20);
});

test('appearance parts ignore display names and stay on the shared dancer', () => {
  const left = lookFor({ id: 3, seed: 0.4, user: 'คุณพลอย', alias: 'หนึ่ง', color: '#3E9BFF' });
  const right = lookFor({ id: 3, seed: 0.4, user: 'other-name', alias: 'สอง', color: '#3E9BFF' });
  assert.deepEqual(left, right);
  const projection = createStandbyProjection();
  const crowd = layoutCrowd(projection.characters, 0, { limit: 20, time: 0 });
  assert.equal(new Set(crowd.map((dancer) => dancer.look.hair)).size, 6);
  assert.equal(new Set(crowd.map((dancer) => dancer.look.top)).size, 4);
  assert.equal(new Set(crowd.map((dancer) => dancer.look.pants)).size, 3);
  assert.ok(new Set(crowd.map((dancer) => dancer.look.accessory)).size >= 4);
  assert.ok(new Set(crowd.map((dancer) => dancer.phase)).size > 10);
});

test('the shared dance articulates opposite limbs on the beat', () => {
  const down = poseAt(0, 0);
  const later = poseAt(0.125, 0);
  const nextBeat = poseAt(0.5, 0);
  const sameBar = poseAt(1, 0);
  assert.equal(PARTY_BPM, 120);
  assert.ok(Math.abs(later.armL - down.armL) > 0.2);
  assert.ok(Math.abs(later.legL - down.legL) > 0.15);
  assert.ok(Math.abs(later.weight - down.weight) > 4);
  assert.ok(down.armL < 0);
  assert.ok(down.armR > 0);
  assert.ok(Math.abs(nextBeat.weight + down.weight) < 1e-9);
  assert.ok(Math.abs(sameBar.armL - down.armL) < 1e-9);
  const shifted = poseAt(0, Math.PI / 2);
  assert.ok(Math.abs(shifted.armL - down.armL) > 0.2);
  const projection = createStandbyProjection();
  const crowd = layoutCrowd(projection.characters, 0, { limit: 10, time: 1 });
  const poses = crowd.map((dancer) => poseAt(1, dancer.phase).armL);
  assert.ok(Math.max(...poses) - Math.min(...poses) > 0.4);
  const styles = [0, 1, 2, 3, 4].map((style) => danceStyleAt(0.2, 0, style));
  for (let i = 0; i < styles.length; i += 1) {
    for (let j = i + 1; j < styles.length; j += 1) {
      const apart = Math.abs(styles[i].armL - styles[j].armL) + Math.abs(styles[i].legL - styles[j].legL);
      assert.ok(apart > 0.45, `styles ${i} and ${j} look alike`);
    }
  }
  const raised = danceStyleAt(0, 0, 0);
  const raisedLater = danceStyleAt(0.125, 0, 0);
  assert.ok(Math.abs(raisedLater.armL - raised.armL) > 0.05 || Math.abs(raisedLater.legL - raised.legL) > 0.05);
  assert.ok(raised.armL < -1.5 && raised.armR > 1.5);
  const pointed = danceStyleAt(0.2, 0, 1);
  assert.ok(Math.abs(Math.abs(pointed.armL) - Math.abs(pointed.armR)) > 0.4);
});

test('a DEMO comment is spoken by that viewer and names stay sanitized', () => {
  assert.equal(displayName('  <คุณพลอย>  '), 'คุณพลอย');
  assert.equal(displayName('   '), 'DEMO');
  const source = new MockEventSource();
  const director = new WorldDirector({ random: () => 0.2 });
  connect(source, director);
  director.start();
  source.emitChat('เพลงเพราะมาก', 'คุณพลอย');
  director.advance(0.05);
  const projection = director.project();
  assert.equal(projection.current.type, 'chat');
  assert.equal(projection.current.demo, true);
  assert.equal(projection.current.text, 'เพลงเพราะมาก');
  assert.equal(projection.current.actors.length, 1);
  const speaker = projection.current.actors[0];
  const lines = loungeLines(layoutCrowd(projection.characters, speaker, { limit: 20, time: 0.1 }), projection, 0.1);
  assert.ok(lines.some((line) => line.id === speaker && line.text === 'เพลงเพราะมาก' && line.kind === 'event' && line.demo));
});

test('a DEMO join is the spotlight and stays inside the drawn crowd', () => {
  const source = new MockEventSource();
  const director = new WorldDirector({ random: () => 0.2 });
  connect(source, director);
  director.start();
  source.emitChat('JOIN', 'คุณพลอย');
  director.advance(0.05);
  const projection = director.project();
  assert.equal(projection.current.type, 'join');
  assert.equal(projection.current.demo, true);
  assert.equal(projection.characters.length, 20);
  for (const limit of CROWD_LIMITS) {
    const status = crowdStatus(projection.characters, spotlightIds(projection)[0], { limit, time: 0.1 });
    const featured = status.crowd.find((dancer) => dancer.spotlight);
    assert.equal(featured.label, 'คุณพลอย');
    assert.equal(featured.state, 'ENTERING');
    const entry = clubNodes().entry;
    assert.ok(Math.hypot(featured.x - entry.x, featured.y - entry.y) < 90, `entry delta ${featured.x},${featured.y}`);
    assert.equal(status.drawn, limit);
    assert.equal(status.waiting, 20 - limit);
  }
  const early = loungeLife(projection.characters.find((character) => character.user === 'คุณพลอย'), 0.1);
  const later = loungeLife(projection.characters.find((character) => character.user === 'คุณพลอย'), 2.4);
  const arrived = loungeLife(projection.characters.find((character) => character.user === 'คุณพลอย'), entryDuration(0) + 0.4);
  assert.equal(early.state, 'ENTERING');
  assert.ok(Math.hypot(later.x - early.x, later.y - early.y) > 40);
  assert.notEqual(arrived.state, 'ENTERING');
});

test('lounge paths stay on the walkable floor and avatars move independently', () => {
  assert.ok(CHARACTER.portraitRadius * 2 < CHARACTER.torsoHeight);
  const walk = poseFor('WALKING', 0.2, 0, 90);
  const slow = poseFor('WALKING', 0.2, 0, 10);
  assert.ok(walk.armL < 0 && walk.armR > 0);
  assert.ok(walk.legL * walk.legR < 0);
  assert.ok(Math.abs(walk.armL) !== Math.abs(slow.armL) || walk.legL !== slow.legL);
  for (const [from, to] of loungeEdges()) assert.equal(segmentClear(from, to), true);
  const projection = createStandbyProjection();
  for (const character of projection.characters) {
    for (let step = 0; step <= 40; step += 1) {
      const life = loungeLife(character, step * 0.3);
      assert.equal(pointBlocked(life.x, life.y), false);
    }
  }
  const start = layoutCrowd(projection.characters, 0, { limit: 20, time: 6 });
  const next = layoutCrowd(projection.characters, 0, { limit: 20, time: 16 });
  const again = layoutCrowd(projection.characters, 0, { limit: 20, time: 16 });
  const moved = start.filter((dancer) => {
    const later = next.find((item) => item.id === dancer.id);
    return Math.hypot(later.x - dancer.x, later.y - dancer.y) > 15;
  });
  assert.ok(moved.length >= 12);
  assert.deepEqual(next.map((dancer) => [dancer.x, dancer.y]), again.map((dancer) => [dancer.x, dancer.y]));
  for (const dancer of next) assert.equal(pointBlocked(dancer.x, dancer.y), false);
  let closest = Infinity;
  for (let i = 0; i < next.length; i += 1) {
    for (let j = i + 1; j < next.length; j += 1) {
      closest = Math.min(closest, Math.hypot(next[i].x - next[j].x, next[i].y - next[j].y));
    }
  }
  assert.ok(closest >= 36, `closest feet ${closest}`);
  const states = new Set(start.map((dancer) => dancer.state));
  assert.ok(states.size >= 2);
  const speaker = projection.characters[4];
  speaker.speechUntil = 100;
  const calm = loungeLife(projection.characters[5], 6);
  const marked = loungeLife(speaker, 6);
  assert.equal(marked.state === 'WALKING' || marked.state === 'ENTERING' || marked.state === 'REACTING', true);
  assert.deepEqual([calm.x, calm.y], [loungeLife(projection.characters[5], 6).x, loungeLife(projection.characters[5], 6).y]);
  assert.notEqual(loungeLife(projection.characters[1], 4).x, loungeLife(projection.characters[1], 6).x);
});

test('one avatar set exposes three poses without a skeleton', () => {
  assert.equal(avatarPoseIndex('WALKING', poseFor('WALKING', 0.2, 0, 80), 0), 2);
  assert.equal(avatarPoseIndex('ENTERING', poseAt(0.1, 0), 4), 2);
  const downbeat = poseAt(0, 0);
  const upbeat = poseAt(0.125, 0);
  assert.equal(avatarPoseIndex('DANCING', downbeat, 0), 0);
  assert.equal(avatarPoseIndex('DANCING', upbeat, 0), 1);
  assert.equal(avatarPoseIndex('DANCING', downbeat, 1), 1);
  assert.equal(avatarPoseIndex('DANCING', upbeat, 1), 2);
  assert.equal(avatarPoseIndex('RESTING', downbeat, 3), 0);
  const poses = new Set([
    avatarPoseIndex('DANCING', downbeat, 0),
    avatarPoseIndex('DANCING', downbeat, 1),
    avatarPoseIndex('WALKING', downbeat, 2),
  ]);
  assert.equal(poses.size, 3);
});

test('studio can request the crowd benchmarks without a second director', async () => {
  const [studio, app, stage] = await Promise.all([
    readFile(new URL('../public/studio/index.html', import.meta.url), 'utf8'),
    readFile(new URL('../public/src/console-app.mjs', import.meta.url), 'utf8'),
    readFile(new URL('../public/src/stage-renderer.mjs', import.meta.url), 'utf8'),
  ]);
  assert.match(studio, /data-crowd="5"/);
  assert.match(studio, /data-crowd="10"/);
  assert.match(studio, /data-crowd="20"/);
  assert.match(app, /setCrowdLimit/);
  assert.match(app, /waiting/);
  assert.match(stage, /screenCrowdNote/);
  assert.match(stage, /giftFeature/);
  assert.match(stage, /loungeParticipate/);
  assert.equal(app.match(/new WorldDirector\(/g).length, 1);
});
