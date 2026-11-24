const profile=(shoulder,waist,hip,armOuter,armWidth,legSpread,calfSpread)=>Object.freeze({
  shoulder,waist,hip,armOuter,armWidth,legSpread,calfSpread,
});

// Separate normalized joint masks retain a design's own outline while the
// existing pose sampler continues to drive all eight walk phases and dances.
const PROFILES=Object.freeze({
  cape:profile(.205,.145,.225,.105,.105,.155,.195),
  witch:profile(.185,.15,.255,.045,.125,.18,.22),
  banana:profile(.235,.19,.22,.105,.145,.16,.205),
  astronaut:profile(.23,.20,.22,.07,.135,.18,.22),
  disco:profile(.22,.145,.195,.06,.12,.22,.30),
  streetwear:profile(.205,.155,.205,.075,.13,.245,.27),
  gothic:profile(.19,.145,.23,.08,.12,.16,.20),
  fairy:profile(.17,.145,.195,.02,.12,.16,.19),
  mascot:profile(.255,.23,.255,.045,.16,.22,.255),
  pirate:profile(.215,.17,.235,.035,.145,.22,.24),
  masquerade:profile(.20,.15,.235,.07,.125,.16,.205),
  modern:profile(.245,.155,.21,.055,.14,.235,.275),
});

const P=(...points)=>[points];
export function customerMaskPolygons(profileId){
  const p=PROFILES[profileId];
  if(!p)throw new RangeError(`Unknown customer mask profile: ${profileId}`);
  const cx=.5;
  const core=P(
    [cx-p.shoulder,.265],[cx+p.shoulder,.265],[cx+p.shoulder*.88,.34],
    [cx+p.waist,.49],[cx+p.hip,.675],[cx+p.hip*.82,.715],
    [cx-p.hip*.82,.715],[cx-p.hip,.675],[cx-p.waist,.49],[cx-p.shoulder*.88,.34],
  );
  const leftArm=P(
    [p.armOuter,.275],[cx-p.shoulder*.48,.285],[cx-p.shoulder*.36,.34],
    [cx-p.shoulder*.43,.46],[cx-p.shoulder*.50,.59],[p.armOuter+p.armWidth*.32,.69],
    [p.armOuter,.65],[p.armOuter+p.armWidth*.18,.53],[p.armOuter+p.armWidth*.10,.42],
  );
  const rightArm=leftArm.map(polygon=>polygon.map(([x,y])=>[1-x,y]));
  const gap=p.legSpread;
  const leftThigh=P([cx-gap,.625],[cx-.015,.625],[cx-.012,.82],[cx-gap-.055,.855],[cx-gap-p.hip*.58,.835],[cx-gap-p.hip*.60,.69]);
  const rightThigh=leftThigh.map(polygon=>polygon.map(([x,y])=>[1-x,y]));
  const leftCalf=P([cx-gap-.055,.795],[cx-.012,.79],[cx-.015,.965],[cx-gap-.11,.995],[cx-gap-p.calfSpread,.985],[cx-gap-p.calfSpread*.84,.88]);
  const rightCalf=leftCalf.map(polygon=>polygon.map(([x,y])=>[1-x,y]));
  return Object.freeze({
    core:Object.freeze([Object.freeze([[0,0],[1,0],[1,.285],[0,.285]]),...core.map(polygon=>Object.freeze(polygon))]),
    leftArm:Object.freeze(leftArm.map(polygon=>Object.freeze(polygon))),
    rightArm:Object.freeze(rightArm.map(polygon=>Object.freeze(polygon))),
    leftThigh:Object.freeze(leftThigh.map(polygon=>Object.freeze(polygon))),
    rightThigh:Object.freeze(rightThigh.map(polygon=>Object.freeze(polygon))),
    leftCalf:Object.freeze(leftCalf.map(polygon=>Object.freeze(polygon))),
    rightCalf:Object.freeze(rightCalf.map(polygon=>Object.freeze(polygon))),
  });
}

export function customerDesignIndexForActorId(actorId){
  if(!Number.isInteger(actorId))throw new TypeError('Customer character assignment requires an integer actor ID.');
  return ((actorId-1)%12+12)%12;
}

export function customerCharacterForActorId(actorId,characters){
  if(!Array.isArray(characters)||characters.length!==12)throw new RangeError('Exactly twelve customer character designs are required.');
  return characters[customerDesignIndexForActorId(actorId)];
}

export const CUSTOMER_MASK_PROFILE_IDS=Object.freeze(Object.keys(PROFILES));
