import * as THREE from "three";
import { HIP_GAME_PX, yawFacing } from "../../../procedural-club-poc-01/src/projection.js";
import { theme } from "./theme.js";
import { role } from "./materials.js";
import { addMesh, beveledPanel, beveledSlab, jacketShell, shirtFront, tube, turned } from "./construct.js";
import { applyPose } from "./rig.js";

const SHOULDER = 54.52;
const BELT = 33.64;
const UPPER = 14;
const LOWER = 12.6;
const SHOE = 1.82;
const ARM = 11.2;
const FORE = 9.4;
const HAND = 3.3;

function pivot(parent, name, x, y, z) {
  const node = new THREE.Group();
  node.name = name;
  node.position.set(x, y, z);
  parent.add(node);
  return node;
}

function sleeve(u, len, r0, r1) {
  return turned([
    [r0 * 0.45, 0.2 * u],
    [r0, -0.2 * u],
    [r0 * 0.96, -len * 0.4],
    [r1, -len],
    [r1 * 0.55, -len - 0.15 * u],
  ], 14);
}

function soleMinY(meshes) {
  const box = new THREE.Box3();
  let min = Infinity;
  for (const mesh of meshes) {
    box.setFromObject(mesh);
    if (box.min.y < min) min = box.min.y;
  }
  return min;
}

export function createAdult(g, options) {
  const u = g(1);
  const jacket = role("jacket", {
    role: "jacket",
    color: theme.palette.jacket,
    roughness: 0.58,
    metalness: 0.02,
    physical: true,
    sheen: 0.55,
    sheenColor: 0xd07aa0,
    sheenRoughness: 0.42,
    clearcoat: 0.08,
  });
  const shirt = role("shirt", {
    role: "shirt",
    color: theme.palette.shirt,
    roughness: 0.62,
    physical: true,
    sheen: 0.25,
    sheenColor: 0xfff6ea,
  });
  const trouser = role("trouser", {
    role: "trouser",
    color: theme.palette.trouser,
    roughness: 0.66,
    physical: true,
    sheen: 0.18,
    sheenColor: 0x31466e,
  });
  const skin = role("skin", {
    role: "skin",
    color: theme.palette.skin,
    roughness: 0.48,
    physical: true,
    sheen: 0.22,
    sheenColor: 0xe0b090,
  });
  const skinDeep = role("skin-shadow", {
    role: "skin",
    color: theme.palette.skinShadow,
    roughness: 0.55,
  });
  const hairMat = role("hair", { role: "hair", color: theme.palette.hair, roughness: 0.72 });
  const shoeMat = role("shoe", { role: "shoe", color: theme.palette.shoe, roughness: 0.38, metalness: 0.18 });
  const gold = role("gold", { role: "gold", color: theme.palette.gold, roughness: 0.3, metalness: 0.72 });
  const lip = role("lip", { role: "lip", color: theme.palette.lip, roughness: 0.45 });
  const eyeWhite = role("eye", { role: "eye", color: 0xf4efe8, roughness: 0.28 });
  const pupil = role("pupil", { role: "pupil", color: 0x1a120e, roughness: 0.35 });
  const magenta = role("magenta", {
    role: "magenta",
    color: theme.palette.magenta,
    emissive: theme.palette.magenta,
    emissiveIntensity: 0.45,
    roughness: 0.32,
  });

  const root = new THREE.Group();
  root.name = options.name || "adult";
  const yaw = pivot(root, "yaw", 0, 0, 0);
  // Local forward is -Z. yawFacing is the only heading. lookAt would face the mesh away.
  yaw.rotation.y = options.facingYaw == null ? yawFacing(1, 1) : options.facingYaw;

  const hip = pivot(yaw, "hip", 0, g(HIP_GAME_PX), 0);
  const spine = pivot(hip, "spine", 0, g(BELT - HIP_GAME_PX), 0);
  const chest = pivot(spine, "chest", 0, g(SHOULDER - BELT), 0);

  const pelvis = addMesh(hip, turned([
    [7.2 * u, 1.6 * u],
    [8.6 * u, 0.2 * u],
    [8.2 * u, -2.4 * u],
    [6.2 * u, -4.6 * u],
  ], 16), trouser, 0, 0, 0);
  pelvis.scale.z = 0.78;

  const thighGeo = sleeve(u, g(UPPER), 4.3 * u, 2.9 * u);
  const shinGeo = sleeve(u, g(LOWER), 2.45 * u, 1.7 * u);
  const kneeGeo = turned([
    [2.2 * u, 0.6 * u],
    [3.4 * u, -0.5 * u],
    [2.2 * u, -1.8 * u],
  ], 12);
  const soleGeo = beveledSlab(g(5.4), g(10.6), g(0.7), g(1.3), g(0.12));
  const upperGeo = beveledSlab(g(4.8), g(8.4), g(1.15), g(1.2), g(0.16));
  const weltGeo = beveledSlab(g(5.9), g(11.2), g(0.42), g(1.35), g(0.06));
  const heelGeo = beveledSlab(g(4.4), g(3.6), g(0.85), g(0.6), g(0.08));

  function leg(name, side) {
    const thigh = pivot(hip, name + "-thigh", side * g(3.5), 0, 0);
    addMesh(thigh, turned([
      [2.2 * u, 1.4 * u],
      [4.6 * u, 0.1 * u],
      [3.8 * u, -2.4 * u],
    ], 12), trouser, 0, g(0.2), 0);
    const cloth = addMesh(thigh, thighGeo, trouser);
    cloth.scale.z = 0.84;
    const knee = pivot(thigh, name + "-knee", 0, -g(UPPER), 0);
    addMesh(knee, kneeGeo, trouser, 0, g(0.4), 0);
    const shin = addMesh(knee, shinGeo, trouser);
    shin.scale.z = 0.78;
    const ankle = pivot(knee, name + "-ankle", 0, -g(LOWER), 0);
    const sole = addMesh(ankle, soleGeo, shoeMat, 0, -g(SHOE), -g(0.7));
    const welt = addMesh(ankle, weltGeo, gold, 0, -g(SHOE) + g(0.62), -g(0.7));
    const shoeUpper = addMesh(ankle, upperGeo, shoeMat, 0, -g(SHOE) + g(0.78), -g(1.15));
    addMesh(ankle, heelGeo, shoeMat, 0, -g(SHOE) + g(0.55), g(2.3));
    return { thigh, knee, ankle, sole, welt, shoeUpper };
  }

  const legL = leg("L", -1);
  const legR = leg("R", 1);

  const belt = addMesh(spine, turned([
    [7.4 * u, 0],
    [7.7 * u, 0.7 * u],
    [7.4 * u, 1.35 * u],
  ], 16), gold, 0, -g(0.2), 0);
  belt.scale.z = 0.74;
  addMesh(spine, beveledPanel(g(2.3), g(1.5), g(0.45), g(0.2), g(0.05)), gold, 0, g(0.4), -g(6.4));

  const shell = addMesh(chest, jacketShell(u), jacket, 0, g(-11.4), 0);
  shell.position.z = g(0.15);
  const placket = addMesh(chest, shirtFront(u), shirt, 0, g(-12.6), -g(3.5));
  placket.position.y = g(-1.2);
  addMesh(chest, beveledPanel(g(2.2), g(2.2), g(0.35), g(0.7), g(0.08)), gold, 0, g(-6.5), -g(4.3));

  addMesh(chest, turned([
    [2.1 * u, 0],
    [3.3 * u, 1.1 * u],
    [2.4 * u, 2.3 * u],
  ], 14), skin, 0, g(0.4), 0);

  const head = pivot(chest, "head", 0, g(3.15), 0);
  const skull = addMesh(head, turned([
    [0.8 * u, 0],
    [3.4 * u, 1.1 * u],
    [5.5 * u, 3.6 * u],
    [6.15 * u, 7.2 * u],
    [6.0 * u, 10.4 * u],
    [5.2 * u, 13.6 * u],
    [3.4 * u, 15.8 * u],
    [0.6 * u, 16.6 * u],
  ], 18), skin);
  skull.scale.x = 0.9;
  const hairCap = addMesh(head, turned([
    [2.2 * u, 6 * u],
    [6.5 * u, 9.2 * u],
    [6.9 * u, 12.4 * u],
    [5.6 * u, 15.6 * u],
    [2.4 * u, 17.6 * u],
    [0.4 * u, 18.2 * u],
  ], 16), hairMat, 0, g(0.15), g(0.8));
  hairCap.scale.set(0.96, 1, 1.05);
  addMesh(head, tube([
    [-4.2 * u, 12.6 * u, -4.6 * u],
    [-0.6 * u, 13.5 * u, -5.5 * u],
    [3.4 * u, 12.5 * u, -4.7 * u],
  ], 0.85 * u, 12, 6), hairMat);
  addMesh(head, tube([
    [3.2 * u, 14.2 * u, -3.2 * u],
    [8.2 * u, 11.2 * u, -0.6 * u],
    [8.6 * u, 6.4 * u, 1.6 * u],
    [5.6 * u, 2.6 * u, 2.2 * u],
  ], 2.35 * u, 16, 7), hairMat);

  function eye(x) {
    addMesh(head, turned([
      [0.15 * u, 0],
      [1.15 * u, 0.35 * u],
      [0.15 * u, 0.7 * u],
    ], 10), eyeWhite, x, g(9.3), -g(5.15));
    addMesh(head, turned([
      [0.1 * u, 0],
      [0.48 * u, 0.2 * u],
      [0.1 * u, 0.4 * u],
    ], 8), pupil, x, g(9.25), -g(5.7));
  }
  eye(-g(2.15));
  eye(g(2.15));
  addMesh(head, turned([
    [0.2 * u, 0],
    [0.85 * u, 0.7 * u],
    [0.45 * u, 1.7 * u],
  ], 8), skinDeep, 0, g(7.5), -g(6.15));
  addMesh(head, tube([
    [-1.5 * u, 4.15 * u, -5.15 * u],
    [0, 3.85 * u, -5.45 * u],
    [1.5 * u, 4.15 * u, -5.15 * u],
  ], 0.28 * u, 8, 5), lip);
  addMesh(head, tube([
    [-3.4 * u, 11.1 * u, -4.5 * u],
    [0, 11.5 * u, -5.1 * u],
    [3.4 * u, 11.1 * u, -4.5 * u],
  ], 0.22 * u, 8, 4), hairMat);
  addMesh(head, turned([
    [0.3 * u, 0],
    [1.15 * u, 0.8 * u],
    [0.4 * u, 1.7 * u],
  ], 8), skin, g(5.7), g(8.2), g(0.2));
  addMesh(head, turned([
    [0.3 * u, 0],
    [1.15 * u, 0.8 * u],
    [0.4 * u, 1.7 * u],
  ], 8), skin, -g(5.7), g(8.2), g(0.2));
  addMesh(head, turned([
    [0.15 * u, 0],
    [0.55 * u, 0.35 * u],
    [0.15 * u, 0.7 * u],
  ], 8), magenta, -g(6.3), g(7.2), -g(0.2));

  const nose = pivot(head, "nose", 0, g(7.6), -g(6.4));
  const nape = pivot(head, "nape", 0, g(8.4), g(4.2));

  const sleeveGeo = sleeve(u, g(ARM), 3.7 * u, 2.7 * u);
  const foreGeo = sleeve(u, g(FORE), 2.65 * u, 1.85 * u);
  const handGeo = turned([
    [0.7 * u, 0.2 * u],
    [1.7 * u, -0.4 * u],
    [1.85 * u, -1.6 * u],
    [1.2 * u, -g(HAND)],
    [0.45 * u, -g(HAND) - 0.2 * u],
  ], 12);
  const capGeo = turned([
    [1.2 * u, 0],
    [2.5 * u, -0.7 * u],
    [1.3 * u, -1.45 * u],
  ], 12);
  const shoulderGeo = turned([
    [2.2 * u, 0.8 * u],
    [5.1 * u, -0.8 * u],
    [3.4 * u, -3.1 * u],
  ], 12);

  function arm(name, side) {
    const shoulder = pivot(chest, name + "-shoulder", side * g(11.6), g(0.2), 0);
    addMesh(shoulder, shoulderGeo, jacket, 0, g(0.5), -g(0.35));
    const cloth = addMesh(shoulder, sleeveGeo, jacket);
    cloth.scale.z = 0.82;
    const elbow = pivot(shoulder, name + "-elbow", 0, -g(ARM), 0);
    addMesh(elbow, capGeo, jacket, 0, g(0.35), 0);
    const fore = addMesh(elbow, foreGeo, jacket);
    fore.scale.z = 0.8;
    const wrist = pivot(elbow, name + "-wrist", 0, -g(FORE), 0);
    addMesh(wrist, turned([
      [1.15 * u, 0],
      [1.45 * u, 0.28 * u],
      [1.15 * u, 0.55 * u],
    ], 10), gold, 0, g(0.15), 0);
    const palm = addMesh(wrist, handGeo, skin);
    palm.scale.z = 0.72;
    return { shoulder, elbow, wrist };
  }

  const armL = arm("L", -1);
  const armR = arm("R", 1);

  const rig = {
    hip,
    chest,
    head,
    shoulderL: armL.shoulder,
    elbowL: armL.elbow,
    wristL: armL.wrist,
    shoulderR: armR.shoulder,
    elbowR: armR.elbow,
    wristR: armR.wrist,
    thighL: legL.thigh,
    kneeL: legL.knee,
    ankleL: legL.ankle,
    thighR: legR.thigh,
    kneeR: legR.knee,
    ankleR: legR.ankle,
  };

  const mode = options.mode === "dance" ? "dance" : "idle";
  const planted = mode === "dance" ? [legL.sole] : [legL.sole, legR.sole];

  function update(time) {
    applyPose(mode, time, rig);
    root.position.y = 0;
    root.updateMatrixWorld(true);
    const dip = 0.012 - soleMinY(planted);
    root.position.y = dip > 0 ? dip : 0;
  }

  update(0);
  return {
    root,
    nose,
    nape,
    rig,
    mode,
    gold,
    update,
    footMinY(which) {
      root.updateMatrixWorld(true);
      if (which === "lift") return soleMinY([legR.sole]);
      if (which === "plant") return soleMinY(planted);
      return soleMinY([legL.sole, legR.sole]);
    },
  };
}
