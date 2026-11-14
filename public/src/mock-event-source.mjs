import { normalizeLiveEvent } from './event-normalizer.mjs';

const EFFECTS = Object.freeze({
  ping: 'Hello Show',
  solo: 'Solo Dance',
  party: 'Party Mode',
  chaos: 'Chaos Drop',
});

export class MockEventSource {
  #listeners = new Set();
  #counter = 0;
  #active = false;
  #last = null;

  start() { this.#active = true; }
  stop() { this.#active = false; }
  get active() { return this.#active; }

  subscribe(listener) {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  #base(type, displayName) {
    this.#counter += 1;
    return {
      type,
      eventId: `mock:${this.#counter}`,
      timestampMs: Date.now(),
      viewer: { providerUserId: null, displayName: displayName || 'คุณพลอย' },
    };
  }

  emit(raw) {
    if (!this.#active) return { accepted: false, reason: 'source-stopped' };
    let event;
    try {
      event = normalizeLiveEvent(raw);
    } catch (error) {
      for (const listener of this.#listeners) listener({ error });
      return { accepted: false, reason: 'invalid', error };
    }
    this.#last = raw;
    for (const listener of this.#listeners) listener({ event });
    return { accepted: true, event };
  }

  repeatLast() {
    if (!this.#last) return { accepted: false, reason: 'nothing-to-repeat' };
    return this.emit(structuredClone(this.#last));
  }

  emitGift(effect, displayName) {
    if (!Object.hasOwn(EFFECTS, effect)) return { accepted: false, reason: 'unknown-mock-effect' };
    return this.emit({
      ...this.#base('gift', displayName),
      giftId: `mock:${effect}`,
      giftName: `Mock ${EFFECTS[effect]}`,
      count: 1,
      streakFinal: true,
    });
  }

  emitChat(text, displayName) {
    return this.emit({ ...this.#base('chat', displayName), text });
  }

  emitBurst(count = 100) {
    const total = Math.max(0, Math.min(1000, Math.floor(count)));
    const results = [];
    for (let i = 0; i < total; i += 1) {
      results.push(i % 2 === 0
        ? this.emitGift(['ping', 'solo', 'party', 'chaos'][(i / 2) % 4 | 0], `Mock ${i + 1}`)
        : this.emitChat(i % 4 === 1 ? 'DANCE' : 'JOIN', `Mock ${i + 1}`));
    }
    return results;
  }
}
