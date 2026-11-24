// One humanoid pivot set. Idle and dance write rotations only, so limbs stay parented.

function setRot(pivot, x, y, z) {
  pivot.rotation.set(x, y, z);
}

export function poseIdle(time, rig) {
  const breath = Math.sin(time * 1.5);
  const sway = Math.sin(time * 0.8);
  setRot(rig.hip, 0, sway * 0.04, breath * 0.018);
  setRot(rig.chest, breath * 0.035, 0, 0);
  setRot(rig.head, 0, sway * 0.1, breath * -0.02);
  setRot(rig.shoulderL, 0.16, 0, -0.24);
  setRot(rig.elbowL, -0.48, 0, 0);
  setRot(rig.wristL, 0.1, 0, 0);
  setRot(rig.shoulderR, 0.16, 0, 0.24);
  setRot(rig.elbowR, -0.48, 0, 0);
  setRot(rig.wristR, 0.1, 0, 0);
  setRot(rig.thighL, 0, 0, 0);
  setRot(rig.kneeL, 0, 0, 0);
  setRot(rig.ankleL, 0, 0, 0);
  setRot(rig.thighR, 0, 0, 0);
  setRot(rig.kneeR, 0, 0, 0);
  setRot(rig.ankleR, 0, 0, 0);
}

export function poseDance(time, rig) {
  const w = Math.sin(time * 2.3);
  setRot(rig.hip, 0, 0.2 + w * 0.08, 0.04);
  setRot(rig.chest, 0.06, -0.16, w * 0.05);
  setRot(rig.head, 0.04, -0.12, -0.14);
  setRot(rig.shoulderL, 1.12, 0, -0.78);
  setRot(rig.elbowL, -1.2, 0, 0);
  setRot(rig.wristL, 0.25, 0, 0);
  setRot(rig.shoulderR, 0.92 + w * 0.1, 0, 0.7);
  setRot(rig.elbowR, -1.05, 0, 0);
  setRot(rig.wristR, 0.2, 0, 0);
  setRot(rig.thighL, 0.04, 0, 0);
  setRot(rig.kneeL, 0, 0, 0);
  setRot(rig.ankleL, 0, 0, 0);
  setRot(rig.thighR, -0.48, 0, 0);
  setRot(rig.kneeR, 1.05, 0, 0);
  setRot(rig.ankleR, -0.35, 0, 0);
}

export function applyPose(mode, time, rig) {
  if (mode === "dance") poseDance(time, rig);
  else poseIdle(time, rig);
}
