/** Pure 2D collision helpers. World positions remain owned by WorldDirector. */

const EPSILON = 1e-9;

function finitePoint(point) {
  return point && Number.isFinite(point.x) && Number.isFinite(point.y);
}

function pointBounds(point, radius = 0) {
  return {
    minX:point.x - radius, minY:point.y - radius,
    maxX:point.x + radius, maxY:point.y + radius,
  };
}

function polygonBounds(vertices) {
  const xs = vertices.map(point => point.x), ys = vertices.map(point => point.y);
  return { minX:Math.min(...xs), minY:Math.min(...ys), maxX:Math.max(...xs), maxY:Math.max(...ys) };
}

function boundsOverlap(a, b) {
  return a.minX <= b.maxX && a.maxX >= b.minX && a.minY <= b.maxY && a.maxY >= b.minY;
}

/** Small uniform-grid broadphase used for static geometry and moving actors. */
export class SpatialHash {
  #buckets = new Map();
  #entries = new Map();

  constructor(cellSize = 1) {
    if (!Number.isFinite(cellSize) || cellSize <= 0) throw new RangeError('SpatialHash cellSize must be positive');
    this.cellSize = cellSize;
  }

  #keys(bounds) {
    if (!bounds || !['minX','minY','maxX','maxY'].every(key => Number.isFinite(bounds[key]))) throw new TypeError('SpatialHash entries require finite bounds');
    const keys = [];
    const minX = Math.floor(bounds.minX / this.cellSize), maxX = Math.floor(bounds.maxX / this.cellSize);
    const minY = Math.floor(bounds.minY / this.cellSize), maxY = Math.floor(bounds.maxY / this.cellSize);
    for (let x = minX; x <= maxX; x += 1) for (let y = minY; y <= maxY; y += 1) keys.push(`${x},${y}`);
    return keys;
  }

  insert(id, value, bounds) {
    if (id == null) throw new TypeError('SpatialHash entries require an id');
    this.remove(id);
    const keys = this.#keys(bounds);
    this.#entries.set(id, { value, bounds:{ ...bounds }, keys });
    for (const key of keys) {
      let bucket = this.#buckets.get(key);
      if (!bucket) this.#buckets.set(key, bucket = new Set());
      bucket.add(id);
    }
  }

  remove(id) {
    const entry = this.#entries.get(id);
    if (!entry) return false;
    for (const key of entry.keys) {
      const bucket = this.#buckets.get(key);
      bucket?.delete(id);
      if (bucket?.size === 0) this.#buckets.delete(key);
    }
    this.#entries.delete(id);
    return true;
  }

  query(bounds) {
    const ids = new Set();
    for (const key of this.#keys(bounds)) for (const id of this.#buckets.get(key) || []) ids.add(id);
    return [...ids].map(id => this.#entries.get(id)).filter(entry => boundsOverlap(bounds, entry.bounds)).map(entry => entry.value);
  }

  get size() { return this.#entries.size; }
}

function distanceSquaredToSegment(point, start, end) {
  const dx = end.x - start.x, dy = end.y - start.y;
  const length = dx * dx + dy * dy;
  if (length <= EPSILON) return (point.x - start.x) ** 2 + (point.y - start.y) ** 2;
  const t = Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / length));
  return (point.x - (start.x + t * dx)) ** 2 + (point.y - (start.y + t * dy)) ** 2;
}

function orientation(a, b, c) {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

function onSegment(a, b, point) {
  return Math.abs(orientation(a, b, point)) <= EPSILON
    && point.x >= Math.min(a.x, b.x) - EPSILON && point.x <= Math.max(a.x, b.x) + EPSILON
    && point.y >= Math.min(a.y, b.y) - EPSILON && point.y <= Math.max(a.y, b.y) + EPSILON;
}

function segmentsIntersect(a, b, c, d) {
  const abC = orientation(a, b, c), abD = orientation(a, b, d);
  const cdA = orientation(c, d, a), cdB = orientation(c, d, b);
  if (((abC > EPSILON && abD < -EPSILON) || (abC < -EPSILON && abD > EPSILON))
    && ((cdA > EPSILON && cdB < -EPSILON) || (cdA < -EPSILON && cdB > EPSILON))) return true;
  return onSegment(a, b, c) || onSegment(a, b, d) || onSegment(c, d, a) || onSegment(c, d, b);
}

function segmentsDistanceSquared(a, b, c, d) {
  if (segmentsIntersect(a, b, c, d)) return 0;
  return Math.min(
    distanceSquaredToSegment(a, c, d), distanceSquaredToSegment(b, c, d),
    distanceSquaredToSegment(c, a, b), distanceSquaredToSegment(d, a, b),
  );
}

function pointInPolygon(point, vertices) {
  let inside = false;
  for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
    const a = vertices[j], b = vertices[i];
    if (onSegment(a, b, point)) return true;
    if ((b.y > point.y) !== (a.y > point.y)
      && point.x < ((a.x - b.x) * (point.y - b.y)) / (a.y - b.y) + b.x) inside = !inside;
  }
  return inside;
}

function shapeBounds(shape) {
  return shape.shape === 'circle'
    ? pointBounds(shape.center, shape.radius)
    : polygonBounds(shape.vertices);
}

function normalizedShape(item, ids) {
  if (!item || typeof item.id !== 'string' || !item.id || ids.has(item.id)) throw new TypeError('Collision solids need unique string ids');
  if (typeof item.category !== 'string' || !item.category) throw new TypeError(`Collision solid ${item.id} needs a category`);
  ids.add(item.id);
  if (item.shape === 'circle') {
    if (!finitePoint(item.center) || !Number.isFinite(item.radius) || item.radius <= 0) throw new TypeError(`Collision circle ${item.id} needs a finite center and positive radius`);
    const shape = Object.freeze({ id:item.id, category:item.category, shape:'circle', center:Object.freeze({ ...item.center }), radius:item.radius });
    return Object.freeze({ ...shape, bounds:Object.freeze(shapeBounds(shape)) });
  }
  if (item.shape === 'polygon') {
    if (!Array.isArray(item.vertices) || item.vertices.length < 3 || item.vertices.some(point => !finitePoint(point))) throw new TypeError(`Collision polygon ${item.id} needs at least three finite vertices`);
    const vertices = Object.freeze(item.vertices.map(point => Object.freeze({ x:point.x, y:point.y })));
    let twiceArea = 0;
    for (let index = 0; index < vertices.length; index += 1) {
      const current = vertices[index], next = vertices[(index + 1) % vertices.length];
      twiceArea += current.x * next.y - next.x * current.y;
    }
    if (Math.abs(twiceArea) <= EPSILON) throw new TypeError(`Collision polygon ${item.id} must have nonzero area`);
    const shape = Object.freeze({ id:item.id, category:item.category, shape:'polygon', vertices });
    return Object.freeze({ ...shape, bounds:Object.freeze(shapeBounds(shape)) });
  }
  throw new TypeError(`Collision solid ${item.id} must be a circle or polygon`);
}

/** Validate static geometry and build its reusable broadphase index. */
export function createWorldPhysics(layout, input) {
  if (!layout || !Number.isInteger(layout.width) || !Number.isInteger(layout.height) || layout.width <= 0 || layout.height <= 0) throw new TypeError('World physics requires positive integer layout dimensions');
  if (!input || !input.bounds || !['minX','minY','maxX','maxY'].every(key => Number.isFinite(input.bounds[key]))) throw new TypeError('World physics requires finite world bounds');
  const { minX, minY, maxX, maxY } = input.bounds;
  if (minX >= maxX || minY >= maxY) throw new RangeError('World physics bounds must have positive area');
  const actorRadius = input.actorRadius, viewerRadius = input.viewerRadius ?? actorRadius;
  if (!Number.isFinite(actorRadius) || actorRadius <= 0 || !Number.isFinite(viewerRadius) || viewerRadius <= 0) throw new RangeError('World physics actor radii must be positive');
  const hashCellSize = input.hashCellSize ?? 1;
  const solidsInput = input.solids ?? [];
  if (!Array.isArray(solidsInput)) throw new TypeError('World physics solids must be an array');
  const ids = new Set(), solids = solidsInput.map(item => normalizedShape(item, ids));
  const staticIndex = new SpatialHash(hashCellSize);
  for (const shape of solids) staticIndex.insert(shape.id, shape, shape.bounds);
  const physics = Object.freeze({
    bounds:Object.freeze({ minX, minY, maxX, maxY }), actorRadius, viewerRadius,
    hashCellSize, solids:Object.freeze(solids), staticIndex,
  });
  const blockedCells = [];
  for (let x = 0; x < layout.width; x += 1) for (let y = 0; y < layout.height; y += 1) {
    if (!sweptCircleClear(physics, { x, y }, { x, y }, actorRadius)) blockedCells.push(Object.freeze({ x, y }));
  }
  return Object.freeze({ ...physics, blockedCells:Object.freeze(blockedCells) });
}

function sweepHitsPolygon(start, end, radius, vertices) {
  if (pointInPolygon(start, vertices) || pointInPolygon(end, vertices)) return true;
  const radiusSquared = radius * radius;
  for (let index = 0; index < vertices.length; index += 1) {
    const a = vertices[index], b = vertices[(index + 1) % vertices.length];
    if (segmentsDistanceSquared(start, end, a, b) <= radiusSquared + EPSILON) return true;
  }
  return false;
}

/** Sweep a circle against a small dynamic solid set such as sliding door panels. */
export function sweptCircleClearAgainstSolids(start, end, radius, solids = []) {
  if (!finitePoint(start) || !finitePoint(end) || !Number.isFinite(radius) || radius <= 0 || !Array.isArray(solids)) return false;
  const queryBounds = {
    minX:Math.min(start.x, end.x) - radius, minY:Math.min(start.y, end.y) - radius,
    maxX:Math.max(start.x, end.x) + radius, maxY:Math.max(start.y, end.y) + radius,
  };
  for (const shape of solids) {
    const bounds = shape.bounds || shapeBounds(shape);
    if (!boundsOverlap(queryBounds,bounds)) continue;
    if (shape.shape === 'circle') {
      if (distanceSquaredToSegment(shape.center,start,end) <= (shape.radius+radius)**2+EPSILON) return false;
    } else if (shape.shape === 'polygon' && sweepHitsPolygon(start,end,radius,shape.vertices)) return false;
  }
  return true;
}

/** Build the two opposing door leaves in world space for a normalized open fraction. */
export function createSlidingDoorPanels(layout, openFraction) {
  const { center, span, thickness, slideDistance } = layout || {};
  if (!finitePoint(center) || !Number.isFinite(span) || span <= 0
    || !Number.isFinite(thickness) || thickness <= 0 || !Number.isFinite(slideDistance) || slideDistance <= 0
    || !Number.isFinite(openFraction) || openFraction < 0 || openFraction > 1) throw new TypeError('Sliding door geometry and open fraction are invalid');
  const sum = center.x + center.y, centerDifference = center.x - center.y;
  const halfT = thickness / 2, movement = slideDistance * openFraction;
  const fromDiagonal = (difference, total) => ({ x:(total+difference)/2, y:(total-difference)/2 });
  const panels = [];
  for (const side of [-1,1]) {
    const shift = side * movement;
    const inner = centerDifference + (side < 0 ? -span/2 + shift : shift);
    const outer = centerDifference + (side < 0 ? shift : span/2 + shift);
    const lower = sum-halfT, upper = sum+halfT;
    const vertices = [
      fromDiagonal(inner,lower), fromDiagonal(outer,lower),
      fromDiagonal(outer,upper), fromDiagonal(inner,upper),
    ];
    panels.push(normalizedShape({id:`${layout.id}-panel-${side<0?'left':'right'}`,category:'sliding-door-panel',shape:'polygon',vertices},new Set()));
  }
  return Object.freeze(panels);
}

/** Continuous circle sweep against the indexed static solids and world bounds. */
export function sweptCircleClear(world, start, end, radius) {
  if (!world || !finitePoint(start) || !finitePoint(end) || !Number.isFinite(radius) || radius <= 0) return false;
  const bounds = world.bounds;
  if (Math.min(start.x, end.x) - radius < bounds.minX - EPSILON
    || Math.max(start.x, end.x) + radius > bounds.maxX + EPSILON
    || Math.min(start.y, end.y) - radius < bounds.minY - EPSILON
    || Math.max(start.y, end.y) + radius > bounds.maxY + EPSILON) return false;
  const queryBounds = {
    minX:Math.min(start.x, end.x) - radius, minY:Math.min(start.y, end.y) - radius,
    maxX:Math.max(start.x, end.x) + radius, maxY:Math.max(start.y, end.y) + radius,
  };
  for (const shape of world.staticIndex.query(queryBounds)) {
    if (shape.shape === 'circle') {
      if (distanceSquaredToSegment(shape.center, start, end) <= (shape.radius + radius) ** 2 + EPSILON) return false;
    } else if (sweepHitsPolygon(start, end, radius, shape.vertices)) return false;
  }
  return true;
}

/** Swept actor-vs-actor circles; candidate actors come from the Director's spatial hash. */
export function sweptActorCirclesClear(start, end, radius, actorId, candidates, radiusFor = () => radius) {
  if (!finitePoint(start) || !finitePoint(end) || !Number.isFinite(radius) || radius <= 0) return false;
  for (const actor of candidates) {
    if (actor.id === actorId || !finitePoint(actor.position)) continue;
    const otherRadius = radiusFor(actor);
    if (Number.isFinite(otherRadius) && otherRadius > 0
      && distanceSquaredToSegment(actor.position, start, end) < (radius + otherRadius) ** 2 - EPSILON) return false;
  }
  return true;
}

export function circleBounds(point, radius) {
  if (!finitePoint(point) || !Number.isFinite(radius) || radius <= 0) throw new TypeError('Circle bounds require a finite point and positive radius');
  return pointBounds(point, radius);
}
