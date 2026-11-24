const CAMERA_PRESETS=Object.freeze({
  'wide-club':Object.freeze({label:'Wide Club',x:.5,y:.5,zoom:1}),
  'dj-focus':Object.freeze({label:'DJ Focus',x:.5,y:.30,zoom:1.5}),
  'dance-floor':Object.freeze({label:'Dance Floor',x:.5,y:.56,zoom:1.32}),
  'balcony-focus':Object.freeze({label:'Balcony Focus',x:.5,y:.25,zoom:1}),
});
const SHOW_PHASES=Object.freeze([
  Object.freeze({id:'warm-up',label:'เริ่มงาน',colors:Object.freeze(['#f128ff','#41d9ff'])}),
  Object.freeze({id:'build',label:'เร่งจังหวะ',colors:Object.freeze(['#ff6b62','#ffe16b'])}),
  Object.freeze({id:'peak',label:'ไฮไลต์',colors:Object.freeze(['#41d9ff','#fc39ce'])}),
  Object.freeze({id:'release',label:'ผ่อนจังหวะ',colors:Object.freeze(['#9b72ff','#ffd46b'])}),
]);

const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const smoothstep=value=>value*value*(3-2*value);
const lerp=(a,b,t)=>a+(b-a)*t;
function mixHex(left,right,amount){
  const channels=[1,3,5].map(offset=>Math.round(lerp(Number.parseInt(left.slice(offset,offset+2),16),Number.parseInt(right.slice(offset,offset+2),16),amount)));
  return `#${channels.map(value=>value.toString(16).padStart(2,'0')).join('')}`;
}

/** Presentation-only clock, lighting controls, and camera transform state. */
export class PresentationController {
  constructor({width=1080,height=1920,bpm=120,clockEnabled=true,spotlightsEnabled=true,
    beatNeonEnabled=true,reducedMotion=false,lowFlash=true,cameraTransitionSeconds=.82}={}){
    if(!Number.isFinite(width)||width<=0||!Number.isFinite(height)||height<=0)throw new RangeError('Presentation viewport must be positive');
    this.width=width;this.height=height;this.bpm=clamp(Number.isFinite(bpm)?bpm:120,80,160);
    this.clockEnabled=Boolean(clockEnabled);this.spotlightsEnabled=Boolean(spotlightsEnabled);
    this.beatNeonEnabled=Boolean(beatNeonEnabled);this.reducedMotion=Boolean(reducedMotion);this.lowFlash=Boolean(lowFlash);
    this.cameraTransitionSeconds=clamp(Number.isFinite(cameraTransitionSeconds)?cameraTransitionSeconds:.82,.2,2);
    this.presentationTime=0;this.beatTime=0;this.cameraPreset='wide-club';
    this.camera={x:width*.5,y:height*.5,zoom:1};this.cameraTransition=null;
    this.events=[];this.beatCount=0;this.lastBeatIndex=0;
    this.frameState=this.#makeFrameState(0,0);
  }

  tick(deltaSeconds){
    const delta=Number.isFinite(deltaSeconds)?clamp(deltaSeconds,0,.25):0;
    this.presentationTime+=delta;
    if(this.clockEnabled)this.beatTime+=delta;
    if(this.cameraTransition){
      const transition=this.cameraTransition;transition.elapsed=Math.min(transition.duration,transition.elapsed+delta);
      const amount=smoothstep(transition.duration?transition.elapsed/transition.duration:1);
      this.camera={x:lerp(transition.from.x,transition.to.x,amount),y:lerp(transition.from.y,transition.to.y,amount),zoom:lerp(transition.from.zoom,transition.to.zoom,amount)};
      if(transition.elapsed>=transition.duration){this.camera={...transition.to};this.cameraTransition=null;}
    }
    const beatPosition=this.beatTime*this.bpm/60,beatIndex=Math.floor(beatPosition+1e-9);
    if(this.clockEnabled&&beatIndex>this.lastBeatIndex)this.beatCount+=beatIndex-this.lastBeatIndex;
    if(this.clockEnabled)this.lastBeatIndex=beatIndex;
    const phase=this.clockEnabled?beatPosition-beatIndex:0;
    const beatAge=this.clockEnabled?phase*60/this.bpm:0;
    const beatPulse=this.clockEnabled?Math.exp(-beatAge/.15):0;
    this.frameState=this.#makeFrameState(phase,beatPulse);
    return this.frameState;
  }

  setBeatClockEnabled(enabled){
    this.clockEnabled=Boolean(enabled);this.#record('beat-clock',this.clockEnabled);
    if(!this.clockEnabled)this.lastBeatIndex=Math.floor(this.beatTime*this.bpm/60);
    return this.clockEnabled;
  }

  setSpotlightsEnabled(enabled){this.spotlightsEnabled=Boolean(enabled);this.#record('spotlights',this.spotlightsEnabled);return this.spotlightsEnabled;}
  setBeatNeonEnabled(enabled){this.beatNeonEnabled=Boolean(enabled);this.#record('beat-neon',this.beatNeonEnabled);return this.beatNeonEnabled;}
  setLowFlash(enabled){this.lowFlash=Boolean(enabled);this.#record('low-flash',this.lowFlash);return this.lowFlash;}

  setReducedMotion(enabled){
    const next=Boolean(enabled);if(next===this.reducedMotion)return this.reducedMotion;
    this.reducedMotion=next;this.#record('reduced-motion',next);
    this.#startCameraTransition(this.cameraPreset,false);
    return this.reducedMotion;
  }

  setBpm(value){
    const next=clamp(Number.isFinite(Number(value))?Number(value):this.bpm,80,160);
    this.bpm=next;this.#record('tempo-bpm',next);return next;
  }

  setCameraPreset(presetId){
    if(!Object.hasOwn(CAMERA_PRESETS,presetId))return false;
    this.cameraPreset=presetId;this.#record('camera-preset',presetId);this.#startCameraTransition(presetId,true);return true;
  }

  /** Return to the full-club composition immediately, even mid-transition. */
  returnToWide(){
    this.cameraPreset='wide-club';this.cameraTransition=null;this.camera={x:this.width*.5,y:this.height*.5,zoom:1};
    this.#record('camera-return-wide','immediate');return true;
  }

  snapshot(){
    const frame=this.frameState;
    return {presentationTimeSeconds:Number(this.presentationTime.toFixed(3)),beatTimeSeconds:Number(this.beatTime.toFixed(3)),
      beatClock:{enabled:this.clockEnabled,bpm:this.bpm,beatCount:this.beatCount,phase:Number((frame?.clock?.phase||0).toFixed(4))},
      showPhase:frame?.showPhase?{...frame.showPhase}:null,
      beams:(frame?.lighting?.beams||[]).map(beam=>({origin:{...beam.origin},target:{...beam.target},color:beam.color})),
      spotlightsEnabled:this.spotlightsEnabled,beatNeonEnabled:this.beatNeonEnabled,reducedMotion:this.reducedMotion,lowFlash:this.lowFlash,
      camera:{preset:this.cameraPreset,x:Number(this.camera.x.toFixed(2)),y:Number(this.camera.y.toFixed(2)),zoom:Number(this.camera.zoom.toFixed(4)),transitioning:Boolean(this.cameraTransition)},
      controlEvents:this.events.map(event=>({...event}))};
  }

  #startCameraTransition(presetId,record){
    const preset=CAMERA_PRESETS[presetId];
    const centerX=this.width*.5,centerY=this.height*.5,reduce=this.reducedMotion ? .22 : 1;
    const target={x:lerp(centerX,preset.x*this.width,reduce),y:lerp(centerY,preset.y*this.height,reduce),zoom:lerp(1,preset.zoom,reduce)};
    if(record)this.cameraPreset=presetId;
    const duration=presetId==='wide-club' ? .82 : (this.reducedMotion ? .55 : this.cameraTransitionSeconds);
    this.cameraTransition={from:{...this.camera},to:target,elapsed:0,duration};
  }

  #makeFrameState(phase,beatPulse){
    const sweepScale=this.reducedMotion ? .12 : 1;
    const sweepX=Math.sin(this.presentationTime*.72)*245*sweepScale;
    const sweepY=Math.sin(this.presentationTime*.43)*62*sweepScale;
    const pulseCap=this.lowFlash ? .11 : .27;
    const reactivePulse=this.clockEnabled&&this.beatNeonEnabled?beatPulse*pulseCap:0;
    const stagePulse=this.clockEnabled ? beatPulse*(this.lowFlash ? .055 : .13) : 0;
    const phasePosition=this.presentationTime/12,phaseIndex=Math.floor(phasePosition)%SHOW_PHASES.length,phaseProgress=phasePosition-Math.floor(phasePosition);
    const showPhase=SHOW_PHASES[phaseIndex],nextPhase=SHOW_PHASES[(phaseIndex+1)%SHOW_PHASES.length],colorBlend=smoothstep(phaseProgress);
    const beamColors=[mixHex(showPhase.colors[0],nextPhase.colors[0],colorBlend),mixHex(showPhase.colors[1],nextPhase.colors[1],colorBlend)];
    return {timeSeconds:this.presentationTime,clock:{enabled:this.clockEnabled,bpm:this.bpm,beatCount:this.beatCount,phase,pulse:beatPulse},
      showPhase:{id:showPhase.id,label:showPhase.label,index:phaseIndex,progress:Number(phaseProgress.toFixed(4))},
      lighting:{spotlightsEnabled:this.spotlightsEnabled,beatNeonEnabled:this.beatNeonEnabled,lowFlash:this.lowFlash,
        reducedMotion:this.reducedMotion,spotlightIntensity:.56+stagePulse,beamAlpha:this.reducedMotion ? .52 : .72,
        beatNeonPulse:reactivePulse,neonIntensity:.48+reactivePulse,
        beams:[{origin:{x:360,y:514},target:{x:540+sweepX,y:1120+sweepY},color:beamColors[0]},
          {origin:{x:720,y:514},target:{x:540-sweepX,y:1120-sweepY},color:beamColors[1]}]},
      camera:{...this.camera,preset:this.cameraPreset,transitioning:Boolean(this.cameraTransition)}};
  }

  #record(type,value){
    this.events.push({timeSeconds:Number(this.presentationTime.toFixed(3)),type,value});
    if(this.events.length>200)this.events.splice(0,this.events.length-200);
  }
}

export {CAMERA_PRESETS as PRESENTATION_CAMERA_PRESETS};
