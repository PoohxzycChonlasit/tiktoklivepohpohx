const VIEWER_COLORS = Object.freeze([
  Object.freeze({ primary:'#54eaff', glow:'rgba(84,234,255,.28)' }),
  Object.freeze({ primary:'#ffd45a', glow:'rgba(255,212,90,.28)' }),
  Object.freeze({ primary:'#ff75e8', glow:'rgba(255,117,232,.28)' }),
  Object.freeze({ primary:'#a9ff78', glow:'rgba(169,255,120,.28)' }),
]);

function hashIdentity(value){
  let hash=2166136261;
  for(const char of value){hash^=char.charCodeAt(0);hash=Math.imul(hash,16777619);}
  return hash>>>0;
}

/** Resolve only a live viewer identity on a viewer-eligible physical slot. */
export function resolveViewerMarker(actor,viewerActorIds,viewerProfiles=null){
  if(!actor||!Array.isArray(viewerActorIds)||!Number.isInteger(actor.id)||!viewerActorIds.includes(actor.id))return null;
  const providerUserId=typeof actor.identityKey==='string'&&actor.identityKey.startsWith('id:')
    ?actor.identityKey.slice(3):'';
  const displayName=typeof actor.user==='string'?actor.user.trim():String(actor.user?.displayName||'').trim();
  if(!providerUserId||!displayName||actor.identityKey!==`id:${providerUserId}`)return null;
  if(Array.isArray(viewerProfiles)){
    const profile=viewerProfiles.find(viewer=>viewer.providerUserId===providerUserId);
    if(!profile||profile.displayName!==displayName)return null;
  }
  const ordinal=/^mock:viewer:([a-z0-9_-]+)$/i.exec(providerUserId)?.[1]?.toUpperCase()||'VIEWER';
  const palette=VIEWER_COLORS[hashIdentity(providerUserId)%VIEWER_COLORS.length];
  return Object.freeze({actorId:actor.id,providerUserId,displayName,shortId:ordinal,color:palette.primary,glow:palette.glow});
}

/** Map a point through the renderer's active world/camera/canvas transform. */
export function transformViewerMarkerPoint(point,transform){
  if(!point||!transform)throw new TypeError('Viewer marker projection requires a point and active canvas transform.');
  const {a=1,b=0,c=0,d=1,e=0,f=0}=transform;
  return Object.freeze({x:a*point.x+c*point.y+e,y:b*point.x+d*point.y+f});
}

/** Keep the compact two-viewer nameplates apart on narrow broadcast canvases. */
export function viewerNameplateOffsetCss(identity,viewportWidthCss){
  if(!identity||viewportWidthCss>420)return 0;
  if(identity.shortId==='B')return 18;
  if(identity.shortId==='A'||identity.shortId==='C')return -18;
  return 0;
}

/** Resolve feedback only while the Director is actually playing a mock Solo Dance gift. */
export function resolveViewerGiftCue(directorState,actor,viewerIdentity){
  const action=directorState?.current,sceneTime=directorState?.sceneTime;
  if(!action||action.source!=='gift'||action.type!=='solo'||action.demo!==true
    ||!Number.isFinite(sceneTime)||!Number.isFinite(action.startedAt)||!Number.isFinite(action.endsAt)
    ||typeof action.eventId!=='string'||!action.eventId
    ||sceneTime<action.startedAt||sceneTime>=action.endsAt)return null;
  if(!actor||!viewerIdentity||!Number.isInteger(actor.id)||viewerIdentity.actorId!==actor.id
    ||action.actors?.[0]!==actor.id||action.who!==viewerIdentity.displayName
    ||!viewerIdentity.providerUserId||actor.identityKey!==`id:${viewerIdentity.providerUserId}`
    ||action.viewerIdentityKey!==actor.identityKey
    ||!(actor.specialUntil>sceneTime))return null;
  return Object.freeze({actorId:actor.id,providerUserId:viewerIdentity.providerUserId,displayName:viewerIdentity.displayName,
    eventId:action.eventId,label:'GIFT · Solo Dance',source:'director-current',startedAt:action.startedAt,endsAt:action.endsAt});
}

function canvasMetrics(canvas){
  const bounds=canvas.getBoundingClientRect();
  return {scaleX:canvas.width/Math.max(1,bounds.width),scaleY:canvas.height/Math.max(1,bounds.height)};
}

function pixelPoint(ctx,point){return transformViewerMarkerPoint(point,ctx.getTransform());}

function drawBadgeShape(ctx,x,y,width,height,color,glow){
  const radius=height/2;
  ctx.save();
  ctx.shadowColor=glow;ctx.shadowBlur=5;
  ctx.beginPath();ctx.roundRect(x,y,width,height,radius);
  ctx.fillStyle='rgba(17,9,31,.92)';ctx.fill();ctx.shadowBlur=0;
  ctx.lineWidth=1.3;ctx.strokeStyle=color;ctx.stroke();
  ctx.restore();
}

/** Draw a restrained screen-size halo at the actor's projected foot anchor. */
export function drawViewerFootMarker(ctx,canvas,foot,color,glow){
  const metrics=canvasMetrics(canvas),point=pixelPoint(ctx,foot);
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  const rx=15*metrics.scaleX,ry=5.5*metrics.scaleY;
  ctx.beginPath();ctx.ellipse(point.x,point.y-2*metrics.scaleY,rx+2*metrics.scaleX,ry+1.5*metrics.scaleY,0,0,Math.PI*2);
  ctx.strokeStyle=glow;ctx.lineWidth=4*metrics.scaleX;ctx.stroke();
  ctx.beginPath();ctx.ellipse(point.x,point.y-2*metrics.scaleY,rx,ry,0,0,Math.PI*2);
  ctx.strokeStyle=color;ctx.lineWidth=1.5*metrics.scaleX;ctx.stroke();
  ctx.restore();
  return Object.freeze({x:Number(point.x.toFixed(2)),y:Number(point.y.toFixed(2)),radiusXCss:15,radiusYCss:5.5});
}

/** Draw the actor-owned nameplate above its actual circular portrait head. */
export function drawViewerNameplate(ctx,canvas,headCenter,headRadius,identity){
  const metrics=canvasMetrics(canvas);
  const anchor=pixelPoint(ctx,{x:headCenter.x,y:headCenter.y-headRadius-5});
  const name=identity.displayName.length>16?`${identity.displayName.slice(0,15)}…`:identity.displayName;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  const fontSize=10*metrics.scaleY,height=20*metrics.scaleY,pad=7*metrics.scaleX,dot=5*metrics.scaleX;
  ctx.font=`700 ${fontSize}px system-ui, sans-serif`;
  const text=`${identity.shortId} · ${name}`;
  const width=Math.min(116*metrics.scaleX,Math.max(52*metrics.scaleX,ctx.measureText(text).width+pad*2+dot+4*metrics.scaleX));
  const offset=viewerNameplateOffsetCss(identity,canvas.getBoundingClientRect().width)*metrics.scaleX;
  const x=anchor.x-width/2+offset,y=anchor.y-height;
  drawBadgeShape(ctx,x,y,width,height,identity.color,identity.glow);
  ctx.beginPath();ctx.arc(x+pad+dot/2,y+height/2,dot/2,0,Math.PI*2);ctx.fillStyle=identity.color;ctx.fill();
  ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#fff';
  const textX=x+pad+dot+4*metrics.scaleX,maxTextWidth=width-(textX-x)-pad;
  ctx.fillText(text,x+pad+dot+4*metrics.scaleX,y+height/2,maxTextWidth);
  ctx.restore();
  return Object.freeze({x:Number(x.toFixed(2)),y:Number(y.toFixed(2)),width:Number(width.toFixed(2)),height:Number(height.toFixed(2)),text});
}

/** Add one static warm halo over the viewer's existing foot marker during playback. */
export function drawViewerGiftFootHighlight(ctx,canvas,foot){
  const metrics=canvasMetrics(canvas),point=pixelPoint(ctx,foot);
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  ctx.beginPath();ctx.ellipse(point.x,point.y-2*metrics.scaleY,18*metrics.scaleX,7*metrics.scaleY,0,0,Math.PI*2);
  ctx.shadowColor='rgba(255,183,91,.42)';ctx.shadowBlur=6*metrics.scaleX;
  ctx.strokeStyle='rgba(255,211,145,.9)';ctx.lineWidth=2*metrics.scaleX;ctx.stroke();ctx.restore();
  return Object.freeze({x:Number(point.x.toFixed(2)),y:Number(point.y.toFixed(2)),radiusXCss:18,radiusYCss:7});
}

/** Place a compact, non-flashing action label just above the viewer identity plate. */
export function drawViewerGiftCue(ctx,canvas,nameplate,cue){
  if(!nameplate||!cue)return null;
  const metrics=canvasMetrics(canvas),fontSize=9*metrics.scaleY,height=18*metrics.scaleY,pad=6*metrics.scaleX;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.font=`700 ${fontSize}px system-ui, sans-serif`;
  const maxWidth=Math.min(122*metrics.scaleX,canvas.width-4*metrics.scaleX);
  const width=Math.min(maxWidth,Math.max(86*metrics.scaleX,ctx.measureText(cue.label).width+pad*2));
  const center=nameplate.x+nameplate.width/2;
  const x=Math.max(2*metrics.scaleX,Math.min(canvas.width-width-2*metrics.scaleX,center-width/2));
  const y=Math.max(2*metrics.scaleY,nameplate.y-height-2*metrics.scaleY);
  drawBadgeShape(ctx,x,y,width,height,'#ffd18a','rgba(255,183,91,.34)');
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff4df';ctx.fillText(cue.label,x+width/2,y+height/2,width-pad*2);
  ctx.restore();
  return Object.freeze({x:Number(x.toFixed(2)),y:Number(y.toFixed(2)),width:Number(width.toFixed(2)),height:Number(height.toFixed(2)),text:cue.label});
}
