export function applyCameraTransform(context,camera,width,height){
  context.translate(width*.5,height*.5);
  context.scale(camera.zoom,camera.zoom);
  context.translate(-camera.x,-camera.y);
}

function rgba(hex,alpha){
  const normalized=hex.replace('#','');
  const red=Number.parseInt(normalized.slice(0,2),16),green=Number.parseInt(normalized.slice(2,4),16),blue=Number.parseInt(normalized.slice(4,6),16);
  return `rgba(${red},${green},${blue},${alpha})`;
}

/** Canvas-only concert lights. It receives presentation data, never Director state. */
export function drawConcertLighting(context,presentation){
  const lighting=presentation.lighting;
  context.save();context.globalCompositeOperation='screen';
  if(lighting.spotlightsEnabled){
    for(const beam of lighting.beams){
      const origin=beam.origin,target=beam.target;
      const spread=68+(target.y-origin.y)*.055;
      const gradient=context.createLinearGradient(origin.x,origin.y,target.x,target.y);
      gradient.addColorStop(0,rgba(beam.color,.20));
      gradient.addColorStop(.32,rgba(beam.color,.31));
      gradient.addColorStop(1,'rgba(255,255,255,0)');
      // The beat envelope changes beam energy subtly; low-flash caps the
      // envelope upstream, so this never becomes a strobe.
      context.globalAlpha=lighting.beamAlpha*lighting.spotlightIntensity;
      context.fillStyle=gradient;context.beginPath();
      context.moveTo(origin.x-11,origin.y);context.lineTo(origin.x+11,origin.y);
      context.lineTo(target.x+spread,target.y);context.lineTo(target.x-spread,target.y);context.closePath();context.fill();

      const pool=context.createRadialGradient(target.x,target.y,8,target.x,target.y,208);
      pool.addColorStop(0,rgba(beam.color,.20*lighting.spotlightIntensity));
      pool.addColorStop(.42,rgba(beam.color,.11*lighting.spotlightIntensity));
      pool.addColorStop(1,rgba(beam.color,0));
      context.globalAlpha=.92;context.fillStyle=pool;context.beginPath();
      context.ellipse(target.x,target.y,208,104,0,0,Math.PI*2);context.fill();
    }
  }

  const pulse=lighting.beatNeonEnabled?lighting.beatNeonPulse:0;
  const neonLevel=lighting.beatNeonEnabled?lighting.neonIntensity:.48;
  context.globalAlpha=.18+neonLevel*.16;context.strokeStyle='#ff42fa';context.shadowColor='#fa33ff';
  context.shadowBlur=18+neonLevel*12;context.lineWidth=3+neonLevel*2;
  context.beginPath();context.ellipse(540,245,142,31,0,0,Math.PI*2);context.stroke();context.shadowBlur=0;
  for(let side=0;side<2;side++){
    const baseX=387+side*306;
    for(let barIndex=0;barIndex<8;barIndex++){
      const movement=lighting.reducedMotion?0:Math.sin(presentation.timeSeconds*2.1+barIndex*.58+side)*.07;
      const height=14+32*(.5+.5*Math.sin(presentation.timeSeconds*1.7+barIndex*.78+side+movement));
      context.globalAlpha=.35+neonLevel*.18+pulse*.18;
      context.fillStyle=barIndex%2?'#44d9f4':'#fc45f8';context.fillRect(baseX+barIndex*9,495-height,5,height);
    }
  }
  context.restore();
}
