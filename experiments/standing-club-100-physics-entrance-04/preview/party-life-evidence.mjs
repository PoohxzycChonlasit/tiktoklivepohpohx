import { idlePose } from '../../standing-club-real-motion-02/preview/motion-library.mjs';

const sheet=(width,height,title,subtitle)=>{
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d',{alpha:false});
  const background=ctx.createLinearGradient(0,0,width,height);background.addColorStop(0,'#120a23');background.addColorStop(.55,'#28103e');background.addColorStop(1,'#0b1028');
  ctx.fillStyle=background;ctx.fillRect(0,0,width,height);
  ctx.fillStyle='#fff3ff';ctx.font='700 29px system-ui';ctx.fillText(title,28,38);
  ctx.fillStyle='#d9c0ef';ctx.font='15px system-ui';ctx.fillText(subtitle,30,60);
  return {canvas,ctx};
};

export function buildAppearanceContactSheet({looks,rig,partsById,drawRig}){
  const columns=4,cellWidth=360,cellHeight=368,header=72;
  const {canvas,ctx}=sheet(columns*cellWidth,header+3*cellHeight,'NO CHILL CLUB · 12 CORE LOOKS','Transparent articulated costume layers over the five existing original character designs');
  looks.forEach((look,index)=>{
    const column=index%columns,row=Math.floor(index/columns),x=column*cellWidth,y=header+row*cellHeight;
    ctx.fillStyle=(row+column)%2?'#211032':'#190d2a';ctx.fillRect(x+7,y+7,cellWidth-14,cellHeight-14);
    const glow=ctx.createRadialGradient(x+180,y+202,8,x+180,y+202,150);glow.addColorStop(0,`${look.colors[2]}33`);glow.addColorStop(1,'#140c2400');ctx.fillStyle=glow;ctx.fillRect(x+8,y+8,cellWidth-16,cellHeight-16);
    ctx.save();ctx.strokeStyle='#ad56d888';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+25,y+315);ctx.lineTo(x+335,y+315);ctx.stroke();ctx.restore();
    drawRig(ctx,rig,{x:x+180,y:y+318},idlePose(),{scaleFactor:1.72,appearanceParts:partsById.get(look.id)});
    ctx.fillStyle='#ffe26e';ctx.font='700 18px system-ui';ctx.fillText(`${String(index+1).padStart(2,'0')} · ${look.label}`,x+20,y+344);
    ctx.fillStyle='#d5b5ea';ctx.font='13px system-ui';ctx.fillText(look.category.toUpperCase(),x+22,y+365);
  });
  return canvas;
}

export function buildDanceAnimationContactSheet({dances,rigs,looks,partsById,samplePose,drawRig,danceBpm}){
  const columns=4,cellWidth=450,cellHeight=268,header=72;
  const rows=Math.ceil(dances.length/columns);
  const {canvas,ctx}=sheet(columns*cellWidth,header+rows*cellHeight,'NO CHILL CLUB · 24 DANCE PHRASES','Three sampled time points per routine; these are poses from the live interpolator, not routine-name placeholders');
  dances.forEach((dance,index)=>{
    const column=index%columns,row=Math.floor(index/columns),x=column*cellWidth,y=header+row*cellHeight;
    ctx.fillStyle=(row+column)%2?'#211032':'#190d2a';ctx.fillRect(x+6,y+6,cellWidth-12,cellHeight-12);
    const rig=rigs[(index%rigs.length)],look=looks[(index*5)%looks.length],parts=partsById.get(look.id);
    ctx.fillStyle='#ffe26e';ctx.font='700 17px system-ui';ctx.fillText(`${String(index+1).padStart(2,'0')} · ${dance.label}`,x+18,y+28);
    const duration=dance.beats*60/danceBpm;
    for(let phase=0;phase<3;phase++){
      const pose=samplePose(dance.id,duration*phase/3,0,dances);
      drawRig(ctx,rig,{x:x+76+phase*146,y:y+222},pose,{scaleFactor:.94,appearanceParts:parts});
      ctx.fillStyle='#bba7d0';ctx.font='12px system-ui';ctx.fillText(`${phase*33}%`,x+54+phase*146,y+246);
    }
  });
  return canvas;
}

export async function savePartyContactSheet(canvas,filename,sendEvidence){
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!blob)throw new Error('The contact sheet could not be encoded as PNG.');
  const result=await sendEvidence(filename,blob);
  return `Saved ${result.file} · ${result.bytes} bytes`;
}
