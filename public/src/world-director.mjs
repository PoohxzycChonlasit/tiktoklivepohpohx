import { normalizeLiveEvent, sanitizeChatText } from './event-normalizer.mjs';

export const STAGE_WIDTH = 432;
export const STAGE_HEIGHT = 768;
export const MAX_CHARACTERS = 20;
export const MAX_PENDING_EVENTS = 80;
export const DEDUPE_WINDOW = 4096;

/** Admission rules for the single 80-slot queue. Accepted gifts are never the overflow victim. */
export const QUEUE_POLICY = Object.freeze({
  capacity: MAX_PENDING_EVENTS,
  dedupeWindow: DEDUPE_WINDOW,
  order: 'priority-descending, then admission-sequence-ascending',
  priorities: Object.freeze({ gift: 3, chat: 2, follow: 2, mock: 1, world: 0 }),
  overflow: 'reject the incoming event and keep every accepted gift',
  displacement: 'only a queued non-gift of strictly lower priority',
  acknowledgment: 'an admission sequence is acknowledged when that event is dequeued to play',
  stop: 'cancels unprocessed admissions, including gifts, and counts them',
});

const COLORS = ['#FFAA25','#FF466E','#3E9BFF','#F2F3EF','#B1B1B5','#FF7827','#DDB346','#A66D3F','#AA5EFF','#FF42A0','#FF3758','#FFB22E','#79D9B4','#73A2F6','#F0A96C','#B2A1FE','#F46E59','#95CCDA','#F4DA58','#A1A2BD'];
const SHAPES = ['round','squircle','bean','droplet','block','round','bean','squircle','droplet','round','block','bean','round','squircle','droplet','round','bean','squircle','round','block'];
const CAST = [
  ['ไอ้ส้มจี๊ด','ตัวป่วนประจำฟลอร์'],['เจ๊แสบ','ปากไวกว่าเพลง'],['ลุงหลุดบีต','เต้นไม่ตรงจังหวะ'],
  ['กะปิซ่า','ชอบแซงคิว'],['Mr. ง่วง','หลับทุกเพลง'],['ไข่ตุ๋นตึงจัด','มั่นหน้าไม่พัก'],
  ['จ่าเด้ง','เต้นเหมือนโดนไฟช็อต'],['ตู้เย็นซิ่ง','เร็วแต่หนัก'],['ยัยม่วงแสบ','จิกกัดเนียน ๆ'],
  ['หนูหิว','เต้นรอข้าว'],['เฮียจึ้ง','มั่นเกินเบอร์'],['ป๋าแป้ง','หายใจยังไม่ตรงบีต'],
  ['น้องมึน','ไม่รู้เรื่องแต่ร่วมวง'],['กัปตันงอแง','แย่งไมค์ประจำ'],['บะหมี่ปั่น','หมุนจนหลงทาง'],
  ['แมวแว้น','เฟี้ยวทั้งที่ไม่มีรถ'],['เจ้าก้อนซ่า','พลังล้น'],['สายรุ้งหลอน','โผล่มาทุกเพลง'],
  ['ข้าวเหนียวร็อก','ชอบโยกหัว'],['ยายตัวตึง','เจ้าแม่ฟลอร์'],
];
const GIFT_EFFECTS = Object.freeze({
  'mock:ping': { type:'ping', label:'HELLO SHOW', length:4.8, priority:3 },
  'mock:solo': { type:'solo', label:'SOLO DANCE', length:6.8, priority:3 },
  'mock:party': { type:'party', label:'PARTY MODE', length:7.6, priority:3 },
  'mock:chaos': { type:'chaos', label:'CHAOS DROP', length:9.2, priority:3 },
});
const MOCK_EFFECTS = Object.freeze({
  intro: GIFT_EFFECTS['mock:ping'],
  solo: GIFT_EFFECTS['mock:solo'],
  party: GIFT_EFFECTS['mock:party'],
  chaos: GIFT_EFFECTS['mock:chaos'],
});
const WORLD_EVENTS = [
  { name:'แอบหลับกลางฟลอร์', kind:'nap', length:5.5 },
  { name:'ศึกคนเต้นมั่ว', kind:'bounce', length:6.2 },
  { name:'หมุนจนโลกงง', kind:'spin', length:5.4 },
  { name:'แก๊งโยกพร้อมกัน', kind:'wave', length:6.8 },
  { name:'พื้นร้อนแล้วโว้ย', kind:'jump', length:5.8 },
  { name:'คลับแตก!', kind:'shake', length:5.5 },
];
const HEADLINERS = [
  (b)=>`มาดู ${b.alias} ดิ เต้นเหมือนพึ่งโดนสปริงดีดมาเลย`,
  (b)=>`${b.alias} บอกว่าเต้นเป็นนะ แต่ดูแล้วไม่ค่อยเชื่อว่ะ`,
  (b)=>`ใครปล่อย ${b.alias} เข้ามาเนี่ย ป่วนจนดีเจปวดหัวแล้ว`,
  (b)=>`${b.alias} แม่งมั่นใจเกินฝีมือไปไกลละ`,
  (b)=>`คลับนี้คนหล่อไม่มี มีแต่ ${b.alias} กับความมั่นใจล้วน ๆ`,
];
const SPICY_LINES = [
  (b)=>`เวรละ ${b.alias} เริ่มอีกแล้ว ใครก็ได้ห้ามที`,
  (b)=>`${b.alias} เอ๊ย! เต้นอะไรของแกวะ โคตรมั่วแต่โคตรสนุก`,
  (b)=>`แม่งเอ๊ย ใครเปิดโหมดป่วนให้ ${b.alias} เนี่ย`,
];
function randomChoice(values, random) { return values[Math.floor(random() * values.length)]; }
function hash(value) {
  let result = 2166136261;
  for (let i = 0; i < value.length; i += 1) { result ^= value.charCodeAt(i); result = Math.imul(result, 16777619); }
  return result >>> 0;
}
function formatTime(seconds) {
  const value = Math.floor(seconds);
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
}
function safeChat(text) {
  const safe = sanitizeChatText(text);
  return safe.speakable ? safe.text : '[filtered]';
}
function eventPriority(event) {
  if (event.type === 'gift') return QUEUE_POLICY.priorities.gift;
  if (event.type === 'chat') return QUEUE_POLICY.priorities.chat;
  if (event.type === 'follow') return QUEUE_POLICY.priorities.follow;
  return QUEUE_POLICY.priorities.mock;
}

function isGiftAdmission(item) {
  return item?.source === 'gift' || item?.event?.type === 'gift';
}

function makeCharacter([alias, trait], id) {
  return {
    id, user:null, alias, trait, color:COLORS[id], shape:SHAPES[id],
    seed:((id * 47 + 13) % 101) / 101, pose:id % 3, mood:'happy', lastActive:0, specialUntil:0,
  };
}

/** The only mutable owner of game state. Consumers receive copies from project(). */
export class WorldDirector {
  #random;
  #sequence = 0;
  #seen = new Set();
  #seenOrder = [];
  #cueListeners = new Set();
  #playListeners = new Set();
  #spicy = false;
  #chatSpeech = false;

  constructor({ random = Math.random } = {}) {
    this.#random = random;
    this.characters = CAST.slice(0, MAX_CHARACTERS).map(makeCharacter);
    this.logs = [{ type:'system', text:'พร้อมเล่นเกมจำลองในเครื่องนี้', time:'00:00' }];
    this.state = 'stopped';
    this.sceneTime = 0;
    this.runSeconds = 0;
    this.giftCount = 0;
    this.chaosCount = 0;
    this.commentCount = 0;
    this.worldCount = 0;
    this.current = null;
    this.pending = [];
    this.flashes = [];
    this.subtitle = 'เฮ้ย แก๊งมาแล้ว! กด START แล้วมาดูใครจะป่วนก่อน';
    this.focusLabel = '✦ THE FLOOR IS YOURS ✦';
    this.worldMode = 'AUTOPILOT: STANDBY';
    this.nextWorldAt = 7;
    this.nextSubtitleAt = 3;
    this.lastVoiceAt = -25;
    this.lastCueId = 0;
    this.cue = null;
    this.epoch = 0;
    this.stats = {
      received:0, accepted:0, processed:0, dropped:0, invalid:0, duplicates:0, unknownGift:0,
      overflowRejected:0, displaced:0, cancelled:0, cancelledGifts:0, lastProcessedSequence:0,
    };
  }

  subscribeCues(listener) { this.#cueListeners.add(listener); return () => this.#cueListeners.delete(listener); }
  subscribePlayed(listener) { this.#playListeners.add(listener); return () => this.#playListeners.delete(listener); }
  setSpicyEnabled(enabled) { this.#spicy = Boolean(enabled); }
  setChatSpeechEnabled(enabled) { this.#chatSpeech = Boolean(enabled); }

  rejectInvalid(error) {
    this.stats.invalid += 1;
    this.#log(`ข้ามเหตุการณ์ที่ไม่ถูกต้อง: ${String(error?.message || error || 'invalid event')}`, 'system');
  }

  recordSystemNote(message) { this.#log(String(message || 'Runtime notice'), 'system'); }

  start() {
    if (this.state === 'running') return false;
    const fresh = this.state === 'stopped';
    this.state = 'running';
    if (fresh) {
      this.epoch += 1;
      this.sceneTime = 0; this.runSeconds = 0; this.nextWorldAt = 7; this.nextSubtitleAt = 3;
      this.current = null; this.pending = []; this.flashes = [];
      this.worldMode = 'CLUB: GROOVING';
    }
    this.#setCaption(fresh
      ? 'เอ้า! NO CHILL CLUB เปิดแล้ว ใครจะเต้นมั่วก่อนวะเนี่ย!'
      : 'กลับมาแล้ว! ทุกคนเต้นต่อดิ รออะไรอยู่', true, true);
    this.#log(fresh ? 'เปิดเกม: ระบบเล่นเองจนกว่าเจ้าของจะกดหยุด' : 'กลับมาเล่นเกมต่อ', 'system');
    return true;
  }

  pause() {
    if (this.state !== 'running') return false;
    this.state = 'paused';
    this.#log('เจ้าของหยุดเกมชั่วคราว', 'system');
    return true;
  }

  stop() {
    if (this.state === 'stopped') return false;
    const cancelledGifts = this.pending.filter(isGiftAdmission).length;
    this.stats.cancelled += this.pending.length;
    this.stats.cancelledGifts += cancelledGifts;
    this.epoch += 1;
    this.cue = null;
    this.state = 'stopped';
    this.current = null; this.pending = []; this.flashes = [];
    this.worldMode = 'AUTOPILOT: STANDBY'; this.focusLabel = '✦ THE FLOOR IS YOURS ✦';
    this.subtitle = 'คลับพักก่อน กด START เมื่ออยากป่วนต่อ';
    this.#log(cancelledGifts
      ? `เจ้าของกด STOP — ยกเลิก Gift ที่รับแล้ว ${cancelledGifts} รายการ และเคลียร์คิว`
      : 'เจ้าของกด STOP — หยุดเกมและคิวเหตุการณ์', 'system');
    return true;
  }

  ingest(input) {
    let event;
    try { event = normalizeLiveEvent(input); }
    catch (error) { this.rejectInvalid(error); return { accepted:false, reason:'invalid' }; }
    this.stats.received += 1;
    if (this.#seen.has(event.eventId)) {
      this.stats.duplicates += 1;
      return { accepted:false, reason:'duplicate' };
    }
    this.#remember(event.eventId);
    if (this.state === 'stopped') {
      if (event.type === 'gift') this.#log(`รับ Gift ขณะหยุด: ${event.giftId} ยังไม่เข้าคิว`, 'gift');
      return { accepted:false, reason:'stopped', eventId:event.eventId };
    }

    let action;
    if (event.type === 'gift') {
      const effect = GIFT_EFFECTS[event.giftId];
      if (!effect) {
        this.stats.unknownGift += 1;
        const liveGift = String(event.giftId).startsWith('tiktok:');
        this.#log(liveGift
          ? `TikFinity Gift ${event.giftId} รับทราบแล้ว แต่ไม่ได้เล่นเอฟเฟกต์`
          : `ไม่รู้จัก Gift ID ${event.giftId}; ไม่เรียกเอฟเฟกต์`, 'system');
        return { accepted:false, reason:'unknown-gift' };
      }
      action = { source:'gift', type:effect.type, label:effect.label, length:effect.length, priority:effect.priority, event, eventId:event.eventId };
      this.#log(`${event.viewer.displayName} เรียก ${effect.label} ×${event.count} (จำลอง)`, 'gift');
    } else if (event.type === 'chat') {
      this.commentCount += 1;
      action = { source:'chat', type:'chat', label:'CHAT', length:0.45, priority:eventPriority(event), event, eventId:event.eventId };
      this.#log(`${event.viewer.displayName}: ${safeChat(event.text)}`, 'comment');
    } else if (event.type === 'follow') {
      action = { source:'viewer', type:'join', label:'WELCOME', length:2.2, priority:eventPriority(event), event, eventId:event.eventId };
      this.#log(`${event.viewer.displayName} เข้ามาร่วมวง (จำลอง)`, 'comment');
    } else {
      const effect = MOCK_EFFECTS[event.action];
      action = { source:'mock', type:effect.type, label:effect.label, length:effect.length, priority:eventPriority(event), event, eventId:event.eventId };
    }

    const result = this.#enqueue(action);
    if (result.accepted && event.type === 'gift') this.giftCount += event.count;
    if (result.accepted && this.current?.source === 'world') {
      this.current.endsAt = Math.min(this.current.endsAt, this.sceneTime + 0.85);
    }
    return result;
  }

  /** Advance frozen game time; paused/stopped states never advance or schedule effects. */
  advance(deltaSeconds) {
    if (this.state !== 'running' || !Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return;
    const dt = Math.min(deltaSeconds, 0.1);
    this.sceneTime += dt;
    this.runSeconds += dt;
    this.flashes = this.flashes.filter((flash) => this.sceneTime - flash.born < flash.life);

    if (this.current && this.sceneTime >= this.current.endsAt) this.#finishCurrent();
    if (!this.current && this.pending.length) this.#startNext();
    if (!this.current && !this.pending.length && this.sceneTime >= this.nextWorldAt) {
      this.#scheduleWorldEvent();
      this.nextWorldAt = this.sceneTime + 15 + this.#random() * 13;
      if (this.pending.length) this.#startNext();
    }
    if (!this.current && this.sceneTime >= this.nextSubtitleAt) {
      const cast = this.characters.filter((character) => !character.user);
      const character = randomChoice(cast.length ? cast : this.characters, this.#random);
      const pool = this.#spicy ? HEADLINERS.concat(SPICY_LINES) : HEADLINERS;
      this.#setCaption(randomChoice(pool, this.#random)(character), true, false);
      this.nextSubtitleAt = this.sceneTime + 17 + this.#random() * 10;
    }
  }

  project() {
    return {
      protocol:'no-chill-world/v1',
      state:this.state,
      sceneTime:this.sceneTime,
      runSeconds:this.runSeconds,
      giftCount:this.giftCount,
      chaosCount:this.chaosCount,
      commentCount:this.commentCount,
      worldCount:this.worldCount,
      characters:this.characters.map((character) => ({ ...character })),
      current:this.current ? { ...this.current, actors:[...this.current.actors] } : null,
      pendingCount:this.pending.length,
      flashes:this.flashes.map((flash) => ({ ...flash })),
      subtitle:this.subtitle,
      focusLabel:this.focusLabel,
      worldMode:this.worldMode,
      logs:this.logs.map((item) => ({ ...item })),
      stats:{ ...this.stats, queueDepth:this.pending.length, queueCapacity:MAX_PENDING_EVENTS },
      clock:formatTime(this.runSeconds),
      epoch:this.epoch,
      cue:this.cue ? { id:this.cue.id, text:this.cue.text, urgent:this.cue.urgent } : null,
    };
  }

  projectStage() {
    const snapshot = this.project();
    return {
      protocol:snapshot.protocol,
      state:snapshot.state,
      sceneTime:snapshot.sceneTime,
      runSeconds:snapshot.runSeconds,
      giftCount:snapshot.giftCount,
      chaosCount:snapshot.chaosCount,
      commentCount:snapshot.commentCount,
      worldCount:snapshot.worldCount,
      characters:snapshot.characters,
      current:snapshot.current,
      flashes:snapshot.flashes,
      subtitle:snapshot.subtitle,
      focusLabel:snapshot.focusLabel,
      worldMode:snapshot.worldMode,
      clock:snapshot.clock,
      epoch:snapshot.epoch,
      cue:snapshot.cue,
    };
  }

  /** Admission order currently waiting to play. Gifts in this list have not been dropped. */
  queueSnapshot() {
    return this.pending.map((item) => ({
      sequence:item.sequence,
      eventId:item.eventId,
      priority:item.priority,
      source:item.source,
      gift:isGiftAdmission(item),
    }));
  }

  #remember(id) {
    this.#seen.add(id); this.#seenOrder.push(id);
    if (this.#seenOrder.length > DEDUPE_WINDOW) this.#seen.delete(this.#seenOrder.shift());
  }

  #enqueue(action) {
    if (this.pending.length >= MAX_PENDING_EVENTS) {
      const displaceable = this.pending.filter((item) => !isGiftAdmission(item));
      const floor = displaceable.length ? Math.min(...displaceable.map((item) => item.priority)) : Infinity;
      if (!displaceable.length || action.priority <= floor) {
        this.stats.overflowRejected += 1;
        this.stats.dropped += 1;
        this.#log(isGiftAdmission(action)
          ? 'คิวเต็ม: ไม่รับ Gift ใหม่ และไม่ทิ้ง Gift ที่รับไว้แล้ว'
          : 'คิวเต็ม: ไม่รับเหตุการณ์ใหม่เพราะมันสำคัญไม่กว่าคิว', 'system');
        return { accepted:false, reason:'queue-full', eventId:action.eventId || null, sequence:null };
      }
      const victim = displaceable
        .filter((item) => item.priority === floor)
        .reduce((latest, item) => item.sequence > latest.sequence ? item : latest);
      if (isGiftAdmission(victim)) throw new Error('accepted gift events cannot be displaced');
      this.pending.splice(this.pending.indexOf(victim), 1);
      this.stats.displaced += 1;
      this.stats.dropped += 1;
      this.#log(`คิวเต็ม: ถอด ${victim.eventId || victim.label} ที่ยังไม่เล่น เพื่อรับเหตุการณ์สำคัญกว่า`, 'system');
    }
    this.#sequence += 1;
    const queued = { ...action, sequence:this.#sequence, eventId:action.eventId || `world:${this.#sequence}` };
    this.pending.push(queued);
    this.stats.accepted += 1;
    this.pending.sort((a, b) => b.priority - a.priority || a.sequence - b.sequence);
    return { accepted:true, reason:'accepted', queueDepth:this.pending.length, sequence:queued.sequence, eventId:queued.eventId };
  }

  #startNext() {
    const item = this.pending.shift();
    if (!item) return;
    this.stats.processed += 1;
    this.stats.lastProcessedSequence = item.sequence;
    for (const listener of this.#playListeners) listener({ eventId:item.eventId, sequence:item.sequence });
    if (item.event?.type === 'chat') {
      this.#startChat(item);
      return;
    }
    if (item.event?.type === 'follow') {
      this.#startFollow(item);
      return;
    }
    const viewer = item.event?.viewer?.displayName || '';
    const player = viewer ? this.#getPlayer(viewer) : null;
    const ids = item.source === 'world' ? item.actors
      : item.type === 'wave' ? this.#pickActors(4)
        : item.type === 'chaos' ? [player?.id ?? 0, ...this.#pickActors(3)]
          : player ? [player.id] : this.#pickActors(2);
    const actors = [...new Set(ids)].slice(0, 4);
    const action = {
      source:item.source, type:item.type, actors, who:viewer, length:item.length, label:item.label,
      text:item.text || '', startedAt:this.sceneTime, endsAt:this.sceneTime + item.length,
      demo:item.source === 'gift' && String(item.event?.giftId || '').startsWith('mock:'),
    };
    this.current = action;
    this.focusLabel = item.source === 'gift'
      ? `✦ ${item.label} · ${viewer.toUpperCase()} ✦`
      : `✦ ${item.label} ✦`;
    if (item.source === 'gift') {
      this.worldMode = item.type === 'chaos' ? 'AUTOPILOT: CHAOS!' : `SPECIAL: ${item.type.toUpperCase()}`;
      const spoken = {
        ping:`เฮ้ย ${viewer} มาแล้ว! เปิดทางให้คนใหม่หน่อย!`,
        solo:`ทุกคนหลบ ${viewer} จะโชว์เดี่ยว! เอ้า ลองดูดิว่าจะรอดไหม`,
        party:`เอ้า ${viewer} เปิดโหมดปาร์ตี้! ทั้งแก๊งอย่าเพิ่งหลับ!`,
        chaos:`โอ๊ย ${viewer} ทำคลับจะพังอีกละ! หนีกันยังไงไหววะเนี่ย`,
      }[item.type];
      if (item.type === 'chaos') this.chaosCount += 1;
      if (player) player.specialUntil = action.endsAt;
      this.#emitGiftFlashes();
      this.#setCaption(spoken, true, true);
    } else if (item.source === 'world') {
      this.worldMode = 'AUTOPILOT: WORLD EVENT';
      this.worldCount += 1;
      action.text = this.#npcBanter(action);
      this.current.text = action.text;
      this.#setCaption(action.text, true, false);
      this.#log(item.label, 'world');
    } else {
      this.worldMode = item.source === 'mock' ? `SPECIAL: ${item.type.toUpperCase()}` : 'AUTOPILOT: WELCOME';
      if (player) player.specialUntil = action.endsAt;
      this.#setCaption(`เอ้า ${viewer} เปิด ${item.label} แล้ว!`, true, false);
    }
  }

  #startChat(item) {
    const { viewer, text } = item.event;
    const safe = sanitizeChatText(text);
    const command = safe.text.toUpperCase().trim();
    if (!safe.speakable) {
      this.#log('ข้ามข้อความที่อาจไม่เหมาะกับการอ่านออกอากาศ', 'system');
      this.current = { source:'chat', type:'chat', actors:[], who:viewer.displayName, label:'CHAT SKIPPED', length:0.1, startedAt:this.sceneTime, endsAt:this.sceneTime + 0.1 };
      return;
    }
    if (command === 'JOIN') {
      const wasHere = Boolean(this.#findPlayer(viewer.displayName));
      const character = this.#getPlayer(viewer.displayName);
      character.lastActive = this.sceneTime;
      const spoken = wasHere
        ? `กลับมาแล้ว ${viewer.displayName}! ที่นี่ยังเต้นไม่เลิกเลย`
        : `เฮ้ย ${viewer.displayName} มาแล้ว! เข้ามาป่วนด้วยกันเลย`;
      this.#setCaption(spoken, true, false);
      this.current = { source:'chat', type:'join', actors:[character.id], who:viewer.displayName, label:'JOIN', length:0.55, startedAt:this.sceneTime, endsAt:this.sceneTime + 0.55 };
      this.worldMode = 'AUTOPILOT: WELCOME';
      return;
    }
    if (['DANCE','JUMP','SPIN','CHEER'].includes(command)) {
      const character = this.#getPlayer(viewer.displayName);
      character.pose = command === 'SPIN' ? 2 : command === 'JUMP' ? 1 : 0;
      character.lastActive = this.sceneTime; character.specialUntil = this.sceneTime + 4;
      this.#setCaption(command === 'CHEER'
        ? `${viewer.displayName} เชียร์ดังขนาดนี้ เพลงแทบหยุดเลย!`
        : `${viewer.displayName} สั่ง ${command.toLowerCase()} แล้ว เอาให้สุด!`, true, false);
      this.current = { source:'chat', type:command.toLowerCase(), actors:[character.id], who:viewer.displayName, label:command, length:0.55, startedAt:this.sceneTime, endsAt:this.sceneTime + 0.55 };
      this.worldMode = 'AUTOPILOT: CHAT';
      return;
    }
    this.current = { source:'chat', type:'chat', actors:[], who:viewer.displayName, label:'CHAT', length:0.1, startedAt:this.sceneTime, endsAt:this.sceneTime + 0.1 };
    if (this.#chatSpeech && this.sceneTime - this.lastVoiceAt > 10) {
      const spoken = `${viewer.displayName} บอกว่า ${safe.text}`;
      this.#setCaption(spoken, true, false);
    }
  }

  #startFollow(item) {
    const name = item.event.viewer.displayName;
    const character = this.#getPlayer(name);
    character.lastActive = this.sceneTime;
    this.current = { source:'viewer', type:'join', actors:[character.id], who:name, label:'WELCOME', length:item.length, startedAt:this.sceneTime, endsAt:this.sceneTime + item.length };
    this.focusLabel = `✦ ${name} JOINED ✦`;
    this.worldMode = 'AUTOPILOT: WELCOME';
    this.#setCaption(`เฮ้ย ${name} มาแล้ว! เข้ามาป่วนด้วยกันเลย`, true, false);
  }

  #finishCurrent() {
    this.current = null;
    if (this.pending.length) this.#startNext();
    else { this.focusLabel = '✦ THE FLOOR IS YOURS ✦'; this.worldMode = 'CLUB: GROOVING'; }
  }

  #scheduleWorldEvent() {
    const event = randomChoice(WORLD_EVENTS, this.#random);
    const actors = this.#pickActors(event.kind === 'wave' ? 4 : 2);
    const queued = { source:'world', type:event.kind, actors, label:event.name, text:'', length:event.length, priority:QUEUE_POLICY.priorities.world, eventId:null };
    this.#enqueue(queued);
  }

  #pickActors(count) {
    const result = [];
    while (result.length < count && result.length < MAX_CHARACTERS) {
      const id = Math.floor(this.#random() * MAX_CHARACTERS);
      if (!result.includes(id)) result.push(id);
      else result.push((id + result.length + 1) % MAX_CHARACTERS);
    }
    return result.slice(0, count);
  }

  #findPlayer(name) {
    const key = name.toLocaleLowerCase('th-TH');
    return this.characters.find((character) => character.user?.toLocaleLowerCase('th-TH') === key) || null;
  }

  #getPlayer(name) {
    const existing = this.#findPlayer(name);
    if (existing) return existing;
    let character = this.characters.find((item) => item.user === null);
    if (!character) {
      const spotlight = new Set(this.current?.actors || []);
      const candidates = this.characters.filter((item) => !spotlight.has(item.id));
      character = (candidates.length ? candidates : this.characters)
        .slice().sort((a, b) => a.lastActive - b.lastActive)[0];
      this.#log(`${character.user || 'ผู้ชม'} ออกจากช่องบนจอเพื่อให้ผู้เล่นใหม่เข้ามา`, 'system');
    }
    const idHash = hash(name);
    character.user = name; character.color = COLORS[idHash % COLORS.length];
    character.shape = SHAPES[(idHash >>> 5) % SHAPES.length];
    character.mood = 'happy'; character.pose = idHash % 3; character.lastActive = this.sceneTime;
    return character;
  }

  #npcBanter(event) {
    const name = (id) => this.characters[id]?.user || this.characters[id]?.alias || 'เจ้าก้อนลึกลับ';
    const a = name(event.actors[0]); const b = name(event.actors[1] ?? event.actors[0]);
    const lines = {
      nap:`${a} จะหลับกลางฟลอร์อีกละ เฮ้ย ${b} ปลุกมันหน่อย!`,
      bounce:`${a} ท้า ${b} เต้นแข่งกัน! บอกเลยว่าสองคนนี้มั่วสูสีกันมาก`,
      spin:`โอ๊ย ${a} หมุนจนหาทางกลับไม่เจอแล้ว จะฮาไปไหนเนี่ย`,
      wave:`เอ้า ${a} เริ่มโยก! ${b} ยังตามบีตไม่ทันเลย`,
      jump:`พื้นร้อนแล้วโว้ย ${a} กระโดดก่อน! ${b} มัวแต่งงอะไร`,
      shake:`เฮ้ย ${a} กับ ${b} ทำเวทีสั่นอีกแล้ว เดี๋ยวของพัง!`,
    };
    return lines[event.type] || `${a} ก่อเรื่องอีกแล้ว`;
  }

  #emitGiftFlashes() {
    for (let i = 0; i < 17; i += 1) {
      this.flashes.push({ x:40 + this.#random() * 350, y:155 + this.#random() * 470,
        vx:(this.#random() - 0.5) * 45, vy:-(20 + this.#random() * 60), born:this.sceneTime,
        life:1 + this.#random() * 1.6, color:randomChoice(COLORS, this.#random), r:3 + this.#random() * 4 });
    }
  }

  #setCaption(text, speak, urgent) {
    this.subtitle = String(text || '').slice(0, 180);
    if (!speak) return;
    this.lastVoiceAt = this.sceneTime;
    this.lastCueId += 1;
    this.cue = { id:this.lastCueId, text:this.subtitle, urgent:Boolean(urgent) };
    for (const listener of this.#cueListeners) listener({ ...this.cue });
  }

  #log(text, type = 'system') {
    this.logs.unshift({ type, text:String(text).slice(0, 180), time:formatTime(this.runSeconds) });
    this.logs.length = Math.min(this.logs.length, 30);
  }
}

/** Static view seed only; it creates no controller and can never mutate game state. */
export function createStandbyProjection() {
  return {
    protocol:'no-chill-world/v1', state:'stopped', sceneTime:0, runSeconds:0,
    giftCount:0, chaosCount:0, commentCount:0, worldCount:0,
    characters:CAST.slice(0, MAX_CHARACTERS).map(makeCharacter), current:null, pendingCount:0, flashes:[],
    subtitle:'เฮ้ย แก๊งมาแล้ว! กด START แล้วมาดูใครจะป่วนก่อน',
    focusLabel:'✦ THE FLOOR IS YOURS ✦', worldMode:'AUTOPILOT: STANDBY',
    logs:[], stats:{ received:0, accepted:0, processed:0, dropped:0, invalid:0, duplicates:0, unknownGift:0, overflowRejected:0, displaced:0, cancelled:0, cancelledGifts:0, lastProcessedSequence:0, queueDepth:0, queueCapacity:MAX_PENDING_EVENTS }, clock:'00:00', epoch:0, cue:null,
  };
}

export function characterCount(characters) { return Math.min(MAX_CHARACTERS, Array.isArray(characters) ? characters.length : 0); }
export function spotlightIds(projection) {
  const characters = projection?.characters || [];
  const current = projection?.current;
  if (current?.source === 'gift') {
    const main = current.actors?.[0];
    const others = characters.filter((character) => character.id !== main)
      .sort((a, b) => Number(Boolean(b.user)) - Number(Boolean(a.user))).slice(0, current.type === 'chaos' ? 3 : 2).map((character) => character.id);
    return [...new Set([main, ...others].filter(Number.isInteger))].slice(0, 4);
  }
  if (current?.source === 'world') return [...new Set([...(current.actors || []), 0, 1])].slice(0, 4);
  const recentViewers = characters.filter((character) => character.user).slice()
    .sort((a, b) => b.lastActive - a.lastActive).slice(0, 3).map((character) => character.id);
  const ambientCast = characters.filter((character) => !character.user).slice(0, 3).map((character) => character.id);
  return [...recentViewers, ...ambientCast].slice(0, 3);
}

export const GAME_RULES = Object.freeze({
  maxCharacters:MAX_CHARACTERS,
  maxPendingEvents:MAX_PENDING_EVENTS,
  mockGiftIds:Object.freeze(Object.keys(GIFT_EFFECTS)),
});
