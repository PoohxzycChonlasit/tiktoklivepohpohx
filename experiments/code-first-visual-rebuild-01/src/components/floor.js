import * as THREE from "three";
import { theme } from "../theme.js";
import { clubData } from "../global/club-data.js";
import { SCREEN_YAW, addMesh, at, screenUV, sharedGeo } from "../global/frame.js";

export function addFloor(club, kit) {
  const { halfU, back, front } = clubData;
  const pad = addMesh(
    club,
    sharedGeo("box", [halfU * 2 + 1.4, 0.08, front - back + 1.2]),
    kit.floor,
    0,
    -0.04,
    0,
  );
  pad.position.copy(at(0, (back + front) / 2, -0.04));
  pad.rotation.y = SCREEN_YAW;

  const step = 0.98;
  const positions = [];
  for (let ix = -18; ix <= 18; ix += 1) {
    for (let iz = -18; iz <= 18; iz += 1) {
      const x = ix * step;
      const z = iz * step;
      const uv = screenUV(x, z);
      if (Math.abs(uv.u) > halfU - 0.35) continue;
      if (uv.v < back + 0.45 || uv.v > front - 0.35) continue;
      positions.push({ x, z, color: (ix + iz) % 2 === 0 ? theme.palette.tileWideA : theme.palette.tileWideB });
    }
  }
  const tiles = new THREE.InstancedMesh(
    sharedGeo("box", [0.9, 0.03, 0.9]),
    kit.tile,
    positions.length,
  );
  const dummy = new THREE.Object3D();
  positions.forEach((spot, index) => {
    dummy.position.set(spot.x, 0.02, spot.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    tiles.setMatrixAt(index, dummy.matrix);
    tiles.setColorAt(index, new THREE.Color(spot.color));
  });
  tiles.instanceColor.needsUpdate = true;
  club.add(tiles);
}
