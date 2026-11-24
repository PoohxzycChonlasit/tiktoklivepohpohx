/** Local, presentation-only layers for the East Lower + DJ proof. */
export const SEMANTIC_PROOF_08 = Object.freeze({
  mission: '04F-SEMANTIC-LAYER-AND-DJ-PROOF-08',
  referenceFrame: Object.freeze({ width: 941, height: 1672 }),
  eastLower: Object.freeze({
    id: 'east-lower-balcony',
    oldRailBase: Object.freeze([[690, 441.94], [941, 491.94]]),
    deckFrame: Object.freeze({ x: 676, y: 374, width: 265, height: 150 }),
    wallClip: Object.freeze([[676, 312], [941, 365], [941, 437], [690, 387], [676, 384]]),
    actorIds: Object.freeze([8, 12]),
    correctedAnchorX: 24,
    fixedWorldY: Object.freeze([19, 22]),
    order: Object.freeze(['rear-wall-windows', 'deck-and-fascia', 'building-side-trim', 'fixed-guests', 'single-foreground-rail']),
  }),
  dj: Object.freeze({
    actorId: 4,
    footWorld: Object.freeze({ x: 21, y: 21 }),
    boothDepth: Object.freeze({ mixer: 501, front: 542 }),
    order: Object.freeze(['rear-stage-background', 'stage-floor', 'mixer-equipment', 'fixed-dj-actor', 'console-front']),
    phases: Object.freeze([
      Object.freeze({ id: 'neutral', frame: 'neutral', duration: 1.3 }),
      Object.freeze({ id: 'mixer-hand', frame: 'mixerHand', duration: 1.1 }),
      Object.freeze({ id: 'adjust-controls', frame: 'adjustControls', duration: 1.5 }),
      Object.freeze({ id: 'audience-gesture', frame: 'audienceGesture', duration: 0.7 }),
      Object.freeze({ id: 'return-neutral', frame: 'neutral', duration: 0.6 }),
    ]),
    transitionSeconds: 0.14,
    renderHeightPx: 100,
    // Alpha bounds are measured from the source files; each frame is fitted to
    // the same visible height and its lowest opaque row is pinned to the floor.
    frames: Object.freeze({
      neutral: Object.freeze({ file: 'npc-04-idle.png', source: 'approved npc-04 idle', alphaBounds: Object.freeze([113, 35, 399, 875]) }),
      mixerHand: Object.freeze({ file: 'dj-mixer-hand.png', alphaBounds: Object.freeze([233, 58, 743, 1655]) }),
      adjustControls: Object.freeze({ file: 'dj-adjust-controls.png', alphaBounds: Object.freeze([169, 53, 761, 1652]) }),
      audienceGesture: Object.freeze({ file: 'dj-audience-gesture.png', alphaBounds: Object.freeze([78, 55, 747, 1654]) }),
    }),
  }),
});

const path = (ctx, points) => {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
};

/** Replace the flattened target wall area with a clipped, named wall layer. */
export function drawEastLowerWall(ctx, image) {
  const polygon = SEMANTIC_PROOF_08.eastLower.wallClip;
  ctx.save();
  path(ctx, polygon);
  ctx.clip();
  ctx.fillStyle = '#210d36';
  ctx.fillRect(676, 300, 265, 140);
  // Flip the source panel so its architectural perspective follows the east wing.
  ctx.translate(1631, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(image, 0, 0, image.naturalWidth, image.naturalHeight, 690, 292, 251, 165);
  ctx.restore();
}

export function drawEastLowerDeckLayer(ctx, image) {
  const { x, y, width, height } = SEMANTIC_PROOF_08.eastLower.deckFrame;
  ctx.drawImage(image, x, y, width, height);
}

export function drawEastLowerFrontRail08(ctx, image) {
  // This transparent SVG keeps its local target viewBox; draw it at that
  // registered source-space box instead of stretching it over the full scene.
  ctx.drawImage(image, 676, 420, 270, 100);
}

/** Keep the original approved side speaker art outside the rebuilt DJ booth. */
export function drawOriginalRightSpeaker(ctx, architectureImage) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(574, 421); ctx.lineTo(614, 421); ctx.lineTo(630, 438);
  ctx.lineTo(630, 499); ctx.lineTo(610, 507); ctx.lineTo(574, 500);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(architectureImage, 0, 0, 941, 1672);
  ctx.restore();
}

/** Select a deterministic DJ performance pose; this never changes world state. */
export function sampleDjPerformance(sceneTime, definition = SEMANTIC_PROOF_08.dj) {
  if (!Number.isFinite(sceneTime) || sceneTime < 0) throw new RangeError('DJ scene time must be a non-negative finite number.');
  const phases = definition.phases;
  const cycleDuration = phases.reduce((total, phase) => total + phase.duration, 0);
  const cycleTime = sceneTime % cycleDuration;
  let elapsed = 0;
  let index = 0;
  for (; index < phases.length - 1; index += 1) {
    if (cycleTime < elapsed + phases[index].duration) break;
    elapsed += phases[index].duration;
  }
  const phase = phases[index];
  const phaseTime = cycleTime - elapsed;
  const transition = Math.min(definition.transitionSeconds, phase.duration * 0.35);
  const blend = phaseTime < transition ? smooth(phaseTime / transition) : 1;
  const previous = phases[(index + phases.length - 1) % phases.length];
  return Object.freeze({
    state: phase.id,
    frame: phase.frame,
    from: phaseTime < transition ? previous.frame : phase.frame,
    to: phase.frame,
    blend,
    phaseTime,
    cycleDuration,
  });
}

const smooth = value => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

/** Full-body authored pose frames share one visible-height and foot baseline. */
export function drawDjPerformance(ctx, images, foot, sceneTime, scaleFactor = 1, definition = SEMANTIC_PROOF_08.dj) {
  const pose = sampleDjPerformance(sceneTime, definition);
  drawFrame(ctx, images[pose.from], definition.frames[pose.from].alphaBounds, foot, definition.renderHeightPx * scaleFactor, pose.from === pose.to ? 1 : 1 - pose.blend);
  if (pose.from !== pose.to && pose.blend > 0) drawFrame(ctx, images[pose.to], definition.frames[pose.to].alphaBounds, foot, definition.renderHeightPx * scaleFactor, pose.blend);
  return pose;
}

function drawFrame(ctx, image, bounds, foot, visibleHeightPx, alpha) {
  if (!image || !Number.isFinite(image.naturalWidth) || image.naturalWidth <= 0 || alpha <= 0) return;
  const [left, top, right, bottom] = bounds;
  const sourceWidth = image.naturalWidth;
  const sourceHeight = image.naturalHeight;
  const fit = visibleHeightPx / (bottom - top);
  const drawX = foot.x - ((left + right) / 2) * fit;
  const drawY = foot.y - bottom * fit;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.drawImage(image, drawX, drawY, sourceWidth * fit, sourceHeight * fit);
  ctx.restore();
}

export function drawDjMixerDeck(ctx, image) {
  ctx.drawImage(image, 0, 0, 941, 1672);
}

export function drawDjConsoleFront(ctx, image) {
  ctx.drawImage(image, 0, 0, 941, 1672);
}

export function drawSemanticLayerAndDjBase(ctx, assets, { scaleX = 1, scaleY = 1 } = {}) {
  if (![scaleX, scaleY].every(value => Number.isFinite(value) && value > 0)) throw new RangeError('Reference scales must be positive.');
  ctx.save();
  ctx.scale(scaleX, scaleY);
  drawEastLowerWall(ctx, assets.eastLowerBackwall);
  drawEastLowerDeckLayer(ctx, assets.eastLowerDeck);
  ctx.drawImage(assets.eastLowerTrim, 0, 0, 941, 1672);
  // The source console is replaced by a purpose-drawn stage floor and booth.
  ctx.drawImage(assets.djStageFloor, 0, 0, 941, 1672);
  drawOriginalRightSpeaker(ctx, assets.architecture);
  ctx.restore();
}
