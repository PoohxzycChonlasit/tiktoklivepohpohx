// Shared, data-only layout. The director owns all mutable state and reservation.
export const BAR_LAYOUT = Object.freeze({
  width:16, height:16, approach:Object.freeze({x:11,y:4}),
  blocked:Object.freeze([{x:12,y:3},{x:12,y:4},{x:13,y:3},{x:13,y:4}].map(Object.freeze)),
  speed:3, interactionSeconds:2,
});

export function routeToTarget(start, target, layout = BAR_LAYOUT, extraBlocked = []) {
  const blocked = new Set([...layout.blocked, ...extraBlocked].map(p => `${p.x},${p.y}`));
  const key = p => `${p.x},${p.y}`;
  const valid = p => Number.isInteger(p.x) && Number.isInteger(p.y) && p.x >= 0 && p.y >= 0 && p.x < layout.width && p.y < layout.height && !blocked.has(key(p));
  if (!valid(target) || !Number.isFinite(start.x) || !Number.isFinite(start.y)) return null;
  if (!Number.isInteger(start.x) || !Number.isInteger(start.y)) {
    // A stopped actor can resume from the middle of its last grid edge.
    if (!Number.isInteger(start.x) && !Number.isInteger(start.y)) return null;
    const ends=Number.isInteger(start.x)
      ? [{x:start.x,y:Math.floor(start.y)},{x:start.x,y:Math.ceil(start.y)}]
      : [{x:Math.floor(start.x),y:start.y},{x:Math.ceil(start.x),y:start.y}];
    // A dynamic blocker can occupy only one endpoint of the edge the actor is
    // currently traversing. Try each walkable endpoint independently so a
    // replan can turn away from the blocked side without snapping the actor.
    const paths=ends.filter(valid)
      .map(end=>({end,path:routeToTarget(end,target,layout,extraBlocked)}))
      .filter(candidate=>candidate.path)
      .sort((a,b)=>a.path.length-b.path.length
        || Math.hypot(start.x-a.end.x,start.y-a.end.y)-Math.hypot(start.x-b.end.x,start.y-b.end.y));
    return paths.length ? [{...start},...paths[0].path] : null;
  }
  if (!valid(start)) return null;
  const queue=[start], previous=new Map([[key(start),null]]);
  for(let i=0;i<queue.length;i++) {
    const p=queue[i]; if(key(p)===key(target)) {
      const path=[]; let cursor=key(p);
      while(cursor!==null){const [x,y]=cursor.split(',').map(Number);path.push({x,y});cursor=previous.get(cursor)}
      return path.reverse();
    }
    for(const [dx,dy] of [[1,0],[0,-1],[-1,0],[0,1]]) {
      const next={x:p.x+dx,y:p.y+dy}, k=key(next);
      if(valid(next)&&!previous.has(k)){previous.set(k,key(p));queue.push(next)}
    }
  }
  return null;
}

export function routeToBar(start, layout = BAR_LAYOUT) {
  return routeToTarget(start, layout.approach, layout);
}
