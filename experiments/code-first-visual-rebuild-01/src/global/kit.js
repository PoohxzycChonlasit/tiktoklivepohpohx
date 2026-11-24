import * as THREE from "three";
import { theme } from "../theme.js";
import { basicMaterial, material, uniqueMaterial } from "../materials.js";

export function tokenColor(token) {
  if (typeof token === "number") return token;
  if (theme.palette[token] != null) return theme.palette[token];
  if (theme.local[token] != null) return theme.local[token];
  return theme.palette.jacket;
}

function glow(neon, name, color, base, amp, phase, speed) {
  const mat = uniqueMaterial(name, {
    color,
    emissive: color,
    emissiveIntensity: base,
    roughness: 0.32,
  });
  mat.userData.neon = { base, amp, phase, speed };
  neon.push(mat);
  return mat;
}

export function createKit() {
  const neon = [];
  const stage = glow(neon, "wide-stage-neon", theme.local.boothNeon, 1.15, 0.28, 0.4, 1.4);
  const gold = glow(neon, "wide-gold-neon", theme.palette.gold, 0.85, 0.18, 1.1, 1.05);
  const cyan = glow(neon, "wide-cyan-neon", theme.palette.cyan, 0.7, 0.16, 2.0, 1.25);
  return {
    neon,
    stage,
    goldNeon: gold,
    cyan,
    floor: material("wide-floor", { color: theme.palette.floorWide, roughness: 0.9 }),
    tile: material("wide-tile-tint", { color: 0xffffff, roughness: 0.74 }),
    shell: material("wide-shell", { color: theme.palette.facade, roughness: 0.68, side: THREE.DoubleSide }),
    facade: material("wide-facade", { color: theme.palette.facadeDeep, roughness: 0.62, side: THREE.DoubleSide }),
    plum: material("wide-plum", { color: theme.palette.sofa, roughness: 0.5 }),
    plumDeep: material("wide-plum-deep", { color: theme.palette.sofaDeep, roughness: 0.58 }),
    gold: material("wide-gold", { color: theme.palette.gold, roughness: 0.34, metalness: 0.55 }),
    navy: material("wide-navy", { color: theme.palette.navy, roughness: 0.7 }),
    glass: basicMaterial("wide-glass", {
      color: 0xffffff,
      side: THREE.DoubleSide,
    }),
    leaf: material("wide-leaf", { color: theme.palette.plant, roughness: 0.78 }),
    drink: material("wide-drink", {
      color: theme.palette.shirt,
      roughness: 0.15,
      transparent: true,
      opacity: 0.82,
    }),
    flame: material("wide-flame", {
      color: theme.local.barLamp,
      emissive: theme.local.barLamp,
      emissiveIntensity: 1,
      roughness: 0.4,
    }),
    dance: material("wide-dance", {
      color: 0xffffff,
      emissive: theme.palette.magenta,
      emissiveIntensity: 0.55,
      roughness: 0.38,
    }),
    carpet: material("wide-carpet", { color: theme.palette.carpet, roughness: 0.86 }),
    beam: basicMaterial("wide-beam", {
      color: theme.local.boothNeon,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    skin: material("wide-skin", { color: theme.palette.skin, roughness: 0.58 }),
    hair: material("wide-hair", { color: theme.palette.hair, roughness: 0.74 }),
    cloth: material("wide-cloth-tint", { color: 0xffffff, roughness: 0.55 }),
    trouser: material("wide-audience-trouser", { color: theme.palette.trouser, roughness: 0.62 }),
  };
}
