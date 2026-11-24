import * as THREE from "three";

// Shared curved and beveled builders. Callers share the returned geometries.
const cache = new Map();
let builds = 0;
let hits = 0;

function round(value) {
  return Math.round(value * 1e5) / 1e5;
}

function take(name, payload, build) {
  const key = name + ":" + JSON.stringify(payload);
  const found = cache.get(key);
  if (found) {
    hits += 1;
    return found;
  }
  builds += 1;
  const geo = build();
  geo.computeVertexNormals();
  cache.set(key, geo);
  return geo;
}

export function cacheStats() {
  return { geometries: cache.size, builds, hits };
}

function sitBottom(geo) {
  geo.computeBoundingBox();
  const box = geo.boundingBox;
  geo.translate(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
  return geo;
}

export function roundedRectShape(w, h, r) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  const radius = Math.min(Math.max(r, 0.0001), w / 2, h / 2);
  shape.moveTo(x + radius, y);
  shape.lineTo(x + w - radius, y);
  shape.absarc(x + w - radius, y + radius, radius, -Math.PI / 2, 0, false);
  shape.lineTo(x + w, y + h - radius);
  shape.absarc(x + w - radius, y + h - radius, radius, 0, Math.PI / 2, false);
  shape.lineTo(x + radius, y + h);
  shape.absarc(x + radius, y + h - radius, radius, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + radius);
  shape.absarc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5, false);
  return shape;
}

// Closed rounded-rectangle cross-section. Straight sides are the edges between corners.
export function roundedProfile(w, h, radius, segs) {
  const r = Math.min(Math.max(radius, 0.0001), w / 2, h / 2);
  const corners = [
    [w / 2 - r, h / 2 - r, 0, Math.PI / 2],
    [-w / 2 + r, h / 2 - r, Math.PI / 2, Math.PI],
    [-w / 2 + r, -h / 2 + r, Math.PI, Math.PI * 1.5],
    [w / 2 - r, -h / 2 + r, Math.PI * 1.5, Math.PI * 2],
  ];
  const pts = [];
  for (const [cx, cy, a0, a1] of corners) {
    for (let i = 0; i < segs; i += 1) {
      const a = a0 + (a1 - a0) * (i / segs);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  }
  return pts;
}

function extrudeOptions(depth, bevel) {
  return {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel * 0.7,
    bevelSegments: 2,
    curveSegments: 8,
    steps: 1,
  };
}

// Front panel. Shape lives in XY, thickness along Z, origin at the center.
export function beveledPanel(w, h, depth, radius, bevel) {
  const payload = [round(w), round(h), round(depth), round(radius), round(bevel)];
  return take("panel", payload, () => {
    const geo = new THREE.ExtrudeGeometry(roundedRectShape(w, h, radius), extrudeOptions(depth, bevel));
    geo.computeBoundingBox();
    const box = geo.boundingBox;
    geo.translate(-(box.min.x + box.max.x) / 2, -(box.min.y + box.max.y) / 2, -(box.min.z + box.max.z) / 2);
    return geo;
  });
}

// Footing, seat, plinth. Profile is width (X) by length (Z). Bottom sits on local y = 0.
export function beveledSlab(w, len, thick, radius, bevel) {
  const payload = [round(w), round(len), round(thick), round(radius), round(bevel)];
  return take("slab", payload, () => {
    const geo = new THREE.ExtrudeGeometry(roundedRectShape(w, len, radius), extrudeOptions(thick, bevel));
    // +Z thickness becomes +Y. Shape +Y becomes -Z, which is the forward axis.
    geo.rotateX(Math.PI / 2);
    return sitBottom(geo);
  });
}

export function jacketShell(u) {
  const payload = [round(u)];
  return take("jacket", payload, () => {
    const s = new THREE.Shape();
    const y0 = -13 * u;
    const y1 = 13 * u;
    s.moveTo(-7.6 * u, y0);
    s.quadraticCurveTo(-8.4 * u, -2 * u, -12.4 * u, 8 * u);
    s.quadraticCurveTo(-13.2 * u, 12.2 * u, -8.2 * u, y1);
    s.lineTo(8.2 * u, y1);
    s.quadraticCurveTo(13.2 * u, 12.2 * u, 12.4 * u, 8 * u);
    s.quadraticCurveTo(8.4 * u, -2 * u, 7.6 * u, y0);
    s.quadraticCurveTo(0, -15.2 * u, -7.6 * u, y0);
    const neck = new THREE.Path();
    neck.moveTo(-3.3 * u, y1 - 0.2 * u);
    neck.lineTo(0, 3.2 * u);
    neck.lineTo(3.3 * u, y1 - 0.2 * u);
    neck.lineTo(-3.3 * u, y1 - 0.2 * u);
    s.holes.push(neck);
    const geo = new THREE.ExtrudeGeometry(s, extrudeOptions(7.4 * u, 0.55 * u));
    geo.computeBoundingBox();
    const box = geo.boundingBox;
    geo.translate(-(box.min.x + box.max.x) / 2, -(box.min.y + box.max.y) / 2, -(box.min.z + box.max.z) / 2);
    return geo;
  });
}

export function shirtFront(u) {
  const payload = [round(u)];
  return take("shirt", payload, () => {
    const s = new THREE.Shape();
    s.moveTo(-3.6 * u, 1.5 * u);
    s.lineTo(0, 12.4 * u);
    s.lineTo(3.6 * u, 1.5 * u);
    s.quadraticCurveTo(0, -1.2 * u, -3.6 * u, 1.5 * u);
    const geo = new THREE.ExtrudeGeometry(s, extrudeOptions(0.8 * u, 0.12 * u));
    geo.computeBoundingBox();
    const box = geo.boundingBox;
    geo.translate(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
    return geo;
  });
}

// Silhouette revolved around Y. pairs are [radius, y].
export function turned(pairs, segments, phiLength) {
  const clean = pairs.map(([radius, y]) => [round(Math.max(radius, 0.0004)), round(y)]);
  const segs = segments || 16;
  const phi = phiLength == null ? Math.PI * 2 : phiLength;
  return take("turned", { clean, segs, phi: round(phi) }, () => {
    const points = clean.map(([radius, y]) => new THREE.Vector2(radius, y));
    return new THREE.LatheGeometry(points, segs, 0, phi);
  });
}

export function tube(points, radius, tubular, radial, closed) {
  const clean = points.map((p) => p.map(round));
  return take("tube", { clean, radius: round(radius), tubular, radial, closed: !!closed }, () => {
    const curve = new THREE.CatmullRomCurve3(
      clean.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
      !!closed,
    );
    return new THREE.TubeGeometry(curve, tubular || 24, radius, radial || 8, !!closed);
  });
}

export function curvePoints(anchors, steps) {
  const curve = new THREE.CatmullRomCurve3(anchors.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  return curve.getSpacedPoints(steps).map((p) => [p.x, p.y, p.z]);
}

function framesOf(points) {
  // Thickness starts toward local -Z, the chair front. It is carried along the
  // path so a vertical back stays a cushion instead of collapsing into a sheet.
  let normal = new THREE.Vector3(0, 0, -1);
  const frames = [];
  for (let i = 0; i < points.length; i += 1) {
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const tangent = next.clone().sub(prev);
    if (tangent.lengthSq() < 1e-10) tangent.set(0, 1, 0);
    tangent.normalize();
    normal = normal.clone().addScaledVector(tangent, -normal.dot(tangent));
    if (normal.lengthSq() < 1e-8) normal = new THREE.Vector3(1, 0, 0);
    normal.normalize();
    const across = new THREE.Vector3().crossVectors(normal, tangent).normalize();
    frames.push({ p: points[i], x: across, y: normal });
  }
  return frames;
}

// Profile [x, y] swept along a polyline. x is width, y is thickness.
export function sweep(profile, path) {
  const cleanProfile = profile.map((p) => [round(p[0]), round(p[1])]);
  const cleanPath = path.map((p) => [round(p[0]), round(p[1]), round(p[2])]);
  return take("sweep", { cleanProfile, cleanPath }, () => {
    const points = cleanPath.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    const frames = framesOf(points);
    const positions = [];
    const uvs = [];
    const indices = [];
    const count = cleanProfile.length;
    frames.forEach((frame, i) => {
      cleanProfile.forEach((xy, j) => {
        const v = frame.p.clone().addScaledVector(frame.x, xy[0]).addScaledVector(frame.y, xy[1]);
        positions.push(v.x, v.y, v.z);
        uvs.push((v.x + v.z) * 5.5, v.y * 5.5);
      });
    });
    for (let i = 0; i < frames.length - 1; i += 1) {
      for (let j = 0; j < count; j += 1) {
        const j2 = (j + 1) % count;
        const a = i * count + j;
        const b = i * count + j2;
        const c = (i + 1) * count + j2;
        const d = (i + 1) * count + j;
        indices.push(a, b, c, a, c, d);
      }
    }
    const last = (frames.length - 1) * count;
    for (let j = 1; j < count - 1; j += 1) {
      indices.push(0, j + 1, j);
      indices.push(last, last + j, last + j + 1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
  });
}

export function addMesh(parent, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x || 0, y || 0, z || 0);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
