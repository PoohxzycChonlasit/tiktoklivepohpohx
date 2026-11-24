import * as THREE from "three";
import { clubData } from "../global/club-data.js";
import { addMesh, at, sharedGeo } from "../global/frame.js";

export function addDanceFloor(club, kit, motion) {
  const spec = clubData.dance;
  const group = new THREE.Group();
  group.name = "dance-floor";
  group.position.copy(at(spec.u, spec.v, 0));
  club.add(group);
  const { cols, rows, step } = spec;
  const tiles = new THREE.InstancedMesh(
    sharedGeo("box", [step * 0.9, 0.045, step * 0.9]),
    kit.dance,
    cols * rows,
  );
  const dummy = new THREE.Object3D();
  const bases = [];
  let n = 0;
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      dummy.position.set((col - (cols - 1) / 2) * step, 0.045, (row - (rows - 1) / 2) * step);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      tiles.setMatrixAt(n, dummy.matrix);
      const color = new THREE.Color((row + col) % 2 === 0 ? 0xff4fa3 : 0x8a2260);
      tiles.setColorAt(n, color);
      bases.push(color.clone());
      n += 1;
    }
  }
  tiles.instanceColor.needsUpdate = true;
  group.add(tiles);
  const span = (cols - 1) * step + step;
  addMesh(group, sharedGeo("box", [span, 0.05, 0.07]), kit.stage, 0, 0.07, -span / 2);
  addMesh(group, sharedGeo("box", [span, 0.05, 0.07]), kit.stage, 0, 0.07, span / 2);
  addMesh(group, sharedGeo("box", [0.07, 0.05, span]), kit.cyan, -span / 2, 0.07, 0);
  addMesh(group, sharedGeo("box", [0.07, 0.05, span]), kit.goldNeon, span / 2, 0.07, 0);
  motion.dance = { mesh: tiles, cols, rows, bases };
}
