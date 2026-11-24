import * as THREE from "three";

const PALETTE = [
  [0.07, 0.03, 0.08],
  [0.12, 0.05, 0.16],
  [0.18, 0.08, 0.28],
  [0.32, 0.12, 0.32],
  [0.55, 0.1, 0.32],
  [0.85, 0.12, 0.48],
  [1.0, 0.35, 0.66],
  [1.0, 0.82, 0.9],
  [0.08, 0.1, 0.18],
  [0.16, 0.2, 0.32],
  [0.78, 0.62, 0.32],
  [0.94, 0.88, 0.7],
  [0.42, 0.22, 0.18],
  [0.22, 0.12, 0.1],
  [0.78, 0.58, 0.44],
  [0.55, 0.36, 0.28],
  [0.08, 0.08, 0.09],
  [0.22, 0.22, 0.26],
  [0.62, 0.62, 0.68],
  [0.93, 0.91, 0.88],
];

const VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 texel;
uniform float pixelLook;
uniform vec3 palette[20];
varying vec2 vUv;

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

vec3 nearest(vec3 c) {
  float best = 1e9;
  vec3 pick = c;
  for (int i = 0; i < 20; i++) {
    vec3 d = palette[i] - c;
    float dist = dot(d, d);
    if (dist < best) {
      best = dist;
      pick = palette[i];
    }
  }
  return pick;
}

void main() {
  vec3 color = texture2D(tColor, vUv).rgb;
  float depth = texture2D(tDepth, vUv).r;
  float dR = texture2D(tDepth, vUv + vec2(texel.x, 0.0)).r;
  float dU = texture2D(tDepth, vUv + vec2(0.0, texel.y)).r;
  float edge = step(0.012, abs(depth - dR)) + step(0.012, abs(depth - dU));
  vec3 snapped = nearest(color);
  vec3 mixed = mix(color, snapped, pixelLook);
  mixed *= mix(1.0, 0.45, clamp(edge, 0.0, 1.0) * pixelLook);
  if (luma(color) > 0.85) mixed = mix(mixed, color, 0.65);
  gl_FragColor = vec4(mixed, 1.0);
}
`;

export function createPresenter(renderer) {
  const target = new THREE.WebGLRenderTarget(2, 2, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    depthBuffer: true,
  });
  target.texture.generateMipmaps = false;
  target.texture.colorSpace = THREE.LinearSRGBColorSpace;
  target.depthTexture = new THREE.DepthTexture(2, 2);
  target.depthTexture.format = THREE.DepthFormat;
  target.depthTexture.type = THREE.UnsignedIntType;

  const uniforms = {
    tColor: { value: target.texture },
    tDepth: { value: target.depthTexture },
    texel: { value: new THREE.Vector2(1, 1) },
    pixelLook: { value: 0.85 },
    palette: { value: PALETTE.map((c) => new THREE.Vector3(c[0], c[1], c[2])) },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERT,
    fragmentShader: FRAG,
    depthTest: false,
    depthWrite: false,
  });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));

  return {
    setPixelLook(amount) {
      uniforms.pixelLook.value = amount;
    },
    setSize(width, height, pixelSize) {
      const rw = Math.max(2, Math.round(width / pixelSize));
      const rh = Math.max(2, Math.round(height / pixelSize));
      target.setSize(rw, rh);
      uniforms.texel.value.set(1 / rw, 1 / rh);
    },
    render(world, worldCamera) {
      renderer.setRenderTarget(target);
      renderer.render(world, worldCamera);
      const sceneStats = {
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
      };
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
      return sceneStats;
    },
  };
}
