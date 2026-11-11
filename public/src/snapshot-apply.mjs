/** Apply full scene snapshots. Replays and older revisions never create another event. */
export function decideSpeech({ prior, audioRoute, next, lastSpokenCueId }) {
  const cue = next?.cue;
  if (audioRoute !== 'overlay' || next?.state !== 'running' || !Number.isSafeInteger(cue?.id)) {
    return { speak: false, lastSpokenCueId };
  }
  if (cue.id === lastSpokenCueId) return { speak: false, lastSpokenCueId };
  // A mid-show join keeps the caption and waits for the next new line.
  if (!prior) return { speak: false, lastSpokenCueId: cue.id };
  return { speak: true, lastSpokenCueId: cue.id };
}

export function createSnapshotApplier() {
  let sessionId = null;
  let revision = -1;
  let projection = null;
  let lastSpokenCueId = 0;

  return {
    apply(envelope) {
      if (!envelope || envelope.kind !== 'projection' || envelope.projection?.protocol !== 'no-chill-world/v1') {
        return { applied: false, reason: 'invalid', speak: false, projection };
      }
      if (!Number.isSafeInteger(envelope.revision) || typeof envelope.sessionId !== 'string' || !envelope.sessionId) {
        return { applied: false, reason: 'invalid', speak: false, projection };
      }
      const sessionChanged = envelope.sessionId !== sessionId;
      if (!sessionChanged && envelope.revision <= revision) {
        return { applied: false, reason: 'duplicate-revision', speak: false, projection };
      }
      const prior = sessionChanged ? null : projection;
      const decision = decideSpeech({
        prior, audioRoute: envelope.audioRoute, next: envelope.projection, lastSpokenCueId: sessionChanged ? 0 : lastSpokenCueId,
      });
      sessionId = envelope.sessionId;
      revision = envelope.revision;
      projection = envelope.projection;
      lastSpokenCueId = decision.lastSpokenCueId;
      return { applied: true, speak: decision.speak, projection, revision, sessionId };
    },
  };
}
