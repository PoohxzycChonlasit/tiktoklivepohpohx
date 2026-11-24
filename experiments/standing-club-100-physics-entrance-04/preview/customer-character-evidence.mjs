function makeSheet(width,height,title){
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle='#100819';ctx.fillRect(0,0,width,height);
  ctx.fillStyle='#ffe071';ctx.font='bold 26px system-ui';ctx.fillText(title,24,34);return {canvas,ctx};
}
function drawPortrait(ctx,portrait,drawCircularPortrait,anchor,radius){
  drawCircularPortrait(ctx,portrait,null,{x:anchor.x,y:anchor.y-16},radius,1);
}

export function buildCustomerWalkContactSheet({characters,rigs,portraits,drawRig,drawCircularPortrait,sampleWalkPose,profileHeadRadiusPx=12}){
  const cellW=210,cellH=132,titleH=48,{canvas,ctx}=makeSheet(cellW*8,titleH+cellH*12,'12 ORIGINAL CUSTOMER DESIGNS · 8 WALK PHASES · PROFILE HEAD ATTACHED');
  ctx.textBaseline='middle';
  characters.forEach((character,index)=>{
    const rowY=titleH+index*cellH,rig=rigs.get(character.id),portrait=portraits.get(character.id);
    ctx.fillStyle='#d9bfef';ctx.font='bold 13px system-ui';ctx.fillText(`${character.name} · ${character.category}`,5,rowY+12);
    for(let phase=0;phase<8;phase++){
      const x=phase*cellW;ctx.strokeStyle='#4c3159';ctx.strokeRect(x+2,rowY+23,cellW-4,cellH-26);
      ctx.fillStyle='#bba5c8';ctx.font='11px system-ui';ctx.fillText(String(phase+1).padStart(2,'0'),x+6,rowY+34);
      const foot={x:x+cellW/2,y:rowY+cellH-8};
      const anchors=drawRig(ctx,rig,foot,sampleWalkPose(phase/8),{scaleFactor:.68});
      drawPortrait(ctx,portrait,drawCircularPortrait,anchors.neck,profileHeadRadiusPx*.68);
    }
  });
  return canvas;
}

export function buildCustomerDesignContactSheet({characters,rigs,portraits,drawRig,drawCircularPortrait,idlePose,profileHeadRadiusPx=12}){
  const cellW=450,cellH=520,titleH=50,{canvas,ctx}=makeSheet(cellW*4,titleH+cellH*3,'12 ORIGINAL CUSTOMER DESIGNS · INDIVIDUAL BODY ART · CIRCULAR PROFILE HEADS');
  characters.forEach((character,index)=>{
    const column=index%4,row=Math.floor(index/4),x=column*cellW,y=titleH+row*cellH;
    ctx.strokeStyle='#674575';ctx.strokeRect(x+5,y+4,cellW-10,cellH-8);
    ctx.fillStyle='#ffe071';ctx.font='bold 20px system-ui';ctx.fillText(`${String(index+1).padStart(2,'0')} · ${character.name}`,x+18,y+28);
    ctx.fillStyle='#d5c0e3';ctx.font='15px system-ui';ctx.fillText(character.category,x+18,y+52);
    const foot={x:x+cellW/2,y:y+cellH-24};
    const anchors=drawRig(ctx,rigs.get(character.id),foot,idlePose(),{scaleFactor:3.15});
    drawPortrait(ctx,portraits.get(character.id),drawCircularPortrait,anchors.neck,profileHeadRadiusPx*3.15);
  });
  return canvas;
}

export function buildCustomerSilhouetteContactSheet({characters,bodySources}){
  const cellW=280,cellH=420,titleH=52,{canvas,ctx}=makeSheet(cellW*4,titleH+cellH*3,'12 CUSTOMER SILHOUETTES · NEUTRAL FILL · BODY HEAD-CUTOUTS');
  characters.forEach((character,index)=>{
    const x=(index%4)*cellW,y=titleH+Math.floor(index/4)*cellH,source=bodySources.get(character.id);
    ctx.strokeStyle='#674575';ctx.strokeRect(x+5,y+4,cellW-10,cellH-8);
    ctx.fillStyle='#ffe071';ctx.font='bold 17px system-ui';ctx.fillText(`${String(index+1).padStart(2,'0')} · ${character.name}`,x+14,y+25);
    const target=document.createElement('canvas');target.width=source.width;target.height=source.height;
    const targetCtx=target.getContext('2d');targetCtx.drawImage(source,0,0);targetCtx.globalCompositeOperation='source-in';targetCtx.fillStyle='#d6bfe6';targetCtx.fillRect(0,0,target.width,target.height);targetCtx.globalCompositeOperation='source-over';
    const scale=Math.min(205/source.width,300/source.height),w=source.width*scale,h=source.height*scale;
    ctx.drawImage(target,x+(cellW-w)/2,y+46+(300-h)/2,w,h);
    ctx.fillStyle='#bca7ca';ctx.font='13px system-ui';ctx.fillText(character.category,x+14,y+cellH-20);
  });
  return canvas;
}

export function buildCustomerPortraitContactSheet({characters,portraits,drawCircularPortrait}){
  const cellW=200,cellH=220,titleH=48,{canvas,ctx}=makeSheet(cellW*6,titleH+cellH*2,'12 CIRCULAR CUSTOMER PROFILE HEADS · SOURCE PORTRAIT CROPS');
  characters.forEach((character,index)=>{
    const x=(index%6)*cellW,y=titleH+Math.floor(index/6)*cellH,portrait=portraits.get(character.id),radius=64;
    ctx.strokeStyle='#674575';ctx.strokeRect(x+4,y+4,cellW-8,cellH-8);
    drawCircularPortrait(ctx,portrait,null,{x:x+cellW/2,y:y+91},radius,1);
    ctx.fillStyle='#ffe071';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.fillText(character.name,x+cellW/2,y+180);ctx.textAlign='left';
  });
  return canvas;
}

export function buildCustomerDanceContactSheet({characters,rigs,portraits,dances,drawRig,drawCircularPortrait,sampleDancePose,danceBpm,profileHeadRadiusPx=12}){
  const cellW=240,cellH=138,titleH=48,{canvas,ctx}=makeSheet(cellW*3,titleH+cellH*dances.length,'24 EXISTING DANCE ROUTINES · NEW CUSTOMER DESIGNS · ATTACHED PROFILE HEADS');
  ctx.textBaseline='middle';
  dances.forEach((routine,index)=>{
    const character=characters[index%characters.length],rig=rigs.get(character.id),portrait=portraits.get(character.id),rowY=titleH+index*cellH;
    ctx.fillStyle='#ffe071';ctx.font='bold 14px system-ui';ctx.fillText(`${String(index+1).padStart(2,'0')} · ${routine.label} · ${character.name}`,5,rowY+13);
    const duration=routine.beats*60/danceBpm;
    [0,duration*.38,duration*.72].forEach((time,poseIndex)=>{
      const x=poseIndex*cellW;ctx.strokeStyle='#4c3159';ctx.strokeRect(x+2,rowY+25,cellW-4,cellH-28);
      const foot={x:x+cellW/2,y:rowY+cellH-8};
      const anchors=drawRig(ctx,rig,foot,sampleDancePose(routine.id,time,0,dances),{scaleFactor:.68});
      drawPortrait(ctx,portrait,drawCircularPortrait,anchors.neck,profileHeadRadiusPx*.68);
    });
  });
  return canvas;
}
