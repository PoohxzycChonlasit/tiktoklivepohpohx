import * as THREE from "three";
import { frameCamera, HEAD_GAME_PX, screenDelta } from "../../procedural-club-poc-01/src/projection.js";

const ndc = new THREE.Vector3();
const origin = new THREE.Vector3();
const axisX = new THREE.Vector3(1, 0, 0);
const axisZ = new THREE.Vector3(0, 0, 1);
const head = new THREE.Vector3();

// Same elevation and azimuth as frameCamera. The frustum is scaled and
// shifted after that baseline so the 2:1 ground step stays uniform.
export function frameWide(camera, viewW, viewH, target, points) {
  const baseline = frameCamera(camera, viewW, viewH, target);
  camera.far = 180;
  camera.updateProjectionMatrix();
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const point of points) {
    ndc.copy(point).project(camera);
    if (ndc.x < minX) minX = ndc.x;
    if (ndc.x > maxX) maxX = ndc.x;
    if (ndc.y < minY) minY = ndc.y;
    if (ndc.y > maxY) maxY = ndc.y;
  }
  const goalTop = 0.94;
  const goalBottom = -0.92;
  const goalHalfX = 0.96;
  const spanX = Math.max(0.08, maxX - minX);
  const spanY = Math.max(0.08, maxY - minY);
  const fit = Math.min((goalHalfX * 2) / spanX, (goalTop - goalBottom) / spanY);
  const oldWidth = camera.right - camera.left;
  const oldHeight = camera.top - camera.bottom;
  camera.left /= fit;
  camera.right /= fit;
  camera.top /= fit;
  camera.bottom /= fit;
  const midX = (minX + maxX) * 0.5 * fit;
  const midY = (minY + maxY) * 0.5 * fit;
  const goalMidY = (goalTop + goalBottom) * 0.5;
  const width = oldWidth / fit;
  const height = oldHeight / fit;
  const shiftX = midX * width * 0.5;
  const shiftY = (midY - goalMidY) * height * 0.5;
  camera.left += shiftX;
  camera.right += shiftX;
  camera.bottom += shiftY;
  camera.top += shiftY;
  camera.updateProjectionMatrix();

  const span = baseline.worldYPerGamePx * HEAD_GAME_PX;
  head.set(target.x, target.y + span, target.z);
  const character = screenDelta(camera, viewW, viewH, target, head);
  const gx = screenDelta(camera, viewW, viewH, origin, axisX);
  const gy = screenDelta(camera, viewW, viewH, origin, axisZ);
  return {
    mode: "wide",
    fit,
    characterPx: Math.abs(character.y),
    baselineHeadSpan: baseline.headSpan,
    gx,
    gy,
    stepRatio: Math.abs(gx.x) > 1e-6 ? Math.abs(gx.y / gx.x) : null,
  };
}
