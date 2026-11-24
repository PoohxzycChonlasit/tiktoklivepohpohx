const TERMINAL_STATES = new Set(['COMPLETED', 'REJECTED', 'UNSUPPORTED']);
export const OWNER_EVENT_STATES = Object.freeze(['RECEIVED', 'QUEUED', 'ACTIVE', 'COMPLETED', 'REJECTED', 'UNSUPPORTED', 'TIMEOUT']);

export function resolveOwnerTestCommand(value) {
  const input = String(value ?? '').normalize('NFC').trim().toLocaleLowerCase('th-TH');
  if (input === 'join') return { supported:true, directorText:'JOIN', action:'join' };
  if (input === 'dance' || input === 'เต้นหน่อย') {
    return { supported:true, directorText:'DANCE', action:'dance', alias:input };
  }
  return { supported:false, status:'UNSUPPORTED', reason:'ข้อความนี้ไม่มี mapping ในแผงทดสอบ' };
}

export function submitOwnerTestCommand(value, sendComment) {
  const resolved = resolveOwnerTestCommand(value);
  if (!resolved.supported) return resolved;
  return { ...resolved, outcome:sendComment(resolved.directorText, { kind:resolved.action }) };
}

const clockLabel = timeMs => new Date(timeMs).toLocaleTimeString('th-TH', {
  hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false,
});

function setState(record, state, detail, now, sceneTime = null, monotonicNow = performance.now()) {
  if (record.status === state) {
    record.detail = detail;
    return record;
  }
  record.status = state;
  record.detail = detail;
  record.timeline.push({ state, at:clockLabel(now), atMs:now, atMonotonicMs:monotonicNow, sceneTime });
  return record;
}

export function createOwnerEventRecord({ input, kind, before, actorIdentity, actorName, now = Date.now(), monotonicNow = performance.now(),
  receivedAtSceneTime = null, timeoutMs = 30000 }) {
  return {
    input:String(input), kind, actorIdentity, actorName, receivedAt:now, receivedAtIso:new Date(now).toISOString(),
    receivedAtMonotonicMs:monotonicNow, receivedAtSceneTime,
    observationDeadlineAtMonotonicMs:monotonicNow + timeoutMs, outcome:null, eventId:null, eventTimestampMs:null,
    gatewayAcceptedAt:null, gatewayAcceptedAtMonotonicMs:null, directorAcceptedAt:null, directorAcceptedAtMonotonicMs:null,
    gatewayAcceptance:'WAITING', directorAcceptance:'WAITING',
    status:'RECEIVED', detail:'ได้รับคำสั่งจากแผง · กำลังส่งเข้า Mock Gateway',
    timeline:[{ state:'RECEIVED', at:clockLabel(now), atMs:now, atMonotonicMs:monotonicNow, sceneTime:receivedAtSceneTime }],
    before, after:null, actualAction:'รอผลจาก World Director', result:'รอผลจาก World Director', reaction:'', sequence:null,
    startedAction:null, startedActor:null, completedAt:null,
  };
}

export function recordOwnerGatewayOutcome(record, outcome, now = Date.now(), monotonicNow = performance.now()) {
  record.outcome = outcome || null;
  record.eventId = outcome?.eventId || null;
  record.eventTimestampMs = outcome?.eventTimestampMs ?? null;
  record.gatewayAcceptedAt = now;
  record.gatewayAcceptedAtMonotonicMs = monotonicNow;
  record.gatewayAcceptance = outcome?.gatewayAccepted === true ? 'ACCEPTED' : 'REJECTED';
  record.directorAcceptance = outcome?.directorReceipt?.accepted === true ? 'ACCEPTED'
    : outcome?.directorReceipt?.accepted === false ? 'REJECTED' : 'NOT RECEIVED';
  record.sequence = outcome?.directorReceipt?.sequence ?? null;

  if (outcome?.preflightRejected === true) {
    record.gatewayAcceptance = 'NOT SENT';
    record.directorAcceptance = 'NOT SENT';
    record.actualAction = `${String(record.kind || 'event').toUpperCase()} was not dispatched`;
    record.result = `${String(record.kind || 'event').toUpperCase()} not sent · ${outcome?.reason || 'precondition unavailable'}`;
    return setState(record, 'REJECTED', record.result, now, null, monotonicNow);
  }

  if (outcome?.gatewayAccepted !== true) {
    record.result = `Gateway rejected · ${outcome?.gatewayReason || outcome?.reason || 'no receipt'}`;
    return setState(record, 'REJECTED', record.result, now, null, monotonicNow);
  }
  if (!record.eventId || outcome?.directorReceipt?.accepted !== true) {
    record.result = `Director rejected · ${outcome?.directorReceipt?.reason || 'missing event receipt'}`;
    return setState(record, 'REJECTED', record.result, now, null, monotonicNow);
  }
  record.directorAcceptedAt = now;
  record.directorAcceptedAtMonotonicMs = monotonicNow;
  record.result = 'Director admitted event · awaiting its actual action';
  return setState(record, 'QUEUED', 'Gateway accepted · Director queue receipt accepted', now, null, monotonicNow);
}

export function markOwnerEventUnsupported(record, now = Date.now(), monotonicNow = performance.now()) {
  record.gatewayAcceptance = 'NOT SENT';
  record.directorAcceptance = 'NOT SENT';
  record.actualAction = 'ไม่มี event ถูกส่ง';
  record.result = 'UNSUPPORTED · ไม่มี event ถูกส่งเข้าเกม';
  return setState(record, 'UNSUPPORTED', record.result, now, null, monotonicNow);
}

function sameAction(a, b) {
  if (!a || !b) return false;
  return a.source === b.source && a.type === b.type && a.label === b.label && a.who === b.who
    && a.startedAt === b.startedAt && a.endsAt === b.endsAt
    && JSON.stringify(a.actors || []) === JSON.stringify(b.actors || []);
}

function actionFitsRecord(action, record, actorIdentity, playbackEventId = null) {
  if (playbackEventId && playbackEventId !== record.eventId) return false;
  if (action?.eventId && action.eventId !== record.eventId) return false;
  if (!action || action.who !== record.actorName || actorIdentity !== record.actorIdentity) return false;
  if (record.kind === 'join') return action.source === 'chat' && action.type === 'join' && ['JOIN', 'JOIN REJECTED'].includes(action.label);
  if (record.kind === 'exit') return action.source === 'chat' && action.type === 'exit' && action.label === 'EXIT';
  if (record.kind === 'bar') return action.source === 'chat' && action.type === 'chat' && action.label === 'CHAT'
    && String(action.text || '').trim().toUpperCase() === 'BAR';
  if (record.kind === 'dance') return action.source === 'chat' && action.type === 'dance' && action.label === 'DANCE';
  if (record.kind === 'gift') return action.source === 'gift' && action.type === 'solo';
  if (record.kind === 'comment') return action.source === 'chat' && action.type === 'chat' && ['CHAT', 'CHAT SKIPPED'].includes(action.label);
  return false;
}

function completionEvidence(record, observation, action, actor) {
  const { sceneTime = 0, current = null } = observation;
  if (record.kind === 'join') {
    const entrance = actor?.lastEntranceResult;
    if (entrance?.eventId === record.eventId) {
      if (entrance.state === 'cancelled') return { state:'REJECTED', result:`JOIN rejected · entrance ${entrance.reason || 'cancelled'}` };
      if (sameAction(action, current)) return null;
      if (entrance.state !== 'completed' || actor.action?.state !== 'resumed') return null;
      return { state:'COMPLETED', result:'JOIN completed · entrance completed and actor resumed' };
    }
    if (action.label === 'JOIN REJECTED') return { state:'REJECTED', result:`JOIN rejected · entrance ${action.text || 'rejected'}` };
    if (sameAction(action, current)) return null;
    if (actor?.action?.objectId === 'club-entrance' && actor.action.eventId === record.eventId) {
      if (actor.action.state === 'cancelled') return { state:'REJECTED', result:`JOIN rejected · entrance ${actor.action.reason || 'cancelled'}` };
      if (actor.action.state !== 'resumed') return null;
    }
    return sceneTime >= action.endsAt ? { state:'COMPLETED', result:'JOIN welcome action completed · viewer actor remains in the Director' } : null;
  }
  if (record.kind === 'exit') {
    const exit = actor?.lastEntranceResult;
    if (exit?.eventId !== record.eventId || exit.direction !== 'out') return null;
    if (exit.state === 'cancelled') return { state:'REJECTED', result:`EXIT rejected · entrance ${exit.reason || 'cancelled'}` };
    if (exit.state !== 'completed' || actor.action?.state !== 'resumed') return null;
    return observation?.slotReleased||exit.slotReleased
      ? { state:'COMPLETED', result:'EXIT completed · viewer cleared the door sensor and the actor slot was safely released', slotReleased:true }
      : { state:'COMPLETED', result:'EXIT completed · viewer reached the outside approach and resumed', slotReleased:false };
  }
  if (record.kind === 'bar') {
    const visit = actor?.lastBarResult;
    if (visit?.eventId !== record.eventId) return null;
    if (visit.state === 'cancelled') return { state:'REJECTED', result:`BAR rejected · ${visit.reason || 'cancelled'}` };
    if (visit.state !== 'completed' || actor.action?.state !== 'resumed'
      || observation.bar?.occupantId !== null) return null;
    return { state:'COMPLETED', result:'BAR completed · Director interaction ended and slot released' };
  }
  if (sameAction(action, current)) return null;
  if (record.kind === 'dance') {
    const endsAt = Math.max(action.endsAt || 0, actor?.specialUntil || 0);
    return sceneTime >= endsAt ? { state:'COMPLETED', result:'DANCE completed · Director dance window ended' } : null;
  }
  if (record.kind === 'gift') {
    const endsAt = Math.max(action.endsAt || 0, actor?.specialUntil || 0);
    return sceneTime >= endsAt ? { state:'COMPLETED', result:'GIFT completed · Director show window ended' } : null;
  }
  if (record.kind === 'comment') {
    if (action.label === 'CHAT SKIPPED') {
      return sceneTime >= action.endsAt ? { state:'COMPLETED', result:'COMMENT completed · log-only, Director skipped the speech reaction', reaction:'LOG ONLY' } : null;
    }
    const endsAt = Math.max(action.endsAt || 0, actor?.speechUntil || 0);
    return sceneTime >= endsAt ? { state:'COMPLETED', result:'COMMENT completed · Director speech bubble/subtitle reaction ended', reaction:'GAMEPLAY REACTION · speech bubble/subtitle' } : null;
  }
  return null;
}

/** Update an owner receipt from queue/current/action values projected by the existing Director. */
export function observeOwnerEventLifecycle(record, observation, now = Date.now(), monotonicNow = performance.now()) {
  if (TERMINAL_STATES.has(record.status)) return record;
  if (!record.outcome || !record.eventId) {
    if (monotonicNow >= record.observationDeadlineAtMonotonicMs) {
      record.result = 'TIMEOUT · observation deadline exceeded before a Gateway event receipt was available';
      setState(record, 'TIMEOUT', record.result, now, null, monotonicNow);
    }
    return record;
  }
  if (record.outcome.gatewayAccepted !== true || record.outcome.directorReceipt?.accepted !== true) return record;

  const queued = Boolean(observation?.queued);
  const started = observation?.started || null;
  if (!started) {
    if (observation?.rejectedReason) {
      record.result = `Director rejected before playback · ${observation.rejectedReason}`;
      return setState(record, 'REJECTED', record.result, now, observation?.sceneTime ?? null, monotonicNow);
    }
    if (queued) {
      record.result = 'Director queue contains this event · awaiting playback';
      setState(record, 'QUEUED', record.result, now, observation?.sceneTime ?? null, monotonicNow);
    } else if (observation?.directorState === 'stopped') {
      record.result = 'REJECTED · Director stopped before this event entered playback';
      setState(record, 'REJECTED', record.result, now, observation?.sceneTime ?? null, monotonicNow);
    } else if (observation?.directorState === 'running') {
      record.result = 'REJECTED · event was admitted but is no longer present in the Director queue or playback';
      setState(record, 'REJECTED', record.result, now, observation?.sceneTime ?? null, monotonicNow);
    } else if (monotonicNow >= record.observationDeadlineAtMonotonicMs) {
      record.result = 'TIMEOUT · observation deadline exceeded before Director playback was observed';
      setState(record, 'TIMEOUT', record.result, now, observation?.sceneTime ?? null, monotonicNow);
    }
    return record;
  }

  const action = started.current;
  if (!record.startedAction) {
    if (!actionFitsRecord(action, record, started.actorIdentity, started.eventId)) {
      if (action) {
        record.actualAction = `${action.label || action.type} · mismatched event/actor`;
        record.result = 'REJECTED · playback identity/action did not match this event';
        setState(record, 'REJECTED', record.result, now, observation?.sceneTime ?? null, monotonicNow);
      } else if (monotonicNow >= record.observationDeadlineAtMonotonicMs) {
        record.actualAction = 'Director play receipt without current action projection';
        record.result = 'TIMEOUT · observation deadline exceeded before the Director action could be matched to this event and actor';
        setState(record, 'TIMEOUT', record.result, now, observation?.sceneTime ?? null, monotonicNow);
      }
      return record;
    }
    record.startedAction = action;
    record.startedActor = started.actor || null;
    record.actualAction = record.kind === 'bar'
      ? `BAR · ${started.actor?.action?.state || 'Director received command'} · actor ${record.startedActor?.id + 1 || '—'}`
      : `${action.label} · ${action.type} · actor ${record.startedActor?.id + 1 || '—'}`;
    record.result = 'Director started the matching event action';
    record.sequence = started.sequence ?? record.sequence;
    setState(record, 'ACTIVE', record.result, now, started.sceneTime ?? null, monotonicNow);
  }

  const current = observation?.current || null;
  const actor = observation?.actor || record.startedActor;
  const completion = completionEvidence(record, observation || {}, record.startedAction, actor);
  if (completion) {
    record.result = completion.result;
    if (record.kind === 'bar' && completion.state === 'COMPLETED') record.actualAction = 'BAR · interaction completed · slot released';
    if (record.kind === 'exit' && completion.state === 'COMPLETED') record.actualAction = completion.slotReleased
      ? 'EXIT · entrance sensor cleared · viewer slot released'
      : 'EXIT · outside approach reached · entrance action resumed';
    record.reaction = completion.reaction || record.reaction;
    record.after = observation?.after || record.after;
    record.completedAt = now;
    return setState(record, completion.state, completion.result, now, observation?.sceneTime ?? null, monotonicNow);
  }

  let activeResult;
  if (sameAction(record.startedAction, current)) {
    record.actualAction = record.kind === 'bar'
      ? `BAR · ${actor?.action?.state || 'Director cue active'} · actor ${record.startedActor?.id + 1 || '—'}`
      : `${current.label} · ${current.type} · active for actor ${record.startedActor?.id + 1 || '—'}`;
    record.after = observation?.after || record.after;
    activeResult = record.kind === 'comment' ? 'Director is presenting the COMMENT reaction' : 'Matching Director action is still active';
  } else {
    record.actualAction = record.kind === 'bar'
      ? `BAR · ${actor?.action?.state || 'interaction continues'} · slot ${observation?.bar?.occupantId === actor?.id ? 'reserved' : 'not reserved'}`
      : `${record.startedAction.label} · Director effect continues`;
    record.after = observation?.after || record.after;
    activeResult = 'Director action ended its current cue · awaiting the projected effect to finish';
  }
  if (monotonicNow >= record.observationDeadlineAtMonotonicMs) {
    record.result = `TIMEOUT · observation deadline exceeded; ${activeResult}`;
    if (record.status === 'TIMEOUT') record.detail = record.result;
    else setState(record, 'TIMEOUT', record.result, now, observation?.sceneTime ?? null, monotonicNow);
    return record;
  }
  record.result = activeResult;
  setState(record, 'ACTIVE', record.result, now, observation?.sceneTime ?? null, monotonicNow);
  return record;
}

export function isOwnerEventTerminal(record) {
  // TIMEOUT is an observation deadline, not a Director terminal outcome.
  // Continue observing accepted events so later authoritative completion can reconcile it.
  return TERMINAL_STATES.has(record?.status);
}

export function formatOwnerEventTime(timeMs) {
  return clockLabel(timeMs);
}
