import { PARTY_APPEARANCE_LOOKS, appearanceForActorId } from './party-appearance-catalog.mjs';
import { PARTY_DANCE_ROUTINES } from './party-dance-catalog.mjs';

/** Presentation-only preview selection; it never receives or mutates a Director. */
export class PartyLifeController {
  constructor({looks=PARTY_APPEARANCE_LOOKS,dances=PARTY_DANCE_ROUTINES,secondsPerDance=1.25,
    defaultAppearanceForActorId=actorId=>appearanceForActorId(actorId).id}={}){
    if(!Array.isArray(looks)||looks.length!==12)throw new RangeError('The 04F core wardrobe must contain exactly 12 looks');
    if(!Array.isArray(dances)||dances.length<24)throw new RangeError('The 04F dance library must contain at least 24 routines');
    if(!Number.isFinite(secondsPerDance)||secondsPerDance<1)throw new RangeError('Showcase clips must last at least one second');
    this.looks=looks;this.dances=dances;this.lookById=new Map(looks.map(item=>[item.id,item]));
    this.danceById=new Map(dances.map(item=>[item.id,item]));this.defaultAppearanceForActorId=defaultAppearanceForActorId;
    this.secondsPerDance=secondsPerDance;
    this.appearanceOverrides=new Map();this.danceOverrides=new Map();this.showcase=null;this.events=[];
  }

  setAppearance(actorId,lookId,sceneTime=0){
    if(!Number.isInteger(actorId)||actorId<0||!this.lookById.has(lookId))return false;
    this.appearanceOverrides.set(actorId,lookId);this.#record('appearance',actorId,lookId,sceneTime);return true;
  }

  playDance(actorId,routineId,sceneTime){
    if(!Number.isInteger(actorId)||actorId<0||!this.danceById.has(routineId)||!Number.isFinite(sceneTime))return false;
    this.danceOverrides.set(actorId,{routineId,startedAt:null,requestedAt:sceneTime});this.#record('dance-request',actorId,routineId,sceneTime);return true;
  }

  activateDance(actorId,sceneTime){
    const override=this.danceOverrides.get(actorId);
    if(!override||Number.isFinite(override.startedAt)||!Number.isFinite(sceneTime))return false;
    override.startedAt=sceneTime;this.#record('dance-start',actorId,override.routineId,sceneTime);return true;
  }

  stopDance(actorId,sceneTime=0){
    if(!this.danceOverrides.delete(actorId))return false;
    this.#record('dance-stop',actorId,null,sceneTime);return true;
  }

  startShowcase(actorId,sceneTime){
    if(!Number.isInteger(actorId)||actorId<0||!Number.isFinite(sceneTime))return false;
    this.showcase={actorId,startedAt:sceneTime,lastIndex:-1,
      previousAppearance:this.appearanceOverrides.get(actorId)||null,
      previousDance:this.danceOverrides.get(actorId)||null};
    this.#record('showcase-start',actorId,`${this.dances.length} dances`,sceneTime);this.tick(sceneTime);return true;
  }

  tick(sceneTime){
    if(!this.showcase||!Number.isFinite(sceneTime))return;
    const elapsed=Math.max(0,sceneTime-this.showcase.startedAt);
    const index=Math.floor(elapsed/this.secondsPerDance);
    if(index>=this.dances.length){
      const {actorId,previousAppearance,previousDance}=this.showcase;
      if(previousAppearance)this.appearanceOverrides.set(actorId,previousAppearance);else this.appearanceOverrides.delete(actorId);
      if(previousDance)this.danceOverrides.set(actorId,previousDance);else this.danceOverrides.delete(actorId);
      this.showcase=null;this.#record('showcase-complete',actorId,null,sceneTime);return;
    }
    if(index===this.showcase.lastIndex)return;
    const actorId=this.showcase.actorId,routine=this.dances[index];
    const stylesPerLook=Math.max(1,Math.ceil(this.dances.length/this.looks.length));
    const appearance=this.looks[Math.min(this.looks.length-1,Math.floor(index/stylesPerLook))];
    this.appearanceOverrides.set(actorId,appearance.id);
    this.danceOverrides.set(actorId,{routineId:routine.id,startedAt:null,requestedAt:sceneTime});
    this.showcase.lastIndex=index;
    this.#record('showcase-step',actorId,{index,lookId:appearance.id,routineId:routine.id},sceneTime);
  }

  appearanceFor(actorId,role){
    if(role==='security'||role==='dj')return null;
    const id=this.appearanceOverrides.get(actorId);
    return (id&&this.lookById.get(id))||this.lookById.get(this.defaultAppearanceForActorId(actorId));
  }

  danceFor(actorId){return this.danceOverrides.get(actorId)||null;}

  snapshot(){return Object.freeze({
    lookCount:this.looks.length,danceCount:this.dances.length,secondsPerShowcaseDance:this.secondsPerDance,
    appearances:Object.freeze(Object.fromEntries(this.appearanceOverrides)),
    dances:Object.freeze(Object.fromEntries([...this.danceOverrides].map(([id,value])=>[id,{...value}]))),
    showcase:this.showcase?Object.freeze({...this.showcase}):null,
    events:Object.freeze(this.events.map(event=>Object.freeze({...event}))),
  });}

  #record(type,actorId,value,time){
    this.events.push({time:Number.isFinite(time)?Number(time.toFixed(3)):null,type,actorId,value});
    if(this.events.length>256)this.events.splice(0,this.events.length-256);
  }
}
