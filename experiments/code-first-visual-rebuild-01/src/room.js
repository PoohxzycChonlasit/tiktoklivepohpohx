import * as THREE from "three";
import { theme } from "./theme.js";
import { basicMaterial, material, uniqueMaterial } from "./materials.js";

// Props only. Local +X is screen-right. Local +Z points toward the camera.
// Character heading stays on yawFacing and these groups do not parent the cast.
function yawSoLocalXPoints(dx, dz) {
  const len = Math.hypot(dx, dz) || 1;
  return Math.atan2(-dz / len, dx / len);
}

export const SCREEN_YAW = yawSoLocalXPoints(1, -1);

const LAYOUT = {
  look: { x: -2.4, z: -2.2 },
  hero: { x: 1.2, z: 1.48 },
  booth: { x: -1.42, z: -1.62 },
  lounge: { x: -2.09, z: 1.24 },
  bar: { x: 2.29, z: -1.06 },
  corner: { x: -8.15, z: -8.15 },
  entrance: { x: -5.94, z: -5.74 },
};

const geos = new Map();

function sharedGeo(kind, args) {
  const key = kind + args.join(",");
  let value = geos.get(key);
  if (!value) {
    if (kind === "box") value = new THREE.BoxGeometry(args[0], args[1], args[2]);
    else if (kind === "cyl") value = new THREE.CylinderGeometry(args[0], args[1], args[2], args[3]);
    else if (kind === "sph") value = new THREE.SphereGeometry(args[0], args[1], args[2]);
    else if (kind === "torus") value = new THREE.TorusGeometry(args[0], args[1], args[2], args[3]);
    else value = new THREE.CircleGeometry(args[0], args[1]);
    geos.set(key, value);
  }
  return value;
}

function addMesh(parent, geometry, mat, x, y, z) {
  const item = new THREE.Mesh(geometry, mat);
  item.position.set(x, y, z);
  parent.add(item);
  return item;
}

function contact(parent, radius, y) {
  const disc = addMesh(
    parent,
    sharedGeo("circle", [radius, 18]),
    basicMaterial("prop-contact", {
      color: 0x070308,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      polygonOffset: true,
    }),
    0,
    y,
    0,
  );
  disc.rotation.x = -Math.PI / 2;
  return disc;
}

export function createRoom(gamePx) {
  const g = gamePx;
  const club = new THREE.Group();
  club.name = "club";
  const neon = [];

  const wallMat = material("wall", { color: theme.palette.wall, roughness: 0.9 });
  const panelMat = material("wall-panel", { color: theme.palette.wallPanel, roughness: 0.78 });
  const floorMat = material("floor", { color: theme.palette.floor, roughness: 0.84 });
  const gold = material("trim-gold", { color: theme.palette.gold, roughness: 0.28, metalness: 0.72 });
  const plum = material("trim-plum", { color: theme.palette.plum, roughness: 0.58 });
  const plumDeep = material("trim-plum-deep", { color: theme.palette.plumDeep, roughness: 0.7 });
  const navy = material("navy", { color: theme.palette.navy, roughness: 0.62, metalness: 0.08 });
  const boothNeon = markNeon(uniqueMaterial("booth-neon", {
    color: theme.local.boothNeon,
    emissive: theme.local.boothNeon,
    emissiveIntensity: 1.15,
    roughness: 0.32,
  }), 1.15, 0.22, 0, 2.1);
  const edgeNeon = markNeon(uniqueMaterial("floor-neon", {
    color: theme.palette.magenta,
    emissive: theme.palette.magenta,
    emissiveIntensity: 0.55,
    roughness: 0.34,
  }), 0.55, 0.16, 1.2, 1.7);
  const windowGlow = markNeon(uniqueMaterial("window-glow", {
    color: theme.palette.windowGlow,
    emissive: theme.palette.windowGlow,
    emissiveIntensity: 0.55,
    roughness: 0.4,
  }), 0.55, 0.18, 0.6, 0.9);
  const pictureNeon = markNeon(uniqueMaterial("picture-neon", {
    color: theme.local.boothNeon,
    emissive: theme.local.boothNeon,
    emissiveIntensity: 0.7,
    roughness: 0.36,
  }), 0.7, 0.2, 2.1, 1.4);
  const entryNeon = markNeon(uniqueMaterial("entry-cyan", {
    color: theme.palette.cyan,
    emissive: theme.palette.cyan,
    emissiveIntensity: 0.72,
    roughness: 0.34,
  }), 1.15, 0.22, 0.8, 1.3);
  const floorCyan = markNeon(uniqueMaterial("floor-cyan", {
    color: theme.palette.cyan,
    emissive: theme.palette.cyan,
    emissiveIntensity: 0.42,
    roughness: 0.36,
  }), 0.42, 0.12, 2.4, 1.5);
  neon.push(boothNeon, edgeNeon, windowGlow, pictureNeon, entryNeon, floorCyan);

  const motion = { spin: [], dance: null, meters: null, pendant: null, shaker: null, sip: null };
  club.add(backdrop());
  addFloor(club, floorMat);
  const wallH = g(188);
  addWall(club, wallMat, panelMat, gold, windowGlow, LAYOUT.corner.x, LAYOUT.corner.z, wallH, 16.4, "x");
  addWall(club, wallMat, panelMat, gold, windowGlow, LAYOUT.corner.x, LAYOUT.corner.z, wallH, 16.4, "z");
  addCove(club, boothNeon, LAYOUT.corner.x, LAYOUT.corner.z, wallH, 15.6);
  addCove(club, pictureNeon, LAYOUT.corner.x, LAYOUT.corner.z, wallH * 0.46, 14.2);

  const booth = addBooth(club, g, plum, plumDeep, gold, navy, boothNeon, motion);
  const bar = addBar(club, g, plum, plumDeep, gold, navy, motion);
  const lounge = addChair(club, g, plum, plumDeep, gold, navy, motion);
  motion.dance = addDanceFloor(club, edgeNeon, gold, floorCyan);
  addStageLink(club, g, plumDeep, gold, navy);
  addRope(club, gold, navy);
  addPlant(club, -3.15, 0.35, gold);
  addEntrance(club, g, plumDeep, gold, navy, entryNeon);

  return {
    group: club,
    neon,
    motion,
    anchors: {
      look: LAYOUT.look,
      hero: LAYOUT.hero,
      dj: { x: booth.x - 0.33, z: booth.z - 0.33 },
      lounge,
      bar,
      booth,
      entrance: LAYOUT.entrance,
    },
  };
}

function markNeon(mat, base, amp, phase, speed) {
  mat.userData.base = base;
  mat.userData.amp = amp;
  mat.userData.phase = phase;
  mat.userData.speed = speed;
  return mat;
}

function backdrop() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, 0, 320);
  gradient.addColorStop(0, "#2a1028");
  gradient.addColorStop(0.28, "#4a1844");
  gradient.addColorStop(0.62, "#160816");
  gradient.addColorStop(1, "#07030c");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 320);
  for (const x of [24, 64, 104]) {
    const beam = ctx.createLinearGradient(x, 20, x, 240);
    beam.addColorStop(0, "rgba(255, 79, 163, 0.16)");
    beam.addColorStop(1, "rgba(255, 79, 163, 0)");
    ctx.fillStyle = beam;
    ctx.fillRect(x - 10, 16, 20, 220);
  }
  const glow = ctx.createRadialGradient(64, 90, 6, 64, 110, 70);
  glow.addColorStop(0, "rgba(215, 177, 90, 0.16)");
  glow.addColorStop(1, "rgba(215, 177, 90, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 320);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: texture, depthWrite: false });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(78, 48), mat);
  plane.name = "backdrop";
  plane.position.set(-16, 9.2, -16);
  plane.lookAt(LAYOUT.look.x, 2.4, LAYOUT.look.z);
  return plane;
}

function addFloor(club, floorMat) {
  const slab = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), floorMat);
  slab.rotation.x = -Math.PI / 2;
  slab.position.set(1.2, -0.02, 1.2);
  club.add(slab);

  const tile = sharedGeo("box", [1.04, 0.018, 1.04]);
  const mat = material("room-tile", {
    color: 0xffffff,
    roughness: 0.78,
    metalness: 0.06,
  });
  const count = 18;
  const tiles = new THREE.InstancedMesh(tile, mat, count * count);
  const dummy = new THREE.Object3D();
  const origin = -9.2;
  const step = 1.08;
  let n = 0;
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      dummy.position.set(origin + col * step, 0.009, origin + row * step);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      tiles.setMatrixAt(n, dummy.matrix);
      const edge = row < 3 || col < 3 || row > count - 4 || col > count - 4;
      const color = edge ? 0x0c0610 : (row + col) % 2 === 0 ? 0x1c1024 : 0x26122c;
      tiles.setColorAt(n, new THREE.Color(color));
      n += 1;
    }
  }
  club.add(tiles);
}

function addWall(club, wallMat, panelMat, gold, windowGlow, cornerX, cornerZ, wallH, length, axis) {
  const wall = addMesh(
    club,
    sharedGeo("box", [axis === "z" ? length : 0.16, wallH, axis === "z" ? 0.16 : length]),
    wallMat,
    0,
    wallH / 2,
    0,
  );
  if (axis === "z") wall.position.set(cornerX + length / 2, wallH / 2, cornerZ);
  else wall.position.set(cornerX, wallH / 2, cornerZ + length / 2);

  for (let i = 0; i < 5; i += 1) {
    const panel = addMesh(
      club,
      sharedGeo("box", [axis === "z" ? 2.15 : 0.05, wallH * 0.46, axis === "z" ? 0.05 : 2.15]),
      panelMat,
      0,
      wallH * 0.5,
      0,
    );
    const along = 1.35 + i * 2.85;
    if (axis === "z") panel.position.set(cornerX + along, wallH * 0.5, cornerZ + 0.1);
    else panel.position.set(cornerX + 0.1, wallH * 0.5, cornerZ + along);
  }

  const rail = addMesh(
    club,
    sharedGeo("box", [axis === "z" ? length : 0.07, 0.055, axis === "z" ? 0.07 : length]),
    gold,
    0,
    wallH * 0.64,
    0,
  );
  const base = addMesh(
    club,
    sharedGeo("box", [axis === "z" ? length : 0.08, 0.08, axis === "z" ? 0.08 : length]),
    gold,
    0,
    0.08,
    0,
  );
  if (axis === "z") {
    rail.position.set(cornerX + length / 2, wallH * 0.64, cornerZ + 0.09);
    base.position.set(cornerX + length / 2, 0.07, cornerZ + 0.1);
  } else {
    rail.position.set(cornerX + 0.09, wallH * 0.64, cornerZ + length / 2);
    base.position.set(cornerX + 0.1, 0.07, cornerZ + length / 2);
  }

  for (const along of [4.2, 9.4]) {
    const glass = addMesh(
      club,
      sharedGeo("box", [axis === "z" ? 1.35 : 0.04, wallH * 0.22, axis === "z" ? 0.04 : 1.35]),
      windowGlow,
      0,
      wallH * 0.58,
      0,
    );
    const frame = addMesh(
      club,
      sharedGeo("box", [axis === "z" ? 1.5 : 0.05, 0.045, axis === "z" ? 0.05 : 1.5]),
      gold,
      0,
      wallH * 0.58 + wallH * 0.11,
      0,
    );
    if (axis === "z") {
      glass.position.set(cornerX + along, wallH * 0.58, cornerZ + 0.12);
      frame.position.set(cornerX + along, wallH * 0.7, cornerZ + 0.14);
    } else {
      glass.position.set(cornerX + 0.12, wallH * 0.58, cornerZ + along);
      frame.position.set(cornerX + 0.14, wallH * 0.7, cornerZ + along);
    }
  }
}

function addCove(club, neon, cornerX, cornerZ, wallH, length) {
  const xCove = addMesh(club, sharedGeo("box", [length, 0.045, 0.045]), neon, cornerX + length / 2, wallH - 0.06, cornerZ + 0.12);
  const zCove = addMesh(club, sharedGeo("box", [0.045, 0.045, length]), neon, cornerX + 0.12, wallH - 0.06, cornerZ + length / 2);
  club.add(xCove, zCove);
}

function addBooth(club, g, plum, plumDeep, gold, navy, neon, motion) {
  const spot = LAYOUT.booth;
  const group = new THREE.Group();
  group.name = "booth";
  group.position.set(spot.x, 0, spot.z);
  group.rotation.y = SCREEN_YAW;
  contact(group, 1.7, 0.02);

  const deckH = g(38);
  const riser = addMesh(group, sharedGeo("box", [2.7, g(7), 1.15]), navy, 0, g(3.5), 0.05);
  const fascia = addMesh(group, sharedGeo("box", [2.55, deckH, 0.62]), plum, 0, g(7) + deckH / 2, 0.22);
  fascia.scale.z = 1;
  const top = addMesh(group, sharedGeo("box", [2.7, 0.045, 0.84]), gold, 0, g(7) + deckH + 0.03, 0.2);
  const lip = addMesh(group, sharedGeo("box", [2.55, 0.06, 0.08]), neon, 0, g(7) + deckH * 0.42, 0.54);

  for (const side of [-0.68, 0.68]) {
    const platter = addMesh(group, sharedGeo("cyl", [0.34, 0.34, 0.035, 18]), gold, side, top.position.y + 0.03, 0.18);
    addMesh(platter, sharedGeo("cyl", [0.25, 0.25, 0.02, 16]), plumDeep, 0, 0.02, 0);
    addMesh(platter, sharedGeo("cyl", [0.045, 0.045, 0.02, 8]), gold, 0, 0.035, 0);
    motion.spin.push(platter);
  }
  addMesh(group, sharedGeo("box", [0.48, 0.07, 0.3]), navy, 0, top.position.y + 0.05, 0.22);

  const cap = sharedGeo("box", [0.045, 0.03, 0.07]);
  const caps = new THREE.InstancedMesh(cap, neon, 8);
  motion.meters = caps;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 8; i += 1) {
    dummy.position.set(-0.16 + (i % 4) * 0.1, top.position.y + 0.09, 0.14 + Math.floor(i / 4) * 0.12);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    caps.setMatrixAt(i, dummy.matrix);
  }
  group.add(caps);

  const back = addMesh(group, sharedGeo("box", [2.15, g(62), 0.08]), plumDeep, 0, g(52), -1.05);
  for (const side of [-1.55, 1.55]) {
    const stack = addMesh(group, sharedGeo("box", [0.46, g(84), 0.4]), navy, side, g(42), -0.15);
    addMesh(group, sharedGeo("box", [0.34, g(28), 0.03]), plumDeep, side, g(58), 0.07);
    const cone = addMesh(group, sharedGeo("cyl", [0.1, 0.16, 0.05, 10]), gold, side, g(46), 0.1);
    cone.rotation.x = Math.PI / 2;
  }
  for (const side of [-1.15, 1.15]) {
    addMesh(group, sharedGeo("cyl", [0.045, 0.05, g(92), 6]), gold, side, g(46), -0.2);
  }
  const canopy = addMesh(group, sharedGeo("box", [3.05, 0.07, 1.25]), plum, 0, g(96), -0.15);
  addMesh(group, sharedGeo("box", [2.55, 0.04, 0.04]), neon, 0, g(90), 0.42);
  const drape = sharedGeo("box", [0.16, g(62), 0.05]);
  const curtain = new THREE.InstancedMesh(drape, plumDeep, 9);
  const drapeDummy = new THREE.Object3D();
  for (let i = 0; i < 9; i += 1) {
    drapeDummy.position.set(-1.15 + i * 0.29, g(58), -0.92);
    drapeDummy.scale.set(1, 0.92 + (i % 2) * 0.08, 1);
    drapeDummy.rotation.set(0, 0, 0);
    drapeDummy.updateMatrix();
    curtain.setMatrixAt(i, drapeDummy.matrix);
    curtain.setColorAt(i, new THREE.Color(i % 2 === 0 ? theme.palette.plumDeep : theme.palette.plum));
  }
  group.add(curtain);

  const stage = addMesh(group, sharedGeo("box", [3.3, g(5), 1.55]), navy, 0, g(2.5), 1.35);
  addMesh(group, sharedGeo("box", [3.15, 0.03, 0.06]), gold, 0, g(5), 2.1);
  group.add(riser);
  club.add(group);
  return spot;
}

function addBar(club, g, plum, plumDeep, gold, navy, motion) {
  const spot = LAYOUT.bar;
  const group = new THREE.Group();
  group.name = "bar";
  group.position.set(spot.x, 0, spot.z);
  group.rotation.y = SCREEN_YAW;
  contact(group, 1.55, 0.02);

  const counterH = g(36);
  const barTop = material("bar-top", { color: theme.local.barTop, roughness: 0.42, metalness: 0.18 });
  addMesh(group, sharedGeo("box", [2.35, counterH * 0.72, 0.58]), plum, 0, counterH * 0.36, -0.04);
  addMesh(group, sharedGeo("box", [2.2, counterH * 0.22, 0.5]), navy, 0, counterH * 0.86, -0.02);
  const top = addMesh(group, sharedGeo("box", [2.5, 0.055, 0.74]), barTop, 0, counterH + 0.03, 0);
  addMesh(group, sharedGeo("box", [2.5, 0.02, 0.045]), gold, 0, counterH + 0.02, 0.38);
  const rail = addMesh(group, sharedGeo("cyl", [0.028, 0.028, 2.05, 8]), gold, 0, g(12), 0.36);
  rail.rotation.z = Math.PI / 2;
  addMesh(group, sharedGeo("box", [2.2, g(48), 0.28]), plumDeep, 0, g(82), -0.46);
  addMesh(group, sharedGeo("box", [2.15, 0.04, 0.22]), navy, 0, g(58), -0.32);
  addMesh(group, sharedGeo("box", [2.05, 0.04, 0.2]), navy, 0, g(96), -0.34);
  const mirror = material("bar-mirror", { color: 0x24182e, roughness: 0.16, metalness: 0.78 });
  addMesh(group, sharedGeo("box", [1.7, g(28), 0.04]), mirror, 0, g(78), -0.32);

  const bottle = sharedGeo("cyl", [0.035, 0.046, 1, 6]);
  const glass = material("bottle", {
    color: 0xffffff,
    roughness: 0.16,
    metalness: 0.06,
    transparent: true,
    opacity: 0.84,
  });
  const bottles = new THREE.InstancedMesh(bottle, glass, 9);
  const dummy = new THREE.Object3D();
  const colors = [0xd7b15a, 0x6e2448, 0x8fb8a0, 0xe8d7b0, 0xff4fa3, 0x1a2744, 0xd7b15a, 0xc46b4a, 0xf3e6cf];
  for (let i = 0; i < 9; i += 1) {
    const height = 0.2 + (i % 3) * 0.07;
    dummy.position.set(-0.96 + i * 0.24, g(58) + 0.04 + height / 2, -0.32);
    dummy.scale.set(1, height, 1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    bottles.setMatrixAt(i, dummy.matrix);
    bottles.setColorAt(i, new THREE.Color(colors[i]));
  }
  group.add(bottles);

  const glassGeo = sharedGeo("cyl", [0.04, 0.03, 0.09, 8]);
  const tumbler = material("tumbler", {
    color: 0xf3e6cf,
    roughness: 0.18,
    metalness: 0.04,
    transparent: true,
    opacity: 0.72,
  });
  const glasses = new THREE.InstancedMesh(glassGeo, tumbler, 4);
  for (let i = 0; i < 4; i += 1) {
    dummy.position.set(-0.7 + i * 0.42, counterH + 0.08, 0.16);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    glasses.setMatrixAt(i, dummy.matrix);
  }
  group.add(glasses);
  const shaker = addMesh(group, sharedGeo("cyl", [0.045, 0.038, 0.18, 8]), gold, 0.92, counterH + 0.14, 0.1);
  shaker.userData.baseY = shaker.position.y;
  motion.shaker = shaker;

  for (const side of [-0.78, 0.78]) addStool(group, g, plum, gold, side);
  const pendant = new THREE.Group();
  pendant.position.set(0, g(92), 0.18);
  addMesh(pendant, sharedGeo("cyl", [0.008, 0.008, g(22), 4]), gold, 0, -g(11), 0);
  const shade = addMesh(pendant, sharedGeo("cyl", [0.16, 0.07, 0.14, 10]), plumDeep, 0, -g(22), 0);
  shade.position.y = -g(24);
  addMesh(pendant, sharedGeo("sph", [0.045, 10, 8]), material("bar-bulb", {
    color: theme.local.barLamp,
    emissive: theme.local.barLamp,
    emissiveIntensity: 1.45,
    roughness: 0.28,
  }), 0, shade.position.y - 0.02, 0);
  group.add(pendant);
  motion.pendant = pendant;
  club.add(group);
  return spot;
}

function addStool(parent, g, plum, gold, x) {
  const stool = new THREE.Group();
  const seat = addMesh(stool, sharedGeo("cyl", [0.2, 0.2, 0.06, 12]), plum, 0, g(22), 0);
  addMesh(stool, sharedGeo("cyl", [0.035, 0.04, g(22), 6]), gold, 0, g(11), 0);
  const foot = addMesh(stool, sharedGeo("torus", [0.13, 0.012, 6, 12]), gold, 0, g(8), 0);
  foot.rotation.x = Math.PI / 2;
  addMesh(stool, sharedGeo("cyl", [0.16, 0.16, 0.02, 10]), gold, 0, g(22) + 0.04, 0);
  stool.position.set(x, 0, 0.52);
  parent.add(stool);
  return seat;
}

function addChair(club, g, plum, plumDeep, gold, navy, motion) {
  const spot = LAYOUT.lounge;
  const group = new THREE.Group();
  group.name = "lounge-chair";
  group.position.set(spot.x, 0, spot.z);
  group.rotation.y = SCREEN_YAW;
  contact(group, 0.85, 0.02);
  addMesh(group, sharedGeo("box", [1.85, 0.02, 1.45]), material("lounge-rug", {
    color: theme.palette.plumDeep,
    roughness: 0.9,
  }), 0.15, 0.02, 0.05);

  const seatH = g(12);
  for (const side of [-0.42, 0.42]) {
    for (const depth of [-0.28, 0.26]) {
      addMesh(group, sharedGeo("cyl", [0.035, 0.045, seatH, 6]), gold, side, seatH / 2, depth);
    }
  }
  addMesh(group, sharedGeo("box", [1.05, g(3.2), 0.7]), plumDeep, 0, seatH, 0.02);
  const cushion = addMesh(group, sharedGeo("box", [0.92, g(2.4), 0.58]), plum, 0, seatH + g(2.6), 0.04);
  cushion.scale.y = 1;

  for (const side of [-0.5, 0.5]) {
    const arm = addMesh(group, sharedGeo("cyl", [0.055, 0.055, 0.62, 8]), plum, side, seatH + g(6), 0.02);
    arm.rotation.x = Math.PI / 2;
    const trim = addMesh(group, sharedGeo("cyl", [0.02, 0.02, 0.64, 6]), gold, side, seatH + g(6.8), 0.02);
    trim.rotation.x = Math.PI / 2;
  }

  addMesh(group, sharedGeo("box", [1.02, g(28), 0.08]), plumDeep, 0, seatH + g(16), -0.3);
  const bands = [-0.28, 0, 0.28];
  for (const x of bands) {
    addMesh(group, sharedGeo("box", [0.26, g(20), 0.07]), plum, x, seatH + g(16), -0.24);
  }
  const tuft = sharedGeo("sph", [0.035, 6, 5]);
  const tufts = new THREE.InstancedMesh(tuft, gold, 9);
  const dummy = new THREE.Object3D();
  let n = 0;
  for (const x of bands) {
    for (let row = 0; row < 3; row += 1) {
      dummy.position.set(x, seatH + g(8) + row * g(7), -0.2);
      dummy.scale.set(1, 1, 1);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      tufts.setMatrixAt(n, dummy.matrix);
      n += 1;
    }
  }
  group.add(tufts);
  addMesh(group, sharedGeo("box", [1.08, 0.03, 0.04]), gold, 0, seatH + g(30), -0.26);

  const table = addMesh(group, sharedGeo("cyl", [0.16, 0.14, g(12), 8]), navy, 0.78, g(6), 0.15);
  addMesh(group, sharedGeo("cyl", [0.2, 0.2, 0.035, 10]), gold, 0.78, g(12), 0.15);
  const sip = addMesh(group, sharedGeo("cyl", [0.035, 0.03, 0.08, 8]), material("lounge-glass", {
    color: theme.palette.shirt,
    roughness: 0.2,
    transparent: true,
    opacity: 0.8,
  }), 0.78, g(12) + 0.07, 0.15);
  sip.userData.baseY = sip.position.y;
  motion.sip = sip;
  const flame = addMesh(group, sharedGeo("box", [0.02, 0.08, 0.02]), material("candle", {
    color: theme.local.barLamp,
    emissive: theme.local.barLamp,
    emissiveIntensity: 0.85,
    roughness: 0.4,
  }), 0.95, g(12) + 0.12, -0.05);
  flame.userData.baseY = flame.position.y;
  motion.flame = flame;
  club.add(group);
  return spot;
}

function addDanceFloor(club, neon, gold, cyan) {
  const group = new THREE.Group();
  group.name = "dance-floor";
  group.position.set(LAYOUT.hero.x, 0.012, LAYOUT.hero.z);
  group.rotation.y = SCREEN_YAW;
  const cols = 7;
  const rows = 12;
  const step = 0.38;
  const x0 = -((cols - 1) * step) / 2;
  const z0 = -1.14;
  const tileGeo = sharedGeo("box", [0.36, 0.02, 0.36]);
  const tileMat = material("dance-tile", {
    color: 0xffffff,
    emissive: 0x2a1024,
    emissiveIntensity: 0.12,
    roughness: 0.46,
    metalness: 0.08,
  });
  const tiles = new THREE.InstancedMesh(tileGeo, tileMat, cols * rows);
  const dummy = new THREE.Object3D();
  const bases = [];
  let n = 0;
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      dummy.position.set(x0 + col * step, 0.01, z0 + row * step);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      tiles.setMatrixAt(n, dummy.matrix);
      const center = Math.abs(col - (cols - 1) / 2) < 1.2 && Math.abs(row - 4) < 2.2;
      const color = new THREE.Color(center ? 0x4a1834 : (row + col) % 2 === 0 ? 0x2a1428 : 0x3a1838);
      tiles.setColorAt(n, color);
      bases.push(color);
      n += 1;
    }
  }
  group.add(tiles);
  const xEdge = ((cols - 1) * step) / 2 + 0.2;
  const zMin = z0 - 0.2;
  const zMax = z0 + (rows - 1) * step + 0.2;
  const spanZ = zMax - zMin;
  addMesh(group, sharedGeo("box", [xEdge * 2, 0.02, 0.03]), neon, 0, 0.025, zMin);
  addMesh(group, sharedGeo("box", [xEdge * 2, 0.02, 0.03]), neon, 0, 0.025, zMax);
  addMesh(group, sharedGeo("box", [0.03, 0.02, spanZ]), gold, -xEdge, 0.025, (zMin + zMax) / 2);
  addMesh(group, sharedGeo("box", [0.03, 0.02, spanZ]), gold, xEdge, 0.025, (zMin + zMax) / 2);
  addMesh(group, sharedGeo("box", [0.025, 0.025, spanZ * 0.72]), cyan, -xEdge + 0.08, 0.03, (zMin + zMax) / 2);
  const plinth = addMesh(group, sharedGeo("box", [xEdge * 2 + 0.18, 0.015, spanZ + 0.12]), material("dance-plinth", {
    color: 0x140810,
    roughness: 0.88,
  }), 0, 0.004, (zMin + zMax) / 2);
  plinth.position.y = 0.004;
  club.add(group);
  return { mesh: tiles, cols, rows, bases };
}

function addStageLink(club, g, plumDeep, gold, navy) {
  const group = new THREE.Group();
  group.name = "stage-link";
  group.position.set(-0.85, 0, -1.0);
  group.rotation.y = SCREEN_YAW;
  addMesh(group, sharedGeo("box", [1.7, g(2.2), 1.05]), plumDeep, 0, g(1.1), 0);
  addMesh(group, sharedGeo("box", [1.55, 0.02, 0.035]), gold, 0, g(2.2), 0.52);
  club.add(group);
}

function addEntrance(club, g, plumDeep, gold, navy, neon) {
  const group = new THREE.Group();
  group.name = "entrance";
  group.position.set(LAYOUT.entrance.x, 0, LAYOUT.entrance.z);
  group.rotation.y = SCREEN_YAW;
  const doorH = g(96);
  const doorW = 1.7;
  addMesh(group, sharedGeo("box", [0.14, doorH, 0.18]), navy, -doorW / 2, doorH / 2, 0);
  addMesh(group, sharedGeo("box", [0.14, doorH, 0.18]), navy, doorW / 2, doorH / 2, 0);
  addMesh(group, sharedGeo("box", [doorW, 0.12, 0.2]), gold, 0, doorH, 0);
  addMesh(group, sharedGeo("box", [doorW - 0.08, 0.07, 0.06]), neon, 0, doorH - 0.1, 0.1);
  addMesh(group, sharedGeo("box", [doorW - 0.28, doorH * 0.72, 0.07]), plumDeep, 0, doorH * 0.4, -0.02);
  addMesh(group, sharedGeo("box", [doorW + 0.35, g(4), 0.9]), navy, 0, g(2), 0.2);
  addMesh(group, sharedGeo("box", [0.08, doorH * 0.62, 0.06]), neon, -doorW / 2 - 0.02, doorH * 0.46, 0.12);
  addMesh(group, sharedGeo("box", [0.08, doorH * 0.62, 0.06]), neon, doorW / 2 + 0.02, doorH * 0.46, 0.12);
  addMesh(group, sharedGeo("box", [doorW * 0.7, 0.025, 0.16]), neon, 0, 0.03, 0.42);
  club.add(group);
}

function addRope(club, gold, navy) {
  const group = new THREE.Group();
  group.name = "rope";
  group.position.set(-0.55, 0, 0.35);
  group.rotation.y = SCREEN_YAW;
  for (const x of [-0.7, 0.7]) {
    addMesh(group, sharedGeo("cyl", [0.035, 0.04, 0.72, 6]), gold, x, 0.36, 0);
    addMesh(group, sharedGeo("sph", [0.055, 8, 6]), gold, x, 0.74, 0);
    addMesh(group, sharedGeo("cyl", [0.08, 0.09, 0.04, 8]), navy, x, 0.03, 0);
  }
  const rope = addMesh(group, sharedGeo("cyl", [0.015, 0.015, 1.4, 6]), material("rope", {
    color: theme.palette.plum,
    roughness: 0.8,
  }), 0, 0.62, 0);
  rope.rotation.z = Math.PI / 2;
  club.add(group);
}

function addPlant(club, x, z, gold) {
  const group = new THREE.Group();
  group.name = "plant";
  group.position.set(x, 0, z);
  addMesh(group, sharedGeo("cyl", [0.12, 0.1, 0.16, 8]), gold, 0, 0.08, 0);
  addMesh(group, sharedGeo("sph", [0.22, 10, 8]), material("plant", {
    color: theme.palette.plant,
    roughness: 0.82,
  }), 0, 0.32, 0);
  addMesh(group, sharedGeo("sph", [0.14, 8, 6]), material("plant-tip", {
    color: 0x234038,
    roughness: 0.8,
  }), 0.08, 0.48, 0.04);
  club.add(group);
}

const danceScratch = new THREE.Color();
const danceHot = new THREE.Color(0xff3d8a);
const meterOn = new THREE.Color(0xffd0e6);
const meterOff = new THREE.Color(0x4a1830);

export function animateRoom(room, time) {
  pulseNeon(room.neon, time);
  for (const platter of room.motion.spin) platter.rotation.y = time * 1.7;
  if (room.motion.pendant) room.motion.pendant.rotation.z = Math.sin(time * 0.75) * 0.05;
  if (room.motion.shaker) {
    room.motion.shaker.rotation.y = time * 2.4;
    room.motion.shaker.position.y = room.motion.shaker.userData.baseY + Math.sin(time * 3.1) * 0.025;
  }
  if (room.motion.sip) {
    room.motion.sip.position.y = room.motion.sip.userData.baseY + Math.sin(time * 1.3) * 0.012;
  }
  if (room.motion.flame) {
    const flicker = 0.85 + Math.sin(time * 9.0) * 0.2;
    room.motion.flame.scale.y = flicker;
    room.motion.flame.position.y = room.motion.flame.userData.baseY + (flicker - 1) * 0.03;
  }
  paintDance(room.motion.dance, time);
  paintMeters(room.motion.meters, time);
}

function paintDance(dance, time) {
  if (!dance) return;
  for (let row = 0; row < dance.rows; row += 1) {
    for (let col = 0; col < dance.cols; col += 1) {
      const index = row * dance.cols + col;
      const wave = Math.pow(Math.max(0, Math.sin(time * 1.35 - row * 0.55)), 2);
      danceScratch.copy(dance.bases[index]).lerp(danceHot, 0.05 + wave * 0.42);
      dance.mesh.setColorAt(index, danceScratch);
    }
  }
  dance.mesh.instanceColor.needsUpdate = true;
}

function paintMeters(mesh, time) {
  if (!mesh) return;
  for (let i = 0; i < 8; i += 1) {
    const lit = Math.sin(time * 5.5 + i * 0.7) > 0.15;
    mesh.setColorAt(i, lit ? meterOn : meterOff);
  }
  mesh.instanceColor.needsUpdate = true;
}

export function pulseNeon(neon, time) {
  for (const mat of neon) {
    const base = mat.userData.base ?? 1;
    const amp = mat.userData.amp ?? 0.2;
    const phase = mat.userData.phase ?? 0;
    const speed = mat.userData.speed ?? 2.2;
    mat.emissiveIntensity = base + Math.sin(time * speed + phase) * amp;
  }
}
