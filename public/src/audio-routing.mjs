/** Exactly one fresh, unlocked overlay may own program audio; otherwise use the console. */
export const OVERLAY_PRESENCE_MS = 4000;

export function selectProgramOverlayId(overlays) {
  if (!Array.isArray(overlays)) return null;
  const fresh = overlays.filter((overlay) => {
    const age = Number(overlay?.ageMs);
    return Number.isFinite(age) && age >= 0 && age < OVERLAY_PRESENCE_MS;
  });
  if (fresh.length !== 1 || fresh[0].audioUnlocked !== true) return null;
  return typeof fresh[0].id === 'string' && fresh[0].id ? fresh[0].id : null;
}

export function selectProgramOutput(overlays) {
  return selectProgramOverlayId(overlays) ? 'overlay' : 'console';
}
