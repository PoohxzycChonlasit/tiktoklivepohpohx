import * as THREE from "three";
import { createIsoCamera, frameCamera, projectionError, screenDelta, yawFacing } from "./projection.js";
import { createRoom } from "./room.js";
import { createBooth } from "./booth.js";
import { createCharacter } from "./character.js";
import { createPresenter } from "./post.js";
import { materialList } from "./materials.js";

const canvas = document.querySelector("#view");
const readout = document.querySelector("#readout");
const params = new URLSearchParams(location.search);
const fill = params.get("fill") === "1";
const frame = document.querySelector("#frame");
if (fill) frame.classList.add("fill");

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: false,
  alpha: false,
  powerPreference: "high-performance",
});
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.42;
renderer.info.autoReset = false;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setClearColor(0x100818, 1);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x100818);
scene.fog = new THREE.FogExp2(0x2a1840, 0.006);

const camera = createIsoCamera();
const target = new THREE.Vector3(3.1, 1.45, 2.05);
let metrics = frameCamera(camera, 1080, 1920, target);
const py = (gamePx) => gamePx * metrics.worldYPerGamePx;

const room = createRoom(py);
const booth = createBooth(py);
const adult = createCharacter(py);
scene.add(room.root, booth, adult.root);

const hemi = new THREE.HemisphereLight(0xc0a0e0, 0x3a2040, 1.85);
scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff1df, 4.2);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.near = 0.5;
key.shadow.camera.far = 40;
key.shadow.camera.left = -8;
key.shadow.camera.right = 8;
key.shadow.camera.top = 8;
key.shadow.camera.bottom = -8;
key.shadow.bias = -0.0004;
scene.add(key, key.target);
const neon = new THREE.PointLight(0xff3d92, 6, 7, 2);
neon.position.set(1.5, py(48), 1.5);
scene.add(neon);
const fillLight = new THREE.PointLight(0x8899ff, 2.4, 9, 2);
fillLight.position.set(5.2, py(70), 3.4);
scene.add(fillLight);
const figureLight = new THREE.PointLight(0xffd2a8, 3.2, 4.5, 2);
figureLight.position.set(4.4, py(56), 3.5);
scene.add(figureLight);

const presenter = createPresenter(renderer);
let pixelSize = Number(params.get("pixel") || 2);
let pixelLook = params.get("smooth") === "1" ? 0 : 0.35;
let mode = params.get("anim") || "dance";
const keys = new Set();
let viewW = 1080;
let viewH = 1920;

function resize() {
  const rect = frame.getBoundingClientRect();
  viewW = Math.max(2, Math.round(rect.width));
  viewH = Math.max(2, Math.round(rect.height));
  renderer.setSize(viewW, viewH, false);
  metrics = frameCamera(camera, viewW, viewH, target);
  placeKeyLight();
  presenter.setSize(viewW, viewH, pixelSize);
  presenter.setPixelLook(pixelLook);
}

function placeKeyLight() {
  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const forward = new THREE.Vector3();
  camera.getWorldDirection(forward);
  key.position.copy(target).addScaledVector(right, -6).addScaledVector(up, 8).addScaledVector(forward, -2);
  key.target.position.copy(target);
  key.target.updateMatrixWorld();
}

function screenAxes() {
  const gx = metrics.gx;
  const gy = metrics.gy;
  const candidates = [
    [1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1], [1, 1], [-1, -1],
  ];
  let right = candidates[0];
  let up = candidates[0];
  let bestX = -Infinity;
  let bestUp = Infinity;
  for (const [sx, sy] of candidates) {
    const x = sx * gx.x + sy * gy.x;
    const y = sx * gx.y + sy * gy.y;
    if (x > bestX) {
      bestX = x;
      right = [sx, sy];
    }
    if (y < bestUp) {
      bestUp = y;
      up = [sx, sy];
    }
  }
  return {
    right: { x: right[0], z: right[1] },
    up: { x: up[0], z: up[1] },
  };
}

function inputMove() {
  const axes = screenAxes();
  let x = 0;
  let z = 0;
  if (keys.has("ArrowRight") || keys.has("KeyD")) {
    x += axes.right.x;
    z += axes.right.z;
  }
  if (keys.has("ArrowLeft") || keys.has("KeyA")) {
    x -= axes.right.x;
    z -= axes.right.z;
  }
  if (keys.has("ArrowUp") || keys.has("KeyW")) {
    x += axes.up.x;
    z += axes.up.z;
  }
  if (keys.has("ArrowDown") || keys.has("KeyS")) {
    x -= axes.up.x;
    z -= axes.up.z;
  }
  const len = Math.hypot(x, z);
  if (len < 0.001) return { x: 0, z: 0 };
  return { x: x / len, z: z / len };
}

window.addEventListener("keydown", (event) => {
  keys.add(event.code);
  if (event.code === "Digit1") mode = "idle";
  if (event.code === "Digit2") mode = "walk";
  if (event.code === "Digit3") mode = "dance";
});
window.addEventListener("keyup", (event) => keys.delete(event.code));
document.querySelectorAll("[data-mode]").forEach((button) => {
  button.addEventListener("click", () => {
    mode = button.dataset.mode;
  });
});
document.querySelector("#pixel").addEventListener("click", () => {
  pixelSize = pixelSize === 1 ? 2 : pixelSize === 2 ? 3 : 1;
  pixelLook = pixelSize === 1 ? 0 : 0.35;
  resize();
});

const clock = new THREE.Clock();
const frameSamples = [];

function renderFrame(dt) {
  renderer.info.reset();
  adult.update(dt, { mode, move: inputMove() }, room.blocked);
  const sceneInfo = presenter.render(scene, camera);
  frameSamples.push({
    ms: dt * 1000,
    calls: sceneInfo.calls,
    triangles: sceneInfo.triangles,
  });
  if (frameSamples.length > 240) frameSamples.shift();
}

function loop() {
  renderFrame(Math.min(0.05, clock.getDelta()));
  requestAnimationFrame(loop);
}

function percentile(values, p) {
  const sorted = values.slice().sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.round((sorted.length - 1) * p)));
  return sorted[index];
}

function projectionReport() {
  const gxErr = projectionError(metrics.gx, metrics.expectedGx);
  const gyErr = projectionError(metrics.gy, metrics.expectedGy);
  const headTop = new THREE.Vector3(adult.root.position.x, py(74.24), adult.root.position.z);
  const sole = new THREE.Vector3(adult.root.position.x, 0, adult.root.position.z);
  const span = screenDelta(camera, viewW, viewH, sole, headTop);
  const expectedSpan = 74.24 * metrics.zoom;
  return {
    view: [viewW, viewH],
    zoom: Number(metrics.zoom.toFixed(4)),
    gx: metrics.gx,
    gy: metrics.gy,
    expectedGx: metrics.expectedGx,
    expectedGy: metrics.expectedGy,
    gxErrorPx: gxErr,
    gyErrorPx: gyErr,
    worldYPerGamePx: metrics.worldYPerGamePx,
    headSpanPx: Math.abs(span.y),
    expectedHeadSpanPx: expectedSpan,
    headErrorPx: Math.abs(Math.abs(span.y) - expectedSpan),
    pass: gxErr < 0.75 && gyErr < 0.75 && Math.abs(Math.abs(span.y) - expectedSpan) < 1.5,
  };
}

function waitGpu(gl, ext, query) {
  return new Promise((resolve) => {
    const wait = () => {
      const disjoint = gl.getParameter(ext.GPU_DISJOINT_EXT);
      if (disjoint) return resolve(null);
      const ready = gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE);
      if (!ready) return requestAnimationFrame(wait);
      resolve(gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6);
    };
    wait();
  });
}

async function sample(ms) {
  renderer.setAnimationLoop(null);
  const start = performance.now();
  const samples = [];
  await new Promise((resolve) => {
    function tick(now) {
      const dt = samples.length ? now - samples[samples.length - 1].t : 16;
      samples.push({ t: now, dt });
      renderFrame(Math.min(0.05, dt / 1000));
      if (now - start < ms) requestAnimationFrame(tick);
      else resolve();
    }
    requestAnimationFrame(tick);
  });
  const gl = renderer.getContext();
  const ext = gl.getExtension("EXT_disjoint_timer_query_webgl2");
  let gpuFrameMs = null;
  if (ext) {
    const query = gl.createQuery();
    gl.beginQuery(ext.TIME_ELAPSED_EXT, query);
    renderFrame(0.016);
    gl.endQuery(ext.TIME_ELAPSED_EXT);
    gpuFrameMs = await waitGpu(gl, ext, query);
  }
  clock.getDelta();
  renderer.setAnimationLoop(() => {
    renderFrame(Math.min(0.05, clock.getDelta()));
    paintReadout();
  });
  const dts = samples.slice(1).map((item) => item.dt);
  const last = frameSamples[frameSamples.length - 1] || { calls: 0, triangles: 0 };
  return {
    frames: dts.length,
    frameP50: percentile(dts, 0.5),
    frameP95: percentile(dts, 0.95),
    gpuFrameMs,
    calls: last.calls,
    triangles: last.triangles,
    geometries: renderer.info.memory.geometries,
    textures: renderer.info.memory.textures,
    jsHeap: performance.memory ? performance.memory.usedJSHeapSize : null,
    note: "gpuFrameMs is one world-plus-present pass. calls and triangles are the world pass only.",
  };
}

function facingReport() {
  adult.root.updateWorldMatrix(true, true);
  const nose = new THREE.Vector3();
  const back = new THREE.Vector3();
  adult.nose.getWorldPosition(nose);
  adult.back.getWorldPosition(back);
  const face = nose.clone().sub(back);
  face.y = 0;
  face.normalize();
  const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(adult.root.children[0].quaternion);
  forward.y = 0;
  forward.normalize();
  return { dot: face.dot(forward), face: { x: face.x, z: face.z } };
}

window.__poc = {
  projectionReport,
  sample,
  facingReport,
  setMode(next) {
    mode = next;
  },
  step(dx, dz, seconds) {
    const before = adult.root.position.clone();
    const steps = Math.round(seconds / 0.016);
    for (let i = 0; i < steps; i += 1) {
      adult.update(0.016, { mode: "walk", move: { x: dx, z: dz } }, room.blocked);
    }
    const delta = adult.root.position.clone().sub(before);
    delta.y = 0;
    const expected = new THREE.Vector3(dx, 0, dz).normalize();
    const moved = delta.clone().normalize();
    adult.root.updateWorldMatrix(true, true);
    const nose = new THREE.Vector3();
    const back = new THREE.Vector3();
    adult.nose.getWorldPosition(nose);
    adult.back.getWorldPosition(back);
    const face = nose.sub(back);
    face.y = 0;
    face.normalize();
    return {
      distance: delta.length(),
      align: moved.dot(expected),
      faceAlign: face.dot(expected),
      yaw: yawFacing(dx, dz),
    };
  },
  inventory() {
    return {
      materials: materialList(),
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
    };
  },
  present() {
    mode = "idle";
    adult.home();
    adult.face(1, 1);
  },
};

function paintReadout() {
  const report = projectionReport();
  const line = frameSamples.length
    ? "frame " + percentile(frameSamples.map((item) => item.ms), 0.5).toFixed(1) + " ms"
    : "frame …";
  readout.textContent =
    "2:1 step gx " + report.gx.x.toFixed(1) + "," + report.gx.y.toFixed(1) +
    " gy " + report.gy.x.toFixed(1) + "," + report.gy.y.toFixed(1) +
    " | head " + report.headSpanPx.toFixed(1) + " px | " +
    line + " | pixel " + pixelSize + " | " + mode +
    (report.pass ? " | projection ok" : " | projection check");
}

resize();
placeKeyLight();
new ResizeObserver(resize).observe(frame);
renderer.setAnimationLoop(() => {
  renderFrame(Math.min(0.05, clock.getDelta()));
  paintReadout();
});
void loop;
