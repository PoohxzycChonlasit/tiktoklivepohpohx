// Edit this file to change the wide club.
// global/ is shared: colors are in theme.js, positions and counts are here.
// components/ build one part each and read these numbers. They do not own a second copy.

export const clubData = {
  halfU: 9.4,
  back: -12.6,
  front: 13.2,
  wallH: 7.8,
  story: 3.15,
  upperDeck: 5.2,
  fog: 0.0048,
  ambient: 0.48,
  hemi: 0.66,
  key: 1.2,
  exposure: 1.16,
  wing: {
    side: 5.7,
    along: -0.2,
    length: 10.6,
    thick: 2.55,
    height: 7.8,
    into: 0.82,
    open: 0.62,
  },
  dance: { u: 0.05, v: 1.15, cols: 8, rows: 8, step: 0.68 },
  stage: { u: 0, v: -6.5, width: 6.6 },
  entrance: { u: 0, v: 10.4, carpet: 3.4 },
  bar: { along: 0.2, out: 1.05, length: 6.4 },
  lounges: [
    { id: "vip-left", u: -2.7, v: 4.15, radius: 1.85, spread: 0.58, segments: 3, turn: 1, sign: true },
    { id: "vip-right", u: 2.55, v: 6.35, radius: 1.55, spread: 0.55, segments: 3, turn: -1, sign: false },
  ],
  plants: [
    [-2.55, 10.7],
    [2.55, 10.7],
    [-5.4, 7.6],
    [5.5, 7.4],
    [-2.2, -4.6],
    [2.3, -4.4],
    [-4.8, -6.8],
    [4.9, -6.5],
  ],
  audience: { perWing: 8, floor: 10, floorRadiusU: 2.7, floorRadiusV: 2.15 },
  featured: [
    { id: "hero", role: "hero", u: 0.05, v: 1.15, y: 0.04, face: [1, 1], mode: "dance", jacket: "jacket", phase: 0.4 },
    { id: "dj", role: "dj", u: 0, v: -5.35, y: 0.34, face: [1, 1], mode: "perform", jacket: "goldDeep", phase: 0.2, headphones: true },
    { id: "dance-a", role: "dancer", u: -1.2, v: 0.25, y: 0.04, face: [1, 1], mode: "dance", jacket: "plum", phase: 0.8 },
    { id: "dance-b", role: "dancer", u: 1.25, v: 0.35, y: 0.04, face: [1, 1], mode: "dance", jacket: "shirt", phase: 1.5 },
    { id: "dance-c", role: "dancer", u: -0.65, v: 2.15, y: 0.04, face: [1, 1], mode: "dance", jacket: "loungeJacket", phase: 2.2 },
    { id: "dance-d", role: "dancer", u: 0.95, v: 2.05, y: 0.04, face: [1, 1], mode: "dance", jacket: "gold", phase: 0.15 },
    { id: "lounge-guest", role: "lounge", u: -2.7, v: 3.95, y: 0.04, face: [1, 1], mode: "sit", jacket: "loungeJacket", phase: 1.1 },
    { id: "lounge-right", role: "guest", u: 2.55, v: 6.15, y: 0.04, face: [1, 1], mode: "sit", jacket: "plum", phase: 2.4 },
    { id: "bartender", role: "bar", u: 0, v: 0, y: 0.04, face: [1, 1], mode: "idle", jacket: "shirt", phase: 0.6 },
    { id: "door-l", role: "door", u: -1.05, v: 9.7, y: 0.04, face: [1, 1], mode: "idle", jacket: "navy", phase: 0.3 },
    { id: "door-r", role: "door", u: 1.05, v: 9.7, y: 0.04, face: [1, 1], mode: "idle", jacket: "goldDeep", phase: 1.7 },
    { id: "bal-l1", role: "balcony", side: -1, localX: -3.1, level: 0, jacket: "jacket", phase: 0.2 },
    { id: "bal-l2", role: "balcony", side: -1, localX: 0.4, level: 0, jacket: "plum", phase: 1.3 },
    { id: "bal-r1", role: "balcony", side: 1, localX: -2.4, level: 0, jacket: "loungeJacket", phase: 0.7 },
    { id: "bal-r2", role: "balcony", side: 1, localX: 1.6, level: 0, jacket: "goldDeep", phase: 1.9 },
  ],
  lights: [
    { id: "stage", color: 0xff4fa3, intensity: 16, distance: 18, u: 0, v: -6.1, y: 4.8 },
    { id: "dance", color: 0xff3d8a, intensity: 7.5, distance: 13, u: 0.05, v: 1.15, y: 3.3 },
    { id: "cyan", color: 0x6ec8c4, intensity: 3.2, distance: 14, u: -1.4, v: 0.4, y: 3.6 },
    { id: "bar", color: 0xffd27a, intensity: 2.4, distance: 7, u: 3.4, v: 1.2, y: 2.05 },
    { id: "lounge", color: 0xffd27a, intensity: 3.6, distance: 7, u: -2.7, v: 4.15, y: 1.5, pulse: "lounge" },
    { id: "entry", color: 0xffd27a, intensity: 2.8, distance: 8, u: 0, v: 10.2, y: 1.8, pulse: "entry" },
    { id: "right-lounge", color: 0xff4fa3, intensity: 2.4, distance: 6.5, u: 2.55, v: 6.35, y: 1.4 },
  ],
};

export function deckY(level) {
  return level === 1 ? clubData.upperDeck : clubData.story;
}
