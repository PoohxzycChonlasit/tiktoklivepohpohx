/** Social lounge placement. Shared zone slots, per-viewer identity, rotating wait list. */

import { bodyBox, boxesOverlap, poseAt, silhouetteBox } from './party-dancer.mjs';
import { clubPoint } from './iso-club.mjs';
import { loungeLife, pointBlocked, scaleAt } from './lounge-life.mjs';
import { lookFor } from './party-look.mjs';

export const CROWD_LIMITS = Object.freeze([5, 10, 20]);
export const DEFAULT_CROWD_LIMIT = 20;
export const PARTY_DANCER_LIMIT = DEFAULT_CROWD_LIMIT;
export const CROWD_ROTATE_SECONDS = 4;

/** Zone capacities for the full lounge. Smaller limits use a subset and rotate the rest. */
export const LOUNGE_ZONES = Object.freeze([
  Object.freeze({ id: 'dj', capacity: 2 }),
  Object.freeze({ id: 'vip', capacity: 4 }),
  Object.freeze({ id: 'bar', capacity: 4 }),
  Object.freeze({ id: 'couch', capacity: 5 }),
  Object.freeze({ id: 'front', capacity: 5 }),
]);

const LOUNGE_20 = Object.freeze([
  Object.freeze({ zone: 'dj', x: 330, y: 860, scale: 0.4 }),
  Object.freeze({ zone: 'dj', x: 750, y: 872, scale: 0.41 }),
  Object.freeze({ zone: 'vip', x: 120, y: 1004, scale: 0.48 }),
  Object.freeze({ zone: 'vip', x: 230, y: 1032, scale: 0.49 }),
  Object.freeze({ zone: 'vip', x: 340, y: 1004, scale: 0.48 }),
  Object.freeze({ zone: 'vip', x: 430, y: 1048, scale: 0.5 }),
  Object.freeze({ zone: 'bar', x: 680, y: 1004, scale: 0.48 }),
  Object.freeze({ zone: 'bar', x: 790, y: 1032, scale: 0.49 }),
  Object.freeze({ zone: 'bar', x: 900, y: 1004, scale: 0.48 }),
  Object.freeze({ zone: 'bar', x: 990, y: 1048, scale: 0.5 }),
  Object.freeze({ zone: 'couch', x: 210, y: 1220, scale: 0.54 }),
  Object.freeze({ zone: 'couch', x: 380, y: 1260, scale: 0.56 }),
  Object.freeze({ zone: 'couch', x: 540, y: 1220, scale: 0.54 }),
  Object.freeze({ zone: 'couch', x: 700, y: 1260, scale: 0.56 }),
  Object.freeze({ zone: 'couch', x: 870, y: 1220, scale: 0.54 }),
  Object.freeze({ zone: 'front', x: 140, y: 1428, scale: 0.62 }),
  Object.freeze({ zone: 'front', x: 340, y: 1472, scale: 0.64 }),
  Object.freeze({ zone: 'front', x: 540, y: 1412, scale: 0.61 }),
  Object.freeze({ zone: 'front', x: 740, y: 1472, scale: 0.64 }),
  Object.freeze({ zone: 'front', x: 940, y: 1428, scale: 0.62 }),
]);

const SLOT_PICKS = Object.freeze({
  5: Object.freeze([0, 3, 7, 12, 17]),
  10: Object.freeze([0, 1, 2, 5, 6, 9, 10, 14, 15, 17]),
});

export function normalizeCrowdLimit(value) {
  const limit = Number(value);
  return CROWD_LIMITS.includes(limit) ? limit : DEFAULT_CROWD_LIMIT;
}

export function floorSlots(limit = DEFAULT_CROWD_LIMIT) {
  const key = normalizeCrowdLimit(limit);
  const indexes = key === 20 ? LOUNGE_20.map((_, index) => index) : SLOT_PICKS[key];
  return indexes.map((index) => {
    const slot = LOUNGE_20[index];
    return { x: slot.x, y: slot.y, scale: slot.scale, zone: slot.zone, row: slot.zone };
  });
}

function rosterOf(characters) {
  return Array.isArray(characters) ? characters.filter((character) => Number.isInteger(character?.id)) : [];
}

function place(character, spotlight, time, reactIds) {
  const seed = Number.isFinite(character.seed) ? character.seed : 0;
  const pose = Number.isFinite(character.pose) ? character.pose : 0;
  const life = loungeLife(character, time, { reactIds });
  return {
    id: character.id,
    label: character.user || character.alias || 'DEMO',
    color: character.color || '#FFAA25',
    phase: seed * Math.PI * 2 + pose * 0.55,
    x: life.x,
    y: life.y,
    scale: life.scale,
    zone: life.zone,
    row: life.zone,
    state: life.state,
    facing: life.facing,
    speed: life.speed,
    poseKind: life.state,
    spotlight: Boolean(spotlight),
    look: lookFor(character),
    portrait: null,
    speechText: character.speechText || '',
    speechUntil: Number(character.speechUntil) || 0,
    speechDemo: Boolean(character.speechDemo),
  };
}

function rotatingCast(roster, hero, limit, time) {
  const others = roster.filter((character) => character !== hero).sort((left, right) => left.id - right.id);
  const seats = Math.max(0, limit - (hero ? 1 : 0));
  if (others.length <= seats) return others;
  const start = Math.floor(Math.max(0, time) / CROWD_ROTATE_SECONDS) % others.length;
  return Array.from({ length: seats }, (_, index) => others[(start + index) % others.length]);
}

const BODY_GAP = 48;

/** Nudge overlapping feet apart. Offsets stay on the walkable floor. */
function spreadCrowd(people) {
  for (let pass = 0; pass < 4; pass += 1) {
    for (let i = 0; i < people.length; i += 1) {
      for (let j = i + 1; j < people.length; j += 1) {
        const left = people[i];
        const right = people[j];
        let dx = right.x - left.x;
        let dy = right.y - left.y;
        let distance = Math.hypot(dx, dy);
        if (distance >= BODY_GAP) continue;
        if (distance < 0.5) {
          const angle = ((left.id * 47 + right.id * 13) % 360) * (Math.PI / 180);
          dx = Math.cos(angle);
          dy = Math.sin(angle);
          distance = 1;
        }
        const push = (BODY_GAP - distance) / 2;
        const ux = dx / distance;
        const uy = dy / distance;
        const leftX = left.x - ux * push;
        const leftY = left.y - uy * push;
        const rightX = right.x + ux * push;
        const rightY = right.y + uy * push;
        if (!pointBlocked(leftX, leftY)) {
          left.x = leftX;
          left.y = leftY;
          left.scale = scaleAt(leftY);
        }
        if (!pointBlocked(rightX, rightY)) {
          right.x = rightX;
          right.y = rightY;
          right.scale = scaleAt(rightY);
        }
      }
    }
  }
}

function heroSlot(slots) {
  const front = slots.filter((slot) => slot.zone === 'front');
  const pool = front.length ? front : slots;
  return pool.reduce((best, slot) => (Math.abs(slot.x - 540) < Math.abs(best.x - 540) ? slot : best));
}

/** Visible avatars for one limit. Each keeps an id-stable path. Draw order is back to front. */
export function layoutCrowd(characters, spotlightId, options = {}) {
  const limit = normalizeCrowdLimit(options.limit);
  const time = Number.isFinite(options.time) ? options.time : 0;
  const roster = rosterOf(characters);
  const hero = roster.find((character) => character.id === spotlightId) || roster[0] || null;
  const support = rotatingCast(roster, hero, limit, time);
  const reactIds = options.reactIds || [];
  const placed = support.map((character) => place(character, false, time, reactIds));
  if (hero) placed.push(place(hero, true, time, reactIds));
  spreadCrowd(placed);
  placed.sort((left, right) => left.y - right.y || left.x - right.x);
  return placed;
}

export function crowdStatus(characters, spotlightId, options = {}) {
  const roster = rosterOf(characters);
  const crowd = layoutCrowd(roster, spotlightId, options);
  const onStage = new Set(crowd.map((dancer) => dancer.id));
  const waiting = roster.filter((character) => !onStage.has(character.id));
  const zones = {};
  for (const dancer of crowd) zones[dancer.zone] = (zones[dancer.zone] || 0) + 1;
  return {
    drawn: crowd.length,
    roster: roster.length,
    waiting: waiting.length,
    limit: normalizeCrowdLimit(options.limit),
    waitingIds: waiting.map((character) => character.id),
    zones,
    crowd,
  };
}

export function crowdSilhouettes(characters, spotlightId, time, options = {}) {
  return layoutCrowd(characters, spotlightId, { ...options, time }).map((dancer) => (
    (options.box === 'body' ? bodyBox : silhouetteBox)(dancer, poseAt(time, dancer.phase))
  ));
}

export function crowdOverlaps(characters, spotlightId, time, options = {}) {
  const boxes = crowdSilhouettes(characters, spotlightId, time, options);
  const hits = [];
  for (let i = 0; i < boxes.length; i += 1) {
    for (let j = i + 1; j < boxes.length; j += 1) {
      if (boxesOverlap(boxes[i], boxes[j])) hits.push([boxes[i].id, boxes[j].id]);
    }
  }
  return hits;
}

/** Footlights in front of the front tables. They follow the same 120 BPM pulse. */
export function drawForegroundLights(ctx, time) {
  const seconds = Number.isFinite(time) ? time : 0;
  const pulse = 0.65 + Math.sin(seconds * Math.PI * 4) * 0.35;
  ctx.save();
  const floor = clubPoint(4.8, 6.2);
  ctx.fillStyle = `rgba(120, 210, 255, ${0.05 * pulse})`;
  ctx.beginPath();
  ctx.ellipse(floor.x, floor.y, 110, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(255, 150, 190, ${0.05 * pulse})`;
  ctx.beginPath();
  ctx.ellipse(floor.x - 180, floor.y + 40, 70, 16, 0, 0, Math.PI * 2);
  ctx.ellipse(floor.x + 180, floor.y + 20, 70, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
