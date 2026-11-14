import { normalizeLiveEvent, sanitizeChatText } from './event-normalizer.mjs';
import { BAR_LAYOUT, routeToTarget } from './bar-layout.mjs';

export const STAGE_WIDTH = 432;
export const STAGE_HEIGHT = 768;
export const MAX_CHARACTERS = 20;
export const MAX_PENDING_EVENTS = 80;
export const DEDUPE_WINDOW = 4096;

/** Admission rules for the single 80-slot queue. Accepted gifts are never the overflow victim. */
export const QUEUE_POLICY = Object.freeze({
  capacity: MAX_PENDING_EVENTS,
  dedupeWindow: DEDUPE_WINDOW,
  deduplication: 'accepted events and terminal unknown-Gift IDs are retained; stopped and queue-full events may retry',
  order: 'priority-descending, then admission-sequence-ascending',
  priorities: Object.freeze({ gift: 3, chat: 2, follow: 2, mock: 1, world: 0 }),
  overflow: 'reject the incoming event and keep every accepted gift',
  displacement: 'only a queued non-gift of strictly lower priority',
  acknowledgment: 'enqueue returns acceptance and a sequence; dequeue reports playback-started; rejection carries a reason; Stop counts queued Gift cancellations',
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
  'mock:solo': { type:'solo', label:'GIFT FOCUS', length:6.8, priority:3 },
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
    speechText:'', speechUntil:0, speechDemo:false,
    identityKey:null, avatarRef:null, position:{x:6+id%4,y:8+Math.floor(id/4)}, action:null, lastBarResult:null, lastSofaResult:null, autonomy:null,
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
  #barOccupant = null;
  #barLayout;
  #sofaOccupant = null;
  #sofaLayout;
  #autonomy = null;

  constructor({ random = Math.random, barLayout = BAR_LAYOUT, sofaLayout = null } = {}) {
    this.#random = random;
    this.#barLayout = barLayout;
    this.#sofaLayout = sofaLayout;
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

  /** Register a small autonomous cast before start; positions and activity clocks remain Director-owned. */
  configureAutonomy({ actors, activities, layout = this.#barLayout, sofaLayout = this.#sofaLayout, speed = 2.4, minimumSpacing = 1.6, idleSeconds = [1.5, 3.5], collision = null, viewerCollision = null } = {}) {
    if (this.state !== 'stopped' || this.sceneTime !== 0 || this.#autonomy) throw new Error('Autonomy must be configured once before the Director starts');
    if (!Array.isArray(actors) || actors.length !== 5) throw new TypeError('Autonomy requires exactly five actor registrations');
    if (!layout || !Number.isInteger(layout.width) || !Number.isInteger(layout.height) || !Array.isArray(layout.blocked)) throw new TypeError('Autonomy requires a valid registered scene layout');
    if (!Number.isFinite(speed) || speed <= 0 || !Number.isFinite(minimumSpacing) || minimumSpacing <= 0) throw new RangeError('Autonomy speed and spacing must be positive');
    const range = (value, label) => {
      if (!Array.isArray(value) || value.length !== 2 || !Number.isFinite(value[0]) || !Number.isFinite(value[1]) || value[0] <= 0 || value[1] < value[0]) throw new RangeError(`${label} must be a positive [minimum, maximum] range`);
      return Object.freeze([...value]);
    };
    const idleRange = range(idleSeconds, 'idleSeconds');
    const footprint = value => {
      if (!value || !Number.isFinite(value.halfWidth) || value.halfWidth <= 0 || !Number.isFinite(value.top) || value.top <= 0 || !Number.isFinite(value.bottom) || value.bottom < 0) throw new TypeError('Autonomy collision footprints require positive screen-space bounds');
      return Object.freeze({ halfWidth:value.halfWidth, top:value.top, bottom:value.bottom });
    };
    const collisionBounds = footprint(collision || { halfWidth:1, top:1, bottom:0 });
    const viewerBounds = viewerCollision ? footprint(viewerCollision) : collisionBounds;
    const basisX = collision?.basisX || [1, 0];
    const basisY = collision?.basisY || [0, 1];
    if (!Array.isArray(basisX) || basisX.length !== 2 || !basisX.every(Number.isFinite) || !Array.isArray(basisY) || basisY.length !== 2 || !basisY.every(Number.isFinite)) throw new TypeError('Autonomy requires a finite two-axis screen projection basis');
    if (!Array.isArray(activities) || activities.length < actors.length) throw new TypeError('Autonomy requires distinct registered activity destinations');
    const points = new Set();
    const blocked = new Set(layout.blocked.map(point => `${point.x},${point.y}`));
    const validPoint = point => point && Number.isInteger(point.x) && Number.isInteger(point.y)
      && point.x >= 0 && point.y >= 0 && point.x < layout.width && point.y < layout.height
      && !blocked.has(`${point.x},${point.y}`);
    const validSofaPoint = point => point && Number.isInteger(point.x) && Number.isInteger(point.y)
      && point.x >= 0 && point.y >= 0 && point.x < layout.width && point.y < layout.height;
    let normalizedSofa = null;
    if (sofaLayout) {
      const seatAnchor = sofaLayout.seatAnchor, entryAnchor = sofaLayout.entryAnchor, approach = sofaLayout.approach;
      const resumeAnchor = sofaLayout.resumeAnchor || approach;
      const autonomousResumeAnchor = sofaLayout.autonomousResumeAnchor || resumeAnchor;
      if (sofaLayout.id !== 'vip-sofa' || sofaLayout.kind !== 'seat' || sofaLayout.capacity !== 1
        || !validSofaPoint(seatAnchor) || !validPoint(entryAnchor) || !validPoint(approach)
        || !validPoint(resumeAnchor) || !validPoint(autonomousResumeAnchor)
        || !blocked.has(`${seatAnchor.x},${seatAnchor.y}`)
        || Math.abs(entryAnchor.x - seatAnchor.x) + Math.abs(entryAnchor.y - seatAnchor.y) !== 1
        || !routeToTarget(entryAnchor, approach, layout)
        || !routeToTarget(entryAnchor, resumeAnchor, layout)
        || !routeToTarget(entryAnchor, autonomousResumeAnchor, layout)
        || !Number.isFinite(sofaLayout.speed) || sofaLayout.speed <= 0
        || !Number.isFinite(sofaLayout.standSeconds) || sofaLayout.standSeconds <= 0
        || !Number.isFinite(sofaLayout.navigationTimeoutSeconds) || sofaLayout.navigationTimeoutSeconds <= 0) {
        throw new TypeError('VIP sofa requires one blocked seat anchor, adjacent walkable entry, reachable approach, and positive timing values');
      }
      const sitSeconds = range(sofaLayout.sitSeconds || [4, 6], 'vip-sofa.sitSeconds');
      normalizedSofa = Object.freeze({
        id:sofaLayout.id, kind:sofaLayout.kind, capacity:sofaLayout.capacity,
        seatAnchor:Object.freeze({ ...seatAnchor }), entryAnchor:Object.freeze({ ...entryAnchor }),
        approach:Object.freeze({ ...approach }), resumeAnchor:Object.freeze({ ...resumeAnchor }),
        autonomousResumeAnchor:Object.freeze({ ...autonomousResumeAnchor }),
        speed:sofaLayout.speed, sitSeconds,
        standSeconds:sofaLayout.standSeconds, navigationTimeoutSeconds:sofaLayout.navigationTimeoutSeconds,
      });
    }
    const normalizedActivities = new Map();
    for (const item of activities) {
      if (!item || typeof item.id !== 'string' || !item.id || normalizedActivities.has(item.id)
        || !['dance','sofa'].includes(item.kind) || !validPoint(item.target)
        || (item.kind === 'sofa' && (!normalizedSofa || item.id !== normalizedSofa.id
          || item.target.x !== normalizedSofa.approach.x || item.target.y !== normalizedSofa.approach.y))) {
        throw new TypeError('Each autonomous activity needs a unique registered dance or sofa destination');
      }
      const targetKey = `${item.target.x},${item.target.y}`;
      if (points.has(targetKey)) throw new TypeError(`Autonomy activity destinations must be distinct (${targetKey})`);
      points.add(targetKey);
      normalizedActivities.set(item.id, Object.freeze({
        id:item.id, kind:item.kind, target:Object.freeze({ ...item.target }),
        durationSeconds:range(item.durationSeconds || [6, 10], `${item.id}.durationSeconds`),
        cooldownSeconds:range(item.cooldownSeconds || [3, 6], `${item.id}.cooldownSeconds`),
      }));
    }
    const ids = new Set();
    const normalizedActors = actors.map(item => {
      if (!item || !Number.isInteger(item.id) || item.id < 0 || item.id >= this.characters.length || ids.has(item.id) || !validPoint(item.start)) throw new TypeError('Each autonomous actor needs a unique roster id and walkable start cell');
      ids.add(item.id);
      const activityIds = Array.isArray(item.activityIds) ? [...new Set(item.activityIds)] : [...normalizedActivities.keys()];
      if (!activityIds.length || activityIds.some(id => !normalizedActivities.has(id))) throw new TypeError(`Actor ${item.id} references an unknown or empty activity set`);
      return Object.freeze({ id:item.id, start:Object.freeze({ ...item.start }), activityIds:Object.freeze(activityIds) });
    });
    for (let i = 0; i < normalizedActors.length; i += 1) {
      for (let j = i + 1; j < normalizedActors.length; j += 1) {
        const a = normalizedActors[i].start, b = normalizedActors[j].start;
        const screenA = { x:basisX[0] * a.x + basisY[0] * a.y, y:basisX[1] * a.x + basisY[1] * a.y };
        const screenB = { x:basisX[0] * b.x + basisY[0] * b.y, y:basisX[1] * b.x + basisY[1] * b.y };
        const overlaps = Math.abs(screenA.x - screenB.x) < collisionBounds.halfWidth * 2
          && screenA.y + collisionBounds.bottom > screenB.y - collisionBounds.top
          && screenB.y + collisionBounds.bottom > screenA.y - collisionBounds.top;
        if (Math.hypot(a.x - b.x, a.y - b.y) < minimumSpacing || overlaps) throw new RangeError('Autonomous actor start cells violate spacing or projected collision bounds');
      }
    }
    this.#barLayout = layout;
    if (normalizedSofa) this.#sofaLayout = normalizedSofa;
    this.#autonomy = {
      actors:normalizedActors,
      actorIds:ids,
      activities:normalizedActivities,
      speed,
      minimumSpacing,
      collision:{ ...collisionBounds, basisX:[...basisX], basisY:[...basisY] },
      viewerCollision:viewerBounds,
      idleSeconds:idleRange,
      cursor:new Map(normalizedActors.map(actor => [actor.id, 0])),
    };
    this.#resetAutonomy();
    return true;
  }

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
      this.#resetAutonomy();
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
    for (const character of this.characters) {
      if (character.action && !['completed','cancelled','resumed'].includes(character.action.state)) {
        character.action = {...character.action, state:'cancelled', reason:'stopped'};
        if (character.action.objectId === 'vip-sofa') character.lastSofaResult = {eventId:character.action.eventId, state:'cancelled', reason:'stopped'};
        else character.lastBarResult = {eventId:character.action.eventId, state:'cancelled', reason:'stopped'};
      }
    }
    this.#barOccupant = null;
    this.#sofaOccupant = null;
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
    if (this.state === 'stopped') {
      if (event.type === 'gift') this.#log(`รับ Gift ขณะหยุด: ${event.giftId} ยังไม่เข้าคิว`, 'gift');
      return { accepted:false, reason:'stopped', eventId:event.eventId };
    }

    let action;
    if (event.type === 'gift') {
      const effect = GIFT_EFFECTS[event.giftId];
      if (!effect) {
        this.#remember(event.eventId);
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
    if (result.accepted) this.#remember(event.eventId);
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
    this.#advanceBar(dt);
    this.#advanceSofa(dt);
    this.#advanceAutonomy(dt);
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
      characters:this.characters.map((character) => ({ ...character, position:{...character.position}, action:character.action ? {...character.action, route:undefined} : null, lastBarResult:character.lastBarResult ? {...character.lastBarResult} : null, lastSofaResult:character.lastSofaResult ? {...character.lastSofaResult} : null, autonomy:character.autonomy ? {...character.autonomy, destination:character.autonomy.destination ? {...character.autonomy.destination} : null, route:undefined} : null })),
      bar:{occupantId:this.#barOccupant, approach:{...this.#barLayout.approach}},
      sofa:this.#sofaLayout ? { id:this.#sofaLayout.id, occupantId:this.#sofaOccupant, seatAnchor:{...this.#sofaLayout.seatAnchor}, entryAnchor:{...this.#sofaLayout.entryAnchor}, approach:{...this.#sofaLayout.approach} } : null,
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
      bar:snapshot.bar,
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

  #between(range) {
    const amount = Math.max(0, Math.min(0.999999, Number(this.#random()) || 0));
    return range[0] + (range[1] - range[0]) * amount;
  }

  #resetAutonomy() {
    if (!this.#autonomy) return;
    this.#autonomy.cursor.clear();
    for (let index = 0; index < this.#autonomy.actors.length; index += 1) {
      const registration = this.#autonomy.actors[index];
      const character = this.characters[registration.id];
      character.user = null;
      character.identityKey = null;
      character.avatarRef = null;
      character.position = { ...registration.start };
      character.action = null;
      character.lastBarResult = null;
      character.lastSofaResult = null;
      character.autonomy = {
        state:'idle', activityId:null, activityKind:null, destination:null,
        remaining:this.#between(this.#autonomy.idleSeconds), cooldownRemaining:0,
        route:null, index:0, blockedFor:0,
      };
      this.#autonomy.cursor.set(registration.id, 0);
    }
  }

  #autonomousCharacter(character) {
    return Boolean(this.#autonomy?.actorIds.has(character.id));
  }

  #collisionFor(character) {
    if (character.user) return this.#autonomy.viewerCollision;
    return this.#autonomousCharacter(character) ? this.#autonomy.collision : null;
  }

  #screenFoot(position) {
    const { basisX, basisY } = this.#autonomy.collision;
    return { x:basisX[0] * position.x + basisY[0] * position.y, y:basisX[1] * position.x + basisY[1] * position.y };
  }

  #footprintsOverlap(a, aBounds, b, bBounds, padding = 0) {
    if (!aBounds || !bBounds) return false;
    const screenA = this.#screenFoot(a), screenB = this.#screenFoot(b);
    const horizontal = Math.abs(screenA.x - screenB.x) < aBounds.halfWidth + bBounds.halfWidth + padding;
    const vertical = screenA.y + aBounds.bottom + padding / 2 > screenB.y - bBounds.top - padding / 2
      && screenB.y + bBounds.bottom + padding / 2 > screenA.y - aBounds.top - padding / 2;
    return horizontal && vertical;
  }

  #autonomyBlockedCells(excludedId, includeReservations = true, screenPadding = 0) {
    if (!this.#autonomy) return [];
    const blocked = new Map();
    for (const other of this.characters) {
      if (other.id === excludedId || (!other.user && !this.#autonomousCharacter(other))) continue;
      const p = other.position;
      if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
      const radius = this.#autonomy.minimumSpacing;
      for (let x = Math.max(0, Math.floor(p.x - radius)); x <= Math.min(this.#barLayout.width - 1, Math.ceil(p.x + radius)); x += 1) {
        for (let y = Math.max(0, Math.floor(p.y - radius)); y <= Math.min(this.#barLayout.height - 1, Math.ceil(p.y + radius)); y += 1) {
          if (Math.hypot(x - p.x, y - p.y) < radius - 1e-6) blocked.set(`${x},${y}`, { x, y });
        }
      }
      const xs = [Math.floor(p.x), Math.ceil(p.x)], ys = [Math.floor(p.y), Math.ceil(p.y)];
      for (const x of xs) for (const y of ys) {
        if (x >= 0 && y >= 0 && x < this.#barLayout.width && y < this.#barLayout.height) blocked.set(`${x},${y}`, { x, y });
      }
      const otherBounds = this.#collisionFor(other);
      if (otherBounds) {
        for (let x = 0; x < this.#barLayout.width; x += 1) for (let y = 0; y < this.#barLayout.height; y += 1) {
          const cell = { x, y };
          if (this.#footprintsOverlap(cell, this.#autonomy.collision, p, otherBounds, screenPadding)) blocked.set(`${x},${y}`, cell);
        }
      }
    }
    if (includeReservations) {
      for (const other of this.characters) {
        if (other.id === excludedId || !this.#autonomousCharacter(other)) continue;
        const state = other.autonomy;
        if (!state?.destination || !['navigating','dancing'].includes(state.state)) continue;
        blocked.set(`${state.destination.x},${state.destination.y}`, { ...state.destination });
        for (let x = 0; x < this.#barLayout.width; x += 1) for (let y = 0; y < this.#barLayout.height; y += 1) {
          const cell = { x, y };
          if (this.#footprintsOverlap(cell, this.#autonomy.collision, state.destination, this.#autonomy.collision, screenPadding)) blocked.set(`${x},${y}`, cell);
        }
      }
    }
    return [...blocked.values()];
  }

  #movementBlocks(character, screenPadding = 0, includeReservations = true) {
    const blocked = this.#autonomyBlockedCells(character.id, includeReservations, screenPadding);
    const p = character.position;
    const startCells = new Set();
    if (Number.isInteger(p.x)) {
      startCells.add(`${p.x},${Math.floor(p.y)}`);
      startCells.add(`${p.x},${Math.ceil(p.y)}`);
    } else if (Number.isInteger(p.y)) {
      startCells.add(`${Math.floor(p.x)},${p.y}`);
      startCells.add(`${Math.ceil(p.x)},${p.y}`);
    }
    return blocked.filter(cell => !startCells.has(`${cell.x},${cell.y}`));
  }

  #chooseAutonomyActivity(character) {
    const state = character.autonomy;
    const registration = this.#autonomy.actors.find(item => item.id === character.id);
    const ids = registration.activityIds;
    const initial = this.#autonomy.cursor.get(character.id) || 0;
    for (let offset = 0; offset < ids.length; offset += 1) {
      const choiceIndex = (initial + offset) % ids.length;
      const activity = this.#autonomy.activities.get(ids[choiceIndex]);
      if (activity.kind === 'sofa') {
        if (this.#sofaOccupant !== null) continue;
        const eventId = `autonomy:sofa:${this.epoch}:${character.id}:${Math.floor(this.sceneTime * 10)}`;
        if (!this.#requestSofa(character, eventId, { autonomous:true, durationSeconds:this.#between(activity.durationSeconds) })) continue;
        this.#autonomy.cursor.set(character.id, (choiceIndex + 1) % ids.length);
        return true;
      }
      const reserved = this.characters.some(other => other.id !== character.id
        && this.#autonomousCharacter(other)
        && ['navigating','dancing'].includes(other.autonomy?.state)
        && other.autonomy.destination?.x === activity.target.x
        && other.autonomy.destination?.y === activity.target.y);
      if (reserved) continue;
      const route = routeToTarget(character.position, activity.target, this.#barLayout, this.#movementBlocks(character));
      if (!route) continue;
      this.#autonomy.cursor.set(character.id, (choiceIndex + 1) % ids.length);
      state.activityId = activity.id;
      state.activityKind = activity.kind;
      state.destination = { ...activity.target };
      state.route = route;
      state.index = 1;
      state.duration = this.#between(activity.durationSeconds);
      state.remaining = 0;
      state.blockedFor = 0;
      state.state = 'navigating';
      return true;
    }
    state.remaining = Math.min(0.75, this.#autonomy.idleSeconds[0]);
    return false;
  }

  #replanAutonomy(character) {
    const state = character.autonomy;
    const activity = this.#autonomy.activities.get(state.activityId);
    if (!activity) return false;
    const route = routeToTarget(character.position, activity.target, this.#barLayout, this.#movementBlocks(character));
    if (!route) return false;
    state.route = route;
    state.index = 1;
    return true;
  }

  #releaseBlockedAutonomyActivity(character) {
    const state = character.autonomy;
    const activity = this.#autonomy.activities.get(state.activityId);
    state.state = 'idle';
    state.remaining = this.#between(this.#autonomy.idleSeconds);
    state.cooldownRemaining = this.#between(activity?.cooldownSeconds || [3, 6]);
    state.activityId = null;
    state.activityKind = null;
    state.destination = null;
    state.route = null;
    state.index = 0;
    state.blockedFor = 0;
  }

  #canAutonomyMove(character, position) {
    for (const other of this.characters) {
      if (other.id === character.id || (!other.user && !this.#autonomousCharacter(other))) continue;
      if (Math.hypot(position.x - other.position.x, position.y - other.position.y) < this.#autonomy.minimumSpacing - 1e-6
        || this.#footprintsOverlap(position, this.#autonomy.collision, other.position, this.#collisionFor(other))) return false;
    }
    return true;
  }

  #canBarMove(character, position) {
    if (!this.#autonomy) return true;
    for (const other of this.characters) {
      if (other.id === character.id || (!other.user && !this.#autonomousCharacter(other))) continue;
      if (Math.hypot(position.x - other.position.x, position.y - other.position.y) < this.#autonomy.minimumSpacing - 1e-6
        || this.#footprintsOverlap(position, this.#autonomy.viewerCollision, other.position, this.#collisionFor(other))) return false;
    }
    return true;
  }

  #replanBar(character, action) {
    const route = routeToTarget(character.position, this.#barLayout.approach, this.#barLayout, this.#movementBlocks(character, 0, false));
    if (!route) {
      action.state = 'cancelled';
      action.reason = 'occupied';
      character.lastBarResult = { eventId:action.eventId, state:'cancelled', reason:'occupied' };
      this.#barOccupant = null;
      return false;
    }
    action.route = route;
    action.index = 1;
    action.state = 'navigating';
    return true;
  }

  #advanceAutonomy(dt) {
    if (!this.#autonomy) return;
    actorsLoop: for (const registration of this.#autonomy.actors) {
      const character = this.characters[registration.id];
      const state = character.autonomy;
      if (!state) continue;
      if (character.action?.objectId === 'vip-sofa' && !['completed','cancelled','resumed'].includes(character.action.state)) continue;
      if (state.state === 'idle') {
        state.remaining = Math.max(0, state.remaining - dt);
        state.cooldownRemaining = Math.max(0, state.cooldownRemaining - dt);
        if (state.remaining <= 1e-9 && state.cooldownRemaining <= 1e-9) this.#chooseAutonomyActivity(character);
        continue;
      }
      if (state.state === 'dancing') {
        state.remaining -= dt;
        if (state.remaining <= 1e-9) {
          const activity = this.#autonomy.activities.get(state.activityId);
          state.state = 'idle';
          state.remaining = this.#between(this.#autonomy.idleSeconds);
          state.cooldownRemaining = this.#between(activity?.cooldownSeconds || [3, 6]);
          state.activityId = null;
          state.activityKind = null;
          state.destination = null;
          state.route = null;
          state.index = 0;
        }
        continue;
      }
      if (state.state !== 'navigating') continue;
      let distance = this.#autonomy.speed * dt;
      while (distance > 1e-9 && state.index < state.route.length) {
        const target = state.route[state.index];
        const dx = target.x - character.position.x, dy = target.y - character.position.y;
        const length = Math.hypot(dx, dy);
        if (length <= distance + 1e-9) {
          if (!this.#canAutonomyMove(character, target)) {
            state.blockedFor += dt;
            if (state.blockedFor >= 0.6
              && (!this.#replanAutonomy(character) || state.blockedFor >= 2)) {
              this.#releaseBlockedAutonomyActivity(character);
            }
            continue actorsLoop;
          }
          character.position = { ...target };
          state.blockedFor = 0;
          distance -= length;
          state.index += 1;
        } else {
          const next = { x:character.position.x + dx * distance / length, y:character.position.y + dy * distance / length };
          if (!this.#canAutonomyMove(character, next)) {
            state.blockedFor += dt;
            if (state.blockedFor >= 0.6
              && (!this.#replanAutonomy(character) || state.blockedFor >= 2)) {
              this.#releaseBlockedAutonomyActivity(character);
            }
            continue actorsLoop;
          }
          character.position = next;
          state.blockedFor = 0;
          distance = 0;
        }
      }
      if (state.index >= state.route.length) {
        const activity = this.#autonomy.activities.get(state.activityId);
        state.state = activity?.kind === 'dance' ? 'dancing' : 'idle';
        state.remaining = activity?.kind === 'dance' ? state.duration : this.#between(this.#autonomy.idleSeconds);
        state.route = null;
        state.index = 0;
        state.blockedFor = 0;
      }
    }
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
    const player = viewer ? this.#getPlayer(item.event.viewer) : null;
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
      this.worldMode = item.type === 'chaos' ? 'AUTOPILOT: CHAOS!' : item.type === 'solo' ? 'GIFT FOCUS' : `SPECIAL: ${item.type.toUpperCase()}`;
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
      this.worldMode = item.source === 'mock'
        ? (item.type === 'solo' ? 'GIFT FOCUS' : `SPECIAL: ${item.type.toUpperCase()}`)
        : 'AUTOPILOT: WELCOME';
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
      const wasHere = Boolean(this.#findPlayer(viewer));
      const character = this.#getPlayer(viewer);
      character.lastActive = this.sceneTime;
      const spoken = wasHere
        ? `กลับมาแล้ว ${viewer.displayName}! ที่นี่ยังเต้นไม่เลิกเลย`
        : `เฮ้ย ${viewer.displayName} มาแล้ว! เข้ามาป่วนด้วยกันเลย`;
      this.#setCaption(spoken, true, false);
      const demo = String(item.event?.eventId || '').startsWith('mock:');
      character.speechText = 'มาแล้ว';
      character.speechUntil = this.sceneTime + 2.4;
      character.speechDemo = demo;
      this.current = { source:'chat', type:'join', actors:[character.id], who:viewer.displayName, label:'JOIN', text:'มาแล้ว', length:0.55, startedAt:this.sceneTime, endsAt:this.sceneTime + 0.55, demo };
      this.focusLabel = `✦ ${viewer.displayName} JOINED ✦`;
      this.worldMode = 'AUTOPILOT: WELCOME';
      return;
    }
    if (command === 'VIP') {
      const character = this.#getPlayer(viewer);
      character.lastActive = this.sceneTime;
      this.#requestSofa(character, item.eventId);
      character.speechText = 'VIP';
      character.speechUntil = this.sceneTime + 2.2;
      character.speechDemo = String(item.event?.eventId || '').startsWith('mock:');
      this.current = { source:'chat', type:'vip', actors:[character.id], who:viewer.displayName, label:'VIP SOFA', text:'VIP', length:0.1, startedAt:this.sceneTime, endsAt:this.sceneTime + 0.1, demo:character.speechDemo };
      this.focusLabel = `✦ ${viewer.displayName} · VIP SOFA ✦`;
      this.worldMode = 'AUTOPILOT: VIP SOFA';
      return;
    }
    if (['DANCE','JUMP','SPIN','CHEER'].includes(command)) {
      const character = this.#getPlayer(viewer);
      character.pose = command === 'SPIN' ? 2 : command === 'JUMP' ? 1 : 0;
      character.lastActive = this.sceneTime; character.specialUntil = this.sceneTime + 4;
      character.speechText = command;
      character.speechUntil = this.sceneTime + 2.2;
      character.speechDemo = String(item.event?.eventId || '').startsWith('mock:');
      this.#setCaption(command === 'CHEER'
        ? `${viewer.displayName} เชียร์ดังขนาดนี้ เพลงแทบหยุดเลย!`
        : `${viewer.displayName} สั่ง ${command.toLowerCase()} แล้ว เอาให้สุด!`, true, false);
      this.current = { source:'chat', type:command.toLowerCase(), actors:[character.id], who:viewer.displayName, label:command, length:0.55, startedAt:this.sceneTime, endsAt:this.sceneTime + 0.55 };
      this.worldMode = 'AUTOPILOT: CHAT';
      return;
    }
    const character = this.#getPlayer(viewer);
    if (command === 'BAR') this.#requestBar(character, item.eventId);
    character.lastActive = this.sceneTime;
    const demo = String(item.event?.eventId || '').startsWith('mock:');
    character.speechText = safe.text;
    character.speechUntil = this.sceneTime + 2.8;
    character.speechDemo = demo;
    const spoken = `${viewer.displayName} บอกว่า ${safe.text}`;
    this.current = { source:'chat', type:'chat', actors:[character.id], who:viewer.displayName, label:'CHAT', text:safe.text, length:0.1, startedAt:this.sceneTime, endsAt:this.sceneTime + 0.1, demo };
    this.focusLabel = `✦ ${viewer.displayName} ✦`;
    this.worldMode = 'AUTOPILOT: CHAT';
    if (this.#chatSpeech && this.sceneTime - this.lastVoiceAt > 10) this.#setCaption(spoken, true, false);
    else this.subtitle = spoken.slice(0, 180);
  }

  #startFollow(item) {
    const name = item.event.viewer.displayName;
    const character = this.#getPlayer(item.event.viewer);
    character.lastActive = this.sceneTime;
    this.current = { source:'viewer', type:'join', actors:[character.id], who:name, label:'WELCOME', length:item.length, startedAt:this.sceneTime, endsAt:this.sceneTime + item.length, demo:String(item.event?.eventId || '').startsWith('mock:') };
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

  #findPlayer(viewer) {
    const key = viewer.providerUserId ? `id:${viewer.providerUserId}` : `name:${viewer.displayName.toLocaleLowerCase('th-TH')}`;
    return this.characters.find((character) => character.identityKey === key) || null;
  }

  #getPlayer(viewer) {
    const name = viewer.displayName;
    const existing = this.#findPlayer(viewer);
    if (existing) { existing.user=name; if (viewer.avatarRef != null) existing.avatarRef=viewer.avatarRef; return existing; }
    let character = this.characters.find((item) => item.user === null && !this.#autonomousCharacter(item));
    if (!character) {
      const spotlight = new Set(this.current?.actors || []);
      const eligible = this.characters.filter(item => !this.#autonomousCharacter(item));
      const candidates = eligible.filter((item) => !spotlight.has(item.id) && item.id !== this.#barOccupant);
      character = (candidates.length ? candidates : eligible.length ? eligible : this.characters)
        .slice().sort((a, b) => a.lastActive - b.lastActive)[0];
      this.#log(`${character.user || 'ผู้ชม'} ออกจากช่องบนจอเพื่อให้ผู้เล่นใหม่เข้ามา`, 'system');
    }
    const idHash = hash(name);
    character.user = name; character.color = COLORS[idHash % COLORS.length];
    character.identityKey = viewer.providerUserId ? `id:${viewer.providerUserId}` : `name:${name.toLocaleLowerCase('th-TH')}`;
    character.avatarRef = viewer.avatarRef || null; character.action=null; character.lastBarResult=null; character.lastSofaResult=null;
    character.shape = SHAPES[(idHash >>> 5) % SHAPES.length];
    character.mood = 'happy'; character.pose = idHash % 3; character.lastActive = this.sceneTime;
    return character;
  }

  #requestBar(character, eventId) {
    if (this.#sofaOccupant === character.id) {
      character.lastBarResult={eventId,state:'cancelled',reason:'busy'};
      return;
    }
    if (this.#barOccupant !== null) {
      character.lastBarResult={eventId,state:'cancelled',reason:'occupied'};
      if (character.id !== this.#barOccupant) character.action={eventId,state:'cancelled',reason:'occupied'};
      return;
    }
    // Static NPC slots occupy cells; other viewers retain the legacy single-slot scheduling behavior.
    const occupied=this.#autonomy
      ? this.#movementBlocks(character, 0, false)
      : this.characters.filter(other=>other.id!==character.id && !other.user).flatMap(other=>{
        const p=other.position;
        if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return [];
        const xs=[Math.floor(p.x),Math.ceil(p.x)],ys=[Math.floor(p.y),Math.ceil(p.y)];
        return xs.flatMap(x=>ys.map(y=>({x,y})));
      });
    const route=routeToTarget(character.position,this.#barLayout.approach,this.#barLayout,occupied);
    if (!route) { character.lastBarResult={eventId,state:'cancelled',reason:'unreachable'}; character.action={eventId,state:'cancelled',reason:'unreachable'}; return; }
    this.#barOccupant=character.id;
    character.action={eventId,state:'requested',route,index:1,remaining:0};
  }

  #advanceBar(dt) {
    for (const character of this.characters) if (character.action?.state === 'completed') character.action={...character.action,state:'resumed'};
    if (this.#barOccupant === null) return;
    const character=this.characters[this.#barOccupant], action=character.action;
    if (action.state === 'requested') {action.state='navigating';return;}
    if (action.state === 'navigating') {
      let distance=this.#barLayout.speed*dt;
      while(distance>0 && action.index<action.route.length) {
        const target=action.route[action.index], dx=target.x-character.position.x, dy=target.y-character.position.y, length=Math.hypot(dx,dy);
        if(length<=distance+1e-9){
          if (!this.#canBarMove(character,target)) { this.#replanBar(character,action); return; }
          character.position={...target};distance-=length;action.index++;
        } else {
          const next={x:character.position.x+dx*distance/length,y:character.position.y+dy*distance/length};
          if (!this.#canBarMove(character,next)) { this.#replanBar(character,action); return; }
          character.position=next;distance=0;
        }
      }
      if(action.index>=action.route.length){action.state='interacting';action.remaining=this.#barLayout.interactionSeconds;}
    } else if (action.state === 'interacting') {
      action.remaining-=dt;
      if(action.remaining<=1e-9){action.state='completed';character.lastBarResult={eventId:action.eventId,state:'completed',reason:null};this.#barOccupant=null;}
    }
  }

  cancelSofa(actorId, reason = 'cancelled') {
    if (this.#sofaOccupant !== actorId) return false;
    const character = this.characters[actorId], action = character?.action;
    if (!character || action?.objectId !== 'vip-sofa') return false;
    const safeReason = String(reason || 'cancelled').slice(0, 48);
    if (action.phase === 'exit' || ['sitting','standing'].includes(action.state)) {
      action.cancelRequested = true;
      action.reason = safeReason;
      if (action.phase !== 'exit') {
        action.state = 'standing';
        action.phase = 'standing';
        action.remaining = this.#sofaLayout.standSeconds;
        this.#syncSofaAutonomy(character, 'standing');
      }
      return true;
    }
    this.#finishSofa(character, action, 'cancelled', safeReason);
    return true;
  }

  #sofaDynamicBlocks(character) {
    if (this.#autonomy) return this.#movementBlocks(character);
    return this.characters.filter(other => other.id !== character.id && !other.user).flatMap(other => {
      const p = other.position;
      if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return [];
      return [...new Set([Math.floor(p.x), Math.ceil(p.x)])].flatMap(x => [...new Set([Math.floor(p.y), Math.ceil(p.y)])].map(y => ({ x, y })));
    });
  }

  #sofaRoute(character, action) {
    const blocked = this.#sofaDynamicBlocks(character);
    if (action.phase === 'approach') return routeToTarget(character.position, this.#sofaLayout.approach, this.#barLayout, blocked);
    if (action.phase === 'seat') {
      const route = routeToTarget(character.position, this.#sofaLayout.entryAnchor, this.#barLayout, blocked);
      if (!route) return null;
      return [...route, ...(route.length && (route.at(-1).x !== this.#sofaLayout.seatAnchor.x || route.at(-1).y !== this.#sofaLayout.seatAnchor.y) ? [this.#sofaLayout.seatAnchor] : [])];
    }
    if (action.phase === 'exit') {
      const atSeat = Math.hypot(character.position.x - this.#sofaLayout.seatAnchor.x, character.position.y - this.#sofaLayout.seatAnchor.y) < 1e-6;
      const start = atSeat ? this.#sofaLayout.entryAnchor : character.position;
      const preferred = this.#autonomousCharacter(character)
        ? this.#sofaLayout.autonomousResumeAnchor
        : this.#sofaLayout.resumeAnchor;
      const candidates = [preferred, this.#sofaLayout.resumeAnchor, this.#sofaLayout.autonomousResumeAnchor];
      const seen = new Set();
      for (const anchor of candidates) {
        const key = `${anchor.x},${anchor.y}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const route = routeToTarget(start, anchor, this.#barLayout, blocked);
        if (!route) continue;
        action.resumeAnchor = { ...anchor };
        return atSeat ? [this.#sofaLayout.seatAnchor, ...route] : route;
      }
      return null;
    }
    return null;
  }

  #replanSofa(character, action) {
    const route = this.#sofaRoute(character, action);
    if (!route) return false;
    action.route = route;
    action.index = 1;
    action.blockedFor = 0;
    return true;
  }

  #canSofaMove(character, position) {
    if (!this.#autonomy) return true;
    for (const other of this.characters) {
      if (other.id === character.id || (!other.user && !this.#autonomousCharacter(other))) continue;
      if (Math.hypot(position.x - other.position.x, position.y - other.position.y) < this.#autonomy.minimumSpacing - 1e-6
        || this.#footprintsOverlap(position, this.#collisionFor(character), other.position, this.#collisionFor(other))) return false;
    }
    return true;
  }

  #syncSofaAutonomy(character, state) {
    if (!this.#autonomousCharacter(character) || !character.autonomy) return;
    character.autonomy.state = state;
    character.autonomy.activityId = 'vip-sofa';
    character.autonomy.activityKind = 'sofa';
    character.autonomy.destination = { ...this.#sofaLayout.seatAnchor };
    character.autonomy.route = null;
    character.autonomy.index = 0;
    character.autonomy.blockedFor = 0;
  }

  #finishSofa(character, action, state, reason = null) {
    action.state = state;
    action.reason = reason;
    action.route = null;
    character.lastSofaResult = { eventId:action.eventId, state, reason };
    if (this.#sofaOccupant === character.id) this.#sofaOccupant = null;
    if (this.#autonomousCharacter(character) && character.autonomy) {
      const activity = this.#autonomy.activities.get('vip-sofa');
      character.autonomy.state = 'idle';
      character.autonomy.activityId = null;
      character.autonomy.activityKind = null;
      character.autonomy.destination = null;
      character.autonomy.route = null;
      character.autonomy.index = 0;
      character.autonomy.remaining = this.#between(this.#autonomy.idleSeconds);
      character.autonomy.cooldownRemaining = this.#between(activity?.cooldownSeconds || [6, 10]);
    }
  }

  #requestSofa(character, eventId, { autonomous = false, durationSeconds = null } = {}) {
    const fail = reason => {
      character.lastSofaResult = { eventId, state:'cancelled', reason };
      if (!character.action || ['completed','cancelled','resumed'].includes(character.action.state)) {
        character.action = { objectId:'vip-sofa', eventId, state:'cancelled', reason };
      }
      return false;
    };
    if (!this.#sofaLayout) return fail('unregistered');
    if (this.#sofaOccupant !== null) {
      if (this.#sofaOccupant === character.id) return false;
      return fail('occupied');
    }
    if (this.#barOccupant === character.id) return fail('busy');
    if (character.action?.objectId === 'vip-sofa' && !['completed','cancelled','resumed'].includes(character.action.state)) return false;
    const staticRoute = routeToTarget(character.position, this.#sofaLayout.approach, this.#barLayout);
    const exitRoute = routeToTarget(this.#sofaLayout.entryAnchor, this.#sofaLayout.approach, this.#barLayout);
    if (!staticRoute || !exitRoute) return fail('unreachable');
    // Dynamic actor footprints can temporarily close the walk-up cell. Reserve
    // the seat now, then retry through the same Director route as actors clear.
    const route = this.#sofaRoute(character, { phase:'approach' });
    this.#sofaOccupant = character.id;
    character.action = {
      objectId:'vip-sofa', eventId, state:'requested', route, index:1,
      phase:'approach', elapsed:0, blockedFor:0, remaining:0,
      sitSeconds:Number.isFinite(durationSeconds) ? durationSeconds : this.#between(this.#sofaLayout.sitSeconds),
      autonomous:Boolean(autonomous), cancelRequested:false,
    };
    character.lastSofaResult = { eventId, state:'requested', reason:null };
    if (autonomous) this.#syncSofaAutonomy(character, 'requested');
    return true;
  }

  #advanceSofa(dt) {
    for (const character of this.characters) {
      const action = character.action;
      if (action?.objectId === 'vip-sofa' && ['completed','cancelled'].includes(action.state)) {
        action.state = 'resumed';
        continue;
      }
    }
    if (this.#sofaOccupant === null || !this.#sofaLayout) return;
    const character = this.characters[this.#sofaOccupant], action = character?.action;
    if (!character || action?.objectId !== 'vip-sofa') { this.#sofaOccupant = null; return; }
    if (action.state === 'requested') {
      action.state = 'navigating';
      this.#syncSofaAutonomy(character, 'navigating');
      return;
    }
    if (action.state === 'sitting') {
      action.remaining = Math.max(0, action.remaining - dt);
      if (action.remaining <= 1e-9) {
        action.state = 'standing'; action.phase = 'standing'; action.remaining = this.#sofaLayout.standSeconds;
        this.#syncSofaAutonomy(character, 'standing');
      }
      return;
    }
    if (action.state === 'standing') {
      action.remaining = Math.max(0, action.remaining - dt);
      if (action.remaining <= 1e-9) {
        action.state = 'navigating'; action.phase = 'exit'; action.elapsed = 0;
        if (!this.#replanSofa(character, action)) {
          action.state = 'standing'; action.remaining = 0.2;
          return;
        }
        this.#syncSofaAutonomy(character, 'navigating');
      }
      return;
    }
    if (action.state !== 'navigating') return;
    action.elapsed += dt;
    if (action.elapsed > this.#sofaLayout.navigationTimeoutSeconds && action.phase !== 'exit') {
      this.#finishSofa(character, action, 'cancelled', 'timeout');
      return;
    }
    if (!action.route && !this.#replanSofa(character, action)) return;
    let distance = (this.#autonomousCharacter(character) ? this.#autonomy.speed : this.#sofaLayout.speed) * dt;
    while (distance > 1e-9 && action.index < action.route.length) {
      const target = action.route[action.index];
      const dx = target.x - character.position.x, dy = target.y - character.position.y;
      const length = Math.hypot(dx, dy);
      if (length <= distance + 1e-9) {
        if (!this.#canSofaMove(character, target)) {
          action.blockedFor += dt;
          if (action.blockedFor >= 0.4) {
            action.route = null; action.index = 0;
          }
          return;
        }
        character.position = { ...target };
        distance -= length;
        action.index += 1;
      } else {
        const next = { x:character.position.x + dx * distance / length, y:character.position.y + dy * distance / length };
        if (!this.#canSofaMove(character, next)) {
          action.blockedFor += dt;
          if (action.blockedFor >= 0.4) {
            action.route = null; action.index = 0;
          }
          return;
        }
        character.position = next;
        distance = 0;
      }
      action.blockedFor = 0;
    }
    if (action.index < action.route.length) return;
    if (action.phase === 'approach') {
      const route = this.#sofaRoute(character, { ...action, phase:'seat' });
      action.phase = 'seat'; action.route = route; action.index = route ? 1 : 0; action.blockedFor = 0;
      return;
    }
    if (action.phase === 'seat') {
      action.state = 'sitting'; action.remaining = action.sitSeconds;
      character.position = { ...this.#sofaLayout.seatAnchor };
      this.#syncSofaAutonomy(character, 'sitting');
      return;
    }
    if (action.phase === 'exit') {
      const terminal = action.cancelRequested ? 'cancelled' : 'completed';
      this.#finishSofa(character, action, terminal, action.cancelRequested ? action.reason || 'cancelled' : null);
    }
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
