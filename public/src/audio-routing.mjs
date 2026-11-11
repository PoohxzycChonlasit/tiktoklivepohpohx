/** One program output. A connected overlay plays only after its audio device is running. */
export const OVERLAY_PRESENCE_MS = 4000;

export function selectProgramOutput(overlays) {
  if (!Array.isArray(overlays)) return 'console';
  const armed = overlays.some((overlay) => overlay?.audioUnlocked === true && Number(overlay.ageMs) < OVERLAY_PRESENCE_MS);
  return armed ? 'overlay' : 'console';
}
