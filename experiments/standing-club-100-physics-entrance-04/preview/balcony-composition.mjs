const interpolate=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

function tracePolygon(ctx,vertices){
  if(!Array.isArray(vertices)||vertices.length<3)return false;
  ctx.beginPath();ctx.moveTo(vertices[0][0],vertices[0][1]);
  for(let index=1;index<vertices.length;index+=1)ctx.lineTo(vertices[index][0],vertices[index][1]);
  ctx.closePath();return true;
}

function drawDeckGrid(ctx,vertices){
  const [backLeft,backRight,frontRight,frontLeft]=vertices;
  ctx.save();ctx.lineWidth=1;ctx.strokeStyle='rgba(229,100,255,.28)';
  for(const depth of [.25,.5,.75]){
    const left=interpolate(backLeft,frontLeft,depth),right=interpolate(backRight,frontRight,depth);
    ctx.beginPath();ctx.moveTo(...left);ctx.lineTo(...right);ctx.stroke();
  }
  ctx.strokeStyle='rgba(126,79,255,.3)';
  for(const along of [.2,.4,.6,.8]){
    const rear=interpolate(backLeft,backRight,along),front=interpolate(frontLeft,frontRight,along);
    ctx.beginPath();ctx.moveTo(...rear);ctx.lineTo(...front);ctx.stroke();
  }
  ctx.restore();
}

/**
 * Paint a shallow raised floor into the existing static architecture layer.
 * The source architecture remains the authority for walls and windows; this
 * surface only fills the measured balcony walk band and leaves the rail clip
 * to the depth compositor.
 */
export function drawBalconyDeckSurfaces(ctx,surfaces,{scaleX=1,scaleY=1}={}){
  ctx.save();ctx.scale(scaleX,scaleY);
  for(const surface of surfaces){
    const vertices=surface.screenVertices;
    if(!tracePolygon(ctx,vertices))continue;
    ctx.save();ctx.clip();
    const minY=Math.min(...vertices.map(point=>point[1])),maxY=Math.max(...vertices.map(point=>point[1]));
    const material=ctx.createLinearGradient(0,minY,0,maxY);
    material.addColorStop(0,'#34105e');material.addColorStop(.52,'#48136c');material.addColorStop(1,'#2c0c50');
    ctx.fillStyle=material;ctx.fillRect(0,minY-2,941,maxY-minY+4);
    drawDeckGrid(ctx,vertices);
    const [backLeft,backRight]=vertices;
    ctx.strokeStyle='rgba(241,91,255,.5)';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.moveTo(...backLeft);ctx.lineTo(...backRight);ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/** Reconstruct the rail as a real foreground layer over guests on the deck. */
export function drawBalconyForegroundRails(ctx,surfaces){
  for(const surface of surfaces){
    const [baseLeft,baseRight]=surface.frontRailLine;
    const [topLeft,topRight]=surface.railTopLine;
    const postCount=Math.max(5,Math.round(Math.hypot(baseRight[0]-baseLeft[0],baseRight[1]-baseLeft[1])/30));
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    // Dark edge gives the thin gold rail contrast against the busy club facade.
    ctx.strokeStyle='rgba(22,7,39,.96)';ctx.lineWidth=5;
    ctx.beginPath();ctx.moveTo(...topLeft);ctx.lineTo(...topRight);ctx.moveTo(...baseLeft);ctx.lineTo(...baseRight);ctx.stroke();
    for(let index=0;index<=postCount;index+=1){
      const t=index/postCount;
      const x=baseLeft[0]+(baseRight[0]-baseLeft[0])*t;
      const y=baseLeft[1]+(baseRight[1]-baseLeft[1])*t;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-surface.railHeightPx);ctx.stroke();
    }
    ctx.shadowColor='#ffd65c';ctx.shadowBlur=5;ctx.strokeStyle='#ffcc58';ctx.lineWidth=2.8;
    ctx.beginPath();ctx.moveTo(...topLeft);ctx.lineTo(...topRight);ctx.moveTo(...baseLeft);ctx.lineTo(...baseRight);ctx.stroke();
    ctx.shadowBlur=0;ctx.strokeStyle='#fff0a1';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(...topLeft);ctx.lineTo(...topRight);ctx.stroke();
    for(let index=0;index<=postCount;index+=1){
      const t=index/postCount;
      const x=baseLeft[0]+(baseRight[0]-baseLeft[0])*t;
      const y=baseLeft[1]+(baseRight[1]-baseLeft[1])*t;
      ctx.strokeStyle=index%2===0?'#ffdc73':'#f79bff';ctx.lineWidth=1.5;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-surface.railHeightPx);ctx.stroke();
      ctx.fillStyle='#fff0a1';ctx.beginPath();ctx.arc(x,y-surface.railHeightPx,1.7,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
}

/** Owner-only geometry aid. Caller controls visibility and camera transform. */
export function drawBalconyGeometryDebug(ctx,surfaces,actors,screenFootForActor){
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.font='bold 11px system-ui';
  for(const surface of surfaces){
    ctx.globalAlpha=.32;ctx.strokeStyle='#9d7cff';ctx.lineWidth=1.5;ctx.setLineDash([5,4]);
    tracePolygon(ctx,surface.artScreenVertices);ctx.stroke();
    ctx.globalAlpha=.62;ctx.strokeStyle='#48e8ff';ctx.lineWidth=2;ctx.setLineDash([]);
    tracePolygon(ctx,surface.screenVertices);ctx.stroke();
    ctx.globalAlpha=.92;ctx.strokeStyle='#8cff70';ctx.lineWidth=2;ctx.setLineDash([7,4]);
    tracePolygon(ctx,surface.usableScreenVertices);ctx.stroke();
    ctx.globalAlpha=.94;ctx.strokeStyle='#ff51d5';ctx.lineWidth=3;ctx.setLineDash([]);
    tracePolygon(ctx,surface.railScreenVertices);ctx.stroke();
    ctx.strokeStyle='#ffe86b';ctx.lineWidth=2;ctx.beginPath();
    ctx.moveTo(...surface.frontRailLine[0]);ctx.lineTo(...surface.frontRailLine[1]);ctx.stroke();
    ctx.strokeStyle='#ff9cf0';ctx.lineWidth=2;ctx.beginPath();
    ctx.moveTo(...surface.railTopLine[0]);ctx.lineTo(...surface.railTopLine[1]);ctx.stroke();
    const centerX=surface.usableScreenVertices.reduce((sum,p)=>sum+p[0],0)/4;
    const centerY=surface.usableScreenVertices.reduce((sum,p)=>sum+p[1],0)/4;
    ctx.globalAlpha=1;ctx.fillStyle='#fff';ctx.strokeStyle='#17051f';ctx.lineWidth=3;
    const label=`${surface.id} · elevation ${surface.elevation}`;
    ctx.strokeText(label,centerX-44,centerY);ctx.fillText(label,centerX-44,centerY);
  }
  for(const actor of actors){
    if(actor.autonomy?.role!=='balcony-guest')continue;
    const foot=screenFootForActor(actor);if(!foot)continue;
    ctx.globalAlpha=1;ctx.fillStyle='#ffe86b';ctx.strokeStyle='#190324';ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(foot.x,foot.y,5,0,Math.PI*2);ctx.fill();ctx.stroke();
    const label=`ID ${actor.id} · (${actor.position.x.toFixed(2)}, ${actor.position.y.toFixed(2)})`;
    ctx.font='bold 10px system-ui';ctx.strokeText(label,foot.x+7,foot.y-5);ctx.fillStyle='#fff';ctx.fillText(label,foot.x+7,foot.y-5);
  }
  ctx.restore();
}
