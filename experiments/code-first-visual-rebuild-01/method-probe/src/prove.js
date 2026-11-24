import * as THREE from "three";
import { frameCamera, HEAD_GAME_PX, projectionError } from "../../../procedural-club-poc-01/src/projection.js";
import { cacheStats } from "./construct.js";
import { hexOf, materialStats } from "./materials.js";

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

function span(a, b) {
  const left = new THREE.Vector3();
  const right = new THREE.Vector3();
  a.getWorldPosition(left);
  b.getWorldPosition(right);
  return left.distanceTo(right);
}

export function proveFigure(adult, camera) {
  adult.root.updateMatrixWorld(true);
  const nose = new THREE.Vector3();
  const nape = new THREE.Vector3();
  adult.nose.getWorldPosition(nose);
  adult.nape.getWorldPosition(nape);
  const faceTowardCamera = nose.distanceTo(camera.position) < nape.distanceTo(camera.position) - 0.02;
  const rig = adult.rig;
  const upper = span(rig.shoulderL, rig.elbowL);
  const fore = span(rig.elbowL, rig.wristL);
  const thigh = span(rig.thighL, rig.kneeL);
  const shin = span(rig.kneeL, rig.ankleL);
  const joints = {
    upper,
    fore,
    thigh,
    shin,
    attached: upper > 0.05 && fore > 0.05 && thigh > 0.05 && shin > 0.05,
  };
  const plant = adult.footMinY("plant");
  const lift = adult.mode === "dance" ? adult.footMinY("lift") : plant;
  const both = adult.footMinY("both");
  return {
    faceTowardCamera,
    joints,
    plant,
    lift,
    both,
    pass: faceTowardCamera && joints.attached && plant > -0.001 && plant < 0.05 && (adult.mode !== "dance" || lift > plant + 0.02),
  };
}

export function proveReuse(scene) {
  const geometries = new Set();
  const materials = new Set();
  let meshes = 0;
  scene.traverse((obj) => {
    if (!obj.isMesh) return;
    meshes += 1;
    if (obj.geometry) geometries.add(obj.geometry.uuid);
    const list = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of list) {
      if (mat) materials.add(mat.uuid);
    }
  });
  return {
    meshes,
    geometries: geometries.size,
    materials: materials.size,
    geometryReuse: meshes - geometries.size,
    construct: cacheStats(),
    materialRoles: materialStats(),
  };
}

export function proveOverride(chair) {
  const globalHex = hexOf(chair.upholstery);
  const localHex = hexOf(chair.seatMat);
  return {
    role: "upholstery",
    global: globalHex,
    local: localHex,
    appliedTo: "chair seat",
    pass: globalHex !== localHex && chair.seat.material === chair.seatMat && chair.back.material === chair.upholstery,
  };
}
