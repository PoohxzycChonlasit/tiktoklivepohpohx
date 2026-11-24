import * as THREE from "three";
import { clubData } from "../global/club-data.js";
import { addMesh, isoGroup, sharedGeo } from "../global/frame.js";
import { addCrown, addGlyphs } from "./sign.js";

export function addStage(club, kit, gamePx, motion) {
  const spec = clubData.stage;
  const group = isoGroup(club, "stage", spec.u, spec.v, 0);
  const g = gamePx;
  const deckH = g(30);
  const width = spec.width;

  addMesh(group, sharedGeo("box", [width + 0.8, 5.4, 0.22]), kit.facade, 0, 4.55, -1.95);
  addMesh(group, sharedGeo("box", [width + 1.05, 0.1, 0.14]), kit.gold, 0, 7.3, -1.82);
  addCrown(group, kit.goldNeon, 0, 5.42, -1.68, 0.48);
  addGlyphs(group, kit.stage, "NO CHILL", 0, 4.95, -1.68, 0.058);
  addGlyphs(group, kit.goldNeon, "CLUB", 0, 4.52, -1.68, 0.064);

  addMesh(group, sharedGeo("box", [width, 0.28, 2.5]), kit.navy, 0, 0.16, -0.15);
  addMesh(group, sharedGeo("box", [width * 0.72, deckH, 1.05]), kit.plumDeep, 0, 0.28 + deckH / 2, -0.55);
  addMesh(group, sharedGeo("box", [width * 0.76, 0.07, 1.2]), kit.gold, 0, 0.34 + deckH, -0.48);
  addMesh(group, sharedGeo("box", [width * 0.7, 0.06, 0.08]), kit.stage, 0, 0.28 + deckH * 0.45, 0.02);
  addCrown(group, kit.gold, 0, 0.55 + deckH, -0.05, 0.34);

  for (const side of [-1.35, 1.35]) {
    const platter = addMesh(group, sharedGeo("cyl", [0.38, 0.38, 0.05, 16]), kit.gold, side, 0.4 + deckH, -0.48);
    addMesh(platter, sharedGeo("cyl", [0.24, 0.24, 0.03, 12]), kit.plumDeep, 0, 0.03, 0);
    motion.spin.push(platter);
  }
  for (const side of [-width * 0.42, width * 0.42]) {
    addMesh(group, sharedGeo("box", [0.48, 1.45, 0.42]), kit.navy, side, 1.05, -0.35);
    addMesh(group, sharedGeo("cyl", [0.16, 0.16, 0.05, 12]), kit.stage, side, 1.2, -0.1);
  }
  for (const side of [-width * 0.5, width * 0.5]) {
    addMesh(group, sharedGeo("box", [0.08, 2.4, 0.08]), kit.cyan, side, 3.5, -1.2);
  }

  const meters = addMeters(group, kit, 6, -2.85, 5.15);
  const metersRight = addMeters(group, kit, 6, 1.85, 5.15);
  motion.meterList.push(meters, metersRight);

  const left = addMesh(group, sharedGeo("box", [0.08, 1.5, 0.08]), kit.gold, -1.15, 7.05, -1.55);
  const right = addMesh(group, sharedGeo("box", [0.08, 1.5, 0.08]), kit.gold, 1.15, 7.05, -1.55);
  left.rotation.z = 0.7;
  right.rotation.z = -0.7;
  addMesh(group, sharedGeo("box", [2.5, 0.07, 0.07]), kit.gold, 0, 7.55, -1.55);
  const ring = addMesh(group, sharedGeo("torus", [0.48, 0.03, 8, 18]), kit.goldNeon, 0, 7.2, -1.55);
  ring.rotation.x = Math.PI / 2;

  const booth = addMesh(group, sharedGeo("box", [1.1, 0.12, 0.7]), kit.navy, 0, 0.22, 0.85);
  booth.position.y = 0.2;
  return group;
}

function addMeters(group, kit, count, x, y) {
  const meters = new THREE.InstancedMesh(sharedGeo("box", [0.12, 0.55, 0.05]), kit.stage, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i += 1) {
    dummy.position.set(x + i * 0.18, y, -1.58);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 0.35 + (i % 4) * 0.18, 1);
    dummy.updateMatrix();
    meters.setMatrixAt(i, dummy.matrix);
    meters.setColorAt(i, new THREE.Color(0x4a1830));
  }
  meters.instanceColor.needsUpdate = true;
  group.add(meters);
  meters.userData.count = count;
  return meters;
}
