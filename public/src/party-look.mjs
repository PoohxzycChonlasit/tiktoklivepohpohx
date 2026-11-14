/** Reusable appearance parts. Selection uses id and seed only, never a display name. */

export const LOOK_PARTS = Object.freeze({
  hair: Object.freeze(['crop', 'bob', 'spikes', 'bun', 'long', 'shaved']),
  top: Object.freeze(['tee', 'jacket', 'hoodie', 'vest']),
  pants: Object.freeze(['slim', 'wide', 'shorts']),
  accessory: Object.freeze(['none', 'chain', 'shades', 'cap-band', 'earring']),
  skin: Object.freeze(['#f6d7c3', '#f3c7a8', '#e0b08a', '#c68642', '#8d5524', '#a56b45']),
  hairColor: Object.freeze(['#2a1c18', '#161616', '#6b3a2a', '#d8c07a', '#4a2c6a', '#efe8df']),
});

function slot(values, id, step) {
  const index = Math.abs(Number(id) || 0) * step;
  return values[index % values.length];
}

/** One look record for one viewer. The catalog index is the roster id, not the display name. */
export function lookFor(character) {
  const id = Number(character?.id) || 0;
  return {
    hair: slot(LOOK_PARTS.hair, id, 1),
    top: slot(LOOK_PARTS.top, id, 1),
    pants: slot(LOOK_PARTS.pants, id, 1),
    accessory: slot(LOOK_PARTS.accessory, id, 1),
    skin: slot(LOOK_PARTS.skin, id, 1),
    hairColor: slot(LOOK_PARTS.hairColor, id, 3),
    palette: character?.color || '#FFAA25',
  };
}
