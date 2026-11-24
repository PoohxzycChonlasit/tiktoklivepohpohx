import * as THREE from "three";

// One camera frame for the whole experiment.
// Ground step matches public/src/iso-project.mjs: +gx is (+32, +16) screen
// pixels at zoom 1, +gy is (-32, +16), with +y screen pointing down.
// Elevation 30° and azimuth 45° are the pair that produces that 2:1 step.
// Height is measured from the same camera. It is not painted onto the picture.

export const ELEVATION = 30 * Math.PI / 180;
export const AZIMUTH = 45 * Math.PI / 180;
export const BASE_ZOOM = 3;
export const REFERENCE_HEIGHT = 1920;
export const HEAD_GAME_PX = 74.24;
export const SHOULDER_GAME_PX = 54.52;
export const BELT_GAME_PX = 33.64;
export const HIP_GAME_PX = 28.42;

const eyeScratch = new THREE.Vector3();
const pointA = new THREE.Vector3();
const pointB = new THREE.Vector3();

export function createIsoCamera() {
  return new THREE.OrthographicCamera(-1, 1, 1, -1, 0.05, 90);
}

function place(camera, target) {
  const ce = Math.cos(ELEVATION);
  const se = Math.sin(ELEVATION);
  const ca = Math.cos(AZIMUTH);
  const sa = Math.sin(AZIMUTH);
  eyeScratch.set(28 * ce * ca, 28 * se, 28 * ce * sa);
  camera.position.copy(target).add(eyeScratch);
  camera.up.set(0, 1, 0);
  camera.lookAt(target);
  camera.updateMatrixWorld();
}

export function screenDelta(camera, viewW, viewH, worldA, worldB) {
  pointA.copy(worldA).project(camera);
  pointB.copy(worldB).project(camera);
  return {
    x: (pointB.x - pointA.x) * 0.5 * viewW,
    y: (pointA.y - pointB.y) * 0.5 * viewH,
  };
}

export function frameCamera(camera, viewW, viewH, target) {
  const zoom = BASE_ZOOM * (viewH / REFERENCE_HEIGHT);
  camera.left = -8 * (viewW / viewH);
  camera.right = 8 * (viewW / viewH);
  camera.top = 8;
  camera.bottom = -8;
  camera.near = 0.05;
  camera.far = 90;
  place(camera, target);
  camera.updateProjectionMatrix();

  const probe = screenDelta(
    camera,
    viewW,
    viewH,
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(1, 0, 0),
  );
  const scale = (32 * zoom) / Math.abs(probe.x || 1);
  camera.left /= scale;
  camera.right /= scale;
  camera.top /= scale;
  camera.bottom /= scale;
  camera.updateProjectionMatrix();

  const origin = new THREE.Vector3(0, 0, 0);
  const gx = screenDelta(camera, viewW, viewH, origin, new THREE.Vector3(1, 0, 0));
  const gy = screenDelta(camera, viewW, viewH, origin, new THREE.Vector3(0, 0, 1));
  const height = screenDelta(camera, viewW, viewH, origin, new THREE.Vector3(0, 1, 0));
  return {
    zoom,
    gx,
    gy,
    heightPerWorldY: height,
    worldYPerGamePx: zoom / Math.abs(height.y || 1),
    expectedGx: { x: 32 * zoom, y: 16 * zoom },
    expectedGy: { x: -32 * zoom, y: 16 * zoom },
  };
}

// Local forward is -Z. This is the only heading formula.
export function yawFacing(dx, dz) {
  return Math.atan2(-dx, -dz);
}

export function projectionError(measured, expected) {
  return Math.hypot(measured.x - expected.x, measured.y - expected.y);
}
