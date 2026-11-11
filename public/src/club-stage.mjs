import { cameraTarget, createTeeDancer, glideCamera } from './tee-groove.mjs';

const ROOT = new URL('../assets/club/', import.meta.url);

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`asset failed: ${src}`));
    image.src = new URL(src, ROOT).href;
  });
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function sampleClip(frames, time) {
  const duration = frames[frames.length - 1].t || 0;
  const local = duration > 0 ? time % duration : 0;
  let index = 0;
  while (index < frames.length - 1 && frames[index + 1].t < local) index += 1;
  const from = frames[index];
  const to = frames[Math.min(index + 1, frames.length - 1)];
  const span = Math.max(0.0001, to.t - from.t);
  const amount = from === to ? 0 : (local - from.t) / span;
  const pose = {};
  const keys = new Set([...Object.keys(from), ...Object.keys(to)]);
  keys.delete('t');
  for (const key of keys) {
    const start = from[key] || {};
    const end = to[key] || {};
    pose[key] = {
      x: lerp(start.x || 0, end.x || 0, amount),
      y: lerp(start.y || 0, end.y || 0, amount),
      sx: lerp(start.sx ?? 1, end.sx ?? 1, amount),
      sy: lerp(start.sy ?? 1, end.sy ?? 1, amount),
      rot: lerp(start.rot || 0, end.rot || 0, amount),
    };
  }
  return pose;
}

function drawPlate(ctx, image, part, pose = {}) {
  const pivotX = part.x + part.w * (part.pivot?.[0] ?? 0.5) + (pose.x || 0);
  const pivotY = part.y + part.h * (part.pivot?.[1] ?? 0.5) + (pose.y || 0);
  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(pose.rot || 0);
  ctx.scale(pose.sx ?? 1, pose.sy ?? 1);
  ctx.drawImage(image, -part.w * (part.pivot?.[0] ?? 0.5), -part.h * (part.pivot?.[1] ?? 0.5), part.w, part.h);
  ctx.restore();
}

/** Layered nightclub. One orange hero. The profile disc is replaceable. */
export function createClubStage() {
  let manifest = null;
  const images = new Map();
  let badge = null;
  let failed = false;
  const tee = createTeeDancer();
  let camera = cameraTarget(null);
  let lastSceneTime = null;
  let lastMotion = null;

  const ready = (async () => {
    try {
      const response = await fetch(new URL('manifest.json', ROOT));
      if (!response.ok) throw new Error('manifest missing');
      manifest = await response.json();
      const sources = new Set();
      for (const layer of manifest.environment) sources.add(layer.src);
      for (const part of manifest.hero.parts) if (part.src) sources.add(part.src);
      await Promise.all([...sources].map(async (src) => images.set(src, await loadImage(src))));
    } catch (error) {
      failed = true;
      console.error(error);
    }
  })();

  function drawBadge(ctx, slot) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(slot.cx, slot.cy, slot.r, 0, Math.PI * 2);
    ctx.clip();
    if (badge && badge.complete && badge.naturalWidth) {
      ctx.drawImage(badge, slot.cx - slot.r, slot.cy - slot.r, slot.r * 2, slot.r * 2);
    } else {
      const fill = ctx.createRadialGradient(slot.cx - 12, slot.cy - 14, 4, slot.cx, slot.cy, slot.r);
      fill.addColorStop(0, '#ffe7a3');
      fill.addColorStop(1, '#ff8a2a');
      ctx.fillStyle = fill;
      ctx.fillRect(slot.cx - slot.r, slot.cy - slot.r, slot.r * 2, slot.r * 2);
    }
    ctx.restore();
  }

  function withHoodie(ctx, pose, bodyShift, draw) {
    const hoodie = manifest.hero.parts.find((part) => part.id === 'hoodie');
    const local = pose.hoodie || {};
    const pivotX = hoodie.x + hoodie.w * (hoodie.pivot?.[0] ?? 0.5);
    const pivotY = hoodie.y + hoodie.h * (hoodie.pivot?.[1] ?? 0.5) + (local.y || 0) + bodyShift * 0.8;
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(local.rot || 0);
    ctx.scale(local.sx ?? 1, local.sy ?? 1);
    ctx.translate(-pivotX, -pivotY);
    draw();
    ctx.restore();
  }

  function drawDisco(ctx, layer, time, running) {
    const image = images.get(layer.src);
    if (!image) return;
    const sway = running ? Math.sin(time * 0.8) * 0.06 : 0;
    const ballTop = image.height * 0.16;
    ctx.save();
    ctx.translate(layer.x + layer.w / 2, layer.y + layer.h * 0.62);
    ctx.rotate(sway);
    ctx.drawImage(image, 0, ballTop, image.width, image.height - ballTop, -layer.w / 2, -layer.h * 0.28, layer.w, layer.h * 0.84);
    ctx.restore();
    ctx.drawImage(image, 0, 0, image.width, ballTop, layer.x + layer.w * 0.42, layer.y, layer.w * 0.16, layer.h * 0.16);
  }

  function drawEnvironment(ctx, time, running) {
    for (const layer of manifest.environment) {
      if (layer.id === 'disco') {
        drawDisco(ctx, layer, time, running);
        continue;
      }
      const image = images.get(layer.src);
      if (!image) continue;
      ctx.save();
      if (layer.blend) ctx.globalCompositeOperation = layer.blend;
      ctx.globalAlpha = layer.alpha ?? 1;
      ctx.drawImage(image, layer.x, layer.y, layer.w, layer.h);
      ctx.restore();
    }
  }

  function drawHoodie(ctx, scene, time, running) {
    const clip = manifest.hero.clips[running ? 'dance' : 'idle'];
    const pose = sampleClip(clip, running ? time : 0);
    if (running && (time % 2.8) > 2.62) pose.eyes = { ...(pose.eyes || {}), sy: 0.14 };
    const bodyShift = pose.body?.y || 0;
    for (const part of manifest.hero.parts) {
      const local = { ...(pose[part.id] || {}) };
      if (part.id !== 'body') local.y = (local.y || 0);
      if (part.slot === 'profile') {
        const ring = manifest.hero.parts.find((item) => item.id === 'badge-ring');
        const ringImage = ring ? images.get(ring.src) : null;
        withHoodie(ctx, pose, bodyShift, () => {
          drawBadge(ctx, part);
          if (ringImage) drawPlate(ctx, ringImage, ring, pose['badge-ring'] || {});
        });
        continue;
      }
      if (part.id === 'badge-ring') continue;
      const image = images.get(part.src);
      if (!image) continue;
      if (['eyes', 'hoodie', 'arm-left', 'arm-right'].includes(part.id)) {
        local.y = (local.y || 0) + bodyShift * (part.id === 'eyes' ? 0.45 : 0.8);
      }
      drawPlate(ctx, image, part, local);
    }
  }

  function stepCamera(scene) {
    const target = cameraTarget(scene.state === 'stopped' ? null : scene.current?.type);
    const sceneTime = scene.sceneTime || 0;
    if (lastSceneTime == null) {
      lastSceneTime = sceneTime;
      return camera;
    }
    const dt = sceneTime - lastSceneTime;
    lastSceneTime = sceneTime;
    if (dt < -0.35 || dt > 0.5) {
      camera = target;
      return camera;
    }
    camera = glideCamera(camera, target, Math.max(0, dt));
    return camera;
  }

  return {
    ready,
    tee,
    getCamera: () => ({ ...camera }),
    getMotion: () => lastMotion || tee.motion(),
    setProfileBadge(source) {
      if (!source) { badge = null; return; }
      if (typeof source === 'string') {
        const image = new Image();
        image.src = source;
        badge = image;
        return;
      }
      badge = source;
    },
    draw(ctx, scene, time) {
      ctx.clearRect(0, 0, 1080, 1920);
      ctx.fillStyle = '#07060f';
      ctx.fillRect(0, 0, 1080, 1920);
      if (!manifest || failed) return;
      const running = scene.state === 'running';
      const teeState = tee.status();
      if (teeState.ready) {
        const view = stepCamera(scene);
        ctx.save();
        ctx.translate(540, 960);
        ctx.scale(view.scale, view.scale);
        ctx.translate(-view.x, -view.y);
        drawEnvironment(ctx, time, running);
        tee.draw(ctx, time, badge);
        lastMotion = tee.motion();
        ctx.restore();
        return;
      }
      drawEnvironment(ctx, time, running);
      if (teeState.failed) drawHoodie(ctx, scene, time, running);
    },
  };
}
