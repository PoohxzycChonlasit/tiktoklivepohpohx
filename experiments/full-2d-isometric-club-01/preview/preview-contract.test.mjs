import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const directory = path.dirname(fileURLToPath(import.meta.url));
const readJson = async name => JSON.parse(await readFile(path.join(directory,name),'utf8'));

test('preview binds the one existing Director and mock event gateway', async () => {
  const source = await readFile(path.join(directory,'scene.mjs'),'utf8');
  const page = await readFile(path.join(directory,'index.html'),'utf8');
  const captureServer = await readFile(path.join(directory,'capture-server.py'),'utf8');
  assert.match(source,/from '\.\.\/\.\.\/\.\.\/public\/src\/world-director\.mjs\?mission=full-2d-isometric-club-01-route-fix-02'/);
  assert.ok(source.includes("from '../../../public/src/mock-event-source.mjs'"));
  assert.equal((source.match(/new WorldDirector\(/g) || []).length,1);
  assert.match(source,/director\.ingest\(event\)/);
  assert.match(source,/providerUserId:'mock:viewer:minoz'/);
  assert.doesNotMatch(source,/TikFinityAdapter|WebSocket\s*\(/);
  for (const id of ['download-360','download-1080','download-video','download-trace']) assert.ok(page.includes(`id="${id}"`));
  assert.match(source,/prepareEvidenceDownload\(/);
  assert.match(source,/__capture__/);
  assert.ok(page.includes('id="evidence-status"'));
  assert.match(captureServer,/127\.0\.0\.1/);
  assert.match(captureServer,/MAX_BYTES/);
  assert.doesNotMatch(source,/\.click\(\)/,'evidence export requires an explicit download-link click');
});

test('scene manifest maps the exact five approved autonomous identities', async () => {
  const [scene,npcManifest] = await Promise.all([
    readJson('scene-manifest.json'),
    readJson('../../full-environment-asset-rebuild-01/assets/npc-art-correction-01/manifest.json'),
  ]);
  const expected = npcManifest.characters.map(({directorActorId,name}) => ({directorActorId,name}));
  const actual = scene.actors.autonomous.map(({directorActorId,name}) => ({directorActorId,name}));
  assert.deepEqual(actual,expected);
  assert.deepEqual(actual.map(actor => actor.directorActorId),[1,2,3,4,5]);
  assert.deepEqual(scene.capture.supportedPngPx,[[360,640],[1080,1920]]);
});

test('viewer body atlas is true-alpha and has four anchor-described poses', async () => {
  const scene = await readFile(path.join(directory,'scene.mjs'),'utf8');
  const renderer = await readFile(path.join(directory,'viewer-renderer.mjs'),'utf8');
  const atlas = await readFile(path.join(directory,'assets','viewer-body-atlas.png'));
  assert.equal(atlas.toString('hex',0,8),'89504e470d0a1a0a');
  assert.equal(atlas.readUInt32BE(16),1254);
  assert.equal(atlas.readUInt32BE(20),1254);
  assert.equal(atlas[25],6,'PNG color type 6 is RGBA and carries true transparency');
  assert.match(renderer,/transparentBackground:true/);
  for (const pose of ['idle','walk','bar','dance']) assert.ok(renderer.includes(`${pose}: Object.freeze`));
  assert.match(scene,/VIEWER_FRAME_METADATA/);
  assert.match(scene,/drawViewer\(ctx, actor/);
});

test('no fixture render positions or second movement clock are present', async () => {
  const source = await readFile(path.join(directory,'scene.mjs'),'utf8');
  assert.doesNotMatch(source,/renderModeActor|READ-ONLY.*fixture|setInterval\s*\(/i);
  assert.equal((source.match(/director\.advance\(dt\)/g) || []).length,1);
});
