import { clubData } from "../global/club-data.js";
import { addMesh, isoGroup, sharedGeo } from "../global/frame.js";
import { addCrown } from "./sign.js";

export function addEntrance(club, kit, gamePx) {
  const spec = clubData.entrance;
  const g = gamePx;
  const group = isoGroup(club, "entrance", spec.u, spec.v, 0);
  const doorH = g(110);
  const doorW = 3.1;
  addMesh(group, sharedGeo("box", [doorW + 1.4, 0.16, 1.5]), kit.navy, 0, 0.08, 0.15);
  addMesh(group, sharedGeo("box", [0.22, doorH, 0.28]), kit.facade, -doorW / 2, doorH / 2, 0);
  addMesh(group, sharedGeo("box", [0.22, doorH, 0.28]), kit.facade, doorW / 2, doorH / 2, 0);
  addMesh(group, sharedGeo("box", [doorW + 0.7, 0.18, 0.36]), kit.gold, 0, doorH, 0.02);
  addMesh(group, sharedGeo("box", [doorW + 1.6, 0.12, 0.7]), kit.facade, 0, doorH + 0.28, 0);
  addCrown(group, kit.goldNeon, 0, doorH + 0.72, 0.12, 0.7);
  addMesh(group, sharedGeo("box", [doorW - 0.35, doorH * 0.62, 0.08]), kit.plumDeep, 0, doorH * 0.38, -0.02);
  addMesh(group, sharedGeo("box", [0.08, doorH * 0.7, 0.08]), kit.stage, -doorW / 2 - 0.28, doorH * 0.48, 0.16);
  addMesh(group, sharedGeo("box", [0.08, doorH * 0.7, 0.08]), kit.stage, doorW / 2 + 0.28, doorH * 0.48, 0.16);
  addMesh(group, sharedGeo("box", [1.25, 0.04, spec.carpet]), kit.carpet, 0, 0.05, spec.carpet / 2 + 0.35);
  addMesh(group, sharedGeo("box", [1.05, 0.03, spec.carpet * 0.7]), kit.carpet, 0, 0.05, -spec.carpet * 0.35);
  addMesh(group, sharedGeo("box", [1.4, 0.025, 0.08]), kit.gold, 0, 0.07, 0.4);
  addCrown(group, kit.gold, 0, 0.1, spec.carpet * 0.55, 0.32);
  for (const x of [-1.85, 1.85]) {
    addMesh(group, sharedGeo("box", [0.12, 1.05, 0.12]), kit.navy, x, 0.52, 0.55);
    addMesh(group, sharedGeo("box", [0.28, 0.28, 0.28]), kit.goldNeon, x, 1.15, 0.55);
  }
}
