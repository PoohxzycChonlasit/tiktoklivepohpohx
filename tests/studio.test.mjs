import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { MockEventSource } from '../public/src/mock-event-source.mjs';
import { WorldDirector } from '../public/src/world-director.mjs';

function connect(source, director) {
  source.start();
  source.subscribe(({ event, error }) => (error ? director.rejectInvalid(error) : director.ingest(event)));
}

test('the studio embeds the public overlay and the existing console director', async () => {
  const [studio, overlay, app] = await Promise.all([
    readFile(new URL('../public/studio/index.html', import.meta.url), 'utf8'),
    readFile(new URL('../public/overlay/index.html', import.meta.url), 'utf8'),
    readFile(new URL('../public/src/console-app.mjs', import.meta.url), 'utf8'),
  ]);
  assert.match(studio, /id="publicOverlay"/);
  assert.match(studio, /src="\.\.\/overlay\/"/);
  assert.match(studio, /src="\.\.\/src\/console-app\.mjs"/);
  assert.doesNotMatch(studio, /new WorldDirector|world-director\.mjs/);
  assert.match(studio, /DEMO JOIN/);
  assert.match(studio, /DEMO HYPE/);
  assert.match(studio, /DEMO GIFT/);
  assert.match(studio, /DEMO DUPLICATE GIFT/);
  assert.match(studio, /id="demoNoViewer"/);
  assert.match(studio, /id="studioMode"/);
  assert.match(studio, /id="studioDancers"/);
  assert.match(studio, /id="studioCamera"/);
  assert.match(studio, /id="studioAudio"/);
  assert.match(studio, /id="studioPacing"/);
  assert.match(studio, /id="studioDuplicates"/);
  assert.doesNotMatch(overlay, /<button\b|<input\b/i);
  assert.match(app, /new WorldDirector\(\)/);
  assert.equal(app.match(/new WorldDirector\(/g).length, 1);
});

test('duplicate DEMO gift is ignored and a no-viewer hold is a console guard', async () => {
  const source = new MockEventSource();
  const director = new WorldDirector({ random: () => 0.2 });
  connect(source, director);
  director.start();
  source.emitGift('solo', 'คุณพลอย');
  director.advance(0.05);
  assert.equal(director.project().stats.accepted, 1);
  source.repeatLast();
  assert.equal(director.project().stats.duplicates, 1);
  assert.equal(director.project().stats.accepted, 1);
  assert.equal(director.project().current.demo, true);
  const app = await readFile(new URL('../public/src/console-app.mjs', import.meta.url), 'utf8');
  assert.match(app, /demoNoViewer/);
  assert.match(app, /DEMO no-viewer/);
});

test('gift focus is temporary and the party returns to club wide', () => {
  const source = new MockEventSource();
  const director = new WorldDirector({ random: () => 0.2 });
  connect(source, director);
  director.start();
  assert.equal(director.project().worldMode, 'CLUB: GROOVING');
  source.emitGift('solo', 'คุณพลอย');
  director.advance(0.1);
  const focused = director.project();
  assert.equal(focused.worldMode, 'GIFT FOCUS');
  assert.equal(focused.current.type, 'solo');
  assert.equal(focused.current.source, 'gift');
  assert.match(focused.focusLabel, /GIFT FOCUS/);
  assert.doesNotMatch(focused.focusLabel, /SOLO/);
  while (director.project().current) director.advance(0.1);
  const returned = director.project();
  assert.equal(returned.state, 'running');
  assert.equal(returned.current, null);
  assert.equal(returned.worldMode, 'CLUB: GROOVING');
  assert.match(returned.focusLabel, /THE FLOOR IS YOURS/);
});

test('autonomous groove, pause, resume, and stop stay on one director', () => {
  const director = new WorldDirector({ random: () => 0.2 });
  director.start();
  assert.equal(director.project().worldMode, 'CLUB: GROOVING');
  for (let i = 0; i < 80; i += 1) director.advance(0.1);
  const after = director.project();
  assert.ok(after.worldCount >= 1 || after.current || after.stats.accepted >= 1);
  const frozen = after.sceneTime;
  assert.equal(director.pause(), true);
  director.advance(1);
  assert.equal(director.project().sceneTime, frozen);
  assert.equal(director.project().state, 'paused');
  assert.equal(director.start(), true);
  director.advance(0.1);
  assert.ok(director.project().sceneTime > frozen);
  assert.equal(director.stop(), true);
  assert.equal(director.project().state, 'stopped');
  assert.equal(director.project().current, null);
  assert.equal(director.project().worldMode, 'AUTOPILOT: STANDBY');
});
