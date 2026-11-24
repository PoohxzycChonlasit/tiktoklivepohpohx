import * as THREE from "three";
import { SCREEN_YAW } from "../room.js";

// Screen frame for this camera. RIGHT is screen-right. FRONT is toward the camera.
// Side wings use a different yaw so their inner faces point into the room.
export { SCREEN_YAW };

export const RIGHT = new THREE.Vector3(1, 0, -1).normalize();
export const FRONT = new THREE.Vector3(1, 0, 1).normalize();

const geos = new Map();

export function sharedGeo(kind, args) {
  const key = "wide:" + kind + args.join(",");
  let value = geos.get(key);
  if (!value) {
    if (kind === "box") value = new THREE.BoxGeometry(args[0], args[1], args[2]);
    else if (kind === "cyl") value = new THREE.CylinderGeometry(args[0], args[1], args[2], args[3]);
    else if (kind === "sph") value = new THREE.SphereGeometry(args[0], args[1], args[2]);
    else if (kind === "torus") value = new THREE.TorusGeometry(args[0], args[1], args[2], args[3]);
    else if (kind === "cone") value = new THREE.ConeGeometry(args[0], args[1], args[2]);
    else value = new THREE.SphereGeometry(args[0], 8, 6);
    geos.set(key, value);
  }
  return value;
}

export function at(u, v, y = 0) {
  return new THREE.Vector3(
    RIGHT.x * u + FRONT.x * v,
    y,
    RIGHT.z * u + FRONT.z * v,
  );
}

export function screenUV(x, z) {
  return {
    u: (x - z) / Math.SQRT2,
    v: (x + z) / Math.SQRT2,
  };
}

export function addMesh(parent, geometry, mat, x, y, z) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

export function isoGroup(club, name, u, v, y = 0) {
  const group = new THREE.Group();
  group.name = name;
  group.position.copy(at(u, v, y));
  group.rotation.y = SCREEN_YAW;
  club.add(group);
  return group;
}

// Inner face looks toward the floor and toward the camera, so both wings stay visible.
export function wingFacing(side, into, open) {
  const normal = new THREE.Vector3()
    .addScaledVector(RIGHT, -side * into)
    .addScaledVector(FRONT, open)
    .normalize();
  return Math.atan2(normal.x, normal.z);
}

export function wingPose(side, centerU, centerV, into, open) {
  return {
    yaw: wingFacing(side, into, open),
    origin: at(centerU, centerV, 0),
  };
}

export function wingLocalToWorld(pose, localX, localY, localZ) {
  const cos = Math.cos(pose.yaw);
  const sin = Math.sin(pose.yaw);
  return new THREE.Vector3(
    pose.origin.x + cos * localX + sin * localZ,
    localY,
    pose.origin.z - sin * localX + cos * localZ,
  );
}
