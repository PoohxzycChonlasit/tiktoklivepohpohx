import { addMesh, sharedGeo } from "../global/frame.js";

const GLYPH = {
  " ": [".....", ".....", ".....", ".....", "....."],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", ".###."],
  C: [".###.", "#....", "#....", "#....", ".###."],
  H: ["#...#", "#...#", "#####", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "#####"],
  L: ["#....", "#....", "#....", "#....", "#####"],
  U: ["#...#", "#...#", "#...#", "#...#", ".###."],
  B: ["####.", "#...#", "####.", "#...#", "####."],
  V: ["#...#", "#...#", "#...#", ".#.#.", "..#.."],
  P: ["####.", "#...#", "####.", "#....", "#...."],
};

export function addGlyphs(parent, mat, text, x, y, z, cell) {
  const letters = text.split("");
  const advance = cell * 6;
  const width = letters.length * advance - cell;
  letters.forEach((letter, index) => {
    const rows = GLYPH[letter] || GLYPH[" "];
    const originX = x - width / 2 + index * advance;
    rows.forEach((row, rowIndex) => {
      for (let col = 0; col < 5; col += 1) {
        if (row[col] !== "#") continue;
        addMesh(
          parent,
          sharedGeo("box", [cell * 0.78, cell * 0.78, cell * 0.42]),
          mat,
          originX + col * cell,
          y - rowIndex * cell,
          z,
        );
      }
    });
  });
}

export function addCrown(parent, mat, x, y, z, scale) {
  addMesh(parent, sharedGeo("box", [scale * 1.5, scale * 0.16, scale * 0.16]), mat, x, y, z);
  addMesh(parent, sharedGeo("box", [scale * 0.18, scale * 0.55, scale * 0.16]), mat, x - scale * 0.48, y + scale * 0.28, z);
  addMesh(parent, sharedGeo("box", [scale * 0.18, scale * 0.78, scale * 0.16]), mat, x, y + scale * 0.4, z);
  addMesh(parent, sharedGeo("box", [scale * 0.18, scale * 0.55, scale * 0.16]), mat, x + scale * 0.48, y + scale * 0.28, z);
}
