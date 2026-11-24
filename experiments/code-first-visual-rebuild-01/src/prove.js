import { frameCamera, HEAD_GAME_PX, projectionError } from "../../procedural-club-poc-01/src/projection.js";

export function proveProjection(camera, viewW, viewH, target) {
  const frame = frameCamera(camera, viewW, viewH, target);
  const gxError = projectionError(frame.gx, frame.expectedGx);
  const gyError = projectionError(frame.gy, frame.expectedGy);
  const headSpan = Math.abs(frame.heightPerWorldY.y) * frame.worldYPerGamePx * HEAD_GAME_PX;
  const headError = Math.abs(headSpan - HEAD_GAME_PX * frame.zoom);
  return {
    zoom: frame.zoom,
    gx: frame.gx,
    gy: frame.gy,
    expectedGx: frame.expectedGx,
    expectedGy: frame.expectedGy,
    worldYPerGamePx: frame.worldYPerGamePx,
    headSpan,
    gxError,
    gyError,
    headError,
    pass: gxError < 0.75 && gyError < 0.75 && headError < 1.5,
  };
}

export function proveMotion(hero, restoreMode) {
  const sample = hero.runWalkSample();
  hero.setMode("idle");
  const footMinY = hero.footMinY();
  hero.setMode(restoreMode);
  hero.update(0);
  return {
    travel: sample.travel,
    align: sample.align,
    footMinY,
    pass: sample.travel > 0.25 && sample.align > 0.9 && Math.abs(footMinY) < 0.05,
  };
}

export function proveReuse(scene) {
  const geometries = new Set();
  const materials = new Set();
  let meshes = 0;
  let instanced = 0;
  scene.traverse((obj) => {
    if (!obj.isMesh && !obj.isInstancedMesh) return;
    meshes += 1;
    if (obj.isInstancedMesh) instanced += 1;
    if (obj.geometry) geometries.add(obj.geometry.uuid);
    const list = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of list) {
      if (mat) materials.add(mat.uuid);
    }
  });
  return {
    meshes,
    instanced,
    geometries: geometries.size,
    materials: materials.size,
    geometryReuse: meshes - geometries.size,
  };
}
