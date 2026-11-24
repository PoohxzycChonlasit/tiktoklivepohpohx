import * as THREE from "three";
import { material } from "./materials.js";
import { yawFacing, HIP_GAME_PX } from "./projection.js";

const PATH = [
  [3.15, 2.15],
  [4.7, 2.15],
  [4.7, 3.25],
  [3.15, 3.25],
];

export function createCharacter(py) {
  const skin = material("adult-skin", { color: 0xc48b6a, roughness: 0.58 });
  const hairMat = material("adult-hair", { color: 0x2a160f, roughness: 0.72 });
  const jacket = material("adult-jacket", { color: 0x9a3a62, roughness: 0.48 });
  const shirt = material("adult-shirt", { color: 0xf0e2c4, roughness: 0.62 });
  const trousers = material("adult-trousers", { color: 0x1c2744, roughness: 0.6 });
  const shoeMat = material("adult-shoe", { color: 0x16141c, roughness: 0.4, metalness: 0.15 });
  const gold = material("adult-gold", { color: 0xd7b15a, roughness: 0.3, metalness: 0.7 });
  const eyeWhite = material("adult-eye", { color: 0xf4efe8, roughness: 0.35 });
  const eyeDark = material("adult-pupil", { color: 0x1a120e, roughness: 0.3 });
  const accent = material("adult-neon", {
    color: 0xff4fa3,
    emissive: 0xff2a88,
    emissiveIntensity: 1.6,
    roughness: 0.3,
  });

  const root = new THREE.Group();
  root.name = "adult";
  const yaw = new THREE.Group();
  yaw.name = "yaw";
  root.add(yaw);

  const hip = pivot(yaw, "hip", 0, py(HIP_GAME_PX), 0);
  hip.userData.baseY = py(HIP_GAME_PX);
  const waist = pivot(hip, "waist", 0, py(5.2), 0);
  const chest = pivot(waist, "chest", 0, py(10.5), 0);
  chest.userData.baseY = chest.position.y;
  const head = pivot(chest, "head", 0, py(21.72), 0);

  const torso = capsule(0.11, py(16), jacket);
  torso.position.y = py(8);
  torso.castShadow = true;
  chest.add(torso);
  const shirtPanel = new THREE.Mesh(new THREE.BoxGeometry(0.12, py(7), 0.02), shirt);
  shirtPanel.position.set(0, py(6), py(-7));
  chest.add(shirtPanel);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.2, py(2.2), 0.12), gold);
  belt.position.y = py(-1);
  waist.add(belt);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.008, 6, 12), accent);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, py(14), py(-2));
  chest.add(collar);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(py(8.4), 18, 14), skin);
  skull.castShadow = true;
  skull.name = "skull";
  head.add(skull);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(py(8.8), 16, 12), hairMat);
  hair.scale.set(1.02, 0.72, 1.08);
  hair.position.y = py(4.2);
  hair.castShadow = true;
  head.add(hair);
  const fringe = new THREE.Mesh(new THREE.SphereGeometry(py(3.2), 10, 8), hairMat);
  fringe.position.set(0, py(2.4), py(-7.2));
  head.add(fringe);

  const eyeY = py(1.2);
  const eyeZ = py(-7.6);
  addEye(head, eyeWhite, eyeDark, py(-3.1), eyeY, eyeZ, py);
  addEye(head, eyeWhite, eyeDark, py(3.1), eyeY, eyeZ, py);
  const browL = new THREE.Mesh(new THREE.BoxGeometry(py(3.2), py(0.6), py(0.5)), hairMat);
  browL.position.set(py(-3.1), py(3.3), eyeZ);
  const browR = browL.clone();
  browR.position.x = py(3.1);
  head.add(browL, browR);
  const mouth = new THREE.Mesh(new THREE.CapsuleGeometry(py(0.45), py(2.2), 2, 6), eyeDark);
  mouth.rotation.z = Math.PI / 2;
  mouth.position.set(0, py(-2.6), eyeZ);
  head.add(mouth);
  const earL = new THREE.Mesh(new THREE.SphereGeometry(py(1.5), 8, 6), skin);
  earL.position.set(py(-8), py(0.4), 0);
  const earR = earL.clone();
  earR.position.x = py(8);
  head.add(earL, earR);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(py(0.9), 8, 6), skin);
  nose.name = "nose";
  nose.position.set(0, py(-0.4), py(-8.6));
  head.add(nose);
  const back = new THREE.Object3D();
  back.name = "back-marker";
  back.position.set(0, 0, py(8.4));
  head.add(back);

  const armR = limb(chest, "arm-right", py(10.4), py(12), jacket, skin, py, 1);
  const armL = limb(chest, "arm-left", py(10.4), py(12), jacket, skin, py, -1);
  const legR = limb(hip, "leg-right", 0, py(-14), trousers, shoeMat, py, 1, true);
  const legL = limb(hip, "leg-left", 0, py(-14), trousers, shoeMat, py, -1, true);

  const state = {
    mode: "idle",
    gx: 3.5,
    gy: 2.6,
    pathIndex: 0,
    phase: 0,
    manual: false,
  };
  root.position.set(state.gx, 0, state.gy);

  function update(dt, input, blocked) {
    if (input.mode) state.mode = input.mode;
    const move = input.move;
    let vx = 0;
    let vz = 0;
    if (move && (move.x !== 0 || move.z !== 0)) {
      state.manual = true;
      vx = move.x;
      vz = move.z;
    } else if (state.mode === "walk") {
      state.manual = false;
      const target = PATH[state.pathIndex];
      const dx = target[0] - state.gx;
      const dz = target[1] - state.gy;
      const len = Math.hypot(dx, dz);
      if (len < 0.08) state.pathIndex = (state.pathIndex + 1) % PATH.length;
      else {
        vx = dx / len;
        vz = dz / len;
      }
    } else {
      state.manual = false;
    }

    const speed = Math.hypot(vx, vz);
    if (speed > 0.001) {
      const step = Math.min(speed, 1) * 1.25 * dt;
      const nx = state.gx + (vx / speed) * step;
      const nz = state.gy + (vz / speed) * step;
      if (!blocked(nx, nz, 0.22)) {
        state.gx = nx;
        state.gy = nz;
      }
      yaw.rotation.y = yawFacing(vx, vz);
      state.phase += dt * (state.mode === "dance" ? 7 : 8);
    } else if (state.mode === "dance") {
      state.phase += dt * 6.5;
    } else {
      state.phase += dt * 2.2;
    }
    root.position.set(state.gx, 0, state.gy);
    pose(state, { hip, waist, chest, head, armR, armL, legR, legL });
    return { gx: state.gx, gy: state.gy, mode: state.mode, speed };
  }

  return {
    root,
    nose,
    back,
    update,
    home() {
      state.gx = 3.5;
      state.gy = 2.6;
      state.manual = false;
    },
    face(dx, dz) {
      yaw.rotation.y = yawFacing(dx, dz);
    },
  };
}

function pivot(parent, name, x, y, z) {
  const group = new THREE.Group();
  group.name = name;
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}

function capsule(radius, length, mat) {
  return new THREE.Mesh(new THREE.CapsuleGeometry(radius, Math.max(0.02, length), 4, 10), mat);
}

function limb(parent, name, y, drop, cloth, endMat, py, side, isLeg) {
  const shoulderX = py(14) * side;
  const group = pivot(parent, name, isLeg ? py(6.5) * side : shoulderX, y, 0);
  const upper = capsule(isLeg ? py(3.4) : py(3.1), py(11), cloth);
  upper.position.y = -py(7);
  upper.castShadow = true;
  const mid = pivot(group, name + "-mid", 0, -py(13), 0);
  const lower = capsule(isLeg ? py(2.8) : py(2.5), py(10), isLeg ? cloth : endMat);
  lower.position.y = -py(6);
  lower.castShadow = true;
  const hand = new THREE.Mesh(new THREE.SphereGeometry(isLeg ? py(3.2) : py(2.4), 10, 8), endMat);
  hand.position.y = -py(12);
  if (isLeg) {
    const welt = new THREE.Mesh(new THREE.BoxGeometry(py(6), py(1.1), py(8)), material("adult-gold"));
    welt.position.set(0, py(1.2), py(-1));
    hand.add(welt);
  }
  group.add(upper, mid);
  mid.add(lower, hand);
  return { group, mid };
}

function addEye(head, whiteMat, darkMat, x, y, z, py) {
  const white = new THREE.Mesh(new THREE.SphereGeometry(py(1.45), 8, 6), whiteMat);
  white.scale.z = 0.55;
  white.position.set(x, y, z);
  const pupil = new THREE.Mesh(new THREE.SphereGeometry(py(0.62), 8, 6), darkMat);
  pupil.position.set(x, y, z - py(0.7));
  head.add(white, pupil);
}

function pose(state, parts) {
  const t = state.phase;
  if (state.mode === "dance") {
    const bounce = Math.abs(Math.sin(t)) * 0.05;
    parts.hip.position.y = parts.hip.userData.baseY + bounce;
    parts.chest.position.y = parts.chest.userData.baseY;
    parts.hip.rotation.y = Math.sin(t) * 0.25;
    parts.chest.rotation.z = Math.sin(t) * 0.08;
    parts.head.rotation.z = Math.sin(t + 0.4) * -0.06;
    parts.armR.group.rotation.x = -0.8 + Math.sin(t) * 0.5;
    parts.armL.group.rotation.x = -0.8 + Math.sin(t + Math.PI) * 0.5;
    parts.armR.group.rotation.z = -0.3;
    parts.armL.group.rotation.z = 0.3;
    parts.legR.group.rotation.x = Math.sin(t) * 0.25;
    parts.legL.group.rotation.x = Math.sin(t + Math.PI) * 0.25;
    return;
  }
  if (state.mode === "walk") {
    const swing = Math.sin(t);
    parts.hip.position.y = parts.hip.userData.baseY + Math.abs(swing) * 0.03;
    parts.chest.position.y = parts.chest.userData.baseY;
    parts.hip.rotation.y = 0;
    parts.chest.rotation.z = swing * 0.04;
    parts.head.rotation.y = swing * 0.05;
    parts.armR.group.rotation.x = swing * 0.7;
    parts.armL.group.rotation.x = -swing * 0.7;
    parts.armR.group.rotation.z = 0.12;
    parts.armL.group.rotation.z = -0.12;
    parts.legR.group.rotation.x = -swing * 0.7;
    parts.legL.group.rotation.x = swing * 0.7;
    parts.legR.mid.rotation.x = Math.max(0, swing) * 0.6;
    parts.legL.mid.rotation.x = Math.max(0, -swing) * 0.6;
    return;
  }
  parts.hip.position.y = parts.hip.userData.baseY;
  parts.hip.rotation.y = 0;
  parts.chest.rotation.z = 0;
  parts.chest.position.y = parts.chest.userData.baseY + Math.sin(t) * 0.01;
  parts.head.rotation.y = Math.sin(t * 0.5) * 0.08;
  parts.head.rotation.z = 0;
  parts.armR.group.rotation.set(0.12, 0, 0.16);
  parts.armL.group.rotation.set(0.12, 0, -0.16);
  parts.legR.group.rotation.set(0, 0, 0);
  parts.legL.group.rotation.set(0, 0, 0);
  parts.legR.mid.rotation.x = 0;
  parts.legL.mid.rotation.x = 0;
}
