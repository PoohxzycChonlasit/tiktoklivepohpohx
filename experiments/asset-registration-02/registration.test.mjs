import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WorldDirector } from '../../public/src/world-director.mjs';
import { MockEventSource } from '../../public/src/mock-event-source.mjs';
import { PREVIEW_BAR, project, seedSceneActors } from '../full-2d-isometric-club-01/scene-geometry.mjs';

const manifest = JSON.parse(readFileSync(new URL('./asset-manifest.json', import.meta.url), 'utf8'));
const bar = manifest.objects.bar;
const sofa = manifest.objects.vipSofa;

function inside(point, polygon) {
  let value = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i], [xj, yj] = polygon[j];
    if (((yi > point[1]) !== (yj > point[1])) && point[0] < ((xj - xi) * (point[1] - yi)) / (yj - yi) + xi) value = !value;
  }
  return value;
}

test('registered anchors use the existing director projection and image scale', () => {
  const barAnchor = bar.render.groundAnchorWorld;
  const barProjection = project(barAnchor[0], barAnchor[1]);
  assert.ok(Math.abs(barProjection.x - bar.render.groundAnchorScreenPx[0]) < 0.1);
  assert.ok(Math.abs(barProjection.y - bar.render.groundAnchorScreenPx[1]) < 0.1);
  const service = project(...bar.interactionAnchor.world);
  assert.ok(Math.hypot(service.x - bar.interactionAnchor.screenPx[0], service.y - bar.interactionAnchor.screenPx[1]) < 0.1);
  const sofaSeat = project(...sofa.seatAnchor.world);
  assert.ok(Math.hypot(sofaSeat.x - sofa.seatAnchor.screenPx[0], sofaSeat.y - sofa.seatAnchor.screenPx[1]) < 0.1);
  const sofaSeatFromArt = {
    x:(sofa.renderOriginReferencePx[0] + sofa.seatAnchor.sourceLocalPx[0]) * (1080 / 941),
    y:(sofa.renderOriginReferencePx[1] + sofa.seatAnchor.sourceLocalPx[1]) * (1920 / 1672),
  };
  assert.ok(Math.hypot(sofaSeatFromArt.x - sofaSeat.x, sofaSeatFromArt.y - sofaSeat.y) < 1,
    'the seated foot anchor lands on the registered sofa cushion, away from the cocktail-table base');
  assert.deepEqual(PREVIEW_BAR.approach, { x: 12, y: 5 }, 'the shared preview contract remains untouched');
});

test('bar approach clears the registered fascia footprint and has ten anchored stools', () => {
  const layout = bar.directorLayout;
  assert.equal(layout.approach.x, bar.approach.world[0]);
  assert.equal(layout.approach.y, bar.approach.world[1]);
  assert.ok(!layout.blocked.some(cell => cell.x === layout.approach.x && cell.y === layout.approach.y));
  assert.ok(bar.approach.screenPx[0] >= 48 && bar.approach.screenPx[0] <= 1080 - 48,
    'the 96px viewer body fits inside the registered scene at the standing anchor');
  assert.equal(layout.blocked.length, 8);
  assert.equal(bar.subLayers.find(layer => layer.id === 'independent-stools').instances.length, 10);
  for (const stool of bar.subLayers.find(layer => layer.id === 'independent-stools').instances) {
    const position = project(...stool.world);
    assert.ok(Math.hypot(position.x - stool.screenPx[0], position.y - stool.screenPx[1]) < 0.1);
    assert.ok(stool.file.endsWith('.png'));
    assert.ok(stool.sourceRectPx.length === 2);
  }
});

test('sofa seat anchor is inside its footprint and approach is outside', () => {
  assert.ok(inside(sofa.seatAnchor.world, sofa.collision.polygonWorld), 'seat anchor belongs to the lounge footprint');
  assert.ok(!inside(sofa.approach.world, sofa.collision.polygonWorld), 'walk-up anchor stays outside furniture');
  assert.equal(sofa.smartObject.id, 'vip-sofa');
  assert.equal(sofa.smartObject.capacity, 1);
  assert.deepEqual(sofa.smartObject.entryAnchor.world, [1, 7]);
  assert.deepEqual(sofa.smartObject.resumeAnchor.world, [0, 3]);
  assert.deepEqual(sofa.smartObject.autonomousResumeAnchor.world, [6, 8]);
  assert.ok(!inside(sofa.smartObject.entryAnchor.world, sofa.collision.polygonWorld), 'entry anchor stays outside furniture');
  assert.equal(sofa.smartObject.navigationTimeoutSeconds, 30);
  assert.equal(sofa.seatedPose.foregroundOcclusionStartSourceY, 198,
    'only the sofa lower edge should overlay the seated actor');
});

test('registered layers preserve visible grouped-bar and sofa pixels with clean alpha', () => {
  assert.equal(manifest.sourceComparisons.barGroupedVsSeparated.changedVisiblePixels, 0);
  assert.equal(manifest.sourceComparisons.barGroupedVsSeparated.changedAlphaPixels, 0);
  assert.equal(manifest.sourceComparisons.barGroupedVsSeparated.sofaDepthSplitChangedChannelBytes, 0);
  for (const audit of Object.values(manifest.alphaAudit)) {
    assert.equal(audit.alphaOnePixels, 0);
    assert.ok(audit.nonzeroBounds, 'every registered sprite has visible pixels');
  }
});

test('mock JOIN then BAR keeps one actor, moves through the director, completes and releases', () => {
  const director = new WorldDirector({ barLayout: bar.directorLayout, random: () => 0.37 });
  seedSceneActors(director);
  const source = new MockEventSource();
  source.subscribe(({ event, error }) => {
    if (event) director.ingest(event);
    if (error) director.rejectInvalid(error);
  });
  director.start(); source.start();
  const viewer = {
    providerUserId: 'registration-test-viewer',
    displayName: 'Reg Guest',
    avatarRef: 'assets/mock-portrait-v1.png',
  };
  assert.equal(source.emit({ type: 'chat', eventId: 'reg:join', timestampMs: 1, viewer, text: 'JOIN' }).accepted, true);
  director.advance(0.1);
  const joined = director.project().characters.filter(character => character.user === viewer.displayName);
  assert.equal(joined.length, 1);
  const actorId = joined[0].id;
  assert.equal(joined[0].avatarRef, viewer.avatarRef);
  const start = { ...joined[0].position };

  assert.equal(source.emit({ type: 'chat', eventId: 'reg:bar', timestampMs: 2, viewer, text: 'BAR' }).accepted, true);
  assert.equal(source.emit({ type: 'chat', eventId: 'reg:join-duplicate', timestampMs: 3, viewer, text: 'JOIN' }).accepted, true);
  const seen = new Set();
  const positions = [];
  for (let i = 0; i < 160; i++) {
    director.advance(0.1);
    const snapshot = director.project();
    const actors = snapshot.characters.filter(character => character.user === viewer.displayName);
    assert.equal(actors.length, 1, 'duplicate delivery retains the same actor');
    const actor = actors[0];
    assert.equal(actor.id, actorId);
    if (actor.action?.state) seen.add(actor.action.state);
    positions.push([actor.position.x, actor.position.y]);
    assert.ok(!bar.directorLayout.blocked.some(cell => Math.abs(actor.position.x - cell.x) < 1e-8 && Math.abs(actor.position.y - cell.y) < 1e-8));
    if (actor.action?.state === 'resumed') break;
  }
  const final = director.project();
  const actor = final.characters.find(character => character.id === actorId);
  assert.ok(positions.some(([x, y]) => x !== start.x || y !== start.y), 'coordinates changed during navigation');
  assert.ok(seen.has('navigating'));
  assert.ok(seen.has('interacting'));
  assert.ok(seen.has('completed'));
  assert.ok(seen.has('resumed'));
  assert.deepEqual(actor.position, bar.directorLayout.approach);
  assert.equal(final.bar.occupantId, null);
  assert.deepEqual(final.bar.approach, bar.directorLayout.approach);
});
