import { project } from '../full-2d-isometric-club-01/scene-geometry.mjs';

export const LIVING_CLUB_ACTORS = Object.freeze([
  Object.freeze({ id:1, start:Object.freeze({x:8,y:6}), activityIds:Object.freeze(['floor-west-1','floor-west-2','floor-west-3','vip-sofa']) }),
  Object.freeze({ id:2, start:Object.freeze({x:10,y:13}), activityIds:Object.freeze(['floor-east-1','floor-east-2','floor-east-3']) }),
  Object.freeze({ id:3, start:Object.freeze({x:12,y:11}), activityIds:Object.freeze(['floor-center-1','floor-center-2','floor-center-3']) }),
  Object.freeze({ id:4, start:Object.freeze({x:6,y:12}), activityIds:Object.freeze(['floor-front-west-1','floor-front-west-2','floor-front-west-3']) }),
  Object.freeze({ id:5, start:Object.freeze({x:14,y:9}), activityIds:Object.freeze(['floor-front-east-1','floor-front-east-2','floor-front-east-3']) }),
]);

export const LIVING_CLUB_ACTIVITIES = Object.freeze([
  // Keep Maya's autonomous dance targets outside the registered VIP seat-entry corridor.
  { id:'floor-west-1', kind:'dance', target:{x:7,y:6}, durationSeconds:[7,11], cooldownSeconds:[3,6] },
  { id:'floor-west-2', kind:'dance', target:{x:5,y:10}, durationSeconds:[6,10], cooldownSeconds:[3,6] },
  { id:'floor-west-3', kind:'dance', target:{x:9,y:8}, durationSeconds:[8,12], cooldownSeconds:[3,6] },
  { id:'floor-east-1', kind:'dance', target:{x:9,y:13}, durationSeconds:[7,11], cooldownSeconds:[4,7] },
  { id:'floor-east-2', kind:'dance', target:{x:10,y:14}, durationSeconds:[6,10], cooldownSeconds:[4,7] },
  { id:'floor-east-3', kind:'dance', target:{x:11,y:14}, durationSeconds:[8,12], cooldownSeconds:[4,7] },
  { id:'floor-center-1', kind:'dance', target:{x:12,y:13}, durationSeconds:[7,11], cooldownSeconds:[3,6] },
  { id:'floor-center-2', kind:'dance', target:{x:13,y:14}, durationSeconds:[6,10], cooldownSeconds:[3,6] },
  { id:'floor-center-3', kind:'dance', target:{x:14,y:15}, durationSeconds:[8,12], cooldownSeconds:[3,6] },
  { id:'floor-front-west-1', kind:'dance', target:{x:6,y:12}, durationSeconds:[7,11], cooldownSeconds:[4,7] },
  { id:'floor-front-west-2', kind:'dance', target:{x:7,y:13}, durationSeconds:[6,10], cooldownSeconds:[4,7] },
  { id:'floor-front-west-3', kind:'dance', target:{x:8,y:14}, durationSeconds:[8,12], cooldownSeconds:[4,7] },
  { id:'floor-front-east-1', kind:'dance', target:{x:14,y:11}, durationSeconds:[7,11], cooldownSeconds:[4,7] },
  { id:'floor-front-east-2', kind:'dance', target:{x:15,y:11}, durationSeconds:[6,10], cooldownSeconds:[4,7] },
  { id:'floor-front-east-3', kind:'dance', target:{x:13,y:12}, durationSeconds:[8,12], cooldownSeconds:[4,7] },
  { id:'vip-sofa', kind:'sofa', target:{x:3,y:7}, durationSeconds:[4,6], cooldownSeconds:[8,12] },
].map(activity => Object.freeze({ ...activity, target:Object.freeze({ ...activity.target }), durationSeconds:Object.freeze([...activity.durationSeconds]), cooldownSeconds:Object.freeze([...activity.cooldownSeconds]) })));

function pointInPolygon(point, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i], b = polygon[j];
    const crosses = ((a[1] > point.y) !== (b[1] > point.y))
      && point.x < ((b[0] - a[0]) * (point.y - a[1])) / (b[1] - a[1]) + a[0];
    if (crosses) inside = !inside;
  }
  return inside;
}

/** Scene-local walkability derived from registered bar/sofa collision data and the approved floor extent. */
export function createLivingClubConfig(bar, sofa) {
  const sourceLayout = bar.directorLayout;
  const blocked = new Map(sourceLayout.blocked.map(point => [`${point.x},${point.y}`, { ...point }]));
  const sofaPolygon = sofa.collision?.polygonWorld || [];
  for (let x = 0; x < sourceLayout.width; x += 1) for (let y = 0; y < sourceLayout.height; y += 1) {
    const screen = project(x, y);
    const outsideWalkableFloor = screen.x < 220 || screen.x > 980 || screen.y < 690 || screen.y > 1370;
    const insideSofaFootprint = sofaPolygon.length && pointInPolygon({ x, y }, sofaPolygon);
    if (outsideWalkableFloor || insideSofaFootprint) blocked.set(`${x},${y}`, { x, y });
  }
  const entry = sofa.smartObject?.entryAnchor?.world || [1, 7];
  const entryKey = `${entry[0]},${entry[1]}`;
  const entryInsideSofa = sofaPolygon.length && pointInPolygon({ x:entry[0], y:entry[1] }, sofaPolygon);
  const entryInBarFootprint = sourceLayout.blocked.some(point => point.x === entry[0] && point.y === entry[1]);
  if (!entryInsideSofa && !entryInBarFootprint) blocked.delete(entryKey);
  return Object.freeze({
    layout:Object.freeze({ ...sourceLayout, blocked:Object.freeze([...blocked.values()].map(Object.freeze)) }),
    sofaLayout:Object.freeze({
      id:sofa.smartObject?.id || 'vip-sofa',
      kind:sofa.smartObject?.kind || 'seat',
      capacity:sofa.smartObject?.capacity || 1,
      seatAnchor:Object.freeze({ x:sofa.seatAnchor.world[0], y:sofa.seatAnchor.world[1] }),
      entryAnchor:Object.freeze({ x:sofa.smartObject?.entryAnchor?.world?.[0] ?? 1, y:sofa.smartObject?.entryAnchor?.world?.[1] ?? 7 }),
      approach:Object.freeze({ x:sofa.approach.world[0], y:sofa.approach.world[1] }),
      resumeAnchor:Object.freeze({
        x:sofa.smartObject?.resumeAnchor?.world?.[0] ?? 4,
        y:sofa.smartObject?.resumeAnchor?.world?.[1] ?? 10,
      }),
      autonomousResumeAnchor:Object.freeze({
        x:sofa.smartObject?.autonomousResumeAnchor?.world?.[0] ?? 6,
        y:sofa.smartObject?.autonomousResumeAnchor?.world?.[1] ?? 8,
      }),
      speed:sourceLayout.speed,
      sitSeconds:Object.freeze([...(sofa.smartObject?.sitSeconds || [4,6])]),
      standSeconds:sofa.smartObject?.standSeconds || 0.6,
      navigationTimeoutSeconds:sofa.smartObject?.navigationTimeoutSeconds || 30,
    }),
    actors:LIVING_CLUB_ACTORS,
    activities:LIVING_CLUB_ACTIVITIES,
    speed:2.4,
    minimumSpacing:1.65,
    idleSeconds:Object.freeze([1.2,2.6]),
    collision:Object.freeze({
      basisX:Object.freeze([47,23.5]),
      basisY:Object.freeze([-47,23.5]),
      halfWidth:44,
      top:96,
      bottom:8,
    }),
    viewerCollision:Object.freeze({ halfWidth:45, top:140, bottom:8 }),
  });
}
