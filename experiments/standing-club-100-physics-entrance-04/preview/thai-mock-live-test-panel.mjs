import {
  createOwnerEventRecord,
  formatOwnerEventTime,
  isOwnerEventTerminal,
  markOwnerEventUnsupported,
  observeOwnerEventLifecycle,
  recordOwnerGatewayOutcome,
  resolveOwnerTestCommand,
  submitOwnerTestCommand,
} from './thai-mock-live-event-lifecycle.mjs';

export { resolveOwnerTestCommand, submitOwnerTestCommand };

function viewerFor(snapshot, providerUserId) {
  return snapshot.characters?.find(actor => actor.identityKey === `id:${providerUserId}` || actor.user === providerUserId) || null;
}

function snapshotSummary(snapshot, providerUserId, displayName = 'ผู้ชม') {
  const viewer = viewerFor(snapshot, providerUserId);
  const viewerText = viewer
    ? `${displayName} · ตัวละคร ${viewer.id + 1} · (${viewer.position.x.toFixed(1)}, ${viewer.position.y.toFixed(1)})`
    : `ยังไม่ JOIN · ${displayName}`;
  const characters = snapshot.characters || [];
  const activeCount = characters.some(actor => actor.autonomy)
    ? characters.filter(actor => actor.autonomy || actor.user).length
    : characters.length;
  const current = snapshot.current ? `${snapshot.current.label || snapshot.current.type} · ${snapshot.current.type}` : 'ไม่มี Director action';
  const action = viewer?.action ? `${viewer.action.objectId || 'action'} · ${viewer.action.state}`
    : viewer && viewer.specialUntil > snapshot.sceneTime ? 'DANCE · active'
      : viewer?.autonomy?.state || 'idle';
  const bar = snapshot.bar?.occupantId == null ? 'ว่าง' : `actor ${snapshot.bar.occupantId + 1}`;
  const door = snapshot.entranceDoor ? `${snapshot.entranceDoor.state} · lease ${snapshot.entranceDoor.reservedBy ?? 'ว่าง'}` : '—';
  return `${activeCount}/${snapshot.actorCapacity || characters.length} ตัว · ${viewerText} · ${current} · actor: ${action} · BAR: ${bar} · ทางเข้า: ${door}`;
}

function acceptanceText(record) {
  return `Gateway ${record.gatewayAcceptance} · Director ${record.directorAcceptance}`;
}

function actualActionText(record, snapshot, providerUserId) {
  if (record.actualAction && record.actualAction !== 'รอผลจาก World Director') return record.actualAction;
  const viewer = viewerFor(snapshot, providerUserId);
  if (record.status === 'UNSUPPORTED') return 'ไม่มี event ถูกส่ง';
  if (record.status === 'RECEIVED' || record.status === 'QUEUED') return 'รอ Director เริ่ม action';
  if (viewer?.action) return `${viewer.action.objectId || 'action'} · ${viewer.action.state}`;
  return snapshot.current?.label || 'ไม่มี action ค้าง';
}

function statusColor(status) {
  return status.toLowerCase().replaceAll(' ', '-');
}

function buildHistoryItem(record) {
  const item = document.createElement('li');
  item.className = `tml-event tml-event-${statusColor(record.status)}`;
  const title = document.createElement('strong');
  title.textContent = `${formatOwnerEventTime(record.receivedAt)} · ${record.status} · ${record.input}`;
  const actor = document.createElement('span');
  actor.textContent = `${record.actorName} · ${record.actorIdentity || 'ไม่พบ actor identity'} · ${record.eventId || 'ไม่มี event ID'}`;
  const timeline = document.createElement('span');
  timeline.className = 'tml-timeline';
  timeline.textContent = record.timeline.map(entry => `${entry.state} ${entry.at}`).join('  →  ');
  const result = document.createElement('span');
  result.textContent = [acceptanceText(record), record.actualAction, record.result, record.reaction].filter(Boolean).join(' · ');
  item.append(title, actor, timeline, result);
  return item;
}

export function mountThaiMockLiveTestPanel({
  root, providerUserId, viewers = null, getSnapshot, getEventLifecycle, sendComment, sendJoin, sendExit, sendBar, sendGift, resetScenario,
}) {
  if (!root || typeof getSnapshot !== 'function' || typeof sendComment !== 'function') {
    throw new TypeError('Thai mock LIVE panel requires its host, Director projection, and existing mock comment gateway');
  }
  root.hidden = false;
  root.replaceChildren();
  const viewerProfiles = Array.isArray(viewers) && viewers.length
    ? viewers.map(viewer => Object.freeze({ providerUserId:viewer.providerUserId, displayName:viewer.displayName || 'ผู้ชม' }))
    : [{ providerUserId, displayName:'MinoZ' }];
  if (viewerProfiles.some(viewer => typeof viewer.providerUserId !== 'string' || !viewer.providerUserId)) {
    throw new TypeError('Each mock panel viewer requires a stable provider user ID');
  }
  let selectedProviderUserId = viewerProfiles.some(viewer => viewer.providerUserId === providerUserId)
    ? providerUserId : viewerProfiles[0].providerUserId;
  const selectedViewer = () => viewerProfiles.find(viewer => viewer.providerUserId === selectedProviderUserId) || viewerProfiles[0];
  const panel = document.createElement('section');
  panel.className = 'thai-mock-live-panel';
  panel.innerHTML = `
    <header class="tml-header">
      <div><span class="tml-eyebrow">LOCAL MOCK · NO REAL LIVE</span><h2>ห้องทดสอบเหตุการณ์จำลอง</h2></div>
      <span class="tml-gateway">Mock Gateway</span>
    </header>
    <p class="tml-note">แผงเจ้าของแยกจากภาพเกม · ใช้ Gateway และ World Director ตัวเดิม · ไม่มีข้อมูลผู้ชมภายนอก</p>
    <div class="tml-state-grid">
      <div><span>ผู้ชมจำลอง</span><strong data-field="viewer">ยังไม่ JOIN · MinoZ</strong></div>
      <div><span>Event ล่าสุด</span><strong data-field="latest">ยังไม่มี event</strong></div>
      <div><span>สถานะจริง</span><strong data-field="status" class="tml-status">พร้อมทดสอบ</strong></div>
      <div><span>ผลรับเข้า</span><strong data-field="acceptance">Gateway — · Director —</strong></div>
      <div><span>Action จาก Director</span><strong data-field="action">รอ Director</strong></div>
      <div><span>ผลหลัง Action</span><strong data-field="result">รอเหตุการณ์</strong></div>
      <div><span>เวลา / Actor</span><strong data-field="identity">—</strong></div>
      <div><span>COMMENT reaction</span><strong data-field="reaction">COMMENT จะแสดงว่าเป็นแชตตอบสนองหรือ log-only</strong></div>
    </div>
    <div class="tml-before-after" aria-live="polite"><b>ก่อนส่ง:</b> <span data-field="before">—</span><b>หลัง Action:</b> <span data-field="after">—</span></div>
    <fieldset><legend>ทดสอบ Event</legend>
      <div class="tml-buttons">
        <button type="button" class="tml-primary" data-action="join">จำลอง JOIN</button>
        <button type="button" data-action="dance">จำลอง DANCE</button>
        <button type="button" data-action="gift">จำลอง GIFT · Solo Dance</button>
        <button type="button" data-action="bar">จำลอง BAR · ไปบาร์</button>
        <button type="button" data-action="exit">จำลอง EXIT · ออกจากคลับ</button>
      </div>
    </fieldset>
    <form data-form="comment" class="tml-form">
      <label for="tml-comment">COMMENT ทั่วไป</label>
      <div class="tml-input-row"><input id="tml-comment" maxlength="120" autocomplete="off" placeholder="พิมพ์ข้อความ เช่น คืนนี้สนุกมาก"><button type="submit">ส่ง COMMENT</button></div>
      <small>ข้อความจะเข้าระบบแชตจำลอง · ผลจะแสดงว่า Director สร้าง speech reaction หรือข้ามเป็น log-only</small>
    </form>
    <form data-form="command" class="tml-form">
      <label for="tml-command">ทดสอบคำสั่งจากข้อความ</label>
      <div class="tml-input-row"><input id="tml-command" maxlength="120" autocomplete="off" placeholder="JOIN · dance · เต้นหน่อย"><button type="submit">ตรวจและส่ง</button></div>
      <small>รองรับ JOIN, dance และ เต้นหน่อย · คำสั่งอื่นแสดง UNSUPPORTED และไม่ถูกส่ง</small>
    </form>
    <div class="tml-history-heading"><h3>ลำดับเหตุการณ์</h3><button type="button" data-action="reset" class="tml-reset">รีเซ็ตสถานการณ์</button></div>
    <ol class="tml-history" data-field="history" aria-live="polite"><li>รอเหตุการณ์จำลองในเครื่อง</li></ol>
    <details class="tml-advanced"><summary>ข้อมูลขั้นสูง · Director diagnostics และ 05-04</summary>
      <p data-field="advanced">Event ID, queue, playback sequence และค่าที่ Director แสดงจะปรากฏเมื่อส่ง event</p>
      <p class="tml-performance"><b>ข้อจำกัดที่ทราบจาก 05-04:</b> frame p95 16.8 ms เมื่อไม่อัด เทียบกับ 33.2 ms เมื่ออัด VP9; render p95 9.1 เทียบกับ 13.7 ms; Director step p95 1.7 เทียบกับ 2.1 ms. ผลผูกกับ recording path ยังแยก encoder จาก compositor/browser scheduling ไม่ได้ งานนี้ไม่ได้ปรับ performance</p>
    </details>`;
  root.append(panel);

  if (viewerProfiles.length > 1) {
    const picker = document.createElement('label');
    picker.className = 'tml-viewer-picker';
    picker.append(document.createTextNode('ผู้ชมจำลองที่กำลังทดสอบ '));
    const select = document.createElement('select');
    select.dataset.field = 'viewer-select';
    select.setAttribute('aria-label', 'เลือกผู้ชมจำลอง');
    for (const viewer of viewerProfiles) {
      const option = document.createElement('option');
      option.value = viewer.providerUserId;
      option.textContent = `${viewer.displayName} · ${viewer.providerUserId}`;
      select.append(option);
    }
    select.value = selectedProviderUserId;
    select.addEventListener('change', () => { selectedProviderUserId = select.value; update(); });
    picker.append(select);
    panel.insertBefore(picker, panel.querySelector('.tml-state-grid'));
  }

  const field = name => panel.querySelector(`[data-field="${name}"]`);
  const records = [];
  let latest = null;
  let resetNotice = '';
  try {
    if (sessionStorage.getItem('ncc-thai-mock-live-test-reset') === '1') {
      sessionStorage.removeItem('ncc-thai-mock-live-test-reset');
      resetNotice = 'รีเซ็ตแล้ว · สถานการณ์กลับสู่ค่าเริ่มต้น';
    }
  } catch {}

  const captureObservation = record => {
    const observation = getEventLifecycle?.(record.eventId, record.viewer) || {};
    const snapshot = getSnapshot();
    observation.after = snapshotSummary(snapshot, record.viewer.providerUserId, record.viewer.displayName);
    return { observation, snapshot };
  };
  const refreshRecord = record => {
    if (isOwnerEventTerminal(record) || !record.eventId) return;
    const { observation } = captureObservation(record);
    observeOwnerEventLifecycle(record, observation);
  };
  const update = () => {
    for (const record of records) refreshRecord(record);
    const snapshot = getSnapshot();
    const profile = selectedViewer();
    const viewer = viewerFor(snapshot, profile.providerUserId);
    field('viewer').textContent = viewer ? `${profile.displayName} · ตัวละคร ${viewer.id + 1}` : `ยังไม่ JOIN · ${profile.displayName}`;
    field('latest').textContent = latest?.input || 'ยังไม่มี event';
    field('status').textContent = latest ? `${latest.status} · ${latest.detail}` : resetNotice || 'พร้อมทดสอบ';
    field('status').dataset.state = statusColor(latest?.status || 'ready');
    field('acceptance').textContent = latest ? acceptanceText(latest) : 'Gateway — · Director —';
    field('action').textContent = latest ? actualActionText(latest, snapshot, latest.viewer?.providerUserId || profile.providerUserId) : 'รอ Director';
    field('result').textContent = latest?.result || 'รอเหตุการณ์';
    field('identity').textContent = latest ? `${formatOwnerEventTime(latest.receivedAt)} · ${latest.actorIdentity || 'ยังไม่มี actor'} · ${latest.eventId || 'ไม่มี event ID'}` : '—';
    field('reaction').textContent = latest?.kind === 'comment'
      ? latest.reaction || (latest.status === 'UNSUPPORTED' ? 'ไม่มี COMMENT ถูกส่ง' : 'รอผลจาก Director')
      : 'ไม่ใช่ COMMENT';
    field('before').textContent = latest?.before || snapshotSummary(snapshot, profile.providerUserId, profile.displayName);
    field('after').textContent = latest?.after || snapshotSummary(snapshot, profile.providerUserId, profile.displayName);
    field('history').replaceChildren(...(records.length ? records : [null]).map(record => {
      if (!record) { const empty=document.createElement('li');empty.textContent='รอเหตุการณ์จำลองในเครื่อง';return empty; }
      return buildHistoryItem(record);
    }));
    field('advanced').textContent = latest
      ? `state=${latest.status}; eventId=${latest.eventId || 'none'}; sequence=${latest.sequence ?? '—'}; gateway=${latest.gatewayAcceptance}; director=${latest.directorAcceptance}; queueDepth=${snapshot.pendingCount}; director=${snapshot.state}; sceneTime=${Number(snapshot.sceneTime || 0).toFixed(2)}s; processed=${snapshot.stats?.processed ?? '—'}; dropped=${snapshot.stats?.dropped ?? '—'}`
      : 'Event ID, queue, playback sequence และค่าที่ Director แสดงจะปรากฏเมื่อส่ง event';
  };

  const beginRecord = (input, kind) => {
    const profile = selectedViewer();
    const beforeSnapshot = getSnapshot();
    const record = createOwnerEventRecord({ input, kind,
      before:snapshotSummary(beforeSnapshot, profile.providerUserId, profile.displayName),
      actorIdentity:`id:${profile.providerUserId}`, actorName:profile.displayName,
      receivedAtSceneTime:beforeSnapshot.sceneTime ?? null });
    record.viewer = profile;
    records.unshift(record);
    records.length = Math.min(records.length, 12);
    latest = record;
    resetNotice = '';
    return record;
  };
  const dispatch = (input, kind, callback) => {
    const profile = selectedViewer();
    const record = beginRecord(input, kind);
    update();
    let outcome;
    try { outcome = callback(profile); }
    catch (error) { outcome = { gatewayAccepted:false, gatewayReason:String(error?.message || error), reason:'gateway-error' }; }
    recordOwnerGatewayOutcome(record, outcome);
    record.eventId = outcome?.eventId || null;
    record.actorIdentity = outcome?.actorIdentity || record.actorIdentity;
    record.actorName = outcome?.actorName || record.actorName;
    record.directorReceipt = outcome?.directorReceipt || null;
    record.kind = outcome?.kind || kind;
    if (outcome?.directorReceipt?.sequence !== undefined) record.sequence = outcome.directorReceipt.sequence;
    if (!isOwnerEventTerminal(record) && record.eventId) refreshRecord(record);
    update();
    return record;
  };

  panel.querySelector('[data-action="join"]').addEventListener('click', () => dispatch('JOIN', 'join', viewer => sendJoin?.(viewer) ?? sendComment('JOIN', { kind:'join', viewer })));
  panel.querySelector('[data-action="dance"]').addEventListener('click', () => dispatch('DANCE', 'dance', viewer => sendComment('DANCE', { kind:'dance', viewer })));
  panel.querySelector('[data-action="gift"]').addEventListener('click', () => dispatch('GIFT · Solo Dance', 'gift', viewer => sendGift?.('solo', viewer) ?? sendComment('GIFT', { kind:'gift', viewer })));
  panel.querySelector('[data-action="bar"]').addEventListener('click', () => dispatch('BAR', 'bar', viewer => sendBar?.(viewer) ?? sendComment('BAR', { kind:'bar', viewer })));
  panel.querySelector('[data-action="exit"]').addEventListener('click', () => dispatch('EXIT', 'exit', viewer => sendExit?.(viewer) ?? sendComment('EXIT', { kind:'exit', viewer })));
  panel.querySelector('[data-form="comment"]').addEventListener('submit', event => {
    event.preventDefault();
    const input = panel.querySelector('#tml-comment');
    const text = input.value.trim();
    if (!text) { dispatch('COMMENT', 'comment', () => ({ gatewayAccepted:false, gatewayReason:'กรุณาพิมพ์ข้อความก่อนส่ง' })); return; }
    const normalized = text.normalize('NFC').trim().toLocaleUpperCase('th-TH');
    if (['JOIN','ENTER','EXIT','VIP','BAR','DANCE','JUMP','SPIN','CHEER'].includes(normalized) || text.normalize('NFC').trim() === 'เต้นหน่อย') {
      const record = beginRecord(`COMMENT · ${text}`, 'comment');
      markOwnerEventUnsupported(record);
      record.result = 'UNSUPPORTED for COMMENT · ใช้ช่องคำสั่งเพื่อทดสอบ mapping';
      record.detail = record.result;
      update();
      return;
    }
    dispatch(`COMMENT · ${text}`, 'comment', viewer => sendComment(text, { kind:'comment', viewer }));
    input.value = '';
  });
  panel.querySelector('[data-form="command"]').addEventListener('submit', event => {
    event.preventDefault();
    const input = panel.querySelector('#tml-command');
    const text = input.value;
    const mapping = resolveOwnerTestCommand(text);
    if (!mapping.supported) {
      const record = beginRecord(`COMMAND · ${text.trim() || '(ว่าง)'}`, 'command');
      markOwnerEventUnsupported(record);
      record.result = 'UNSUPPORTED · ไม่มี event ถูกส่งเข้า Gateway หรือ Director';
      record.detail = mapping.reason;
      update();
      input.value = '';
      return;
    }
    dispatch(`COMMAND · ${text.trim()} → ${mapping.directorText}`, mapping.action,
      viewer => submitOwnerTestCommand(text, directorText => sendComment(directorText, { kind:mapping.action, viewer })).outcome);
    input.value = '';
  });
  panel.querySelector('[data-action="reset"]').addEventListener('click', () => resetScenario?.());
  update();
  const timer = window.setInterval(update, 120);
  return Object.freeze({
    refresh:update,
    snapshot:() => getSnapshot(),
    evidence:() => ({ state:snapshotSummary(getSnapshot(), providerUserId, selectedViewer().displayName),
      selectedViewer:{...selectedViewer()}, events:records.map(record => ({
      viewer:{...record.viewer},
      input:record.input, kind:record.kind, status:record.status, detail:record.detail,
      gatewayAcceptance:record.gatewayAcceptance, directorAcceptance:record.directorAcceptance,
      eventId:record.eventId, sequence:record.sequence, actorIdentity:record.actorIdentity, actorName:record.actorName,
      directorReceipt:record.directorReceipt ? { ...record.directorReceipt } : null,
      directorStarted:record.startedAction ? {
        action:{ source:record.startedAction.source, type:record.startedAction.type, label:record.startedAction.label,
          who:record.startedAction.who, actors:[...(record.startedAction.actors || [])], startedAt:record.startedAction.startedAt,
          endsAt:record.startedAction.endsAt },
        actor:record.startedActor ? { id:record.startedActor.id, identityKey:record.startedActor.identityKey,
          user:record.startedActor.user ? { ...record.startedActor.user } : null,
          position:record.startedActor.position ? { ...record.startedActor.position } : null } : null,
      } : null,
      receivedAtIso:record.receivedAtIso, timeline:record.timeline.map(entry => ({ ...entry })),
      actualAction:record.actualAction, result:record.result, reaction:record.reaction,
      before:record.before, after:record.after,
    })) }),
    destroy:() => { window.clearInterval(timer); root.hidden = true; },
  });
}
