import * as THREE from "three";
import { clubData } from "../global/club-data.js";
import { addMesh, sharedGeo, wingLocalToWorld, wingPose } from "../global/frame.js";

export function addBar(club, kit, gamePx, motion) {
  const wing = clubData.wing;
  const spec = clubData.bar;
  const pose = wingPose(1, wing.side, wing.along, wing.into, wing.open);
  const group = new THREE.Group();
  group.name = "bar";
  group.position.copy(pose.origin);
  group.rotation.y = pose.yaw;
  club.add(group);
  const g = gamePx;
  const counterH = g(28);
  const length = spec.length;
  const z = wing.thick / 2 + spec.out;
  addMesh(group, sharedGeo("box", [length, counterH, 0.72]), kit.plumDeep, spec.along, counterH / 2, z);
  addMesh(group, sharedGeo("box", [length + 0.15, 0.08, 0.92]), kit.gold, spec.along, counterH + 0.04, z + 0.06);
  addMesh(group, sharedGeo("box", [length - 0.3, 0.06, 0.06]), kit.goldNeon, spec.along, counterH * 0.55, z + 0.4);
  addMesh(group, sharedGeo("box", [length * 0.7, g(46), 0.28]), kit.facade, spec.along, g(36), z - 0.48);
  for (let i = 0; i < 12; i += 1) {
    const h = 0.16 + (i % 4) * 0.06;
    const mat = i % 3 === 0 ? kit.gold : i % 3 === 1 ? kit.stage : kit.cyan;
    addMesh(group, sharedGeo("box", [0.07, h, 0.07]), mat, spec.along - length * 0.3 + i * (length * 0.6 / 11), g(62) + h / 2, z - 0.48);
  }
  const stools = 6;
  for (let i = 0; i < stools; i += 1) {
    const x = spec.along - length * 0.38 + i * (length * 0.76 / (stools - 1));
    addMesh(group, sharedGeo("cyl", [0.05, 0.06, 0.5, 6]), kit.navy, x, 0.25, z + 0.62);
    addMesh(group, sharedGeo("cyl", [0.15, 0.15, 0.06, 8]), kit.plum, x, 0.52, z + 0.62);
  }
  const shaker = addMesh(group, sharedGeo("cyl", [0.07, 0.05, 0.2, 8]), kit.gold, spec.along, counterH + 0.2, z + 0.1);
  shaker.userData.baseY = shaker.position.y;
  motion.shaker = shaker;
  for (let index = 0; index < 8; index += 1) {
    addMesh(
      group,
      sharedGeo("box", [0.07, 0.18 + (index % 3) * 0.05, 0.07]),
      index % 2 === 0 ? kit.stage : kit.cyan,
      spec.along - 0.9 + index * 0.24,
      counterH + 0.16,
      z,
    );
  }
  return wingLocalToWorld(pose, spec.along, 0.04, z - 0.55);
}
