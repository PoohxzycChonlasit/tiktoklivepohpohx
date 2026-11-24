export function attachPartyLifeControls({
  actors,looks,dances,appearanceLabel='costume looks',onApplyAppearance,onPlayDance,onStopDance,onShowcase,onCaptureLooks,onCaptureDances,
  onCaptureWalk,onCaptureSilhouettes,onCapturePortraits,root=document,
}){
  const actorSelect=root.querySelector('#party-actor');
  const lookSelect=root.querySelector('#party-look');
  const danceSelect=root.querySelector('#party-dance');
  const status=root.querySelector('#party-life-status');
  const option=(value,label)=>{const item=root.createElement('option');item.value=value;item.textContent=label;return item;};
  for(const actor of actors.filter(item=>item.role!=='security'&&item.role!=='dj'))
    actorSelect.append(option(String(actor.id),`#${actor.id} · ${actor.role}`));
  const preferred=actors.find(actor=>actor.role==='stage-audience');
  if(preferred)actorSelect.value=String(preferred.id);
  for(const item of looks)lookSelect.append(option(item.id,`${item.category} · ${item.label||item.name}`));
  for(const item of dances)danceSelect.append(option(item.id,item.label));
  const setStatus=message=>{status.textContent=message;};
  const capture=async callback=>{try{setStatus(await callback());}catch(error){setStatus(`Capture failed: ${String(error?.message||error)}`);}};
  setStatus(`${looks.length} ${appearanceLabel} and ${dances.length} animated routines ready. Select an actor to preview either.`);
  const actorId=()=>Number(actorSelect.value);
  root.querySelector('#party-apply-look').addEventListener('click',()=>{
    const look=looks.find(item=>item.id===lookSelect.value);
    setStatus(onApplyAppearance(actorId(),look.id)?`Applied ${look.label||look.name} to actor #${actorId()} (presentation only).`:'Could not apply that look.');
  });
  root.querySelector('#party-play-dance').addEventListener('click',()=>{
    const dance=dances.find(item=>item.id===danceSelect.value);
    setStatus(onPlayDance(actorId(),dance.id)?`Playing ${dance.label} on actor #${actorId()} when settled.`:'Could not start that dance.');
  });
  root.querySelector('#party-stop-dance').addEventListener('click',()=>{
    setStatus(onStopDance(actorId())?`Stopped the preview dance on actor #${actorId()}.`:'No preview dance is active for that actor.');
  });
  root.querySelector('#party-record-showcase').addEventListener('click',()=>{
    setStatus(onShowcase(actorId())?`Recording a 12-look / ${dances.length}-routine showcase.`:'Could not start the showcase.');
  });
  root.querySelector('#party-capture-looks').addEventListener('click',()=>capture(onCaptureLooks));
  root.querySelector('#party-capture-dances').addEventListener('click',()=>capture(onCaptureDances));
  root.querySelector('#party-capture-walk').addEventListener('click',()=>capture(onCaptureWalk));
  root.querySelector('#party-capture-silhouettes').addEventListener('click',()=>capture(onCaptureSilhouettes));
  root.querySelector('#party-capture-portraits').addEventListener('click',()=>capture(onCapturePortraits));
  return {setStatus,selectedActorId:actorId};
}
