import * as THREE from "three";
import { yawFacing } from "../../../procedural-club-poc-01/src/projection.js";
import { theme } from "./theme.js";
import { overrideMaterial, role } from "./materials.js";
import { addMesh, beveledSlab, curvePoints, roundedProfile, sweep, tube, turned } from "./construct.js";

// Empty lounge chair. Local -Z is the front, same convention as the adult.
export function createLoungeChair(g) {
  const u = g(1);
  const upholstery = role("upholstery", {
    role: "upholstery",
    color: theme.palette.plum,
    roughness: 0.72,
    physical: true,
    sheen: 0.42,
    sheenColor: 0xd984b0,
    sheenRoughness: 0.55,
    tuft: true,
    side: THREE.DoubleSide,
  });
  const seatMat = overrideMaterial("chair-seat", {
    role: "upholstery",
    color: theme.local.chairSeat,
    roughness: 0.68,
    physical: true,
    sheen: 0.48,
    sheenColor: 0xffc0dc,
    sheenRoughness: 0.4,
    tuft: true,
  });
  const gold = role("gold", { role: "gold", color: theme.palette.gold, roughness: 0.3, metalness: 0.72 });
  const metal = role("metal", { role: "metal", color: theme.palette.metal, roughness: 0.34, metalness: 0.64 });
  const neon = role("magenta", {
    role: "magenta",
    color: theme.palette.magenta,
    emissive: theme.palette.magenta,
    emissiveIntensity: 0.55,
    roughness: 0.28,
  });

  const root = new THREE.Group();
  root.name = "lounge-chair";
  root.rotation.y = yawFacing(1, 1);

  const seatTop = 16;
  const seatT = 5.4;
  const seat = addMesh(
    root,
    beveledSlab(g(24), g(21), g(seatT), g(3.2), g(0.7)),
    seatMat,
    0,
    g(seatTop - seatT),
    0,
  );

  const backPath = curvePoints([
    [0, g(14), g(5.5)],
    [0, g(24), g(9.5)],
    [0, g(36), g(7.2)],
    [0, g(46), g(3.4)],
  ], 18);
  const back = addMesh(
    root,
    sweep(roundedProfile(g(18.5), g(4.4), g(1.6), 4), backPath),
    upholstery,
  );

  function arm(side) {
    const path = curvePoints([
      [side * g(10.2), g(18), g(6.5)],
      [side * g(12.6), g(27), g(1.5)],
      [side * g(12.8), g(25), g(-5.5)],
      [side * g(10.4), g(16.5), g(-9)],
    ], 18);
    return addMesh(root, sweep(roundedProfile(g(3.4), g(2.3), g(0.95), 3), path), upholstery);
  }
  const armL = arm(-1);
  const armR = arm(1);

  const welt = addMesh(root, tube([
    [g(10), g(17.6), g(8)],
    [g(12.2), g(17.4), 0],
    [g(10), g(17.5), g(-8.2)],
    [0, g(17.7), g(-10.4)],
    [-g(10), g(17.5), g(-8.2)],
    [-g(12.2), g(17.4), 0],
    [-g(10), g(17.6), g(8)],
    [0, g(17.8), g(9.4)],
    [g(10), g(17.6), g(8)],
  ], g(0.48), 40, 7, true), gold);

  const lip = addMesh(root, tube([
    [-g(8), g(12.2), g(-9.4)],
    [0, g(11.6), g(-10.2)],
    [g(8), g(12.2), g(-9.4)],
  ], g(0.22), 12, 6), neon);

  const spindle = turned([
    [1.35 * u, 0],
    [2.5 * u, 0.7 * u],
    [1.15 * u, 2.8 * u],
    [2.25 * u, 4.3 * u],
    [1.05 * u, 6.4 * u],
    [1.35 * u, 9.2 * u],
    [2.05 * u, 10.6 * u],
  ], 12);
  const ferrule = turned([
    [1.5 * u, 0],
    [2.15 * u, 0.45 * u],
    [1.5 * u, 0.95 * u],
  ], 10);

  const legs = [];
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const leg = new THREE.Group();
    leg.position.set(sx * g(9.4), 0, sz * g(7.4));
    leg.rotation.z = -sx * 0.09;
    leg.rotation.x = sz * 0.07;
    root.add(leg);
    legs.push(addMesh(leg, spindle, metal));
    addMesh(leg, ferrule, gold, 0, 0, 0);
  }

  return {
    root,
    seat,
    back,
    armL,
    armR,
    welt,
    lip,
    legs,
    seatMat,
    upholstery,
    gold,
  };
}
