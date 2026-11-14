/** Fixed 2:1 isometric projection. Screen math only. No scene state. */

export const ISO_TILE = Object.freeze({
  width: 64,
  height: 32,
  halfW: 32,
  halfH: 16,
});

/** World plane before the camera. Y grows toward the viewer. Z rises up the screen. */
export function worldPoint(gx, gy, z = 0) {
  return {
    x: (gx - gy) * ISO_TILE.halfW,
    y: (gx + gy) * ISO_TILE.halfH - z,
  };
}

/**
 * Places a floor coordinate on the canvas.
 * originX/originY are the screen position of world (0, 0, 0).
 */
export function projectPoint(gx, gy, z, camera) {
  const world = worldPoint(gx, gy, z);
  const zoom = camera.zoom || 1;
  return {
    x: camera.originX + world.x * zoom,
    y: camera.originY + world.y * zoom,
  };
}

export function cameraFor(bounds, viewW, viewH, options = {}) {
  const zoomMul = Number.isFinite(options.zoom) ? options.zoom : 1;
  const padX = Number.isFinite(options.padX) ? options.padX : 36;
  const padY = Number.isFinite(options.padY) ? options.padY : 88;
  const spanX = Math.max(1, bounds.maxX - bounds.minX);
  const spanY = Math.max(1, bounds.maxY - bounds.minY);
  const fit = Math.min((viewW - padX * 2) / spanX, (viewH - padY * 2) / spanY);
  const zoom = fit * zoomMul;
  const cx = (bounds.minX + bounds.maxX) / 2;
  const cy = (bounds.minY + bounds.maxY) / 2;
  return {
    zoom,
    originX: viewW / 2 - cx * zoom + (options.panX || 0),
    originY: viewH / 2 - cy * zoom + (options.panY || 0),
  };
}
