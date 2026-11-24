// Renderer-only state cache. Actor position, identity, and action state always
// come from the existing WorldDirector projection.
const CELL = 627;
const HEIGHT = 120;
const FRAMES = Object.freeze({
  idle: Object.freeze({ sx:0, sy:0, foot:Object.freeze([328,579]), neck:Object.freeze([327,92]) }),
  walk: Object.freeze({ sx:627, sy:0, foot:Object.freeze([310,573]), neck:Object.freeze([319,93]) }),
  bar: Object.freeze({ sx:0, sy:627, foot:Object.freeze([321,568]), neck:Object.freeze([321,100]) }),
  dance: Object.freeze({ sx:627, sy:627, foot:Object.freeze([309,576]), neck:Object.freeze([316,98]) }),
});

function poseFor(actor, time) {
  if (actor.action?.state === 'navigating' || actor.action?.state === 'requested') return 'walk';
  if (actor.action?.state === 'interacting' && actor.action?.objectId === 'bar') return 'bar';
  if (actor.action?.state === 'dancing') return 'dance';
  return 'idle';
}

function neckAt(frame, point) {
  const scale = HEIGHT / CELL;
  return {
    x:point.x + (frame.neck[0] - frame.foot[0]) * scale,
    y:point.y + (frame.neck[1] - frame.foot[1]) * scale,
  };
}

function drawBody(ctx, frame, atlas, point, alpha) {
  const scale = HEIGHT / CELL;
  ctx.globalAlpha = alpha;
  ctx.drawImage(
    atlas,
    frame.sx, frame.sy, CELL, CELL,
    point.x - frame.foot[0] * scale,
    point.y - frame.foot[1] * scale,
    CELL * scale, CELL * scale,
  );
}

export function drawViewer(ctx, actor, point, now, assets, transitions) {
  const next = poseFor(actor, now);
  let transition = transitions.get(actor.id);
  if (!transition) {
    transition = { from:next, to:next, start:now };
    transitions.set(actor.id, transition);
  } else if (transition.to !== next) {
    transition = { from:transition.to, to:next, start:now };
    transitions.set(actor.id, transition);
  }

  const blend = Math.max(0, Math.min(1, (now - transition.start) / 0.16));
  const from = FRAMES[transition.from] || FRAMES.idle;
  const to = FRAMES[transition.to] || FRAMES.idle;
  ctx.save();
  if (blend < 1 && from !== to) drawBody(ctx, from, assets.bodyAtlas, point, 1 - blend);
  drawBody(ctx, to, assets.bodyAtlas, point, from === to ? 1 : blend);
  ctx.globalAlpha = 1;

  // The profile portrait is the head. One photo is drawn across pose blends,
  // with frame-specific neck anchors keeping it attached to the body.
  const a = neckAt(from, point), b = neckAt(to, point);
  const nx = a.x * (1 - blend) + b.x * blend;
  const ny = a.y * (1 - blend) + b.y * blend;
  const radius = 18;
  const headX = nx;
  const headY = ny - radius + 4;
  ctx.save();
  ctx.beginPath();
  ctx.arc(headX, headY, radius, 0, Math.PI * 2);
  ctx.clip();
  if (assets.portrait) ctx.drawImage(assets.portrait, headX - radius, headY - radius, radius * 2, radius * 2);
  else ctx.drawImage(assets.fallback, 122, 100, 95, 110, headX - radius, headY - radius, radius * 2, radius * 2);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = '#ffd94e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(headX, headY, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

export const VIEWER_FRAME_METADATA = Object.freeze({
  cellPx:[627,627],
  renderHeightPx:HEIGHT,
  transparentBackground:true,
  states:Object.freeze(Object.fromEntries(Object.entries(FRAMES).map(([state, frame]) => [state, Object.freeze({
    sourcePx:Object.freeze([frame.sx, frame.sy, CELL, CELL]),
    footAnchorPx:frame.foot,
    neckAnchorPx:frame.neck,
  })]))),
});
