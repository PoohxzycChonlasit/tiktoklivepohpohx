import { crowdStatus, drawForegroundLights, normalizeCrowdLimit } from './party-crowd.mjs';
import { danceStyleAt, drawDancer, loadAvatarFrames, poseFor, setAvatarFrames } from './party-dancer.mjs';
import { drawIsoClub, loadClubArt } from './iso-club-draw.mjs';
import { drawLoungeBubbles, drawLoungeHead, loungeLines } from './social-lounge.mjs';
import { cameraTarget, createTeeDancer, glideCamera, grooveAt } from './tee-groove.mjs';
import { spotlightIds } from './world-director.mjs';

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

/**
 * Solo gift locks onto the sender and shifts them left of the side card.
 * Other shots keep a partial pull so the wide club stays readable.
 */
export function aimClubCamera(type, hero, base) {
  if (!hero || type == null) return base;
  if (type === 'solo') return { scale: base.scale, x: hero.x + 36, y: hero.y - 24 };
  const pull = type === 'join' ? 0.42 : 0.28;
  return {
    scale: base.scale,
    x: base.x + (hero.x - base.x) * pull,
    y: base.y + (hero.y - base.y) * pull,
  };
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
  let dancerCount = 0;
  let crowdLimit = normalizeCrowdLimit(20);
  let lastCrowd = { drawn: 0, roster: 0, waiting: 0, limit: crowdLimit, waitingIds: [] };
  let portraitResolver = () => null;
  let lastParty = [];
  let clubArt = null;
  let paintedFrames = [];

  const ready = (async () => {
    try {
      const response = await fetch(new URL('manifest.json', ROOT));
      if (!response.ok) throw new Error('manifest missing');
      manifest = await response.json();
      const sources = new Set();
      for (const layer of manifest.environment) sources.add(layer.src);
      for (const part of manifest.hero.parts) if (part.src) sources.add(part.src);
      await Promise.all([...sources].map(async (src) => images.set(src, await loadImage(src))));
      clubArt = await loadClubArt();
      try {
        paintedFrames = await loadAvatarFrames();
        setAvatarFrames(paintedFrames);
      } catch (error) {
        console.error(error);
      }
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

  function paintLayer(ctx, layer) {
    const image = images.get(layer.src);
    if (!image) return;
    ctx.save();
    if (layer.blend) ctx.globalCompositeOperation = layer.blend;
    ctx.globalAlpha = layer.alpha ?? 1;
    ctx.drawImage(image, layer.x, layer.y, layer.w, layer.h);
    ctx.restore();
  }

  function drawEnvironment(ctx, time, running) {
    const glow = 0.08 + Math.sin((Number(time) || 0) * 0.7) * 0.03;
    const sky = ctx.createLinearGradient(0, 0, 0, 1920);
    sky.addColorStop(0, '#1a0c32');
    sky.addColorStop(0.45, '#120818');
    sky.addColorStop(1, '#07040e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1080, 1920);
    ctx.fillStyle = `rgba(120, 40, 180, ${running ? glow : 0.04})`;
    ctx.fillRect(0, 0, 1080, 520);
    for (const layer of manifest.environment) {
      if (layer.id !== 'beams') continue;
      paintLayer(ctx, layer);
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

  function aimCamera(scene, hero) {
    const type = scene.state === 'stopped' ? null : scene.current?.type;
    const base = cameraTarget(type);
    return aimClubCamera(type, hero, base);
  }

  function stepCamera(scene, target) {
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
    getDancerCount: () => dancerCount,
    getCrowdStatus: () => ({ ...lastCrowd, waitingIds: [...(lastCrowd.waitingIds || [])] }),
    setCrowdLimit(value) {
      crowdLimit = normalizeCrowdLimit(value);
    },
    setPainted(on) {
      setAvatarFrames(on ? paintedFrames : []);
    },
    getParty: () => lastParty.map((dancer) => ({ ...dancer })),
    setPortraitResolver(resolve) {
      portraitResolver = typeof resolve === 'function' ? resolve : () => null;
    },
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
      if (!manifest || failed) {
        dancerCount = 0;
        lastCrowd = { drawn: 0, roster: scene.characters?.length || 0, waiting: scene.characters?.length || 0, limit: crowdLimit, waitingIds: [] };
        return;
      }
      const running = scene.state === 'running';
      const clock = scene.state === 'stopped' ? 0 : time;
      const hero = spotlightIds(scene)[0];
      const reactIds = [];
      const current = scene.current;
      if (current && (current.source === 'gift' || current.source === 'chat' || current.type === 'join' || current.type === 'chat')) {
        reactIds.push(...(current.actors || []));
      }
      const status = crowdStatus(scene.characters, hero, { limit: crowdLimit, time: clock, reactIds });
      const heroDancer = status.crowd.find((dancer) => dancer.id === hero) || null;
      stepCamera(scene, aimCamera(scene, heroDancer));
      ctx.save();
      ctx.translate(540, 960);
      ctx.scale(camera.scale, camera.scale);
      ctx.translate(-camera.x, -camera.y);
      drawEnvironment(ctx, clock, running);
      const party = [];
      const people = [];
      const byDepth = [...status.crowd].sort((left, right) => right.y - left.y);
      const styleOf = new Map(
        [...byDepth.slice(0, 5)].sort((left, right) => left.id - right.id).map((dancer, index) => [dancer.id, index]),
      );
      for (const dancer of status.crowd) {
        const traveling = dancer.poseKind === 'WALKING' || dancer.poseKind === 'ENTERING';
        const pose = traveling
          ? poseFor(dancer.poseKind, clock, dancer.phase, dancer.speed)
          : (styleOf.has(dancer.id) || dancer.poseKind === 'DANCING')
            ? danceStyleAt(clock, dancer.phase, styleOf.get(dancer.id) ?? (dancer.id % 5))
            : poseFor(dancer.poseKind, clock, dancer.phase, dancer.speed);
        const portrait = portraitResolver(dancer.label) || badge;
        const seat = dancer.state === 'RESTING' ? 16 : 0;
        const danceStyle = styleOf.has(dancer.id) || dancer.poseKind === 'DANCING'
          ? (styleOf.get(dancer.id) ?? (dancer.id % 5))
          : 0;
        const drawn = { ...dancer, y: dancer.y - seat, danceStyle, ...(portrait ? { portrait } : {}) };
        people.push({
          y: dancer.y,
          paint: () => {
            drawDancer(ctx, drawn, pose);
            drawLoungeHead(ctx, drawn);
          },
        });
        party.push({
          id: dancer.id,
          label: dancer.label,
          row: dancer.row,
          zone: dancer.zone,
          state: dancer.state,
          facing: dancer.facing,
          speed: dancer.speed,
          x: dancer.x,
          y: dancer.y,
          scale: dancer.scale,
          hair: dancer.look?.hair,
          top: dancer.look?.top,
          pants: dancer.look?.pants,
          accessory: dancer.look?.accessory,
          armL: pose.armL,
          armR: pose.armR,
          legL: pose.legL,
          legR: pose.legR,
          weight: pose.weight,
        });
      }
      drawIsoClub(ctx, clock, people, clubArt, drawForegroundLights);
      drawLoungeBubbles(ctx, status.crowd, loungeLines(status.crowd, scene, clock));
      dancerCount = status.drawn;
      lastCrowd = {
        drawn: status.drawn,
        roster: status.roster,
        waiting: status.waiting,
        limit: status.limit,
        waitingIds: status.waitingIds,
        zones: status.zones,
      };
      lastParty = party;
      lastMotion = grooveAt(clock);
      ctx.restore();
    },
  };
}
