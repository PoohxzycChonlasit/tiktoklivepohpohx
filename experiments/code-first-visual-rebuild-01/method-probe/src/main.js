import * as THREE from "three";
import { createIsoCamera } from "../../../procedural-club-poc-01/src/projection.js";
import { theme } from "./theme.js";
import { createAdult } from "./adult.js";
import { createLoungeChair } from "./chair.js";
import { addLights, createPlate } from "./plate.js";
import { proveFigure, proveOverride, proveProjection, proveReuse } from "./prove.js";

const params = new URLSearchParams(window.location.search);
const routine = params.get("routine") === "dance" ? "dance" : "idle";

const canvas = document.querySelector("#view");
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: "high-performance",
});
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = theme.light.exposure;
renderer.setClearColor(theme.palette.void, 1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.info.autoReset = false;
renderer.setPixelRatio(1);

const scene = new THREE.Scene();
const camera = createIsoCamera();
const target = new THREE.Vector3(0, 0, 0);
const boot = proveProjection(camera, Math.max(1, window.innerWidth), Math.max(1, window.innerHeight), target);
const gamePx = (px) => px * boot.worldYPerGamePx;
target.set(0, gamePx(36), 0);

const plate = createPlate(gamePx);
scene.add(plate.group);
const adult = createAdult(gamePx, { name: "adult", mode: routine });
adult.root.position.set(-0.5, 0, 0.5);
scene.add(adult.root);
const chair = createLoungeChair(gamePx);
chair.root.position.set(0.5, 0, -0.5);
scene.add(chair.root);
plate.contact(-0.5, 0.5, gamePx(11));
plate.contact(0.5, -0.5, gamePx(16));
addLights(scene);

const projection = proveProjection(camera, window.innerWidth, window.innerHeight, target);
adult.update(routine === "dance" ? 0.35 : 0.2);

const samples = [];
let frameIndex = 0;
let draw = null;
let settled = false;
let lastStamp = 0;

function applyView() {
  renderer.setPixelRatio(1);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  proveProjection(camera, Math.max(1, window.innerWidth), Math.max(1, window.innerHeight), target);
}

function publish() {
  const figure = proveFigure(adult, camera);
  const reuse = proveReuse(scene);
  const override = proveOverride(chair);
  const sorted = samples.slice().sort((a, b) => a - b);
  const pick = (p) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round((sorted.length - 1) * p)))];
  window.__probe = {
    method: "curved-beveled-sweep",
    routine,
    projection,
    figure,
    override,
    reuse,
    draw,
    pacing: samples.length ? { n: samples.length, p50: pick(0.5), p95: pick(0.95), min: sorted[0], max: sorted[sorted.length - 1] } : null,
    pass: !!(projection.pass && figure.pass && override.pass && draw),
  };
}

function frame(now) {
  if (lastStamp) samples.push(now - lastStamp);
  lastStamp = now;
  if (samples.length > 72) samples.shift();
  const time = settled ? (routine === "dance" ? 0.35 : 0.2) : now * 0.001;
  adult.update(time);
  renderer.info.reset();
  renderer.render(scene, camera);
  draw = {
    calls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
  };
  frameIndex += 1;
  if (!settled && frameIndex >= 72) {
    settled = true;
    adult.update(routine === "dance" ? 0.35 : 0.2);
    renderer.info.reset();
    renderer.render(scene, camera);
    draw = {
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
    };
    publish();
  } else if (settled) {
    publish();
  }
  window.requestAnimationFrame(frame);
}

applyView();
window.addEventListener("resize", applyView);
publish();
window.requestAnimationFrame(frame);
