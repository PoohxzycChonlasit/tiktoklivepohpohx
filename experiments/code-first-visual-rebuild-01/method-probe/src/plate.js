import * as THREE from "three";
import { theme } from "./theme.js";
import { basicDisc, role } from "./materials.js";
import { addMesh, beveledSlab, tube } from "./construct.js";

export function createPlate(g) {
  const group = new THREE.Group();
  group.name = "plate";
  const stageMat = role("stage", { role: "stage", color: theme.palette.stage, roughness: 0.84, metalness: 0.04 });
  const gold = role("gold", { role: "gold", color: theme.palette.gold, roughness: 0.32, metalness: 0.7 });
  const stage = addMesh(group, beveledSlab(3.6, 3.6, 0.11, 0.5, 0.03), stageMat);
  stage.geometry.computeBoundingBox();
  stage.position.y = -stage.geometry.boundingBox.max.y;
  stage.receiveShadow = true;
  stage.castShadow = false;

  const ring = [];
  const radius = 1.28;
  for (let i = 0; i <= 28; i += 1) {
    const a = (i / 28) * Math.PI * 2;
    ring.push([Math.cos(a) * radius, 0.03, Math.sin(a) * radius]);
  }
  const inlay = addMesh(group, tube(ring, 0.012, 56, 6, true), gold);
  inlay.castShadow = false;

  const shadowMat = basicDisc("contact", 0x12040e, 0.24);
  function contact(x, z, r) {
    const disc = addMesh(group, new THREE.CircleGeometry(r, 28), shadowMat, x, 0.02, z);
    disc.rotation.x = -Math.PI / 2;
    disc.castShadow = false;
    disc.receiveShadow = false;
    return disc;
  }

  return { group, stage, inlay, contact };
}

export function addLights(scene) {
  scene.add(new THREE.AmbientLight(theme.light.ambientColor, theme.light.ambient));
  scene.add(new THREE.HemisphereLight(theme.light.hemiSky, theme.light.hemiGround, theme.light.hemi));
  const key = new THREE.DirectionalLight(theme.light.key, theme.light.keyIntensity);
  key.position.set(7.5, 11, 6.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 2;
  key.shadow.camera.far = 28;
  key.shadow.camera.left = -4;
  key.shadow.camera.right = 4;
  key.shadow.camera.top = 4;
  key.shadow.camera.bottom = -4;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  scene.add(key);
  const rim = new THREE.PointLight(theme.light.rim, theme.light.rimIntensity, 16, 2);
  rim.position.set(-4.2, 5.5, -3.4);
  scene.add(rim);
  const fill = new THREE.PointLight(0xffe4c8, 4.5, 14, 2);
  fill.position.set(1.5, 3.2, 6.5);
  scene.add(fill);
  return { key, rim, fill };
}
