import * as THREE from "three";
import { theme } from "../theme.js";
import { clubData, deckY } from "../global/club-data.js";
import { addMesh, sharedGeo, wingLocalToWorld, wingPose } from "../global/frame.js";

const WINDOW = [theme.palette.windowHot, theme.palette.windowWarm, theme.palette.windowCool, theme.palette.gold, theme.palette.magenta];

function addWing(club, kit, side) {
  const spec = clubData.wing;
  const pose = wingPose(side, side * spec.side, spec.along, spec.into, spec.open);
  const group = new THREE.Group();
  group.name = side < 0 ? "wing-left" : "wing-right";
  group.position.copy(pose.origin);
  group.rotation.y = pose.yaw;
  club.add(group);

  const { length, thick, height } = spec;
  addMesh(group, sharedGeo("box", [length, height, thick]), kit.shell, 0, height / 2, 0);
  addMesh(group, sharedGeo("box", [length + 0.15, 0.16, thick + 0.2]), kit.gold, 0, height + 0.08, 0);
  addMesh(group, sharedGeo("box", [length, 0.08, 0.1]), kit.goldNeon, 0, height + 0.2, thick / 2);

  for (const level of [0, 1]) {
    const y = deckY(level);
    addMesh(group, sharedGeo("box", [length * 0.62, 0.1, 1.15]), kit.plumDeep, 0, y, thick / 2 + 0.35);
    addMesh(group, sharedGeo("box", [length * 0.58, 0.08, 0.08]), kit.gold, 0, y + 0.46, thick / 2 + 0.82);
    for (const x of [-length * 0.35, 0, length * 0.35]) {
      addMesh(group, sharedGeo("box", [0.07, 0.42, 0.07]), kit.gold, x, y + 0.28, thick / 2 + 0.82);
    }
  }

  const panes = new THREE.InstancedMesh(sharedGeo("box", [0.62, 0.48, 0.05]), kit.glass, 22);
  const dummy = new THREE.Object3D();
  let n = 0;
  for (let col = 0; col < 11; col += 1) {
    for (let row = 0; row < 2; row += 1) {
      dummy.position.set(-length * 0.42 + col * (length * 0.84 / 10), 1.35 + row * 3.15, thick / 2 + 0.04);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      panes.setMatrixAt(n, dummy.matrix);
      panes.setColorAt(n, new THREE.Color(WINDOW[(col + row + (side < 0 ? 0 : 2)) % WINDOW.length]));
      n += 1;
    }
  }
  panes.instanceColor.needsUpdate = true;
  group.add(panes);

  addMesh(group, sharedGeo("box", [0.08, height * 0.72, 0.08]), kit.stage, -length / 2, height * 0.4, thick / 2 + 0.1);
  addMesh(group, sharedGeo("box", [0.08, height * 0.72, 0.08]), kit.stage, length / 2, height * 0.4, thick / 2 + 0.1);
  return pose;
}

export function addWings(club, kit) {
  return {
    left: addWing(club, kit, -1),
    right: addWing(club, kit, 1),
  };
}

export function balconyWorld(side, localX, level) {
  const spec = clubData.wing;
  const pose = wingPose(side, side * spec.side, spec.along, spec.into, spec.open);
  const y = deckY(level) + 0.1;
  return wingLocalToWorld(pose, localX, y, spec.thick / 2 + 0.15);
}
