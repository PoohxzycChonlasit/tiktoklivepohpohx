import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { inflateSync } from 'node:zlib';

const experimentRoot = path.resolve('experiments/full-environment-asset-rebuild-01');
const artRoot = path.join(experimentRoot, 'assets/npc-art-correction-01');
const manifest = JSON.parse(readFileSync(path.join(artRoot, 'manifest.json'), 'utf8'));
const expectedPoses = ['idle', 'walk', 'dance'];

function decodePng(buffer) {
  assert.deepEqual(buffer.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  const bitDepth = buffer[24];
  const colorType = buffer[25];
  const chunks = [];
  for (let offset = 8; offset < buffer.length;) {
    const length = buffer.readUInt32BE(offset);
    const name = buffer.toString('ascii', offset + 4, offset + 8);
    if (name === 'IDAT') chunks.push(buffer.subarray(offset + 8, offset + 8 + length));
    offset += 12 + length;
    if (name === 'IEND') break;
  }
  assert.equal(bitDepth, 8);
  assert.equal(colorType, 6, 'sprites must retain RGBA transparency');
  const inflated = inflateSync(Buffer.concat(chunks));
  const rowBytes = width * 4;
  const rgba = Buffer.alloc(rowBytes * height);
  let input = 0;
  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < height; y += 1) {
    const filter = inflated[input++];
    const row = y * rowBytes;
    for (let i = 0; i < rowBytes; i += 1) {
      const raw = inflated[input++];
      const left = i >= 4 ? rgba[row + i - 4] : 0;
      const up = y > 0 ? rgba[row - rowBytes + i] : 0;
      const upperLeft = y > 0 && i >= 4 ? rgba[row - rowBytes + i - 4] : 0;
      const predictor = filter === 0 ? 0
        : filter === 1 ? left
          : filter === 2 ? up
            : filter === 3 ? Math.floor((left + up) / 2)
              : filter === 4 ? paeth(left, up, upperLeft)
                : assert.fail(`unsupported PNG filter ${filter}`);
      rgba[row + i] = (raw + predictor) & 0xff;
    }
  }
  let minX = width, minY = height, maxX = -1, maxY = -1, opaquePixels = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const alpha = rgba[y * rowBytes + x * 4 + 3];
      if (alpha > 0) {
        minX = Math.min(minX, x); minY = Math.min(minY, y);
        maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
      }
      if (alpha > 127) opaquePixels += 1;
    }
  }
  return { width, height, colorType, rgba, rowBytes, alphaBounds: { minX, minY, maxX, maxY }, opaquePixels };
}

test('five original identities map one-to-one onto Director NPC IDs 1–5', () => {
  assert.equal(manifest.mission, 'NPC-ART-CORRECTION-01');
  assert.equal(manifest.characters.length, 5);
  assert.deepEqual(manifest.characters.map(character => character.directorActorId), [1, 2, 3, 4, 5]);
  assert.equal(new Set(manifest.characters.map(character => character.name)).size, 5);
  assert.equal(new Set(manifest.characters.map(character => character.design)).size, 5);
  assert.ok(manifest.characters.every(character => character.face.includes('original illustrated face')));
});

test('each identity has distinct transparent idle, walk and dance sprites with normalized frame metadata', () => {
  const paths = new Set();
  for (const character of manifest.characters) {
    assert.deepEqual(Object.keys(character.poses), expectedPoses);
    for (const state of expectedPoses) {
      const frame = character.poses[state];
      const imagePath = path.join(artRoot, frame.file);
      assert.ok(existsSync(imagePath), `${character.id}/${state} image exists`);
      assert.ok(!paths.has(imagePath), `${character.id}/${state} has its own pose frame`);
      paths.add(imagePath);
      assert.deepEqual(frame.frameSizePx, manifest.frameSizePx);
      assert.equal(frame.visibleBoundsPx.height, manifest.visibleCharacterHeightPx);
      assert.deepEqual(frame.footAnchorPx, manifest.commonFootAnchorPx);
      assert.ok(frame.footAnchorPx.x >= 0 && frame.footAnchorPx.x < frame.frameSizePx.width);
      assert.ok(frame.footAnchorPx.y > frame.visibleBoundsPx.y);
      assert.ok(frame.footAnchorPx.y < frame.frameSizePx.height);
      assert.ok(existsSync(path.join(artRoot, frame.sourceAtlas)), `${character.id} keeps its editable source atlas`);
    }
  }
  assert.equal(paths.size, 15);
});

test('all 15 pose PNGs have transparent borders, visible art, and feet ending on the common anchor row', () => {
  for (const character of manifest.characters) {
    for (const state of expectedPoses) {
      const frame = character.poses[state];
      const decoded = decodePng(readFileSync(path.join(artRoot, frame.file)));
      assert.equal(decoded.width, manifest.frameSizePx.width);
      assert.equal(decoded.height, manifest.frameSizePx.height);
      assert.ok(decoded.opaquePixels > 30_000, `${character.id}/${state} contains substantial opaque character art`);
      const { minY, maxY } = decoded.alphaBounds;
      assert.ok(minY >= frame.visibleBoundsPx.y - 2, `${character.id}/${state} top bound fits metadata`);
      assert.ok(maxY < frame.footAnchorPx.y, `${character.id}/${state} does not cross the foot anchor`);
      assert.ok(frame.footAnchorPx.y - maxY <= 3, `${character.id}/${state} soles remain aligned at the anchor`);
      const { rgba, rowBytes, width, height } = decoded;
      const edgePixels = [];
      for (let x = 0; x < width; x += 1) {
        edgePixels.push(rgba[x * 4 + 3], rgba[(height - 1) * rowBytes + x * 4 + 3]);
      }
      for (let y = 0; y < height; y += 1) {
        edgePixels.push(rgba[y * rowBytes + 3], rgba[y * rowBytes + (width - 1) * 4 + 3]);
      }
      assert.ok(edgePixels.every(alpha => alpha === 0), `${character.id}/${state} has clean transparent frame edges`);
    }
  }
});

test('the contact sheet is present and the isolated preview renders actor poses from Director projections', () => {
  const contactSheetPath = path.join(experimentRoot, 'evidence/npc-art-correction-01/npc-character-contact-sheet.png');
  const scene = readFileSync(path.join(experimentRoot, 'scene.mjs'), 'utf8');
  assert.ok(existsSync(contactSheetPath));
  assert.match(scene, /npcSpriteManifest\.characters/);
  assert.match(scene, /npcSprites\.get\(actor\.id\)/);
  assert.match(scene, /frame\.footAnchorPx\.x/);
  assert.match(scene, /frame\.footAnchorPx\.y/);
  assert.match(scene, /drawViewer\(ctx, actor/);
  assert.match(scene, /portrait: portraitFor\(actor\)/);
});
