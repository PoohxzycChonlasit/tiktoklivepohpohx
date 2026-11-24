import * as THREE from "three";
import { yawFacing } from "../../procedural-club-poc-01/src/projection.js";
import { clubData } from "./global/club-data.js";
import { at, wingLocalToWorld, wingPose } from "./global/frame.js";
import { createKit, tokenColor } from "./global/kit.js";
import { addFloor } from "./components/floor.js";
import { addWings, balconyWorld } from "./components/wings.js";
import { addStage } from "./components/stage.js";
import { addDanceFloor } from "./components/dance-floor.js";
import { addLounges } from "./components/lounge.js";
import { addBar } from "./components/bar.js";
import { addEntrance } from "./components/entrance.js";
import { addPlants } from "./components/plants.js";
import { addAudience } from "./components/audience.js";

const danceHot = new THREE.Color(0xffd0ea);
const danceScratch = new THREE.Color();
const meterOn = new THREE.Color(0xffd0e6);
const meterOff = new THREE.Color(0x4a1830);

export function createWideRoom(gamePx) {
  const club = new THREE.Group();
  club.name = "wide-club";
  const kit = createKit();
  const motion = {
    spin: [],
    dance: null,
    meterList: [],
    shaker: null,
    sip: null,
    flame: null,
    flames: [],
  };

  addFloor(club, kit);
  addWings(club, kit);
  addStage(club, kit, gamePx, motion);
  addDanceFloor(club, kit, motion);
  addLounges(club, kit, gamePx, motion);
  const barStand = addBar(club, kit, gamePx, motion);
  addEntrance(club, kit, gamePx);
  addPlants(club, kit);
  addAudience(club, kit, gamePx);

  const people = clubData.featured.map((spec) => {
    if (spec.role === "balcony") {
      const point = balconyWorld(spec.side, spec.localX, spec.level || 0);
      return {
        ...spec,
        x: point.x,
        y: point.y,
        z: point.z,
        facing: yawFacing(spec.side < 0 ? 1 : -1, spec.side < 0 ? -1 : 1),
        jacket: tokenColor(spec.jacket),
      };
    }
    if (spec.role === "bar") {
      const pose = wingPose(1, clubData.wing.side, clubData.wing.along, clubData.wing.into, clubData.wing.open);
      return {
        ...spec,
        x: barStand.x,
        y: spec.y,
        z: barStand.z,
        facing: yawFacing(Math.sin(pose.yaw), Math.cos(pose.yaw)),
        jacket: tokenColor(spec.jacket),
      };
    }
    const point = at(spec.u, spec.v, spec.y);
    return {
      ...spec,
      x: point.x,
      y: spec.y,
      z: point.z,
      facing: yawFacing(spec.face[0], spec.face[1]),
      jacket: tokenColor(spec.jacket),
    };
  });

  const lights = clubData.lights.map((spec) => {
    const point = at(spec.u, spec.v, spec.y);
    return { ...spec, x: point.x, y: spec.y, z: point.z };
  });

  const hero = people.find((person) => person.role === "hero");
  const dj = people.find((person) => person.role === "dj");
  const lounge = people.find((person) => person.role === "lounge");
  const bar = people.find((person) => person.role === "bar");
  const entrance = at(clubData.entrance.u, clubData.entrance.v, 1.4);
  const booth = at(clubData.stage.u, clubData.stage.v, 2.2);

  return {
    group: club,
    neon: kit.neon,
    motion,
    framePoints: framePoints(),
    rig: {
      fog: clubData.fog,
      ambient: clubData.ambient,
      hemi: clubData.hemi,
      key: clubData.key,
      exposure: clubData.exposure,
    },
    lights,
    anchors: {
      look: { x: 0, z: 0 },
      hero: { x: hero.x, z: hero.z, y: hero.y },
      dj: { x: dj.x, z: dj.z, y: dj.y },
      lounge: { x: lounge.x, z: lounge.z, y: lounge.y },
      bar: { x: bar.x, z: bar.z, y: bar.y },
      booth: { x: booth.x, z: booth.z },
      entrance: { x: entrance.x, z: entrance.z, y: entrance.y },
      people,
    },
  };
}

function framePoints() {
  const spec = clubData.wing;
  const points = [
    at(0, clubData.stage.v, clubData.wallH + 0.35),
    at(0, clubData.front + 1.8, 0.05),
    at(-4.6, clubData.stage.v, clubData.wallH),
    at(4.6, clubData.stage.v, clubData.wallH),
  ];
  for (const side of [-1, 1]) {
    const pose = wingPose(side, side * spec.side, spec.along, spec.into, spec.open);
    points.push(wingLocalToWorld(pose, 0, spec.height + 0.15, 0));
    points.push(wingLocalToWorld(pose, spec.length * 0.28, spec.height * 0.4, spec.thick));
  }
  return points;
}

export function animateWideRoom(room, time) {
  for (const mat of room.neon) {
    const pulse = mat.userData.neon;
    mat.emissiveIntensity = pulse.base + Math.sin(time * pulse.speed + pulse.phase) * pulse.amp;
  }
  for (const platter of room.motion.spin) platter.rotation.y = time * 1.7;
  if (room.motion.shaker) {
    room.motion.shaker.rotation.y = time * 2.4;
    room.motion.shaker.position.y = room.motion.shaker.userData.baseY + Math.sin(time * 3.1) * 0.03;
  }
  if (room.motion.sip) {
    room.motion.sip.position.y = room.motion.sip.userData.baseY + Math.sin(time * 1.3) * 0.015;
  }
  for (const flame of room.motion.flames) {
    const flicker = 0.85 + Math.sin(time * 9 + flame.position.x) * 0.22;
    flame.scale.y = flicker;
    flame.position.y = flame.userData.baseY + (flicker - 1) * 0.04;
  }
  const dance = room.motion.dance;
  if (dance) {
    for (let row = 0; row < dance.rows; row += 1) {
      for (let col = 0; col < dance.cols; col += 1) {
        const index = row * dance.cols + col;
        const wave = Math.pow(Math.max(0, Math.sin(time * 1.35 - row * 0.45 - col * 0.2)), 2);
        danceScratch.copy(dance.bases[index]).lerp(danceHot, 0.15 + wave * 0.7);
        dance.mesh.setColorAt(index, danceScratch);
      }
    }
    dance.mesh.instanceColor.needsUpdate = true;
  }
  for (const meters of room.motion.meterList) {
    const count = meters.userData.count;
    for (let i = 0; i < count; i += 1) {
      meters.setColorAt(i, Math.sin(time * 5.5 + i * 0.7) > 0.15 ? meterOn : meterOff);
    }
    meters.instanceColor.needsUpdate = true;
  }
}
