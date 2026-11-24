const pose = (torso, leftArm, rightArm, leftLeg, rightLeg, leftKnee, rightKnee, bounce = 0) => Object.freeze({
  torso, leftArm, rightArm, leftLeg, rightLeg, leftKnee, rightKnee, bounce,
});

/** Eight alternating foot-contact keys. Phase advances by Director world distance. */
export const WALK_CYCLE = Object.freeze([
  pose(-.035, .36, -.34, -.42, .23, .72, .04, 0),
  pose(-.018, .20, -.20, -.27, .16, .42, .12, 1.0),
  pose(0, .03, -.02, -.08, .08, .12, .18, 0),
  pose(.018, -.18, .19, .14, -.22, .08, .52, 1.0),
  pose(.035, -.34, .36, .24, -.43, .04, .78, 0),
  pose(.018, -.19, .21, .16, -.28, .16, .46, 1.0),
  pose(0, -.02, .03, .08, -.08, .18, .12, 0),
  pose(-.018, .19, -.18, -.22, .14, .50, .08, 1.0),
]);

const dance = (id, label, poses, beats = 8) => Object.freeze({
  id, label, bpm:120, beats,
  poses:Object.freeze(poses),
});

/** Each clip has its own ordered multi-joint phrase, not a label alias. */
export const DANCE_ROUTINES = Object.freeze([
  dance('shuffle','Side Shuffle',[
    pose(-.04,.55,-.22,-.38,.45,.36,.12),pose(.05,.18,-.52,.30,-.28,.10,.56,2),
    pose(-.02,-.48,.30,-.42,.37,.40,.08),pose(.04,-.18,.56,.32,-.32,.08,.48,2),
    pose(-.04,.55,-.22,-.38,.45,.36,.12),pose(.05,.18,-.52,.30,-.28,.10,.56,2),
  ]),
  dance('heel-toe','Heel-Toe',[
    pose(.02,.12,-.12,-.44,.31,.08,.62),pose(-.02,.28,-.28,-.22,.12,.54,.02,1),
    pose(.025,-.12,.12,.32,-.45,.60,.06),pose(-.02,-.28,.28,.12,-.22,.02,.52,1),
    pose(.02,.12,-.12,-.44,.31,.08,.62),pose(-.02,.28,-.28,-.22,.12,.54,.02,1),
  ]),
  dance('robot','Robot',[
    pose(-.12,.95,-.88,-.08,.08,.05,.05),pose(.12,.95,-.88,.08,-.08,.05,.05,3),
    pose(-.10,-.88,.98,-.08,.08,.05,.05),pose(.10,-.88,.98,.08,-.08,.05,.05,0),
    pose(-.12,.95,-.88,-.08,.08,.05,.05),pose(.12,.95,-.88,.08,-.08,.05,.05,3),
  ]),
  dance('disco-point','Disco Point',[
    pose(-.16,-1.28,.18,-.18,.12,.12,.18,1),pose(-.12,-1.28,.48,.08,-.18,.08,.14),
    pose(.16,.18,1.30,.12,-.18,.18,.10,1),pose(.12,.48,1.30,-.18,.08,.14,.08),
    pose(-.16,-1.28,.18,-.18,.12,.12,.18,1),pose(-.12,-1.28,.48,.08,-.18,.08,.14),
  ]),
  dance('funky-sidestep','Funky Side-Step',[
    pose(-.11,.50,-.45,-.55,.25,.10,.30),pose(.08,.20,-.25,.38,-.34,.35,.05,2),
    pose(.11,-.42,.52,.25,-.55,.28,.08),pose(-.08,-.25,.18,-.34,.40,.05,.32,2),
    pose(-.11,.50,-.45,-.55,.25,.10,.30),pose(.08,.20,-.25,.38,-.34,.35,.05,2),
  ]),
  dance('running-man','Running Man',[
    pose(-.06,.34,-.38,-.56,.34,.82,.10,3),pose(.06,.20,-.20,-.32,.12,.50,.10),
    pose(-.06,-.38,.34,.34,-.56,.10,.82,3),pose(.06,-.20,.20,.12,-.32,.10,.50),
    pose(-.06,.34,-.38,-.56,.34,.82,.10,3),pose(.06,.20,-.20,-.32,.12,.50,.10),
  ],8),
  dance('chicken-wing','Chicken Wing',[
    pose(-.08,.82,-.82,-.16,.16,.04,.04),pose(.08,.38,-.38,.20,-.20,.14,.14,2),
    pose(-.08,.82,-.82,.16,-.16,.04,.04),pose(.08,.38,-.38,-.20,.20,.14,.14,2),
    pose(-.08,.82,-.82,-.16,.16,.04,.04),pose(.08,.38,-.38,.20,-.20,.14,.14,2),
  ]),
  dance('spin','Playful Spin',[
    pose(-.10,.52,-.42,-.35,.32,.22,.15),pose(.12,.82,-.18,.10,-.12,.08,.16,2),
    pose(.28,.42,.72,.18,-.24,.30,.12,1),pose(-.18,-.22,.92,-.28,.12,.14,.34,3),
    pose(-.10,-.42,.52,.32,-.35,.15,.22),pose(.12,-.18,.82,-.12,.10,.16,.08,2),
    pose(-.10,.52,-.42,-.35,.32,.22,.15),pose(0,.18,-.18,0,0,0,0),
  ],12),
  dance('wave','Overhead Wave',[
    pose(-.08,-1.36,.22,-.15,.12,.06,.10),pose(-.03,-1.10,.50,.08,-.06,.10,.12,1),
    pose(.05,-.55,1.34,.12,-.14,.08,.06,1),pose(.10,.15,1.20,-.12,.08,.12,.06),
    pose(.05,.95,.85,-.14,.12,.06,.10,1),pose(-.08,-1.36,.22,-.15,.12,.06,.10),
  ]),
  dance('arm-swing','Big Arm Swing',[
    pose(-.12,-1.05,1.02,-.16,.16,.08,.08),pose(.10,-.50,.48,.24,-.24,.08,.08,2),
    pose(-.12,1.02,-1.05,.16,-.16,.08,.08),pose(.10,.48,-.50,-.24,.24,.08,.08,2),
    pose(-.12,-1.05,1.02,-.16,.16,.08,.08),pose(.10,-.50,.48,.24,-.24,.08,.08,2),
  ]),
  dance('cross-step','Cross-Step',[
    pose(-.06,.25,-.22,-.55,.14,.05,.25),pose(.08,.12,-.18,-.18,-.30,.30,.05,1),
    pose(.06,-.22,.25,.14,-.55,.25,.05),pose(-.08,-.18,.12,-.30,-.18,.05,.30,1),
    pose(-.06,.25,-.22,-.55,.14,.05,.25),pose(.08,.12,-.18,-.18,-.30,.30,.05,1),
  ]),
  dance('playful-stomp','Playful Stomp',[
    pose(.04,.62,-.58,-.12,.16,.10,.12),pose(-.10,.24,-.18,-.12,.20,.12,.18,1),
    pose(.04,-.58,.62,.16,-.12,.12,.10),pose(-.10,-.18,.24,.20,-.12,.18,.12,1),
    pose(.04,.62,-.58,-.12,.16,.10,.12),pose(-.10,.24,-.18,-.12,.20,.12,.18,1),
  ]),
]);

export const DANCE_BPM = 120;
export const WALK_STRIDE_WORLD = 0.92;

function smooth(value) { return value * value * (3 - 2 * value); }
function interpolatePose(a, b, t) {
  const eased = smooth(t);
  const result = {};
  for (const key of Object.keys(a)) result[key] = a[key] + (b[key] - a[key]) * eased;
  return result;
}

export function sampleWalkPose(phase) {
  const cycle = ((phase % 1) + 1) % 1 * WALK_CYCLE.length;
  const index = Math.floor(cycle);
  return interpolatePose(WALK_CYCLE[index], WALK_CYCLE[(index + 1) % WALK_CYCLE.length], cycle - index);
}

export function sampleDancePose(routineId, timeSeconds, phaseOffset = 0, routineSet = DANCE_ROUTINES) {
  const routine = routineSet.find(item => item.id === routineId);
  if (!routine) throw new RangeError(`Unknown dance routine: ${routineId}`);
  const duration = routine.beats * 60 / DANCE_BPM;
  const beatTime = (((timeSeconds + phaseOffset) % duration) + duration) % duration;
  const cycle = beatTime / duration * routine.poses.length;
  const index = Math.floor(cycle);
  return interpolatePose(routine.poses[index], routine.poses[(index + 1) % routine.poses.length], cycle - index);
}

export function danceSelection(actorId, timeSeconds, phaseOffset = actorId * 0.37, routineSet = DANCE_ROUTINES) {
  const clipSeconds = 8 + (actorId % 3) * 2;
  const clipEpoch = Math.floor((timeSeconds + phaseOffset) / clipSeconds);
  const index = ((actorId * 7 + clipEpoch * 5) % routineSet.length + routineSet.length) % routineSet.length;
  return { routine:routineSet[index], clipEpoch, phaseOffset };
}

export function direction8FromWorldDelta(dx, dy) {
  if (Math.hypot(dx, dy) < 1e-9) return null;
  const screenX = dx - dy;
  const screenY = dx + dy;
  return (Math.round(Math.atan2(screenY, screenX) / (Math.PI / 4)) + 8) % 8;
}

export function advanceActorMotion(cache, actorId, position, moving) {
  let state = cache.get(actorId);
  if (!state) {
    state = { previous:{ ...position }, distance:0, phase:0, direction8:0, moving:false, frames:0 };
    cache.set(actorId, state);
    return state;
  }
  const dx = position.x - state.previous.x;
  const dy = position.y - state.previous.y;
  const distance = Math.hypot(dx, dy);
  if (distance > 1e-6) {
    state.distance += distance;
    state.phase = (state.phase + distance / WALK_STRIDE_WORLD) % 1;
    state.direction8 = direction8FromWorldDelta(dx, dy) ?? state.direction8;
    state.frames += 1;
  }
  state.previous = { ...position };
  state.moving = Boolean(moving && distance > 1e-6);
  return state;
}

const NPC_MASKS = Object.freeze({
  core:[
    [[0,0],[1,0],[1,.285],[0,.285]],
    [[.31,.245],[.69,.245],[.735,.34],[.695,.54],[.64,.685],[.36,.685],[.305,.54],[.265,.34]],
  ],
  leftArm:[[[.235,.25],[.40,.27],[.425,.36],[.365,.47],[.37,.60],[.34,.665],[.275,.645],[.245,.55],[.26,.44],[.29,.36]]],
  rightArm:[[[.60,.27],[.765,.25],[.71,.36],[.74,.44],[.755,.55],[.725,.645],[.66,.665],[.63,.60],[.635,.47],[.575,.36]]],
  leftThigh:[[[.36,.60],[.51,.61],[.515,.73],[.49,.84],[.325,.84],[.325,.70]]],
  leftCalf:[[[.325,.785],[.49,.785],[.49,.99],[.275,.99],[.30,.89]]],
  rightThigh:[[[.49,.61],[.64,.60],[.675,.70],[.68,.84],[.51,.84],[.485,.73]]],
  rightCalf:[[[.51,.785],[.68,.785],[.725,.99],[.51,.99],[.51,.89]]],
});

function cutPart(source, width, height, polygons) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const context = canvas.getContext('2d');
  context.drawImage(source, 0, 0, width, height);
  context.globalCompositeOperation = 'destination-in';
  context.beginPath();
  for (const polygon of polygons) {
    polygon.forEach(([x,y], index) => index ? context.lineTo(x * width, y * height) : context.moveTo(x * width, y * height));
    context.closePath();
  }
  context.fill();
  context.globalCompositeOperation = 'source-over';
  return canvas;
}

function cutUnderlay(source,width,height,masks){
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const context=canvas.getContext('2d');context.drawImage(source,0,0,width,height);
  context.globalCompositeOperation='destination-out';context.beginPath();
  for(const polygons of Object.values(masks))for(const polygon of polygons)
    polygon.forEach(([x,y],index)=>index?context.lineTo(x*width,y*height):context.moveTo(x*width,y*height));
  context.fillStyle='#fff';context.fill();context.globalCompositeOperation='source-over';return canvas;
}

/** Geometry-only masks let additive costume layers follow the same articulated joints. */
export function createArticulatedMaskParts({ width=512,height=896,masks=NPC_MASKS } = {}) {
  return Object.fromEntries(Object.entries(masks).map(([id,polygons])=>{
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const context=canvas.getContext('2d');context.beginPath();
    for(const polygon of polygons)polygon.forEach(([x,y],index)=>index
      ?context.lineTo(x*width,y*height):context.moveTo(x*width,y*height));
    context.closePath();context.fillStyle='#fff';context.fill();return [id,canvas];
  }));
}

export function createArticulatedRig(source, { width=512, height=896, footAnchorPx={ x:256,y:875 }, neckAnchorPx={ x:256,y:220 }, renderHeightPx=100, portraitHead=false, maskPolygons=NPC_MASKS, includeUnderlay=false } = {}) {
  const parts = Object.fromEntries(Object.entries(maskPolygons).map(([id,polygons]) => [id,cutPart(source,width,height,polygons)]));
  const underlay=includeUnderlay?cutUnderlay(source,width,height,maskPolygons):null;
  return Object.freeze({ width,height,footAnchorPx:Object.freeze({ ...footAnchorPx }),neckAnchorPx:Object.freeze({ ...neckAnchorPx }),renderHeightPx,portraitHead,parts:Object.freeze(parts),underlay });
}

function drawPart(ctx, part, x, y, scale, pivot, angle, overlayPart=null, drawBase=true) {
  ctx.save();
  ctx.translate(x + pivot.x * scale, y + pivot.y * scale);
  ctx.rotate(angle);
  if(drawBase)ctx.drawImage(part, -pivot.x * scale, -pivot.y * scale, part.width * scale, part.height * scale);
  if(overlayPart){
    ctx.drawImage(overlayPart.image,(overlayPart.x-pivot.x)*scale,(overlayPart.y-pivot.y)*scale,
      overlayPart.width*scale,overlayPart.height*scale);
  }
  ctx.restore();
}

function movedPoint(point, pivot, angle) {
  const x = point.x - pivot.x, y = point.y - pivot.y;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  return { x:pivot.x + x * cos - y * sin, y:pivot.y + x * sin + y * cos };
}

export function drawArticulatedRig(ctx, rig, screenPoint, poseValue, { scaleFactor=1, flip=false, appearanceParts=null, drawBase=true } = {}) {
  const scale = rig.renderHeightPx / rig.height * scaleFactor;
  const foot = rig.footAnchorPx;
  const x = screenPoint.x - foot.x * scale;
  const y = screenPoint.y - foot.y * scale - poseValue.bounce * scale;
  const torsoPivot = { x:rig.width * .5, y:rig.height * .61 };
  const shoulders = { left:{ x:rig.width * .37,y:rig.height * .31 }, right:{ x:rig.width * .63,y:rig.height * .31 } };
  const hips = { left:{ x:rig.width * .41,y:rig.height * .65 }, right:{ x:rig.width * .59,y:rig.height * .65 } };
  ctx.save();
  if (flip) {
    ctx.translate(screenPoint.x + (foot.x - rig.width) * scale, 0);
    ctx.scale(-1,1);
    ctx.translate(-(x + rig.width * scale),0);
  }
  const knees = { left:{ x:rig.width*.41,y:rig.height*.815 }, right:{ x:rig.width*.59,y:rig.height*.815 } };
  const kneePoint = (side, hipAngle) => movedPoint(movedPoint(knees[side],hips[side],hipAngle),torsoPivot,poseValue.torso);
  if(rig.underlay)ctx.drawImage(rig.underlay,x,y,rig.width*scale,rig.height*scale);
  const leftKnee = kneePoint('left',poseValue.leftLeg), rightKnee = kneePoint('right',poseValue.rightLeg);
  drawPart(ctx,rig.parts.leftThigh,x,y,scale,hips.left,poseValue.torso + poseValue.leftLeg,appearanceParts?.leftThigh,drawBase);
  drawPart(ctx,rig.parts.rightThigh,x,y,scale,hips.right,poseValue.torso + poseValue.rightLeg,appearanceParts?.rightThigh,drawBase);
  drawPart(ctx,rig.parts.leftCalf,x,y,scale,leftKnee,poseValue.torso + poseValue.leftLeg + poseValue.leftKnee,appearanceParts?.leftCalf,drawBase);
  drawPart(ctx,rig.parts.rightCalf,x,y,scale,rightKnee,poseValue.torso + poseValue.rightLeg + poseValue.rightKnee,appearanceParts?.rightCalf,drawBase);
  drawPart(ctx,rig.parts.leftArm,x,y,scale,shoulders.left,poseValue.torso + poseValue.leftArm,appearanceParts?.leftArm,drawBase);
  drawPart(ctx,rig.parts.core,x,y,scale,torsoPivot,poseValue.torso,appearanceParts?.core,drawBase);
  drawPart(ctx,rig.parts.rightArm,x,y,scale,shoulders.right,poseValue.torso + poseValue.rightArm,appearanceParts?.rightArm,drawBase);
  ctx.restore();
  const neck = movedPoint(rig.neckAnchorPx,torsoPivot,poseValue.torso);
  return {
    neck:{ x:screenPoint.x + (flip ? -(neck.x - foot.x) : neck.x - foot.x) * scale, y:screenPoint.y + (neck.y - foot.y) * scale - poseValue.bounce * scale },
    foot:{ ...screenPoint },
    scale,
  };
}

export function drawCircularPortrait(ctx, portrait, fallback, anchor, radius=18, refScale=1, showAttachmentGuides=false) {
  const r = radius * refScale;
  ctx.save(); ctx.beginPath(); ctx.arc(anchor.x,anchor.y,r,0,Math.PI*2); ctx.clip();
  if (portrait) ctx.drawImage(portrait,anchor.x-r,anchor.y-r,r*2,r*2);
  else if (fallback) ctx.drawImage(fallback,122,100,95,110,anchor.x-r,anchor.y-r,r*2,r*2);
  ctx.restore();
  if(showAttachmentGuides){
    ctx.save();ctx.strokeStyle='#ffd94e';ctx.lineWidth=2.4*refScale;ctx.beginPath();ctx.arc(anchor.x,anchor.y,r,0,Math.PI*2);ctx.stroke();
    ctx.beginPath();ctx.moveTo(anchor.x-r*.55,anchor.y);ctx.lineTo(anchor.x+r*.55,anchor.y);
    ctx.moveTo(anchor.x,anchor.y-r*.55);ctx.lineTo(anchor.x,anchor.y+r*.55);ctx.stroke();ctx.restore();
  }
}

export function idlePose() { return pose(0,0,0,0,0,0,0,0); }
