import * as THREE from "three";
import { createIsoCamera } from "../../procedural-club-poc-01/src/projection.js";
import { theme } from "./theme.js";
import { animateWideRoom, createWideRoom } from "./wide-room.js";
import { createAdult, sharedGeometryCount } from "./character.js";
import { captionFor, createSnapshotView } from "./snapshot.js";
import { proveMotion, proveProjection, proveReuse } from "./prove.js";
import { createPixelPass } from "./pixel.js";
import { frameWide } from "./frame-wide.js";

const params = new URLSearchParams(window.location.search);
const routine = ["idle", "dance", "walk"].includes(params.get("routine")) ? params.get("routine") : "dance";
let frameMode = params.get("frame") === "baseline" ? "baseline" : "wide";
if (params.get("plate") === "1") document.body.dataset.plate = "1";
document.body.dataset.wide = frameMode === "wide" ? "1" : "0";
if (params.get("pixel") === "1") theme.pixel.enabled = true;
else if (params.get("pixel") === "0" || frameMode === "wide") theme.pixel.enabled = false;

const canvas = document.querySelector("#view");
const lineEl = document.querySelector("#line");
const subEl = document.querySelector("#sub");
const demoEl = document.querySelector("#demo");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = theme.light.exposure;
renderer.setClearColor(theme.palette.void, 1);
renderer.info.autoReset = false;

const scene = new THREE.Scene();
const camera = createIsoCamera();
const target = new THREE.Vector3(0, 0, 0);
const boot = proveProjection(camera, Math.max(1, window.innerWidth), Math.max(1, window.innerHeight), target);
const gamePx = (px) => px * boot.worldYPerGamePx;

const room = createWideRoom(gamePx);
scene.fog = new THREE.FogExp2(theme.palette.fog, room.rig.fog);
renderer.toneMappingExposure = room.rig.exposure;
scene.add(room.group);
target.set(room.anchors.look.x, gamePx(40), room.anchors.look.z);

const hx = room.anchors.hero.x;
const hz = room.anchors.hero.z;
const heroPath = [
  [hx, hz],
  [hx + 0.6, hz - 0.7],
  [hx + 1.0, hz + 0.3],
  [hx - 0.5, hz + 0.7],
  [hx - 0.7, hz - 0.2],
];
const cast = room.anchors.people.map((spec) => {
  const actor = createAdult(gamePx, {
    name: spec.id,
    x: spec.x,
    z: spec.z,
    facingYaw: spec.facing,
    mode: spec.role === "hero" ? routine : spec.mode,
    path: spec.role === "hero" ? heroPath : undefined,
    phase: spec.phase,
    headphones: spec.headphones,
    jacketColor: spec.jacket,
  });
  actor.root.position.y = spec.y;
  actor.role = spec.role;
  return actor;
});
const hero = cast.find((actor) => actor.role === "hero");
const dj = cast.find((actor) => actor.role === "dj");
const guest = cast.find((actor) => actor.role === "lounge");
scene.add(...cast.map((actor) => actor.root));

scene.add(new THREE.AmbientLight(theme.light.ambientColor, room.rig.ambient));
scene.add(new THREE.HemisphereLight(theme.light.hemiSky, theme.light.hemiGround, room.rig.hemi));
const key = new THREE.DirectionalLight(theme.light.key, room.rig.key);
key.position.set(8, 16, 8);
scene.add(key);
const pulsed = {};
for (const spec of room.lights) {
  const light = new THREE.PointLight(spec.color, spec.intensity, spec.distance, 2);
  light.position.set(spec.x, spec.y, spec.z);
  light.userData.base = spec.intensity;
  scene.add(light);
  if (spec.pulse) pulsed[spec.pulse] = light;
}
const pixelPass = createPixelPass();

const projection = proveProjection(camera, window.innerWidth, window.innerHeight, target);
const motion = proveMotion(hero, routine);
const reuse = proveReuse(scene);
reuse.sharedCharacterGeometries = sharedGeometryCount();

const gl = renderer.getContext();
const timerExt = gl.getExtension("EXT_disjoint_timer_query_webgl2");
const samples = [];
let frameIndex = 0;
let gpuQuery = null;
let gpuFrame = -1;
let draw = null;

function applyView() {
  renderer.setPixelRatio(1);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  canvas.style.width = "100vw";
  canvas.style.height = "100vh";
  canvas.style.imageRendering = theme.pixel.enabled ? "pixelated" : "auto";
  const viewW = Math.max(1, window.innerWidth);
  const viewH = Math.max(1, window.innerHeight);
  const baseline = proveProjection(camera, viewW, viewH, target);
  window.__rebuild.projection = baseline;
  window.__rebuild.frame = frameMode;
  document.body.dataset.wide = frameMode === "wide" ? "1" : "0";
  if (frameMode === "wide") {
    window.__rebuild.wide = frameWide(camera, viewW, viewH, target, room.framePoints);
  } else {
    window.__rebuild.wide = {
      mode: "baseline",
      fit: 1,
      characterPx: baseline.headSpan,
      baselineHeadSpan: baseline.headSpan,
      gx: baseline.gx,
      gy: baseline.gy,
      stepRatio: 0.5,
    };
  }
}

let pacedResolve = null;
const whenPaced = new Promise((resolve) => {
  pacedResolve = resolve;
});

function summarize(list) {
  const sorted = list.slice().sort((a, b) => a - b);
  const pick = (p) => sorted[Math.min(sorted.length - 1, Math.floor(p * (sorted.length - 1)))];
  return { n: sorted.length, p50: pick(0.5), p95: pick(0.95), min: sorted[0], max: sorted[sorted.length - 1] };
}

window.__rebuild = {
  ready: true,
  routine,
  frame: frameMode,
  projection,
  motion,
  reuse,
  draw: null,
  gpuMs: null,
  pacing: null,
  snapshot: null,
  pixel: {
    enabled: theme.pixel.enabled,
    blocks: pixelPass.state.blocks,
    width: pixelPass.state.width,
    height: pixelPass.state.height,
  },
  activity: null,
  contacts: {
    hero: motion.footMinY,
    dj: dj.footMinY(),
    guest: guest.footMinY(),
  },
  whenPaced,
};

applyView();
let last = performance.now();
let clock = 0;

function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  frameIndex += 1;
  if (frameIndex > 10) samples.push(now - (tick.prev || now));
  tick.prev = now;
  clock += dt;
  for (const actor of cast) actor.update(dt);
  animateWideRoom(room, clock);
  if (pulsed.lounge) pulsed.lounge.intensity = pulsed.lounge.userData.base + Math.sin(clock * 0.9 + 1) * 0.45;
  if (pulsed.entry) pulsed.entry.intensity = pulsed.entry.userData.base + Math.sin(clock * 1.3 + 0.8) * 0.35;
  renderer.info.reset();
  const measureGpu = timerExt && frameIndex === 24 && !gpuQuery;
  if (measureGpu) {
    gpuQuery = gl.createQuery();
    gl.beginQuery(timerExt.TIME_ELAPSED_EXT, gpuQuery);
    gpuFrame = frameIndex;
  }
  const viewW = Math.max(1, window.innerWidth);
  const viewH = Math.max(1, window.innerHeight);
  if (theme.pixel.enabled) {
    pixelPass.state.enabled = true;
    pixelPass.present(renderer, scene, camera, viewW, viewH);
  } else {
    renderer.render(scene, camera);
  }
  if (measureGpu) gl.endQuery(timerExt.TIME_ELAPSED_EXT);
  window.__rebuild.pixel = {
    enabled: theme.pixel.enabled,
    blocks: pixelPass.state.blocks,
    width: pixelPass.state.width,
    height: pixelPass.state.height,
  };
  window.__rebuild.clock = clock;
  window.__rebuild.activity = {
    platter: room.motion.spin[0] ? room.motion.spin[0].rotation.y : 0,
    shaker: room.motion.shaker ? room.motion.shaker.rotation.y : 0,
    flame: room.motion.flame ? room.motion.flame.scale.y : 0,
    heroHip: hero.root.getObjectByName("hip").position.y,
  };
  if (frameIndex === 24) {
    draw = theme.pixel.enabled
      ? pixelPass.state.lastDraw
      : {
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        pixelWidth: viewW,
        pixelHeight: viewH,
      };
    window.__rebuild.draw = draw;
  }
  if (gpuQuery && frameIndex > gpuFrame) {
    const available = gl.getQueryParameter(gpuQuery, gl.QUERY_RESULT_AVAILABLE);
    const disjoint = gl.getParameter(timerExt.GPU_DISJOINT_EXT);
    if (available) {
      if (!disjoint) window.__rebuild.gpuMs = gl.getQueryParameter(gpuQuery, gl.QUERY_RESULT) / 1e6;
      gpuQuery = null;
    }
  }
  if (samples.length >= 72 && !window.__rebuild.pacing) {
    window.__rebuild.pacing = summarize(samples);
    window.__rebuild.heap = performance.memory ? performance.memory.usedJSHeapSize : null;
    pacedResolve(window.__rebuild.pacing);
  }
  window.requestAnimationFrame(tick);
}
tick.prev = performance.now();

let currentMode = routine;
let latestView = {
  status: "connecting",
  projection: null,
  focus: null,
  revision: 0,
  audioRoute: null,
  error: "",
};

function showCaption(view) {
  latestView = view;
  const caption = captionFor(view, currentMode);
  lineEl.textContent = caption.line;
  subEl.textContent = caption.sub;
  demoEl.textContent = caption.demo;
  window.__rebuild.snapshot = {
    status: view.status,
    revision: view.revision,
    state: view.projection ? view.projection.state : null,
    worldMode: view.projection ? view.projection.worldMode : null,
    clock: view.projection ? view.projection.clock : null,
    focus: view.focus,
    characters: view.projection && Array.isArray(view.projection.characters) ? view.projection.characters.length : 0,
    audioRoute: view.audioRoute,
    error: view.error,
  };
  if (view.focus && view.focus.color) hero.setJacketTint(view.focus.color);
}

const buttons = document.querySelectorAll("#routines button[data-mode]");
for (const button of buttons) {
  button.addEventListener("click", () => {
    currentMode = button.dataset.mode;
    hero.setMode(currentMode);
    showCaption(latestView);
  });
}
document.querySelector("#pixel").addEventListener("click", () => {
  theme.pixel.enabled = !theme.pixel.enabled;
  pixelPass.state.enabled = theme.pixel.enabled;
  applyView();
});
document.querySelector("#frame").addEventListener("click", () => {
  frameMode = frameMode === "wide" ? "baseline" : "wide";
  applyView();
});

createSnapshotView((view) => {
  showCaption(view);
});

window.addEventListener("resize", applyView);
window.requestAnimationFrame(tick);
