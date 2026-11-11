import { AudioDirector } from './audio-director.mjs';
import { selectProgramOutput } from './audio-routing.mjs';
import { createLoopbackPublisher } from './loopback-client.mjs';
import { MockEventSource } from './mock-event-source.mjs';
import { TikFinityAdapter } from './tikfinity-adapter.mjs';
import { MAX_CHARACTERS, WorldDirector } from './world-director.mjs';

const $ = (id) => document.getElementById(id);
const dom = {
  start:$('startBtn'), pause:$('pauseBtn'), stop:$('stopBtn'), startLabel:$('startLabel'),
  status:$('runtimeText'), hint:$('runtimeHint'), light:$('statusLight'), runtime:$('runTime'),
  music:$('musicToggle'), voice:$('voiceToggle'), volume:$('volumeSlider'), name:$('viewerName'),
  commentForm:$('commentForm'), comment:$('commentInput'), burst:$('burstBtn'), feed:$('activityFeed'),
  cast:$('castGrid'), spicy:$('spicyToggle'), chatSpeech:$('chatSpeechToggle'),
  queue:$('queueDepth'), received:$('receivedCount'), accepted:$('acceptedCount'), processed:$('processedCount'),
  dropped:$('droppedCount'), invalid:$('invalidCount'), overlay:$('overlayStatus'), characterCount:$('characterCount'),
  tikfinityToggle:$('tikfinityToggle'), tikfinityPort:$('tikfinityPort'), tikfinityStatus:$('tikfinityStatus'),
  tikfinityStats:$('tikfinityStats'), tikfinityDetail:$('tikfinityDetail'), tikfinityAudit:$('tikfinityAudit'),
};
const director = new WorldDirector();
const mockSource = new MockEventSource();
const adapter = new TikFinityAdapter();
const audio = new AudioDirector({ onError:(message) => director.recordSystemNote(message) });
const channel = 'BroadcastChannel' in window ? new BroadcastChannel('no-chill-world-v1') : null;
let unsubscribeSource = null;
let overlayLastSeen = 0;
let lastPublishedAt = 0;
let lastRenderedState = '';
let audioRoute = 'console';
let armRevision = 0;
let loopbackOverlays = [];

const publisher = createLoopbackPublisher({
  onOverlays(overlays) {
    loopbackOverlays = overlays;
    syncAudioRoute();
  },
});

function currentName() {
  return (dom.name.value || 'ผู้ชม').replace(/[<>\r\n\t]/g, '').trim().slice(0, 22) || 'ผู้ชม';
}

function audioSettings() {
  return { music:dom.music.checked, voice:dom.voice.checked, level:Number(dom.volume.value) || 0 };
}

function attachSource() {
  mockSource.start();
  if (unsubscribeSource) return;
  unsubscribeSource = mockSource.subscribe(({ event, error }) => {
    if (error) director.rejectInvalid(error);
    else director.ingest(event);
    renderConsole();
  });
}

function detachSource() {
  mockSource.stop();
  unsubscribeSource?.();
  unsubscribeSource = null;
}

function publishProjection() {
  const envelope = publisher.publish(director.projectStage(), audioSettings(), audioRoute);
  if (channel) channel.postMessage(envelope);
  return envelope;
}

function playConsoleIfArmed() {
  if (audioRoute !== 'console' || armRevision) return;
  audio.setProgramLocal(true);
  if (director.state === 'running' && dom.music.checked) void audio.start();
}

function syncAudioRoute() {
  const next = selectProgramOutput(loopbackOverlays);
  if (next !== audioRoute) {
    audioRoute = next;
    audio.setProgramLocal(false);
    const envelope = publishProjection();
    armRevision = next === 'console' ? envelope.revision : 0;
  }
  if (audioRoute === 'console' && armRevision) {
    const acked = loopbackOverlays.length === 0 || loopbackOverlays.every((overlay) => overlay.ackRevision >= armRevision || overlay.ageMs >= 4000);
    if (acked) armRevision = 0;
  }
  playConsoleIfArmed();
  renderConsole();
}

function appendLog(item) {
  const row = document.createElement('li');
  const marker = document.createElement('span');
  marker.className = `event-marker ${['gift','comment','system','world'].includes(item.type) ? item.type : 'system'}`;
  const message = document.createElement('span'); message.className = 'feed-message'; message.textContent = item.text;
  const time = document.createElement('span'); time.className = 'feed-time'; time.textContent = item.time;
  row.append(marker, message, time);
  return row;
}

function renderFeed(logs) {
  const fragment = document.createDocumentFragment();
  logs.slice(0, 8).forEach((item) => fragment.append(appendLog(item)));
  if (!logs.length) {
    const empty = document.createElement('li'); empty.className = 'feed-empty';
    empty.textContent = 'เริ่มเกมเพื่อดูเหตุการณ์อัตโนมัติและ Mock Gift/Chat'; fragment.append(empty);
  }
  dom.feed.replaceChildren(fragment);
}

function renderConsole() {
  const projection = director.project();
  const state = projection.state;
  const freshOverlays = loopbackOverlays.filter((overlay) => overlay.ageMs < 4000);
  const channelFresh = Date.now() - overlayLastSeen < 5000;
  dom.status.textContent = state === 'running' ? 'PARTY RUNNING' : state === 'paused' ? 'PARTY PAUSED' : 'STANDBY';
  dom.hint.textContent = state === 'running' ? 'เกมกำลังเล่นเอง' : state === 'paused' ? 'เกมหยุดชั่วคราว' : 'พร้อมเริ่มเกม';
  dom.light.classList.toggle('active', state === 'running');
  dom.light.classList.toggle('paused', state === 'paused');
  dom.startLabel.textContent = state === 'paused' ? 'RESUME PARTY' : state === 'running' ? 'RUNNING' : 'START PARTY';
  dom.start.disabled = state === 'running';
  dom.pause.disabled = state !== 'running';
  dom.stop.disabled = state === 'stopped';
  dom.burst.disabled = state === 'stopped';
  document.querySelectorAll('[data-gift], [data-comment]').forEach((button) => { button.disabled = state === 'stopped'; });
  dom.name.disabled = state === 'stopped';
  dom.comment.disabled = state === 'stopped';
  dom.commentForm.querySelector('button[type="submit"]').disabled = state === 'stopped';
  dom.runtime.textContent = projection.clock;
  dom.queue.textContent = `${projection.stats.queueDepth} / ${projection.stats.queueCapacity}`;
  dom.received.textContent = projection.stats.received;
  dom.accepted.textContent = projection.stats.accepted;
  dom.processed.textContent = projection.stats.processed;
  dom.dropped.textContent = `${projection.stats.overflowRejected} / ${projection.stats.displaced}`;
  dom.invalid.textContent = projection.stats.invalid;
  dom.characterCount.textContent = `${Math.min(projection.characters.length, MAX_CHARACTERS)} / ${MAX_CHARACTERS}`;
  const connected = freshOverlays.length > 0 || channelFresh;
  const where = audioRoute === 'overlay' ? 'AUDIO ON OVERLAY' : 'AUDIO ON CONSOLE';
  dom.overlay.textContent = connected ? `OVERLAY CONNECTED · ${where}` : `OVERLAY WAITING · ${where}`;
  dom.overlay.title = freshOverlays.map((overlay) => `${overlay.id} ack ${overlay.ackRevision}`).join(', ');
  const adapterState = adapter.diagnostics();
  const adapterLabel = {
    disabled:'ADAPTER OFF', armed:'ADAPTER ARMED', connecting:'ADAPTER CONNECTING', open:'ADAPTER OPEN',
    reconnecting:'ADAPTER RECONNECTING', failed:'ADAPTER FAILED', stopped:'ADAPTER STOPPED', rejected:'ADAPTER REJECTED',
  };
  dom.tikfinityStatus.textContent = adapterLabel[adapterState.state] || adapterState.state.toUpperCase();
  dom.tikfinityDetail.textContent = adapterDetail(adapterState);
  const counts = adapterState.stats;
  dom.tikfinityStats.textContent = `received ${counts.received} · queued ${counts.queued} · played ${counts.played} · coalesced ${counts.coalesced} · rejected ${counts.rejected} · cancelled ${counts.cancelled} · fallback ${counts.fallbackAcks}`;
  renderGiftAudit(adapterState.audit);
  renderFeed(projection.logs);
  lastRenderedState = state;
}

function adapterDetail(diag) {
  const reason = diag.failure?.reason;
  if (diag.state === 'failed' || reason === 'reconnect-limit') {
    return `Failed after ${diag.maxAttempts} attempts. Turn the adapter off and on to try again. No further socket is opened.`;
  }
  if (diag.state === 'rejected' || reason === 'bad-port') return 'The port must be an integer from 1 to 65535. No socket was opened.';
  if (diag.state === 'reconnecting') {
    const why = reason === 'socket-error' ? 'Socket error.' : 'Connection closed.';
    return `${why} Reconnecting, attempt ${diag.reconnects} of ${diag.maxAttempts}.`;
  }
  if (diag.state === 'connecting') return `Connecting to ${diag.url}`;
  if (diag.state === 'open') return `Connected to ${diag.url}. An acknowledgement is not playback.`;
  if (diag.state === 'armed') return 'Armed. A socket opens only while the show is running.';
  if (diag.state === 'stopped') return 'Stopped. The socket is closed.';
  return 'Off. No socket until this box is checked and the show is running.';
}

function renderGiftAudit(entries) {
  const rows = (entries || []).filter((entry) => entry.giftId).slice(-4).reverse();
  const fragment = document.createDocumentFragment();
  if (!rows.length) {
    const empty = document.createElement('li');
    empty.textContent = 'No TikFinity gifts yet. An acknowledgement is not playback.';
    fragment.append(empty);
  }
  rows.forEach((entry) => {
    const played = entry.phase === 'played' && entry.played === true;
    const label = played ? 'PLAYED' : entry.phase === 'acknowledged' ? 'ACKNOWLEDGED' : String(entry.phase || 'NOTED').toUpperCase();
    const row = document.createElement('li');
    row.className = played ? 'audit-played' : 'audit-ack';
    row.textContent = `${label} ${entry.giftId} ×${entry.count ?? '?'} · ${entry.reason} · ${played ? 'playback started' : 'not played'}`;
    fragment.append(row);
  });
  dom.tikfinityAudit.replaceChildren(fragment);
}

function syncAdapter() {
  const port = Number(dom.tikfinityPort.value);
  if (Number.isInteger(port)) adapter.setPort(port);
  adapter.setEnabled(dom.tikfinityToggle.checked);
  adapter.start();
}

function startGame() {
  if (director.state === 'running') return;
  attachSource();
  audio.musicEnabled = dom.music.checked;
  audio.voiceEnabled = dom.voice.checked;
  audio.setLevel(dom.volume.value);
  audio.setProgramLocal(audioRoute === 'console' && !armRevision);
  director.start();
  syncAdapter();
  playConsoleIfArmed();
  renderConsole();
  publishProjection();
}

function pauseGame() {
  if (!director.pause()) return;
  audio.pause();
  renderConsole();
  publishProjection();
}

function stopGame() {
  const queuedIds = director.queueSnapshot().map((item) => item.eventId);
  detachSource();
  adapter.stop();
  director.stop();
  audio.stop();
  adapter.noteQueueCleared(queuedIds);
  renderConsole();
  publishProjection();
}

function emitChat(text) {
  if (!text.trim()) return;
  mockSource.emitChat(text, currentName());
}

function renderCast() {
  const colors = director.project().characters;
  const fragment = document.createDocumentFragment();
  colors.forEach((character) => {
    const member = document.createElement('div'); member.className = 'cast-member';
    const shape = document.createElement('span'); shape.className = 'cast-blob'; shape.style.background = character.color;
    const text = document.createElement('div');
    const name = document.createElement('strong'); name.textContent = character.alias;
    const trait = document.createElement('small'); trait.textContent = character.trait;
    text.append(name, trait); member.append(shape, text); fragment.append(member);
  });
  dom.cast.replaceChildren(fragment);
}

director.subscribeCues((cue) => {
  if (audioRoute === 'console' && !armRevision) audio.say(cue.text, cue.urgent, cue.id);
});
adapter.subscribe(({ event }) => {
  const result = director.ingest(event);
  adapter.noteAdmission(event, result);
  renderConsole();
  publishProjection();
});
director.subscribePlayed((played) => adapter.notePlayed(played));
if (channel) {
  channel.addEventListener('message', (message) => {
    if (message.data?.kind === 'request-projection') publishProjection();
    if (message.data?.kind === 'overlay-ready' || message.data?.kind === 'overlay-ack') {
      overlayLastSeen = Date.now();
      renderConsole();
    }
  });
}

dom.start.addEventListener('click', startGame);
dom.pause.addEventListener('click', pauseGame);
dom.stop.addEventListener('click', stopGame);
document.querySelectorAll('[data-gift]').forEach((button) => button.addEventListener('click', () => {
  mockSource.emitGift(button.dataset.gift, currentName());
}));
dom.commentForm.addEventListener('submit', (event) => {
  event.preventDefault(); const text = dom.comment.value; dom.comment.value = ''; emitChat(text);
});
document.querySelectorAll('[data-comment]').forEach((button) => button.addEventListener('click', () => emitChat(button.dataset.comment)));
dom.burst.addEventListener('click', () => { mockSource.emitBurst(100); renderConsole(); publishProjection(); });
dom.music.addEventListener('change', () => {
  if (director.state === 'running' && audioRoute === 'console') audio.setMusicEnabled(dom.music.checked);
  else { audio.musicEnabled = dom.music.checked; if (!dom.music.checked) audio.pause(); }
  publishProjection();
});
dom.voice.addEventListener('change', () => { audio.setVoiceEnabled(dom.voice.checked); publishProjection(); });
dom.volume.addEventListener('input', () => { audio.setLevel(dom.volume.value); publishProjection(); });
dom.spicy.addEventListener('change', () => director.setSpicyEnabled(dom.spicy.checked));
dom.chatSpeech.addEventListener('change', () => director.setChatSpeechEnabled(dom.chatSpeech.checked));
dom.tikfinityToggle.addEventListener('change', () => {
  adapter.setEnabled(dom.tikfinityToggle.checked);
  renderConsole();
});
dom.tikfinityPort.addEventListener('change', () => {
  const port = Number(dom.tikfinityPort.value);
  if (Number.isInteger(port)) adapter.setPort(port);
  renderConsole();
});

window.addEventListener('beforeunload', () => {
  detachSource(); adapter.stop(); director.stop(); audio.stop(); publishProjection(); channel?.close();
});

window.NO_CHILL_CONSOLE = {
  getState() {
    const projection = director.project();
    return {
      state:projection.state,
      giftCount:projection.giftCount,
      chaosCount:projection.chaosCount,
      commentCount:projection.commentCount,
      worldCount:projection.worldCount,
      queueDepth:projection.stats.queueDepth,
      queueCapacity:projection.stats.queueCapacity,
      accepted:projection.stats.accepted,
      processed:projection.stats.processed,
      dropped:projection.stats.dropped,
      overflowRejected:projection.stats.overflowRejected,
      displaced:projection.stats.displaced,
      cancelled:projection.stats.cancelled,
      cancelledGifts:projection.stats.cancelledGifts,
      lastProcessedSequence:projection.stats.lastProcessedSequence,
      audioRoute,
      programLocal:audio.programLocal,
      audioEnabled:audio.enabled,
      overlayCount:loopbackOverlays.length,
      revision:publisher.revision,
      sessionId:publisher.sessionId,
      adapter:adapter.diagnostics(),
    };
  },
};

renderCast();
renderConsole();
publishProjection();
let lastFrame = performance.now();
function tick() {
  const now = performance.now();
  let remaining = Math.min(Math.max(0, (now - lastFrame) / 1000), 1);
  lastFrame = now;
  while (remaining > 0) {
    const step = Math.min(0.05, remaining);
    director.advance(step);
    remaining -= step;
  }
  adapter.poll(Date.now());
  if (now - lastPublishedAt >= 100) { publishProjection(); lastPublishedAt = now; }
  if (director.state !== lastRenderedState || Math.floor(director.runSeconds) !== Math.floor(Number(dom.runtime.dataset.seconds || -1))) {
    dom.runtime.dataset.seconds = String(Math.floor(director.runSeconds));
    renderConsole();
  }
}
setInterval(tick, 32);
