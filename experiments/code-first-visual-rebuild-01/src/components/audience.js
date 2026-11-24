import * as THREE from "three";
import { clubData, deckY } from "../global/club-data.js";
import { tokenColor } from "../global/kit.js";
import { at, sharedGeo, wingLocalToWorld, wingPose } from "../global/frame.js";
import { yawFacing } from "../../../procedural-club-poc-01/src/projection.js";

const JACKETS = ["jacket", "plum", "goldDeep", "loungeJacket", "shirt", "sofa"];

export function addAudience(club, kit, gamePx) {
  const spots = [];
  const spec = clubData.wing;
  const faceIn = yawFacing(1, 1);
  for (const side of [-1, 1]) {
    const pose = wingPose(side, side * spec.side, spec.along, spec.into, spec.open);
    const facing = yawFacing(side < 0 ? 1 : -1, side < 0 ? -1 : 1);
    for (let i = 0; i < clubData.audience.perWing; i += 1) {
      const level = i % 5 === 0 ? 1 : 0;
      const along = -spec.length * 0.36 + (i % 8) * (spec.length * 0.72 / 7) + 0.55;
      const point = wingLocalToWorld(pose, along, deckY(level) + 0.02, spec.thick / 2 + 0.2);
      spots.push({ x: point.x, y: point.y, z: point.z, facing, jacket: JACKETS[(i + (side < 0 ? 0 : 3)) % JACKETS.length] });
    }
  }
  const dance = clubData.dance;
  for (let i = 0; i < clubData.audience.floor; i += 1) {
    const angle = (i / clubData.audience.floor) * Math.PI * 2 + 0.3;
    const u = dance.u + Math.cos(angle) * clubData.audience.floorRadiusU;
    const v = dance.v + Math.sin(angle) * clubData.audience.floorRadiusV;
    const point = at(u, v, 0.04);
    spots.push({ x: point.x, y: 0.04, z: point.z, facing: faceIn, jacket: JACKETS[i % JACKETS.length] });
  }
  if (spots.length === 0) return;

  const g = gamePx;
  const h = g(74.24);
  const parts = [
    { name: "legs", y: h * 0.24, geo: sharedGeo("box", [g(12), h * 0.42, g(7)]), mat: kit.trouser, tint: false },
    { name: "torso", y: h * 0.55, geo: sharedGeo("box", [g(15), h * 0.32, g(8)]), mat: kit.cloth, tint: true },
    { name: "head", y: h * 0.8, geo: sharedGeo("box", [g(9), g(9), g(8)]), mat: kit.skin, tint: false },
    { name: "hair", y: h * 0.96, geo: sharedGeo("box", [g(10), g(4), g(9)]), mat: kit.hair, tint: false },
  ];
  const person = new THREE.Object3D();
  const local = new THREE.Object3D();
  const composed = new THREE.Matrix4();
  for (const part of parts) {
    const mesh = new THREE.InstancedMesh(part.geo, part.mat, spots.length);
    spots.forEach((spot, index) => {
      person.position.set(spot.x, spot.y, spot.z);
      person.rotation.set(0, spot.facing, 0);
      person.scale.set(1, 1, 1);
      person.updateMatrix();
      local.position.set(0, part.y, 0);
      local.rotation.set(0, 0, 0);
      local.scale.set(1, 1, 1);
      local.updateMatrix();
      composed.multiplyMatrices(person.matrix, local.matrix);
      mesh.setMatrixAt(index, composed);
      if (part.tint) mesh.setColorAt(index, new THREE.Color(tokenColor(spot.jacket)));
    });
    if (part.tint) mesh.instanceColor.needsUpdate = true;
    mesh.name = "audience-" + part.name;
    club.add(mesh);
  }
}
