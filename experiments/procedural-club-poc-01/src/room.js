import * as THREE from "three";
import { material, floorTexture } from "./materials.js";

const FLOOR_X = 6;
const FLOOR_Z = 4;
const WALL_H = 3.06;

export function createRoom(py) {
  const root = new THREE.Group();
  root.name = "room";
  const floorMap = floorTexture();
  const tileMat = material("floor-night", {
    color: 0x4a2c68,
    roughness: 0.62,
    metalness: 0.1,
    map: floorMap,
  });
  const danceMat = material("floor-dance", {
    color: 0x6a3488,
    roughness: 0.4,
    metalness: 0.14,
    emissive: 0x4a1860,
    emissiveIntensity: 0.85,
  });
  const groutMat = material("floor-grout", { color: 0x2a1838, roughness: 0.86 });
  const wallMat = material("wall-panel", {
    color: 0x3a2458,
    roughness: 0.66,
    emissive: 0x241038,
    emissiveIntensity: 0.45,
  });
  const trimMat = material("wall-trim", { color: 0xc6a15a, roughness: 0.38, metalness: 0.45 });
  const coveMat = material("wall-neon", {
    color: 0xff4fa3,
    emissive: 0xff2a88,
    emissiveIntensity: 2.4,
    roughness: 0.25,
  });

  const tile = new THREE.BoxGeometry(0.92, 0.05, 0.92);
  const grout = new THREE.BoxGeometry(1, 0.03, 1);
  const night = new THREE.InstancedMesh(tile, tileMat, FLOOR_X * FLOOR_Z);
  const dance = new THREE.InstancedMesh(tile, danceMat, 6);
  const base = new THREE.InstancedMesh(grout, groutMat, FLOOR_X * FLOOR_Z);
  night.receiveShadow = true;
  dance.receiveShadow = true;
  base.receiveShadow = true;
  const dummy = new THREE.Object3D();
  let nightCount = 0;
  let danceCount = 0;
  for (let ix = 0; ix < FLOOR_X; ix += 1) {
    for (let iz = 0; iz < FLOOR_Z; iz += 1) {
      dummy.position.set(ix + 0.5, 0, iz + 0.5);
      dummy.scale.set(1, 1, 1);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      base.setMatrixAt(nightCount, dummy.matrix);
      const onDance = ix >= 2 && ix <= 4 && iz >= 2 && iz <= 3;
      if (onDance) {
        dummy.position.y = 0.012;
        dummy.updateMatrix();
        dance.setMatrixAt(danceCount, dummy.matrix);
        danceCount += 1;
      } else {
        dummy.position.y = 0.02;
        dummy.updateMatrix();
        night.setMatrixAt(nightCount, dummy.matrix);
      }
      nightCount += 1;
    }
  }
  night.count = nightCount - danceCount;
  // Recount properly: InstancedMesh count must match written matrices.
  // Rebuild with exact counts so unused instances are not drawn.
  root.remove(night);
  const nightMesh = new THREE.InstancedMesh(tile, tileMat, nightCount - danceCount);
  const danceMesh = new THREE.InstancedMesh(tile, danceMat, danceCount);
  nightMesh.receiveShadow = true;
  danceMesh.receiveShadow = true;
  nightMesh.castShadow = false;
  let n = 0;
  let d = 0;
  for (let ix = 0; ix < FLOOR_X; ix += 1) {
    for (let iz = 0; iz < FLOOR_Z; iz += 1) {
      dummy.position.set(ix + 0.5, -0.01, iz + 0.5);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      base.setMatrixAt(n + d, dummy.matrix);
      const onDance = ix >= 2 && ix <= 4 && iz >= 2 && iz <= 3;
      dummy.position.y = 0.02;
      dummy.updateMatrix();
      if (onDance) {
        danceMesh.setMatrixAt(d, dummy.matrix);
        d += 1;
      } else {
        nightMesh.setMatrixAt(n, dummy.matrix);
        n += 1;
      }
    }
  }
  root.add(base, nightMesh, danceMesh);

  const apron = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 28),
    material("floor-apron", { color: 0x1a1028, roughness: 0.9, metalness: 0.02 }),
  );
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(FLOOR_X / 2, -0.04, FLOOR_Z / 2);
  apron.receiveShadow = true;
  root.add(apron);

  const wallHeight = py(120);
  addWallRun(root, wallMat, trimMat, coveMat, wallHeight, "x");
  addWallRun(root, wallMat, trimMat, coveMat, wallHeight, "z");

  return {
    root,
    bounds: { x: FLOOR_X, z: FLOOR_Z, wallHeight },
    blocked(x, z, radius) {
      if (x < radius || z < radius || x > FLOOR_X - radius || z > FLOOR_Z - radius) return true;
      if (x > 0.35 && x < 2.55 && z > 0.28 && z < 1.72) return true;
      return false;
    },
  };
}

function addWallRun(root, wallMat, trimMat, coveMat, wallHeight, axis) {
  const length = axis === "x" ? 6 : 4;
  const panel = new THREE.Mesh(new THREE.BoxGeometry(length, wallHeight * 0.72, 0.12), wallMat);
  const base = new THREE.Mesh(new THREE.BoxGeometry(length, wallHeight * 0.08, 0.16), trimMat);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(length, 0.06, 0.18), trimMat);
  const cove = new THREE.Mesh(new THREE.BoxGeometry(length - 0.1, 0.035, 0.035), coveMat);
  panel.castShadow = true;
  panel.receiveShadow = true;
  if (axis === "x") {
    panel.position.set(3, wallHeight * 0.46, 0.06);
    base.position.set(3, wallHeight * 0.04, 0.06);
    cap.position.set(3, wallHeight - 0.08, 0.06);
    cove.position.set(3, wallHeight * 0.78, 0.16);
  } else {
    panel.rotation.y = Math.PI / 2;
    base.rotation.y = Math.PI / 2;
    cap.rotation.y = Math.PI / 2;
    cove.rotation.y = Math.PI / 2;
    panel.position.set(0.06, wallHeight * 0.46, 2);
    base.position.set(0.06, wallHeight * 0.04, 2);
    cap.position.set(0.06, wallHeight - 0.08, 2);
    cove.position.set(0.16, wallHeight * 0.78, 2);
  }
  panel.name = "wall-" + axis;
  root.add(panel, base, cap, cove);
}
