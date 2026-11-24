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
  mat.name = name;
  cache.set(name, mat);
  return mat;
}

export function uniqueMaterial(name, params) {
  const mat = new THREE.MeshStandardMaterial({
    color: params.color,
    roughness: params.roughness ?? 0.62,
    metalness: params.metalness ?? 0.04,
    emissive: params.emissive ?? 0x000000,
    emissiveIntensity: params.emissiveIntensity ?? 1,
    side: params.side ?? THREE.FrontSide,
  });
  mat.name = name;
  return mat;
}

export function basicMaterial(name, params) {
  const existing = cache.get(name);
  if (existing) return existing;
  const mat = new THREE.MeshBasicMaterial({
    color: params.color,
    transparent: params.transparent ?? false,
    opacity: params.opacity ?? 1,
    depthWrite: params.depthWrite ?? true,
    side: params.side ?? THREE.FrontSide,
  });
  if (params.polygonOffset) {
    mat.polygonOffset = true;
    mat.polygonOffsetFactor = params.polygonOffsetFactor ?? -2;
    mat.polygonOffsetUnits = params.polygonOffsetUnits ?? -2;
  }
  mat.name = name;
  cache.set(name, mat);
  return mat;
}

export function materialNames() {
  return Array.from(cache.keys());
}
