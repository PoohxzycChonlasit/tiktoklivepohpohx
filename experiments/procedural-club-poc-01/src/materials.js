import * as THREE from "three";

const cache = new Map();

export function material(name, params) {
  const existing = cache.get(name);
  if (existing) return existing;
  const mat = new THREE.MeshStandardMaterial({
    color: params.color,
    roughness: params.roughness ?? 0.62,
    metalness: params.metalness ?? 0.04,
    emissive: params.emissive ?? 0x000000,
    emissiveIntensity: params.emissiveIntensity ?? 1,
    map: params.map ?? null,
    transparent: params.transparent ?? false,
    opacity: params.opacity ?? 1,
    depthWrite: params.depthWrite ?? true,
    side: params.side ?? THREE.FrontSide,
  });
  if (params.blending) mat.blending = params.blending;
  mat.name = name;
  cache.set(name, mat);
  return mat;
}

export function materialList() {
  return Array.from(cache.values()).map((mat) => ({
    name: mat.name,
    color: "#" + mat.color.getHexString(),
    roughness: mat.roughness,
    metalness: mat.metalness,
    emissive: "#" + mat.emissive.getHexString(),
    transparent: mat.transparent,
  }));
}

export function woodTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#5a2748";
  ctx.fillRect(0, 0, 128, 256);
  for (let x = 0; x < 128; x += 1) {
    const shade = 18 + ((x * 17) % 28);
    ctx.fillStyle = "rgba(" + shade + ",8,16," + (0.12 + ((x * 13) % 10) / 40) + ")";
    ctx.fillRect(x, 0, 1, 256);
  }
  for (let i = 0; i < 9; i += 1) {
    ctx.strokeStyle = "rgba(240, 210, 170, 0.05)";
    ctx.beginPath();
    ctx.moveTo((i * 37) % 128, 0);
    ctx.bezierCurveTo(20 + i * 8, 80, 80 - i * 6, 160, (i * 19) % 128, 256);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  texture.name = "wood-plum";
  return texture;
}

export function floorTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#d8c4ea";
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? "rgba(255,255,255,0.16)" : "rgba(40,10,60,0.18)";
    ctx.fillRect(0, y, 64, 2);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.name = "floor-night";
  return texture;
}
