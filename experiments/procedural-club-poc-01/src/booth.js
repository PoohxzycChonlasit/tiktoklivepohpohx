import * as THREE from "three";
import { material, woodTexture } from "./materials.js";

export function createBooth(py) {
  const root = new THREE.Group();
  root.name = "dj-booth";
  root.position.set(0.42, 0, 0.36);

  const wood = woodTexture();
  const cabinetMat = material("booth-cabinet", {
    color: 0xffffff,
    map: wood,
    roughness: 0.55,
    metalness: 0.08,
  });
  const panelMat = material("booth-panel", { color: 0x2a1230, roughness: 0.48, metalness: 0.06 });
  const goldMat = material("booth-gold", { color: 0xd7b15a, roughness: 0.32, metalness: 0.72 });
  const speakerMat = material("booth-speaker", { color: 0x141418, roughness: 0.7, metalness: 0.2 });
  const coneMat = material("booth-cone", { color: 0x2a2a30, roughness: 0.4, metalness: 0.35 });
  const deckMat = material("booth-deck", { color: 0x1a1c22, roughness: 0.35, metalness: 0.55 });
  const neonCore = material("neon-core", {
    color: 0xfff2f8,
    emissive: 0xfff4fb,
    emissiveIntensity: 4.5,
    roughness: 0.2,
  });
  const neonBody = material("neon-body", {
    color: 0xff3d92,
    emissive: 0xff1f78,
    emissiveIntensity: 2.2,
    roughness: 0.25,
  });
  const neonGlow = material("neon-glow", {
    color: 0xff4fa3,
    emissive: 0xff2a88,
    emissiveIntensity: 1.4,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const counterY = py(42);
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(2.15, counterY, 0.78), cabinetMat);
  cabinet.position.set(1.08, counterY / 2, 0.42);
  cabinet.castShadow = true;
  cabinet.receiveShadow = true;
  const inset = new THREE.Mesh(new THREE.BoxGeometry(1.7, counterY * 0.62, 0.04), panelMat);
  inset.position.set(1.08, counterY * 0.48, 0.82);
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.06, 0.9), goldMat);
  top.position.set(1.08, counterY + 0.03, 0.42);
  top.castShadow = true;

  const speakerL = speaker(speakerMat, coneMat, goldMat, py(70));
  speakerL.position.set(0.28, 0, 0.28);
  const speakerR = speaker(speakerMat, coneMat, goldMat, py(78));
  speakerR.position.set(1.82, 0, 0.22);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.42), deckMat);
  deck.position.set(1.08, counterY + 0.1, 0.38);
  const wheelA = jog(deckMat, goldMat);
  wheelA.position.set(0.78, counterY + 0.16, 0.36);
  const wheelB = jog(deckMat, goldMat);
  wheelB.position.set(1.4, counterY + 0.16, 0.36);
  for (let i = 0; i < 5; i += 1) {
    const fader = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.03), goldMat);
    fader.position.set(0.95 + i * 0.07, counterY + 0.16, 0.52);
    root.add(fader);
  }

  const lip = neonBar(1.9, neonCore, neonBody, neonGlow);
  lip.position.set(1.08, counterY + 0.02, 0.86);
  const side = neonBar(0.7, neonCore, neonBody, neonGlow);
  side.rotation.y = Math.PI / 2;
  side.position.set(2.16, counterY + 0.02, 0.42);

  const pool = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 24),
    material("booth-pool", {
      color: 0xff4fa3,
      emissive: 0xff2a88,
      emissiveIntensity: 0.8,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(1.08, 0.03, 1.35);

  root.add(cabinet, inset, top, speakerL, speakerR, deck, wheelA, wheelB, lip, side, pool);
  return root;
}

function speaker(bodyMat, coneMat, goldMat, height) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, height, 0.36), bodyMat);
  body.position.y = height / 2;
  body.castShadow = true;
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.04, 16), coneMat);
  cone.rotation.x = Math.PI / 2;
  cone.position.set(0, height * 0.62, 0.19);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), goldMat);
  cap.position.set(0, height * 0.62, 0.21);
  group.add(body, cone, cap);
  return group;
}

function jog(deckMat, goldMat) {
  const group = new THREE.Group();
  const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 20), deckMat);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.012, 6, 18), goldMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.02;
  group.add(platter, ring);
  return group;
}

function neonBar(length, coreMat, bodyMat, glowMat) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, length, 3, 8), bodyMat);
  body.rotation.z = Math.PI / 2;
  const core = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, length, 2, 6), coreMat);
  core.rotation.z = Math.PI / 2;
  const glow = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, length, 3, 8), glowMat);
  glow.rotation.z = Math.PI / 2;
  group.add(body, core, glow);
  return group;
}
