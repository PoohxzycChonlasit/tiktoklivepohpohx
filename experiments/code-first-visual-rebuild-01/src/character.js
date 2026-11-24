import * as THREE from "three";
import { HIP_GAME_PX, yawFacing } from "../../procedural-club-poc-01/src/projection.js";
import { theme } from "./theme.js";
import { basicMaterial, material, uniqueMaterial } from "./materials.js";

const HEAD_TOP = 74.24;
const SHOULDER = 54.52;
const BELT = 33.64;
const SHOE_H = 1.82;
const LEG_PIVOT = 4.6;
const SHOE_STACK = SHOE_H + 1.4;
const LEG_SPAN = HIP_GAME_PX - LEG_PIVOT - SHOE_STACK;
const UPPER = LEG_SPAN * (14 / 26.6);
const LOWER = LEG_SPAN - UPPER;
const geos = new Map();

function geo(kind, args) {
  const key = kind + args.join(",");
  let value = geos.get(key);
  if (!value) {
    if (kind === "box") value = new THREE.BoxGeometry(args[0], args[1], args[2]);
    else if (kind === "sphere") value = new THREE.SphereGeometry(args[0], args[1], args[2]);
    else if (kind === "cyl") value = new THREE.CylinderGeometry(args[0], args[1], args[2], args[3]);
    else if (kind === "circle") value = new THREE.CircleGeometry(args[0], args[1]);
    else value = new THREE.TorusGeometry(args[0], args[1], args[2], args[3], args[4]);
    geos.set(key, value);
  }
  return value;
}

function mesh(geometry, mat, x, y, z) {
  const item = new THREE.Mesh(geometry, mat);
  item.position.set(x, y, z);
  item.castShadow = false;
  item.receiveShadow = false;
  return item;
}

export function sharedGeometryCount() {
  return geos.size;
}

export function createAdult(gamePx, options) {
  const g = gamePx;
  const jacketMat = uniqueMaterial(options.name + "-jacket", {
    color: options.jacketColor ?? theme.palette.jacket,
    roughness: 0.5,
    metalness: 0.06,
  });
  const skin = material("adult-skin", { color: theme.palette.skin, roughness: 0.58 });
  const hairMat = material("adult-hair", { color: theme.palette.hair, roughness: 0.74 });
  const shirt = material("adult-shirt", { color: theme.palette.shirt, roughness: 0.6 });
  const trousers = material("adult-trousers", { color: theme.palette.trouser, roughness: 0.62 });
  const shoeMat = material("adult-shoe", { color: theme.palette.shoe, roughness: 0.42, metalness: 0.12 });
  const gold = material("adult-gold", { color: theme.palette.gold, roughness: 0.32, metalness: 0.62 });
  const eyeWhite = material("adult-eye", { color: 0xf7f1ea, roughness: 0.3 });
  const pupil = material("adult-pupil", { color: 0x1a120e, roughness: 0.35 });
  const accent = material("adult-earring", {
    color: theme.palette.magenta,
    emissive: theme.local.boothNeon,
    emissiveIntensity: 0.6,
    roughness: 0.35,
  });

  const root = new THREE.Group();
  root.name = options.name;
  const yaw = new THREE.Group();
  yaw.name = "yaw";
  root.add(yaw);

  const hip = new THREE.Group();
  hip.name = "hip";
  hip.position.y = g(HIP_GAME_PX);
  hip.userData.baseY = hip.position.y;
  yaw.add(hip);

  const waist = new THREE.Group();
  waist.name = "waist";
  waist.position.y = g(BELT - HIP_GAME_PX);
  hip.add(waist);

  const chest = new THREE.Group();
  chest.name = "chest";
  chest.position.y = g(SHOULDER - BELT);
  chest.userData.baseY = chest.position.y;
  waist.add(chest);

  const head = new THREE.Group();
  head.name = "head";
  head.position.y = g(9.92);
  chest.add(head);

  const torsoH = g(SHOULDER - HIP_GAME_PX);
  chest.add(block(jacketMat, 0, -torsoH * 0.42, 0, g(16.4), torsoH * 0.92, g(9.2)));
  chest.add(block(jacketMat, g(-9.4), g(-1.2), 0, g(4.4), g(5.2), g(8.4)));
  chest.add(block(jacketMat, g(9.4), g(-1.2), 0, g(4.4), g(5.2), g(8.4)));
  chest.add(block(shirt, 0, g(-8.5), g(-4.7), g(5.2), g(9.4), g(1.1)));
  chest.add(block(gold, 0, g(-6.2), g(-5.2), g(1.3), g(1.3), g(0.6)));
  chest.add(block(gold, 0, g(-10.4), g(-5.2), g(1.3), g(1.3), g(0.6)));
  chest.add(block(skin, 0, g(4.8), 0, g(4.2), g(3.6), g(4.2)));
  waist.add(block(gold, 0, g(0.2), 0, g(15.2), g(1.7), g(9.6)));
  waist.add(block(gold, 0, g(0.2), g(-5.1), g(2.8), g(2.2), g(0.8)));
  waist.add(block(jacketMat, 0, g(-1.6), 0, g(16.8), g(2.2), g(9.4)));
  hip.add(block(trousers, 0, g(-3.2), 0, g(13.2), g(6.4), g(8.2)));

  head.add(block(skin, 0, g(1.2), g(-0.4), g(10.4), g(10.6), g(9.2)));
  head.add(block(hairMat, 0, g(6.6), g(0.6), g(12.2), g(4.4), g(11.4)));
  head.add(block(hairMat, 0, g(8.8), g(0.2), g(8.6), g(2.6), g(8.8)));
  head.add(block(hairMat, g(-5.6), g(2.2), g(0.2), g(2.4), g(8.8), g(9.6)));
  head.add(block(hairMat, g(5.6), g(2.2), g(0.2), g(2.4), g(8.8), g(9.6)));
  head.add(block(hairMat, 0, g(4.2), g(-5.2), g(10.8), g(3.2), g(2.2)));
  head.add(block(gold, 0, g(2.7), g(-5.7), g(7.2), g(0.9), g(0.7)));
  const eyeZ = g(-5.2);
  head.add(block(eyeWhite, g(-2.2), g(1.4), eyeZ, g(2.2), g(1.6), g(0.6)));
  head.add(block(eyeWhite, g(2.2), g(1.4), eyeZ, g(2.2), g(1.6), g(0.6)));
  head.add(block(pupil, g(-2.2), g(1.2), eyeZ - g(0.2), g(1.0), g(1.0), g(0.5)));
  head.add(block(pupil, g(2.2), g(1.2), eyeZ - g(0.2), g(1.0), g(1.0), g(0.5)));
  head.add(block(pupil, 0, g(-1.8), eyeZ, g(2.4), g(0.7), g(0.5)));
  const nose = block(skin, 0, g(0.1), g(-5.4), g(1.5), g(1.8), g(1.4));
  nose.name = "nose";
  head.add(nose);
  const back = new THREE.Object3D();
  back.name = "back-marker";
  back.position.set(0, 0, g(6.4));
  head.add(back);
  head.add(block(accent, g(-6.2), g(-1.6), g(-1.2), g(1.1), g(1.1), g(1.1)));

  if (options.headphones) {
    const cupMat = material("adult-headphone", { color: 0x1a1218, roughness: 0.4, metalness: 0.35 });
    head.add(block(cupMat, g(-6.4), g(1.2), 0, g(1.8), g(3.6), g(3.8)));
    head.add(block(cupMat, g(6.4), g(1.2), 0, g(1.8), g(3.6), g(3.8)));
    head.add(block(gold, 0, g(6.4), 0, g(12.4), g(1.2), g(1.2)));
  }

  const armL = limb(chest, "arm-left", g(-11.6), g(-2.4), 0, g(12.2), g(3.6), jacketMat, skin, g);
  const armR = limb(chest, "arm-right", g(11.6), g(-2.4), 0, g(12.2), g(3.6), jacketMat, skin, g);
  const legL = leg(hip, "leg-left", g(-3.8), g(-LEG_PIVOT), 0, g, trousers, shoeMat, gold);
  const legR = leg(hip, "leg-right", g(3.8), g(-LEG_PIVOT), 0, g, trousers, shoeMat, gold);

  root.add(contactDisc(g(15.5), 0.2, 0.018));
  root.add(contactDisc(g(8.2), 0.5, 0.028));

  root.position.set(options.x, 0, options.z);
  const state = {
    mode: options.mode || "idle",
    phase: options.phase || 0,
    facingYaw: options.facingYaw,
    path: options.path || [],
    pathIndex: 0,
  };
  yaw.rotation.y = state.facingYaw;

  function frontVector() {
    const nosePosition = new THREE.Vector3();
    const backPosition = new THREE.Vector3();
    nose.getWorldPosition(nosePosition);
    back.getWorldPosition(backPosition);
    return nosePosition.sub(backPosition).setY(0);
  }

  function footMinY() {
    root.updateWorldMatrix(true, true);
    const left = new THREE.Box3().setFromObject(legL.shoe);
    const right = new THREE.Box3().setFromObject(legR.shoe);
    return Math.min(left.min.y, right.min.y);
  }

  function takeState() {
    return {
      x: root.position.x,
      y: root.position.y,
      z: root.position.z,
      mode: state.mode,
      phase: state.phase,
      path: state.path,
      pathIndex: state.pathIndex,
      facingYaw: state.facingYaw,
      yaw: yaw.rotation.y,
    };
  }

  function restore(saved) {
    root.position.set(saved.x, saved.y, saved.z);
    state.mode = saved.mode;
    state.phase = saved.phase;
    state.path = saved.path;
    state.pathIndex = saved.pathIndex;
    state.facingYaw = saved.facingYaw;
    yaw.rotation.y = saved.yaw;
  }

  function update(dt) {
    state.phase += dt;
    const t = state.phase;
    hip.position.y = hip.userData.baseY;
    hip.rotation.set(0, 0, 0);
    chest.position.y = chest.userData.baseY;
    chest.rotation.set(0, 0, 0);
    head.rotation.set(0, 0, 0);
    poseLimb(armL, -0.18, 0, -0.22);
    poseLimb(armR, -0.18, 0, 0.22);
    poseLimb(legL, 0, 0, 0);
    poseLimb(legR, 0, 0, 0);
    legL.shin.rotation.x = 0;
    legR.shin.rotation.x = 0;

    if (state.mode === "idle") {
      const breath = Math.sin(t * 1.7);
      hip.position.y = hip.userData.baseY + breath * g(0.28);
      chest.position.y = chest.userData.baseY + breath * g(0.22);
      armL.pivot.rotation.x = -0.18 + Math.sin(t * 1.1) * 0.05;
      armR.pivot.rotation.x = -0.18 + Math.sin(t * 1.1 + 0.8) * 0.05;
      yaw.rotation.y = state.facingYaw;
    } else if (state.mode === "dance") {
      const beat = t * Math.PI * 4;
      const kick = Math.abs(Math.sin(beat));
      hip.position.y = hip.userData.baseY + kick * g(2.2);
      hip.rotation.z = Math.sin(beat) * 0.1;
      chest.rotation.y = Math.sin(beat * 0.5) * 0.16;
      armL.pivot.rotation.x = -1.2 + Math.sin(beat) * 0.28;
      armR.pivot.rotation.x = -0.75 + Math.sin(beat + 1.1) * 0.4;
      armL.pivot.rotation.z = -0.4;
      armR.pivot.rotation.z = 0.32;
      armL.fore.rotation.x = -0.7;
      armR.fore.rotation.x = -0.55;
      legL.pivot.rotation.x = Math.sin(beat) * 0.32;
      legR.pivot.rotation.x = Math.sin(beat + Math.PI) * 0.32;
      yaw.rotation.y = state.facingYaw;
    } else if (state.mode === "perform") {
      const bob = Math.sin(t * 6.2);
      chest.position.y = chest.userData.baseY + bob * g(0.18);
      head.rotation.x = bob * 0.05;
      armL.pivot.rotation.x = 0.85;
      armR.pivot.rotation.x = 0.95;
      armL.pivot.rotation.z = -0.12;
      armR.pivot.rotation.z = 0.1;
      armL.fore.rotation.x = 0.55;
      armR.fore.rotation.x = 0.62;
      yaw.rotation.y = state.facingYaw;
    } else if (state.mode === "sit") {
      hip.position.y = g(20.05);
      legL.pivot.rotation.x = 1.22;
      legR.pivot.rotation.x = 1.22;
      legL.shin.rotation.x = -1.22;
      legR.shin.rotation.x = -1.22;
      armL.pivot.rotation.x = -0.35;
      armR.pivot.rotation.x = -0.42;
      armL.fore.rotation.x = -0.5;
      armR.fore.rotation.x = -0.55;
      chest.position.y = chest.userData.baseY + Math.sin(t * 1.5) * g(0.12);
      yaw.rotation.y = state.facingYaw;
    } else if (state.mode === "walk") {
      stepAlongPath(dt, t);
    }
  }

  function stepAlongPath(dt, t) {
    const point = state.path[state.pathIndex];
    if (!point) {
      yaw.rotation.y = state.facingYaw;
      return;
    }
    let dx = point[0] - root.position.x;
    let dz = point[1] - root.position.z;
    let dist = Math.hypot(dx, dz);
    if (dist < 0.08) {
      state.pathIndex = (state.pathIndex + 1) % state.path.length;
      const next = state.path[state.pathIndex];
      dx = next[0] - root.position.x;
      dz = next[1] - root.position.z;
      dist = Math.hypot(dx, dz);
    }
    if (dist > 1e-5) {
      dx /= dist;
      dz /= dist;
      const step = Math.min(dist, 0.95 * dt);
      root.position.x += dx * step;
      root.position.z += dz * step;
      yaw.rotation.y = yawFacing(dx, dz);
    }
    const stride = Math.sin(t * 8);
    hip.position.y = hip.userData.baseY + Math.abs(stride) * g(0.7);
    legL.pivot.rotation.x = stride * 0.65;
    legR.pivot.rotation.x = -stride * 0.65;
    legL.shin.rotation.x = Math.max(0, -stride) * 0.45;
    legR.shin.rotation.x = Math.max(0, stride) * 0.45;
    armL.pivot.rotation.x = -stride * 0.45;
    armR.pivot.rotation.x = stride * 0.45;
  }

  function runWalkSample() {
    const saved = takeState();
    state.mode = "walk";
    state.phase = 0;
    state.path = [[saved.x + 1.5, saved.z]];
    state.pathIndex = 0;
    for (let i = 0; i < 15; i += 1) update(1 / 30);
    root.updateWorldMatrix(true, true);
    const dx = root.position.x - saved.x;
    const dz = root.position.z - saved.z;
    const travel = Math.hypot(dx, dz);
    const front = frontVector();
    const align = travel > 0.05 ? (front.x * dx + front.z * dz) / (front.length() * travel) : 0;
    restore(saved);
    update(0);
    root.updateWorldMatrix(true, true);
    return { travel, align, footMinY: footMinY() };
  }

  return {
    root,
    jacketMat,
    update,
    setMode(mode) {
      state.mode = mode;
    },
    setJacketTint(hex) {
      const next = new THREE.Color(theme.palette.jacket);
      if (hex) next.lerp(new THREE.Color(hex), theme.local.heroJacketMix);
      jacketMat.color.copy(next);
    },
    runWalkSample,
    footMinY() {
      update(0);
      return footMinY();
    },
  };
}

function contactDisc(radius, opacity, y) {
  const disc = new THREE.Mesh(
    geo("circle", [radius, 16]),
    basicMaterial("contact-" + opacity, {
      color: 0x070308,
      transparent: true,
      opacity,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
    }),
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = y;
  return disc;
}

function block(mat, x, y, z, w, h, d) {
  return mesh(geo("box", [w, h, d]), mat, x, y, z);
}

function limb(parent, name, x, y, z, length, thick, cloth, skin, g) {
  const pivot = new THREE.Group();
  pivot.name = name;
  pivot.position.set(x, y, z);
  parent.add(pivot);
  pivot.add(block(cloth, 0, -length / 2, 0, thick, length, thick * 0.9));
  const fore = new THREE.Group();
  fore.position.y = -length;
  pivot.add(fore);
  const foreLen = g(10.4);
  fore.add(block(cloth, 0, -foreLen / 2, 0, thick * 0.82, foreLen, thick * 0.78));
  fore.add(block(skin, 0, -foreLen - g(1.3), 0, g(2.8), g(2.6), g(2.4)));
  fore.rotation.x = -0.4;
  return { pivot, fore, side: x >= 0 ? 1 : -1 };
}

function leg(parent, name, x, y, z, g, cloth, shoeMat, gold) {
  const pivot = new THREE.Group();
  pivot.name = name;
  pivot.position.set(x, y, z);
  parent.add(pivot);
  const upperLen = g(UPPER);
  const lowerLen = g(LOWER);
  pivot.add(block(cloth, 0, -upperLen / 2, 0, g(5.6), upperLen, g(5.2)));
  const shin = new THREE.Group();
  shin.position.y = -upperLen;
  pivot.add(shin);
  shin.add(block(cloth, 0, -lowerLen / 2, 0, g(4.8), lowerLen, g(4.6)));
  const shoeH = g(SHOE_H + 1.4);
  const shoe = block(shoeMat, 0, -lowerLen - shoeH / 2, g(-1.8), g(6.6), shoeH, g(10.4));
  shin.add(shoe);
  shin.add(block(gold, 0, -lowerLen - shoeH + g(0.8), g(-2.4), g(7.2), g(1.6), g(11.2)));
  return { pivot, shin, shoe, side: x >= 0 ? 1 : -1 };
}

function poseLimb(part, x, y, z) {
  part.pivot.rotation.set(x, y, z);
  if (part.fore) part.fore.rotation.x = -0.4;
}
