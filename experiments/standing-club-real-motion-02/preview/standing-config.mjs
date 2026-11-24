import { LIVING_CLUB_ACTORS, LIVING_CLUB_ACTIVITIES } from '../../full-environment-asset-rebuild-01/autonomy-config.mjs';
import { project } from '../../full-2d-isometric-club-01/scene-geometry.mjs';

const freezeTable = table => Object.freeze({
  ...table,
  world:Object.freeze({ ...table.world }),
  approaches:Object.freeze(table.approaches.map(point => Object.freeze({ ...point }))),
  collision:Object.freeze({ ...table.collision }),
});

/** New-scene cocktail furniture. These are standing social anchors, not seats. */
export const STANDING_TABLES = Object.freeze([
  freezeTable({
    id:'round-neon', variant:'round', world:{ x:3, y:6 }, interaction:{ x:3, y:5 },
    approaches:[{ x:2, y:6 },{ x:4, y:6 },{ x:3, y:5 },{ x:3, y:7 }],
    collision:{ kind:'cell', x:3, y:6 }, renderHeight:92,
  }),
  freezeTable({
    id:'hex-purple', variant:'hex', world:{ x:4, y:10 }, interaction:{ x:4, y:9 },
    approaches:[{ x:3, y:10 },{ x:5, y:10 },{ x:4, y:9 },{ x:4, y:11 }],
    collision:{ kind:'cell', x:4, y:10 }, renderHeight:92,
  }),
  freezeTable({
    id:'square-crystal', variant:'square', world:{ x:8, y:12 }, interaction:{ x:8, y:11 },
    approaches:[{ x:7, y:12 },{ x:9, y:12 },{ x:8, y:11 },{ x:8, y:13 }],
    collision:{ kind:'cell', x:8, y:12 }, renderHeight:92,
  }),
]);

const TABLE_ACTIVITIES = Object.freeze(STANDING_TABLES.map(table => Object.freeze({
  id:`table-${table.id}-social`, kind:'dance', target:table.interaction,
  durationSeconds:Object.freeze([3, 5]), cooldownSeconds:Object.freeze([5, 8]),
})));
const CROSSING_ACTIVITIES = Object.freeze([
  Object.freeze({ id:'cross-east-west', kind:'dance', target:Object.freeze({ x:12,y:8 }), durationSeconds:Object.freeze([3,4]), cooldownSeconds:Object.freeze([5,7]) }),
  Object.freeze({ id:'cross-west-east', kind:'dance', target:Object.freeze({ x:8,y:8 }), durationSeconds:Object.freeze([3,4]), cooldownSeconds:Object.freeze([5,7]) }),
]);

/**
 * Builds scene-local navigation from the registered standing bar and table
 * footprints. The old seating experiment remains available to older previews;
 * this config never registers its seat object or seated activities.
 */
export function createStandingClubConfig(bar) {
  const source = bar.directorLayout;
  const blocked = new Map(source.blocked.map(point => [`${point.x},${point.y}`, { ...point }]));
  for (let x = 0; x < source.width; x += 1) for (let y = 0; y < source.height; y += 1) {
    const screen = project(x, y);
    if (screen.x < 205 || screen.x > 1000 || screen.y < 690 || screen.y > 1390) blocked.set(`${x},${y}`, { x, y });
  }
  for (const table of STANDING_TABLES) blocked.set(`${table.collision.x},${table.collision.y}`, { ...table.collision });

  const danceActivities = LIVING_CLUB_ACTIVITIES.filter(activity => activity.kind === 'dance');
  const activities = Object.freeze([...danceActivities, ...TABLE_ACTIVITIES, ...CROSSING_ACTIVITIES]);
  const tableActivityIds = TABLE_ACTIVITIES.map(activity => activity.id);
  const actors = Object.freeze(LIVING_CLUB_ACTORS.map(actor => {
    const activityIds = actor.activityIds.filter(id => id !== 'vip-sofa').concat(tableActivityIds);
    if (actor.id === 1) activityIds.unshift('cross-east-west');
    if (actor.id === 2) activityIds.unshift('cross-west-east');
    return Object.freeze({
      ...actor,
      start:Object.freeze(actor.id === 1 ? { x:8,y:8 } : actor.id === 2 ? { x:12,y:8 } : actor.id === 5 ? { x:15,y:11 } : { ...actor.start }),
      activityIds:Object.freeze(activityIds),
    });
  }));

  return Object.freeze({
    layout:Object.freeze({ ...source, blocked:Object.freeze([...blocked.values()].map(Object.freeze)) }),
    actors,
    activities,
    speed:2.55,
    minimumSpacing:0.25,
    actorContact:'soft',
    idleSeconds:Object.freeze([0.8, 1.8]),
    collision:Object.freeze({ basisX:Object.freeze([47,23.5]), basisY:Object.freeze([-47,23.5]), halfWidth:24, top:72, bottom:6 }),
    viewerCollision:Object.freeze({ halfWidth:25, top:76, bottom:6 }),
  });
}
