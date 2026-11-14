/** Scene-owned lounge navigation. Positions are a pure function of identity and show time. */

import { clubBlocked, clubNodes, clubWalkBounds } from './iso-club.mjs';

export const WALK_SPEED = 88;

const NODES = clubNodes();

const LINKS = Object.freeze([
  ['entry', 'promA'], ['promA', 'promB'], ['promB', 'promC'], ['promC', 'promD'],
  ['promA', 'gateA'], ['promB', 'gateB'], ['promC', 'gateC'], ['promD', 'gateD'],
  ['gateA', 'gateB'], ['gateB', 'gateC'], ['gateC', 'gateD'],
  ['gateA', 'sofaL'], ['gateB', 'sofaA'], ['gateB', 'sofaC'], ['gateC', 'sofaB'], ['gateD', 'sofaR'],
  ['sofaL', 'sofaA'], ['sofaC', 'upC'], ['upC', 'danceL'], ['danceL', 'danceR'],
  ['gateA', 'westA'], ['westA', 'upL'], ['upL', 'vipA'], ['vipA', 'vipB'], ['vipB', 'vipC'], ['vipC', 'upC'],
  ['gateD', 'eastA'], ['eastA', 'upR'], ['upR', 'barC'], ['barC', 'barB'], ['barB', 'barA'], ['barA', 'upC'],
  ['promA', 'tableL'], ['promC', 'tableC'], ['promD', 'tableR'],
]);

/** One home per roster id. The full set is 2 DJ, 4 VIP, 4 BAR, 5 couch, 5 front. */
export const HOME_IDS = Object.freeze([
  'danceL', 'danceR',
  'upL', 'vipA', 'vipB', 'vipC',
  'barA', 'barB', 'barC', 'upR',
  'sofaL', 'sofaA', 'sofaC', 'sofaB', 'sofaR',
  'tableL', 'promA', 'tableC', 'promD', 'tableR',
]);

const GRAPH = new Map(Object.keys(NODES).map((id) => [id, []]));
for (const [left, right] of LINKS) {
  GRAPH.get(left).push(right);
  GRAPH.get(right).push(left);
}

export function scaleAt(y) {
  const t = Math.max(0, Math.min(1, (y - 760) / 720));
  return Number((0.48 + t * 0.22).toFixed(3));
}

export function pointBlocked(x, y) {
  const bounds = clubWalkBounds();
  if (x < bounds.minX || x > bounds.maxX || y < bounds.minY || y > bounds.maxY) return true;
  return clubBlocked(x, y);
}

export function segmentClear(from, to) {
  const steps = Math.max(2, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 8));
  for (let step = 0; step <= steps; step += 1) {
    const t = step / steps;
    if (pointBlocked(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t)) return false;
  }
  return true;
}

const routeCache = new Map();

function route(fromId, toId) {
  const key = `${fromId}>${toId}`;
  if (routeCache.has(key)) return routeCache.get(key);
  if (fromId === toId) {
    routeCache.set(key, [fromId]);
    return [fromId];
  }
  const queue = [fromId];
  const previous = new Map([[fromId, null]]);
  while (queue.length) {
    const current = queue.shift();
    for (const next of GRAPH.get(current)) {
      if (previous.has(next)) continue;
      previous.set(next, current);
      if (next === toId) {
        const path = [toId];
        let cursor = toId;
        while (previous.get(cursor)) {
          cursor = previous.get(cursor);
          path.push(cursor);
        }
        path.reverse();
        routeCache.set(key, path);
        return path;
      }
      queue.push(next);
    }
  }
  routeCache.set(key, [fromId]);
  return [fromId];
}

function pathPoints(ids) {
  return ids.map((id) => NODES[id]);
}

function pathLength(points) {
  let total = 0;
  for (let index = 1; index < points.length; index += 1) {
    total += Math.hypot(points[index].x - points[index - 1].x, points[index].y - points[index - 1].y);
  }
  return total;
}

function smooth(u) {
  const t = Math.max(0, Math.min(1, u));
  return t * t * (3 - 2 * t);
}

function walk(points, u) {
  const spans = [];
  let total = 0;
  for (let index = 1; index < points.length; index += 1) {
    const length = Math.hypot(points[index].x - points[index - 1].x, points[index].y - points[index - 1].y);
    spans.push(length);
    total += length;
  }
  const target = smooth(u) * total;
  let covered = 0;
  for (let index = 0; index < spans.length; index += 1) {
    const length = spans[index];
    if (covered + length >= target || index === spans.length - 1) {
      const local = length === 0 ? 0 : Math.max(0, Math.min(1, (target - covered) / length));
      const from = points[index];
      const to = points[index + 1];
      return {
        x: from.x + (to.x - from.x) * local,
        y: from.y + (to.y - from.y) * local,
        facing: Math.sign(to.x - from.x) || 1,
        zone: local < 0.5 ? from.zone : to.zone,
        length: total,
      };
    }
    covered += length;
  }
  const last = points[points.length - 1];
  return { x: last.x, y: last.y, facing: 1, zone: last.zone, length: total };
}

function atNode(id, state) {
  const node = NODES[id];
  return {
    x: node.x,
    y: node.y,
    facing: 1,
    zone: node.zone,
    state: state || node.activity,
    speed: 0,
    scale: scaleAt(node.y),
  };
}

const NEARBY = new Map();
for (const home of HOME_IDS) {
  const distance = new Map([[home, 0]]);
  const queue = [home];
  while (queue.length) {
    const current = queue.shift();
    for (const next of GRAPH.get(current)) {
      if (distance.has(next)) continue;
      distance.set(next, distance.get(current) + 1);
      queue.push(next);
    }
  }
  const near = HOME_IDS.filter((id) => {
    const hops = distance.get(id) || 0;
    return id !== home && hops >= 1 && hops <= 2;
  });
  NEARBY.set(home, near.length ? near : HOME_IDS.filter((id) => id !== home));
}

function destination(id, leg) {
  const home = HOME_IDS[id % HOME_IDS.length];
  if (leg <= 0) return home;
  const near = NEARBY.get(home);
  return near[(id + leg) % near.length];
}

function traveling(fromId, toId, u, state) {
  const points = pathPoints(route(fromId, toId));
  const step = walk(points, u);
  const duration = Math.max(0.8, step.length / WALK_SPEED);
  const t = Math.max(0, Math.min(1, u));
  const slope = 6 * t * (1 - t);
  return {
    x: step.x,
    y: step.y,
    facing: step.facing,
    zone: step.zone,
    state,
    speed: (slope * step.length) / duration,
    scale: scaleAt(step.y),
  };
}

export function entryDuration(id) {
  const points = pathPoints(route('entry', HOME_IDS[id % HOME_IDS.length]));
  return Math.max(1.4, pathLength(points) / WALK_SPEED);
}

/** Where one avatar is. The same time always returns the same place. */
export function loungeLife(character, time, options = {}) {
  const id = Math.abs(Number(character?.id) || 0) % HOME_IDS.length;
  const now = Math.max(0, Number(time) || 0);
  const home = HOME_IDS[id];
  const joined = character?.user && Number(character.lastActive) > 0;
  const sinceJoin = joined ? now - Number(character.lastActive) : Infinity;
  const arrival = entryDuration(id);
  let body;
  if (joined && sinceJoin >= 0 && sinceJoin < arrival) {
    body = traveling('entry', home, sinceJoin / arrival, 'ENTERING');
  } else {
    const elapsed = Math.max(0, now - id * 0.67);
    const hold = 3.8 + (id % 7) * 0.85;
    let cursor = 0;
    let leg = 0;
    let fromId = destination(id, 0);
    body = atNode(fromId);
    while (leg < 5000) {
      fromId = destination(id, leg);
      const toId = destination(id, leg + 1);
      const trip = Math.max(0.8, pathLength(pathPoints(route(fromId, toId))) / WALK_SPEED);
      const cycle = hold + trip;
      if (cursor + cycle > elapsed) {
        const local = elapsed - cursor;
        body = local < hold ? atNode(fromId) : traveling(fromId, toId, (local - hold) / trip, 'WALKING');
        break;
      }
      cursor += cycle;
      leg += 1;
    }
  }
  const reacting = (Number(character?.speechUntil) || 0) > now
    || (options.reactIds || []).includes(character?.id);
  if (reacting && body.state !== 'ENTERING' && body.state !== 'WALKING') {
    body = { ...body, state: 'REACTING' };
  }
  return body;
}

export function loungeEdges() {
  return LINKS.map(([left, right]) => [NODES[left], NODES[right]]);
}
