/** Draws the lounge corner from shared sprites. The caller owns the canvas, camera, and image map. */

import { cameraFor, projectPoint, worldPoint } from './iso-project.mjs';
import { ISO_STYLE } from './iso-style.mjs';
import { cornerBounds, cornerSprites, floorPlacements, wallPlacements } from './iso-corner.mjs';

export function cornerCamera(viewW, viewH, options = {}) {
  return cameraFor(cornerBounds(), viewW, viewH, {
    padX: 28,
    padY: 72,
    ...options,
  });
}

function blit(ctx, image, asset, gx, gy, camera, scaleMul = 1) {
  if (!image || !asset) return;
  const point = projectPoint(gx, gy, 0, camera);
  const scale = (asset.pixelScale || 1) * scaleMul * (camera.zoom || 1);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    image,
    point.x - asset.anchorX * scale,
    point.y - asset.anchorY * scale,
    asset.width * scale,
    asset.height * scale,
  );
}

function contactMul(asset) {
  const span = Math.max(36, asset.width * (asset.pixelScale || 1));
  return span / 180;
}

function paintItems(ctx, items, byId, images, camera) {
  const sorted = items.slice().sort((left, right) => {
    const ay = worldPoint(left.gx, left.gy, 0).y;
    const by = worldPoint(right.gx, right.gy, 0).y;
    return ay - by || left.id.localeCompare(right.id);
  });
  for (const item of sorted) {
    blit(ctx, images[item.asset], byId.get(item.asset), item.gx, item.gy, camera);
  }
}

export function drawCorner(ctx, viewW, viewH, time, view, art) {
  const camera = cornerCamera(viewW, viewH, view);
  ctx.clearRect(0, 0, viewW, viewH);
  ctx.fillStyle = ISO_STYLE.page;
  ctx.fillRect(0, 0, viewW, viewH);
  if (art && art.images && art.manifest) {
    const byId = new Map(art.manifest.assets.map((asset) => [asset.id, asset]));
    const shell = wallPlacements();
    paintItems(ctx, floorPlacements(), byId, art.images, camera);
    paintItems(ctx, shell.filter((item) => item.layer === 'wall'), byId, art.images, camera);
    paintItems(ctx, shell.filter((item) => item.layer === 'corner'), byId, art.images, camera);
    paintItems(ctx, shell.filter((item) => item.layer === 'trim'), byId, art.images, camera);
    paintItems(ctx, shell.filter((item) => item.layer === 'corner-trim'), byId, art.images, camera);
    const shadow = byId.get('shadow');
    for (const sprite of cornerSprites(time)) {
      const asset = byId.get(sprite.asset);
      const casts = sprite.id === 'sofa-back' || sprite.id === 'table' || sprite.id === 'chair-a' || sprite.id === 'chair-b' || sprite.id === 'avatar';
      if (casts) blit(ctx, art.images.shadow, shadow, sprite.gx, sprite.gy, camera, contactMul(asset || shadow));
      blit(ctx, art.images[sprite.asset], asset, sprite.gx, sprite.gy, camera);
    }
  }
  ctx.fillStyle = ISO_STYLE.chip;
  ctx.fillRect(16, 16, 248, 28);
  ctx.fillStyle = '#f4efe6';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText(ISO_STYLE.label, 28, 35);
  return camera;
}

/** One manifest, one image per file. Instances share the image for their asset id. */
export function loadCornerArt(base = new URL('../assets/iso-painted/', import.meta.url)) {
  const manifestUrl = new URL('manifest.json', base);
  return fetch(manifestUrl).then((response) => {
    if (!response.ok) throw new Error(`iso manifest ${response.status}`);
    return response.json();
  }).then((manifest) => {
    const images = {};
    return Promise.all(manifest.assets.map((asset) => new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => {
        images[asset.id] = image;
        resolve();
      };
      image.onerror = () => reject(new Error(asset.file));
      image.src = new URL(asset.file, manifestUrl).href;
    }))).then(() => ({ manifest, images }));
  });
}
