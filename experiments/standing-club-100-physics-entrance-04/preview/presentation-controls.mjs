export function attachPresentationControls(controller,root=document){
  const clockButton=root.querySelector('#beat-clock-toggle');
  const spotlightsButton=root.querySelector('#spotlights-toggle');
  const neonButton=root.querySelector('#beat-neon-toggle');
  const reducedMotionInput=root.querySelector('#reduced-motion');
  const lowFlashInput=root.querySelector('#low-flash');
  const tempoInput=root.querySelector('#beat-tempo');
  const tempoOutput=root.querySelector('#beat-tempo-value');
  const status=root.querySelector('#presentation-status');
  const cameraButtons=[...root.querySelectorAll('[data-camera-preset]')];
  const cameraLabels={'wide-club':'ทั้งคลับ','dj-focus':'โฟกัสดีเจ','dance-floor':'โฟกัสฟลอร์เต้น','balcony-focus':'โฟกัสชั้นลอย'};
  const render=message=>{
    const state=controller.snapshot();
    clockButton.textContent=`นาฬิกาจังหวะ: ${state.beatClock.enabled?'เปิด':'ปิด'}`;
    clockButton.setAttribute('aria-pressed',String(state.beatClock.enabled));
    spotlightsButton.textContent=`สปอตไลต์เคลื่อนที่: ${state.spotlightsEnabled?'เปิด':'ปิด'}`;
    spotlightsButton.setAttribute('aria-pressed',String(state.spotlightsEnabled));
    neonButton.textContent=`นีออนตามจังหวะ: ${state.beatNeonEnabled?'เปิด':'ปิด'}`;
    neonButton.setAttribute('aria-pressed',String(state.beatNeonEnabled));
    reducedMotionInput.checked=state.reducedMotion;lowFlashInput.checked=state.lowFlash;
    tempoInput.value=String(state.beatClock.bpm);tempoOutput.value=`${state.beatClock.bpm} BPM`;
    for(const button of cameraButtons)button.setAttribute('aria-pressed',String(button.dataset.cameraPreset===state.camera.preset));
    status.textContent=message||`${cameraLabels[state.camera.preset]} · ช่วงไฟ: ${state.showPhase?.label||'จำลอง'} · ${state.reducedMotion?'ลดการเคลื่อนไหว':'การเคลื่อนไหวปกติ'} · ${state.lowFlash?'ลดแสงวาบ':'แสงปกติ'}`;
  };
  clockButton.addEventListener('click',()=>{controller.setBeatClockEnabled(!controller.clockEnabled);render();});
  spotlightsButton.addEventListener('click',()=>{controller.setSpotlightsEnabled(!controller.spotlightsEnabled);render();});
  neonButton.addEventListener('click',()=>{controller.setBeatNeonEnabled(!controller.beatNeonEnabled);render();});
  reducedMotionInput.addEventListener('change',()=>{controller.setReducedMotion(reducedMotionInput.checked);render();});
  lowFlashInput.addEventListener('change',()=>{controller.setLowFlash(lowFlashInput.checked);render();});
  tempoInput.addEventListener('input',()=>{controller.setBpm(Number(tempoInput.value));render();});
  for(const button of cameraButtons)button.addEventListener('click',()=>{controller.setCameraPreset(button.dataset.cameraPreset);render(`${cameraLabels[button.dataset.cameraPreset]} · เปลี่ยนภาพอย่างนุ่มนวล`);});
  root.querySelector('#return-wide').addEventListener('click',()=>{controller.returnToWide();render('กลับภาพทั้งคลับทันที');});
  render('จังหวะจำลอง · ไม่มีเสียงเพลงหรือ LIVE');
  return {refresh:render};
}
