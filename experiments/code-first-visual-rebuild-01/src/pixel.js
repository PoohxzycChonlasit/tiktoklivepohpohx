import * as THREE from "three";
import { theme } from "./theme.js";

const PALETTE = [
  0x140816, 0x14182c, 0x1a0c22, 0x3a142c, 0x6e2448, 0x9a3a62,
  0x8a6230, 0xd7b15a, 0xff3d8a, 0xc48b6a, 0xa56d52, 0x241610,
  0x1a2744, 0xf3e6cf, 0x16141c, 0x6ec8c4,
];

const vertex = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const fragment = `
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 resolution;
uniform vec3 palette[16];
uniform float ditherAmount;
uniform float outlineStrength;
varying vec2 vUv;

float bayer4(vec2 pix) {
  float x = mod(floor(pix.x), 4.0);
  float y = mod(floor(pix.y), 4.0);
  if (y < 0.5) {
    if (x < 0.5) return 0.0;
    if (x < 1.5) return 8.0;
    if (x < 2.5) return 2.0;
    return 10.0;
  }
  if (y < 1.5) {
    if (x < 0.5) return 12.0;
    if (x < 1.5) return 4.0;
    if (x < 2.5) return 14.0;
    return 6.0;
  }
  if (y < 2.5) {
    if (x < 0.5) return 3.0;
    if (x < 1.5) return 11.0;
    if (x < 2.5) return 1.0;
    return 9.0;
  }
  if (x < 0.5) return 15.0;
  if (x < 1.5) return 7.0;
  if (x < 2.5) return 13.0;
  return 5.0;
}

vec3 nearest(vec3 color) {
  float best = 1000.0;
  vec3 pick = palette[0];
  for (int i = 0; i < 16; i++) {
    vec3 delta = color - palette[i];
    float score = dot(delta, delta);
    if (score < best) {
      best = score;
      pick = palette[i];
    }
  }
  return pick;
}

vec3 linearToSrgb(vec3 value) {
  vec3 lo = value * 12.92;
  vec3 hi = 1.055 * pow(max(value, vec3(0.0)), vec3(0.41666)) - 0.055;
  return mix(lo, hi, step(vec3(0.0031308), value));
}

void main() {
  vec2 pix = floor(vUv * resolution);
  vec2 uv = (pix + 0.5) / resolution;
  vec2 texel = 1.0 / resolution;
  vec3 color = texture2D(tColor, uv).rgb;
  float depth = texture2D(tDepth, uv).r;
  float edge = 0.0;
  edge += abs(depth - texture2D(tDepth, uv + vec2(texel.x, 0.0)).r);
  edge += abs(depth - texture2D(tDepth, uv + vec2(0.0, texel.y)).r);
  edge += abs(depth - texture2D(tDepth, uv + vec2(texel.x, texel.y)).r);
  float grain = (bayer4(pix) / 16.0 - 0.5) * ditherAmount;
  vec3 snapped = nearest(clamp(color + grain, 0.0, 1.0));
  float line = smoothstep(0.004, 0.012, edge) * outlineStrength;
  gl_FragColor = vec4(linearToSrgb(mix(snapped, palette[0], line)), 1.0);
}
`;

export function createPixelPass() {
  const uniforms = {
    tColor: { value: null },
    tDepth: { value: null },
    resolution: { value: new THREE.Vector2(1, 1) },
    palette: { value: PALETTE.map((hex) => new THREE.Color(hex)) },
    ditherAmount: { value: 0.09 },
    outlineStrength: { value: 0.85 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: vertex,
    fragmentShader: fragment,
    depthTest: false,
    depthWrite: false,
  });
  const blitScene = new THREE.Scene();
  const blitCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  blitScene.add(quad);
  let target = null;
  const state = {
    enabled: theme.pixel.enabled,
    blocks: theme.pixel.blocks,
    width: 1,
    height: 1,
    lastDraw: null,
  };

  function resize(viewW, viewH) {
    const blocks = Math.max(1, state.blocks);
    const width = Math.max(2, Math.floor(viewW / blocks));
    const height = Math.max(2, Math.floor(viewH / blocks));
    if (target && target.width === width && target.height === height) return;
    if (target) target.dispose();
    const depthTexture = new THREE.DepthTexture(width, height);
    depthTexture.format = THREE.DepthFormat;
    depthTexture.type = THREE.UnsignedIntType;
    depthTexture.magFilter = THREE.NearestFilter;
    depthTexture.minFilter = THREE.NearestFilter;
    target = new THREE.WebGLRenderTarget(width, height, {
      depthTexture,
      magFilter: THREE.NearestFilter,
      minFilter: THREE.NearestFilter,
      depthBuffer: true,
      stencilBuffer: false,
    });
    target.texture.colorSpace = THREE.LinearSRGBColorSpace;
    target.texture.magFilter = THREE.NearestFilter;
    target.texture.minFilter = THREE.NearestFilter;
    uniforms.tColor.value = target.texture;
    uniforms.tDepth.value = depthTexture;
    uniforms.resolution.value.set(width, height);
    state.width = width;
    state.height = height;
  }

  function present(renderer, scene, camera, viewW, viewH) {
    resize(viewW, viewH);
    const previousTarget = renderer.getRenderTarget();
    const previousTone = renderer.toneMapping;
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, camera);
    state.lastDraw = {
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      pixelWidth: state.width,
      pixelHeight: state.height,
    };
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setRenderTarget(previousTarget);
    renderer.clear();
    renderer.render(blitScene, blitCamera);
    renderer.toneMapping = previousTone;
  }

  return { state, present };
}
