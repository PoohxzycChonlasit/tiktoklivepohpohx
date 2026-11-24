import { clubData } from "../global/club-data.js";
import { SCREEN_YAW, addMesh, isoGroup, sharedGeo } from "../global/frame.js";
import { addCrown, addGlyphs } from "./sign.js";

export function addLounges(club, kit, gamePx, motion) {
  clubData.lounges.forEach((spec, index) => {
    addLounge(club, kit, gamePx, motion, spec, index === 0);
  });
}

function addLounge(club, kit, gamePx, motion, spec, primary) {
  const g = gamePx;
  for (let i = 0; i < spec.segments; i += 1) {
    const t = (i - (spec.segments - 1) / 2) * spec.spread;
    const u = spec.u + Math.sin(t) * spec.radius * spec.turn;
    const v = spec.v + (1 - Math.cos(t)) * spec.radius * 0.55;
    const seat = isoGroup(club, spec.id, u, v, 0);
    seat.rotation.y = SCREEN_YAW + t * spec.turn;
    addMesh(seat, sharedGeo("box", [1.35, 0.32, 0.62]), kit.plum, 0, 0.28, 0);
    addMesh(seat, sharedGeo("box", [1.35, 0.55, 0.16]), kit.plumDeep, 0, 0.58, -0.28);
    addMesh(seat, sharedGeo("box", [1.4, 0.05, 0.06]), kit.gold, 0, 0.46, 0.32);
  }
  const hub = isoGroup(club, spec.id + "-table", spec.u, spec.v + 0.15, 0);
  addMesh(hub, sharedGeo("cyl", [0.34, 0.3, g(16), 10]), kit.navy, 0, g(8), 0);
  addMesh(hub, sharedGeo("cyl", [0.4, 0.4, 0.05, 12]), kit.gold, 0, g(16), 0);
  const drink = addMesh(hub, sharedGeo("cyl", [0.05, 0.04, 0.1, 8]), kit.drink, 0.08, g(16) + 0.08, 0);
  drink.userData.baseY = drink.position.y;
  const flame = addMesh(hub, sharedGeo("box", [0.04, 0.14, 0.04]), kit.flame, -0.1, g(16) + 0.18, 0);
  flame.userData.baseY = flame.position.y;
  motion.flames.push(flame);
  if (primary) {
    motion.sip = drink;
    motion.flame = flame;
    addGlyphs(hub, kit.stage, "VIP", 0, 1.15, 0.2, 0.07);
    addCrown(hub, kit.goldNeon, 0, 1.55, 0.2, 0.28);
  }
}
