import * as THREE from "three";

const roles = new Map();
const overrides = [];

function finish(name, spec) {
  const Mat = spec.physical ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  const mat = new Mat({
    color: spec.color,
    roughness: spec.roughness ?? 0.55,
    metalness: spec.metalness ?? 0,
    emissive: new THREE.Color(spec.emissive ?? 0x000000),
    emissiveIntensity: spec.emissiveIntensity ?? 1,
    sheen: spec.sheen ?? 0,
    sheenColor: new THREE.Color(spec.sheenColor ?? spec.color),
    sheenRoughness: spec.sheenRoughness ?? 0.45,
    clearcoat: spec.clearcoat ?? 0,
    clearcoatRoughness: spec.clearcoatRoughness ?? 0.4,
    side: spec.side ?? THREE.FrontSide,
  });
  mat.name = name;
  mat.userData.role = spec.role || name;
  if (spec.tuft) {
    mat.defines = Object.assign({}, mat.defines, { USE_UV: "" });
    tuft(mat);
  }
  return mat;
}

function tuft(mat) {
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
      float d1 = abs(fract((vUv.x + vUv.y) * 8.0) - 0.5);
      float d2 = abs(fract((vUv.x - vUv.y) * 8.0) - 0.5);
      float stitch = smoothstep(0.015, 0.11, min(d1, d2));
      float button = smoothstep(0.18, 0.04, length(vec2(d1, d2) - vec2(0.5)));
      diffuseColor.rgb *= mix(0.58, 1.0, stitch);
      diffuseColor.rgb *= mix(1.0, 0.7, button);`,
    );
  };
  const previous = mat.customProgramCacheKey.bind(mat);
  mat.customProgramCacheKey = () => previous() + "|tuft1";
}

export function role(name, spec) {
  let mat = roles.get(name);
  if (!mat) {
    mat = finish(name, spec);
    roles.set(name, mat);
  }
  return mat;
}

export function overrideMaterial(name, spec) {
  const mat = finish(name, spec);
  mat.userData.override = true;
  overrides.push(mat);
  return mat;
}

export function basicDisc(name, color, opacity) {
  const key = "disc:" + name;
  let mat = roles.get(key);
  if (!mat) {
    mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    });
    mat.name = name;
    roles.set(key, mat);
  }
  return mat;
}

export function materialStats() {
  return { roles: roles.size, overrides: overrides.length };
}

export function hexOf(mat) {
  return "#" + mat.color.getHexString();
}
