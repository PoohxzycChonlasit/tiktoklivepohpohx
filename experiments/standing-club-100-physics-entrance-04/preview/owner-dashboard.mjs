export function ownerDashboardMode(mission){
  return mission==='04e-owner-visible-defect-recovery-02'||mission==='04e-live-light-and-camera-01'?'owner-studio':'preview';
}

/** Keep mock viewer commands available after a Director action is safely cancelled. */
export function viewerControlsEnabled(actor){
  if(actor?.lastEntranceResult?.state!=='completed')return false;
  return !['requested','navigating','waiting','interacting'].includes(actor.action?.state);
}

/** Reset presentation test controls only; WorldDirector state is deliberately untouched. */
export function resetOwnerPreview({controller,controls,root=document}){
  controller.setBeatClockEnabled(true);
  controller.setSpotlightsEnabled(true);
  controller.setBeatNeonEnabled(true);
  controller.setBpm(120);
  controller.setReducedMotion(false);
  controller.setLowFlash(true);
  controller.returnToWide();
  controls.refresh('รีเซ็ตการทดสอบแล้ว · โลกจำลองยังทำงานต่อ');
  const stage=root.querySelector('#capture-stage');
  if(stage)stage.value='reset';
  const status=root.querySelector('#owner-reset-status');
  if(status)status.textContent='รีเซ็ตแล้ว: ไฟและกล้องกลับค่าเริ่มต้น โดยไม่รีเซ็ตตัวละคร';
  return controller.snapshot();
}

const COMPARISON_PRESETS=Object.freeze({
  off:Object.freeze({label:'เอฟเฟกต์ปิด',clock:false,spotlights:false,neon:false,camera:'wide-club'}),
  clock:Object.freeze({label:'นาฬิกาจังหวะอย่างเดียว',clock:true,spotlights:false,neon:false,camera:'wide-club'}),
  spotlights:Object.freeze({label:'สปอตไลต์อย่างเดียว',clock:false,spotlights:true,neon:false,camera:'wide-club'}),
  neon:Object.freeze({label:'นีออนตามจังหวะ',clock:true,spotlights:false,neon:true,camera:'wide-club'}),
  camera:Object.freeze({label:'กล้องเคลื่อนที่อย่างเดียว',clock:false,spotlights:false,neon:false,camera:'dj-focus'}),
  all:Object.freeze({label:'เอฟเฟกต์ทั้งหมด',clock:true,spotlights:true,neon:true,camera:'wide-club'}),
});

/** Apply a visible comparison preset through the existing presentation controls only. */
export function applyOwnerComparisonPreset(id,{controller,controls,root=document}){
  const preset=COMPARISON_PRESETS[id];if(!preset)return false;
  controller.setBeatClockEnabled(preset.clock);
  controller.setSpotlightsEnabled(preset.spotlights);
  controller.setBeatNeonEnabled(preset.neon);
  if(preset.camera==='wide-club')controller.returnToWide();else controller.setCameraPreset(preset.camera);
  controls.refresh(`โหมดทดสอบ: ${preset.label}`);
  const status=root.querySelector('#owner-comparison-status');if(status)status.textContent=`กำลังแสดง: ${preset.label}`;
  return controller.snapshot();
}

export function attachOwnerDashboard({mission,controller,controls,root=document}){
  if(ownerDashboardMode(mission)!=='owner-studio')return Object.freeze({enabled:false,reset:()=>null});
  const button=root.querySelector('#owner-reset');
  const reset=()=>resetOwnerPreview({controller,controls,root});
  button?.addEventListener('click',reset);
  for(const control of root.querySelectorAll('[data-comparison-preset]'))control.addEventListener('click',()=>
    applyOwnerComparisonPreset(control.dataset.comparisonPreset,{controller,controls,root}));
  if(mission==='04e-owner-visible-defect-recovery-02')root.querySelector('#party-life-controls')?.setAttribute('hidden','');
  return Object.freeze({enabled:true,reset});
}
