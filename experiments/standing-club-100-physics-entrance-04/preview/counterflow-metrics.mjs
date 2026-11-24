/** Detect opposing actor paths that pass close without requiring the bodies to overlap. */
export function detectCounterflowPasses(previousActors,currentActors,{maxPassingDistance=1.15,minMovement=0.02}={}){
  if(!Array.isArray(previousActors)||!Array.isArray(currentActors)||!Number.isFinite(maxPassingDistance)||maxPassingDistance<=0
    ||!Number.isFinite(minMovement)||minMovement<0)throw new TypeError('Counterflow samples and thresholds must be valid.');
  const previousById=new Map(previousActors.filter(actor=>actor&&Number.isInteger(actor.id)&&actor.world
    &&Number.isFinite(actor.world.x)&&Number.isFinite(actor.world.y)).map(actor=>[actor.id,actor]));
  const current=currentActors.filter(actor=>actor&&Number.isInteger(actor.id)&&actor.world
    &&Number.isFinite(actor.world.x)&&Number.isFinite(actor.world.y));
  const events=[];
  for(let left=0;left<current.length;left+=1){
    const a=current[left],a0=previousById.get(a.id);if(!a0)continue;
    const avx=a.world.x-a0.world.x,avy=a.world.y-a0.world.y;
    if(avx*avx+avy*avy<minMovement*minMovement)continue;
    for(let right=left+1;right<current.length;right+=1){
      const b=current[right],b0=previousById.get(b.id);if(!b0)continue;
      const bvx=b.world.x-b0.world.x,bvy=b.world.y-b0.world.y;
      if(bvx*bvx+bvy*bvy<minMovement*minMovement||avx*bvx+avy*bvy>=-1e-8)continue;
      const rx=a0.world.x-b0.world.x,ry=a0.world.y-b0.world.y;
      const relativeX=avx-bvx,relativeY=avy-bvy;
      const relativeLengthSquared=relativeX*relativeX+relativeY*relativeY;
      if(relativeLengthSquared<=1e-12)continue;
      const fraction=-(rx*relativeX+ry*relativeY)/relativeLengthSquared;
      if(fraction<=1e-5||fraction>=1-1e-5)continue;
      const closestX=rx+fraction*relativeX,closestY=ry+fraction*relativeY;
      const closestDistanceSquared=closestX*closestX+closestY*closestY;
      if(closestDistanceSquared>maxPassingDistance*maxPassingDistance)continue;
      events.push(Object.freeze({actorIds:Object.freeze([a.id,b.id]),
        identities:Object.freeze([a.identity||'npc',b.identity||'npc']),
        fraction:Number(fraction.toFixed(4)),minimumDistance:Number(Math.sqrt(closestDistanceSquared).toFixed(4)),
        from:Object.freeze([Object.freeze({...a0.world}),Object.freeze({...b0.world})]),
        to:Object.freeze([Object.freeze({...a.world}),Object.freeze({...b.world})])}));
    }
  }
  return events;
}
