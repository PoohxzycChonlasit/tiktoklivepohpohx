// Coordinates are pixels in the original asset; foot and neck anchors follow each pose.
export const FRAMES = Object.freeze({
  idle:Object.freeze({sheet:'bodies',sx:0,sy:0,w:362,h:724,scale:96/362,foot:[173,630],neck:[174,214]}),
  walkA:Object.freeze({sheet:'bodies',sx:362,sy:0,w:362,h:724,scale:96/362,foot:[173,630],neck:[164,224]}),
  walkB:Object.freeze({sheet:'bodies',sx:724,sy:0,w:362,h:724,scale:96/362,foot:[173,630],neck:[170,220]}),
  bar:Object.freeze({sheet:'bodies',sx:1810,sy:0,w:362,h:724,scale:96/362,foot:[173,630],neck:[181,215]}),
  sofa:Object.freeze({sheet:'bodies',sx:1448,sy:0,w:362,h:724,scale:96/362,foot:[276,550],hip:[145,470],neck:[113,304]}),
});

export function poseFor(actor,time){
  if(actor.action?.objectId==='vip-sofa' && actor.action?.state==='sitting') return 'sofa';
  if(actor.action?.state==='navigating') return Math.floor(time*4)%2 ? 'walkA':'walkB';
  if(actor.action?.state==='interacting') return 'bar';
  return 'idle';
}
function bodyAnchor(frame){return frame.hip || frame.foot;}
function neckPoint(frame,point){
  const anchor=bodyAnchor(frame);
  return {x:point.x+(frame.neck[0]-anchor[0])*frame.scale,y:point.y+(frame.neck[1]-anchor[1])*frame.scale};
}
function body(ctx,frame,image,x,y,alpha){
  const anchor=bodyAnchor(frame);
  ctx.globalAlpha=alpha;
  ctx.drawImage(image,frame.sx,frame.sy,frame.w,frame.h,x-anchor[0]*frame.scale,y-anchor[1]*frame.scale,frame.w*frame.scale,frame.h*frame.scale);
}
// The transition cache contains only animation presentation, never actor movement or action state.
export function drawViewer(ctx, actor, point, now, assets, transitions, sofaPoint=point){
  const next=poseFor(actor,now);let tr=transitions.get(actor.id);
  if(!tr){tr={from:next,to:next,start:now};transitions.set(actor.id,tr);}
  if(tr.to!==next){tr={from:tr.to,to:next,start:now};transitions.set(actor.id,tr);}
  const blend=Math.max(0,Math.min(1,(now-tr.start)/.12)), a=FRAMES[tr.from], b=FRAMES[tr.to];
  const pointFor=frame=>frame===FRAMES.sofa?sofaPoint:point;
  const fromPoint=pointFor(a),toPoint=pointFor(b);
  ctx.save();
  if(blend<1 && a!==b)body(ctx,a,assets[a.sheet],fromPoint.x,fromPoint.y,1-blend);
  body(ctx,b,assets[b.sheet],toPoint.x,toPoint.y,a===b ? 1 : blend);
  ctx.globalAlpha=1;
  const na=neckPoint(a,fromPoint),nb=neckPoint(b,toPoint),nx=na.x*(1-blend)+nb.x*blend,ny=na.y*(1-blend)+nb.y*blend;
  const radius=16,headY=ny-radius+3;
  ctx.beginPath();ctx.arc(nx,headY,radius,0,Math.PI*2);ctx.fillStyle='#23102e';ctx.fill();ctx.clip();
  if(assets.portrait) ctx.drawImage(assets.portrait,nx-radius,headY-radius,radius*2,radius*2);
  else ctx.drawImage(assets.fallback,122,100,95,110,nx-radius,headY-radius,radius*2,radius*2);
  ctx.restore();ctx.save();ctx.strokeStyle='#f7b2ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(nx,headY,radius,0,Math.PI*2);ctx.stroke();ctx.restore();
}
