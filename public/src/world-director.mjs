import { normalizeLiveEvent, sanitizeChatText } from './event-normalizer.mjs';
import { BAR_LAYOUT, routeToTarget } from './bar-layout.mjs?mission=full-2d-isometric-club-01-route-fix-02';
import { SpatialHash, circleBounds, createSlidingDoorPanels, createWorldPhysics, sweptActorCirclesClear, sweptCircleClear, sweptCircleClearAgainstSolids } from './world-physics.mjs';

export const STAGE_WIDTH = 432;
export const STAGE_HEIGHT = 768;
export const MAX_CHARACTERS = 20;
export const MAX_ACTOR_CAPACITY = 100;
export const MAX_CHARACTER_CAPACITY = MAX_ACTOR_CAPACITY + 1;
export const MAX_PENDING_EVENTS = 80;
export const DEDUPE_WINDOW = 4096;
const PHYSICS_BAR_WAIT_TIMEOUT_SECONDS = 30;
const PHYSICS_BAR_STALL_TIMEOUT_SECONDS = 6;
const PHYSICS_BAR_RETRY_INTERVAL_SECONDS = 0.2;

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

function finiteWorldPoint(point) {
  return point && Number.isFinite(point.x) && Number.isFinite(point.y);
}

function isGiftAdmission(item) {
  return item?.source === 'gift' || item?.event?.type === 'gift';
}

function autonomyDiagnostics() {
  return {
    activityChoiceCalls:0, activityOccupancyFallbackSelections:0, settledStackRecoveriesStarted:0, settledStackRecoveriesCompleted:0, settledStackRecoveriesNoAlternate:0,
    fixedPositionInvariantFailures:0,
    pathRequests:0, pathFailures:0, crowdBlockedPaths:0, staticallyUnreachablePaths:0,
    reservedDestinationSkips:0, barReservationSkips:0, noActivityAvailableCycles:0,
    navigationRequests:0, activityStarts:0, activityCompletions:0, activityAbandons:0,
    routeReplans:0, routeReplanFailures:0, recoveredNavigationRequests:0, routeInvariantRecoveries:0,
    routeSearchAttempts:0, activitySelectionRouteSearches:0, autonomyReplanRouteSearches:0,
    barRequestRouteSearches:0, barRetryRouteSearches:0, routeSearchExpandedNodes:0, routeSearchElapsedMs:0,
    activitySelectionRouteSuccesses:0, activitySelectionRouteFailures:0,
    autonomyReplanRouteSuccesses:0, autonomyReplanRouteFailures:0,
    barRequestRouteSuccesses:0, barRequestRouteFailures:0,
    barRetryRouteSuccesses:0, barRetryRouteFailures:0,
    movementProposals:0, movementBlockAttempts:0, movementBlockEpisodes:0, duplicateNoProgressReplans:0,
    replanCooldownSkips:0, movementBlockedByActor:0, movementBlockedBySolid:0, movementBlockedByDoor:0,
    schedulerWaitSeconds:0, cooldownSeconds:0, navigatingSeconds:0, dancingSeconds:0,
    socializingSeconds:0, watchingSeconds:0, reactingSeconds:0, reservationWaitSeconds:0, blockedRouteSeconds:0,
    maximumBlockedForSeconds:0, pathRetryCooldownSeconds:0, failedSelectionCycles:0,
  };
}

function priorityPush(heap,item) {
  let index=heap.length;heap.push(item);
  while(index>0){const parent=(index-1)>>1;if(heap[parent].priority<=item.priority)break;heap[index]=heap[parent];index=parent;}
  heap[index]=item;
}

function priorityPop(heap) {
  const first=heap[0],last=heap.pop();
  if(heap.length&&last){let index=0;while(true){const left=index*2+1,right=left+1;if(left>=heap.length)break;const child=right<heap.length&&heap[right].priority<heap[left].priority?right:left;if(heap[child].priority>=last.priority)break;heap[index]=heap[child];index=child;}heap[index]=last;}
  return first;
}

function makeCharacter([alias, trait], id) {
  return {
    id, user:null, alias, trait, color:COLORS[id % COLORS.length], shape:SHAPES[id % SHAPES.length],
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
  #viewerExitLocks = new Map();
  #viewerJoinedActorIds = new Set();
  #barLayout;
  #sofaOccupant = null;
  #sofaLayout;
  #autonomy = null;
  #settledOverlapDwell = new Map();
  #worldPhysics = null;
  #actorSpatialHash = null;
  #staticLayout = null;
  #entrance = null;
  #guardActorIds = new Set();
  #actorCapacity;
  #reservedBarTraffic = [];
  #reservedTrafficActorId = null;
  #barTrafficKey = '';

  constructor({ random = Math.random, barLayout = BAR_LAYOUT, sofaLayout = null, actorCapacity = MAX_CHARACTERS } = {}) {
    if (!Number.isInteger(actorCapacity) || actorCapacity < 5 || actorCapacity > MAX_CHARACTER_CAPACITY) throw new RangeError(`actorCapacity must be an integer from 5 to ${MAX_CHARACTER_CAPACITY}`);
    this.#random = random;
    this.#actorCapacity = actorCapacity;
    this.#barLayout = barLayout;
    this.#sofaLayout = sofaLayout;
    this.characters = Array.from({length:actorCapacity},(_,id)=>{
      const template=CAST[id % CAST.length];
      const alias=id<CAST.length?template[0]:`${template[0]}-${Math.floor(id/CAST.length)+1}`;
      return makeCharacter([alias,template[1]],id);
    });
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
      viewerCapacityRejected:0, viewerIdRejected:0, viewerExitLockedRejected:0, viewerJoinRequiredRejected:0,
      overflowRejected:0, displaced:0, cancelled:0, cancelledGifts:0, lastProcessedSequence:0,
    };
  }

  subscribeCues(listener) { this.#cueListeners.add(listener); return () => this.#cueListeners.delete(listener); }
  subscribePlayed(listener) { this.#playListeners.add(listener); return () => this.#playListeners.delete(listener); }
  setSpicyEnabled(enabled) { this.#spicy = Boolean(enabled); }
  setChatSpeechEnabled(enabled) { this.#chatSpeech = Boolean(enabled); }

  /** Register a small autonomous cast before start; positions and activity clocks remain Director-owned. */
  configureAutonomy({ actors, activities, layout = this.#barLayout, sofaLayout = this.#sofaLayout, speed = 2.4, minimumSpacing = 1.6, idleSeconds = [1.5, 3.5], collision = null, viewerCollision = null, actorContact = 'soft', worldPhysics = null, entranceDoor = null, guardActorIds = [], navigationResolution = 1, viewerActorIds = null, requireViewerId = false, requireViewerJoin = false, viewerEntryTargets = [], releaseViewerSlotsOnSafeExit = false, viewerExitClearTarget = null } = {}) {
    if (this.state !== 'stopped' || this.sceneTime !== 0 || this.#autonomy) throw new Error('Autonomy must be configured once before the Director starts');
    if (!Array.isArray(actors) || actors.length < 5 || actors.length > MAX_ACTOR_CAPACITY || actors.length > this.#actorCapacity) throw new TypeError(`Autonomy requires between five and ${Math.min(MAX_ACTOR_CAPACITY,this.#actorCapacity)} actor registrations`);
    if (!layout || !Number.isInteger(layout.width) || !Number.isInteger(layout.height) || !Array.isArray(layout.blocked)) throw new TypeError('Autonomy requires a valid registered scene layout');
    if (!Number.isFinite(speed) || speed <= 0 || !Number.isFinite(minimumSpacing) || minimumSpacing <= 0) throw new RangeError('Autonomy speed and spacing must be positive');
    if(!Number.isFinite(navigationResolution)||navigationResolution<0.25||navigationResolution>1)throw new RangeError('navigationResolution must be between 0.25 and 1 world units');
    if (actorContact !== 'soft') throw new TypeError('The owner-approved Director contract requires actorContact: soft');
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
    const physics = worldPhysics ? createWorldPhysics(layout, worldPhysics) : null;
    if (entranceDoor && !physics) throw new TypeError('A sliding entrance requires the Director-owned world physics contract');
    const configuredBlocked = new Map(layout.blocked.map(point => [`${point.x},${point.y}`, { ...point }]));
    for (const point of physics?.blockedCells || []) configuredBlocked.set(`${point.x},${point.y}`, { ...point });
    const configuredLayout = physics
      ? Object.freeze({ ...layout, blocked:Object.freeze([...configuredBlocked.values()].map(point => Object.freeze(point))) })
      : layout;
    const basisX = collision?.basisX || [1, 0];
    const basisY = collision?.basisY || [0, 1];
    if (!Array.isArray(basisX) || basisX.length !== 2 || !basisX.every(Number.isFinite) || !Array.isArray(basisY) || basisY.length !== 2 || !basisY.every(Number.isFinite)) throw new TypeError('Autonomy requires a finite two-axis screen projection basis');
    if (!Array.isArray(activities) || activities.length < actors.length) throw new TypeError('Autonomy requires distinct registered activity destinations');
    const points = new Set();
    const blocked = new Set(configuredLayout.blocked.map(point => `${point.x},${point.y}`));
    const validPoint = point => point && Number.isInteger(point.x) && Number.isInteger(point.y)
      && point.x >= 0 && point.y >= 0 && point.x < layout.width && point.y < layout.height
      && !blocked.has(`${point.x},${point.y}`);
    const validNavigationPoint=point=>{
      if(navigationResolution===1)return validPoint(point);
      if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.y)||point.x<0||point.y<0||point.x>=layout.width||point.y>=layout.height
        ||Math.abs(point.x/navigationResolution-Math.round(point.x/navigationResolution))>1e-6
        ||Math.abs(point.y/navigationResolution-Math.round(point.y/navigationResolution))>1e-6)return false;
      return Boolean(physics&&sweptCircleClear(physics,point,point,Math.max(physics.actorRadius||0.25,minimumSpacing/2)));
    };
    const validActivityTarget=point=>{
      if(validNavigationPoint(point))return true;
      if(!physics||!point||!Number.isFinite(point.x)||!Number.isFinite(point.y)||point.x<0||point.y<0||point.x>=layout.width||point.y>=layout.height)return false;
      const radius=Math.max(physics.actorRadius||0.25,minimumSpacing/2);
      const node={x:Math.round(point.x/navigationResolution)*navigationResolution,y:Math.round(point.y/navigationResolution)*navigationResolution};
      return validNavigationPoint(node)&&sweptCircleClear(physics,node,point,radius)&&sweptCircleClear(physics,point,point,radius);
    };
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
        || !['dance','social','watch','reaction','bar','sofa'].includes(item.kind) || !(item.kind==='sofa'?validPoint(item.target):validActivityTarget(item.target))
        || (item.kind === 'sofa' && (!normalizedSofa || item.id !== normalizedSofa.id
          || item.target.x !== normalizedSofa.approach.x || item.target.y !== normalizedSofa.approach.y))) {
        throw new TypeError('Each autonomous activity needs a unique registered dance or sofa destination');
      }
      const targetKey = `${item.target.x},${item.target.y}`;
      if (points.has(targetKey)) throw new TypeError(`Autonomy activity destinations must be distinct (${targetKey})`);
      points.add(targetKey);
      normalizedActivities.set(item.id, Object.freeze({
        id:item.id, kind:item.kind, target:Object.freeze({ ...item.target }),
        groupId:typeof item.groupId==='string'&&item.groupId?item.groupId:null,
        zoneId:typeof item.zoneId==='string'&&item.zoneId?item.zoneId:null,
        durationSeconds:range(item.durationSeconds || [6, 10], `${item.id}.durationSeconds`),
        cooldownSeconds:range(item.cooldownSeconds || [3, 6], `${item.id}.cooldownSeconds`),
      }));
    }
    const ids = new Set();
    const normalizedActors = actors.map(item => {
      if (!item || !Number.isInteger(item.id) || item.id < 0 || item.id >= this.characters.length || ids.has(item.id) || !validNavigationPoint(item.start)) throw new TypeError('Each autonomous actor needs a unique roster id and walkable start cell');
      ids.add(item.id);
      const activityIds = Array.isArray(item.activityIds) ? [...new Set(item.activityIds)] : [...normalizedActivities.keys()];
      if (!activityIds.length || activityIds.some(id => !normalizedActivities.has(id))) throw new TypeError(`Actor ${item.id} references an unknown or empty activity set`);
      const fixedPosition=item.fixedPosition===true;
      if(fixedPosition&&activityIds.some(id=>{
        const activity=normalizedActivities.get(id);
        return ['bar','sofa'].includes(activity.kind)||activity.target.x!==item.start.x||activity.target.y!==item.start.y;
      }))throw new TypeError(`Fixed-position actor ${item.id} may only use in-place activities at its assigned start`);
      return Object.freeze({
        id:item.id, start:Object.freeze({ ...item.start }), activityIds:Object.freeze(activityIds),
        role:typeof item.role==='string'&&item.role?item.role:'guest',
        zoneId:typeof item.zoneId==='string'&&item.zoneId?item.zoneId:null,
        groupId:typeof item.groupId==='string'&&item.groupId?item.groupId:null,
        fixedPosition,
      });
    });
    let normalizedViewerIds = null;
    if (viewerActorIds !== null) {
      if (!Array.isArray(viewerActorIds) || !viewerActorIds.length) throw new TypeError('viewerActorIds must be a non-empty array when configured');
      normalizedViewerIds = new Set(viewerActorIds);
      if (normalizedViewerIds.size !== viewerActorIds.length
        || [...normalizedViewerIds].some(id => !Number.isInteger(id) || id < 0 || id >= this.characters.length || ids.has(id))) {
        throw new TypeError('Viewer slots must be unique, in range, and separate from autonomous actors');
      }
    }
    if (typeof requireViewerId !== 'boolean') throw new TypeError('requireViewerId must be boolean');
    if (typeof requireViewerJoin !== 'boolean') throw new TypeError('requireViewerJoin must be boolean');
    if (requireViewerJoin && (!normalizedViewerIds || !requireViewerId || !entranceDoor)) {
      throw new TypeError('requireViewerJoin requires explicit viewer slots, stable viewer IDs, and a registered entrance');
    }
    if (typeof releaseViewerSlotsOnSafeExit !== 'boolean') throw new TypeError('releaseViewerSlotsOnSafeExit must be boolean');
    if (!Array.isArray(viewerEntryTargets)) throw new TypeError('viewerEntryTargets must be an array');
    const normalizedViewerTargets = new Map();
    for (const entry of viewerEntryTargets) {
      if (!entry || !Number.isInteger(entry.actorId) || !normalizedViewerIds?.has(entry.actorId)
        || normalizedViewerTargets.has(entry.actorId) || !validPoint(entry.target)
        || !entranceDoor || !routeToTarget(entranceDoor.insideApproach, entry.target, configuredLayout)) {
        throw new TypeError('Viewer entry targets must be distinct walkable points registered to viewer slots');
      }
      normalizedViewerTargets.set(entry.actorId, Object.freeze({ ...entry.target }));
    }
    if (!Array.isArray(guardActorIds) || (entranceDoor && guardActorIds.length !== 2) || (!entranceDoor && guardActorIds.length !== 0)) throw new TypeError('An entrance door requires exactly two registered guard actors');
    const normalizedGuardIds = new Set(guardActorIds);
    if (normalizedGuardIds.size !== guardActorIds.length || [...normalizedGuardIds].some(id => !Number.isInteger(id) || !ids.has(id))) throw new TypeError('Entrance guard ids must identify distinct autonomous registrations');
    let normalizedEntrance = null;
    let normalizedViewerExitTarget = null;
    let closedDoorBlocks = [];
    if (entranceDoor) {
      const { id, center, span, thickness, slideDistance } = entranceDoor;
      const insideApproach = entranceDoor.insideApproach, outsideApproach = entranceDoor.outsideApproach;
      const insideClearTarget = entranceDoor.insideClearTarget || insideApproach;
      const openingSeconds = entranceDoor.openingSeconds, closingSeconds = entranceDoor.closingSeconds;
      const holdSeconds = entranceDoor.holdSeconds, navigationTimeoutSeconds = entranceDoor.navigationTimeoutSeconds;
      const triggerRadius = entranceDoor.triggerRadius ?? 1.25;
      if (typeof id !== 'string' || !id || !finiteWorldPoint(center)
        || !Number.isFinite(span) || span <= 0 || !Number.isFinite(thickness) || thickness <= 0
        || !Number.isFinite(slideDistance) || slideDistance <= (physics?.actorRadius || 0.25)
        || !validPoint(insideApproach) || !validPoint(outsideApproach) || !validPoint(insideClearTarget)
        || !Number.isFinite(openingSeconds) || openingSeconds <= 0 || !Number.isFinite(closingSeconds) || closingSeconds <= 0
        || !Number.isFinite(holdSeconds) || holdSeconds < 0
        || !Number.isFinite(triggerRadius) || triggerRadius <= (physics?.actorRadius || 0.25)
        || !Number.isFinite(navigationTimeoutSeconds) || navigationTimeoutSeconds <= 0
        || !routeToTarget(insideApproach,outsideApproach,configuredLayout)
        || !routeToTarget(insideApproach,insideClearTarget,configuredLayout)) {
        throw new TypeError('Entrance door requires a reachable two-sided threshold, two approaches, and positive motion timings');
      }
      normalizedEntrance = Object.freeze({
        id, center:Object.freeze({ ...center }), span, thickness, slideDistance,
        insideApproach:Object.freeze({ ...insideApproach }), outsideApproach:Object.freeze({ ...outsideApproach }),
        insideClearTarget:Object.freeze({ ...insideClearTarget }),
        triggerRadius, openingSeconds, closingSeconds, holdSeconds, navigationTimeoutSeconds,
      });
      const panels = createSlidingDoorPanels(normalizedEntrance,0);
      const radius = physics?.actorRadius || 0.25;
      for (let x=0;x<configuredLayout.width;x+=1) for (let y=0;y<configuredLayout.height;y+=1) {
        if (!sweptCircleClearAgainstSolids({x,y},{x,y},radius,panels)) closedDoorBlocks.push(Object.freeze({x,y}));
      }
      if (closedDoorBlocks.some(point => (point.x===insideApproach.x&&point.y===insideApproach.y)||(point.x===outsideApproach.x&&point.y===outsideApproach.y))) {
        throw new TypeError('Entrance approaches must remain walkable with the door closed');
      }
      if (releaseViewerSlotsOnSafeExit) {
        const target=viewerExitClearTarget, radius=physics?.viewerRadius || physics?.actorRadius || 0.25;
        const nearThreshold=point=>{
          const difference=point.x-point.y-(center.x-center.y),total=point.x+point.y-(center.x+center.y);
          return Math.abs(difference)<=span/2+radius&&Math.abs(total)<=thickness+radius*2;
        };
        const inTrigger=point=>nearThreshold(point)
          ||[insideApproach,outsideApproach].some(anchor=>Math.hypot(point.x-anchor.x,point.y-anchor.y)<=(entranceDoor.triggerRadius??1.25));
        const exitRoute=target&&routeToTarget(insideApproach,target,configuredLayout);
        const clearRoute=target&&routeToTarget(outsideApproach,target,configuredLayout,closedDoorBlocks);
        const panels=createSlidingDoorPanels({id,center,span,thickness,slideDistance,
          insideApproach,outsideApproach,insideClearTarget,triggerRadius:entranceDoor.triggerRadius??1.25,
          openingSeconds,closingSeconds,holdSeconds,navigationTimeoutSeconds},0);
        const panelsClear=target&&sweptCircleClearAgainstSolids(target,target,radius,panels);
        const routeClear=route=>route?.slice(1).every((point,index)=>{
          const from=route[index];
          return validNavigationPoint(point)&&sweptCircleClear(physics,from,point,radius);
        });
        if (!viewerActorIds || !requireViewerId || !target || !Number.isInteger(target.x) || !Number.isInteger(target.y)
          || !validNavigationPoint(target) || inTrigger(target) || !panelsClear || !exitRoute || !clearRoute
          || !routeClear(exitRoute) || !routeClear(clearRoute)) {
          throw new TypeError('Safe viewer-slot release requires strict viewer IDs and a supported, reachable exit target beyond the entrance sensor and closed panels');
        }
        normalizedViewerExitTarget=Object.freeze({x:target.x,y:target.y});
      }
    }
    if (releaseViewerSlotsOnSafeExit && (!viewerActorIds || !requireViewerId || !normalizedEntrance || !normalizedViewerExitTarget)) {
      throw new TypeError('Safe viewer-slot release requires strict viewer IDs, an entrance, and a validated clear target');
    }
    this.#barLayout = configuredLayout;
    this.#staticLayout = configuredLayout;
    this.#guardActorIds = normalizedGuardIds;
    if (normalizedSofa) this.#sofaLayout = normalizedSofa;
    this.#worldPhysics = physics;
    this.#entrance = normalizedEntrance ? {
      layout:normalizedEntrance, state:'CLOSED', openFraction:0, occupantId:null, reservedBy:null,
      holdRemaining:0, panels:createSlidingDoorPanels(normalizedEntrance,0), closedBlocks:Object.freeze(closedDoorBlocks),
    } : null;
    this.#refreshEntranceLayout();
    this.#autonomy = {
      actors:normalizedActors,
      actorIds:ids,
      activities:normalizedActivities,
      speed,
      minimumSpacing,
      collision:{ ...collisionBounds, basisX:[...basisX], basisY:[...basisY] },
      viewerCollision:viewerBounds,
      actorRadius:physics?.actorRadius || null,
      viewerRadius:physics?.viewerRadius || null,
      actorContact,
      viewerActorIds:normalizedViewerIds,
      requireViewerId,
      requireViewerJoin,
      viewerEntryTargets:normalizedViewerTargets,
      releaseViewerSlotsOnSafeExit,
      viewerExitClearTarget:normalizedViewerExitTarget,
      idleSeconds:idleRange,
      navigationResolution,
      cursor:new Map(normalizedActors.map(actor => [actor.id, 0])),
    };
    if(physics){
      const step=navigationResolution,columns=Math.ceil(layout.width/step),rows=Math.ceil(layout.height/step),radius=this.#physicsCollisionRadius({user:null});
      const staticNodes=new Set();
      for(let ix=0;ix<columns;ix+=1)for(let iy=0;iy<rows;iy+=1){
        const point={x:ix*step,y:iy*step};
        if(sweptCircleClear(physics,point,point,radius))staticNodes.add(`${ix},${iy}`);
      }
      const staticEdges=new Map(),directions=[[1,0],[0,1],[1,1],[1,-1]];
      const edgeKey=(a,b)=>a<b?`${a}>${b}`:`${b}>${a}`;
      for(const node of staticNodes){
        const [ix,iy]=node.split(',').map(Number),from={x:ix*step,y:iy*step};
        for(const [dx,dy] of directions){
          const nx=ix+dx,ny=iy+dy,toKey=`${nx},${ny}`;
          if(!staticNodes.has(toKey))continue;
          const to={x:nx*step,y:ny*step};
          staticEdges.set(edgeKey(node,toKey),sweptCircleClear(physics,from,to,radius));
        }
      }
      const staticComponents=new Map();let componentId=0;
      for(const startKey of staticNodes){
        if(staticComponents.has(startKey))continue;
        componentId+=1;staticComponents.set(startKey,componentId);const queue=[startKey];
        for(let head=0;head<queue.length;head+=1){
          const currentKey=queue[head],[ix,iy]=currentKey.split(',').map(Number);
          for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
            const nx=ix+dx,ny=iy+dy,nextKey=`${nx},${ny}`;
            if(!staticNodes.has(nextKey)||staticComponents.has(nextKey)||!staticEdges.get(edgeKey(currentKey,nextKey)))continue;
            staticComponents.set(nextKey,componentId);queue.push(nextKey);
          }
        }
      }
      const navigation={step,columns,rows,staticNodes,staticEdges,staticComponents};
      this.#autonomy.navigation=navigation;
      const staticComponentAt=position=>{
        const xs=[Math.floor(position.x/step),Math.ceil(position.x/step)],ys=[Math.floor(position.y/step),Math.ceil(position.y/step)];
        for(const ix of new Set(xs))for(const iy of new Set(ys)){
          const nodeKey=`${ix},${iy}`;
          if(staticComponents.has(nodeKey)&&sweptCircleClear(physics,position,{x:ix*step,y:iy*step},radius))return staticComponents.get(nodeKey);
        }
        return null;
      };
      this.#autonomy.actors=this.#autonomy.actors.map(actor=>{
        const startComponent=staticComponentAt(actor.start);
        const reachableActivities=actor.activityIds.filter(id=>{
          const target=this.#autonomy.activities.get(id)?.target;if(!target)return false;
          const ix=Math.round(target.x/step),iy=Math.round(target.y/step);
          const node={x:ix*step,y:iy*step};
          return startComponent!==null&&staticNodes.has(`${ix},${iy}`)
            &&staticComponents.get(`${ix},${iy}`)===startComponent
            &&sweptCircleClear(physics,node,target,radius);
        });
        if(!reachableActivities.length)throw new TypeError(`Autonomous actor ${actor.id} has no statically reachable registered activities`);
        return Object.freeze({...actor,activityIds:Object.freeze(reachableActivities)});
      });
    }
    this.#resetAutonomy();
    return true;
  }

  rejectInvalid(error) {
    this.stats.invalid += 1;
    this.#log('ข้ามเหตุการณ์ที่ไม่ถูกต้อง: ' + String(error?.message || error || 'invalid event'), 'system');
  }

  recordSystemNote(message) { this.#log(String(message || 'Runtime notice'), 'system'); }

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
        character.action = { ...character.action, state:'cancelled', reason:'stopped' };
        if (character.action.objectId === 'vip-sofa') character.lastSofaResult = {eventId:character.action.eventId,state:'cancelled',reason:'stopped'};
        else if (character.action.objectId === 'club-entrance') character.lastEntranceResult = {eventId:character.action.eventId,direction:character.action.direction,state:'cancelled',reason:'stopped'};
        else character.lastBarResult = {eventId:character.action.eventId,state:'cancelled',reason:'stopped'};
      }
    }
    this.#barOccupant = null;
    this.#sofaOccupant = null;
    if (this.#entrance) {
      for (const character of this.characters) {
        if (character.action?.objectId === 'club-entrance' && !['completed','cancelled','resumed'].includes(character.action.state)) {
          character.action = { ...character.action, state:'cancelled', reason:'stopped' };
          character.lastEntranceResult = {eventId:character.action.eventId,direction:character.action.direction,state:'cancelled',reason:'stopped'};
        }
      }
      const occupied = this.#entranceTriggerOccupied();
      const openFraction = occupied ? 1 : 0;
      Object.assign(this.#entrance, {
        state:occupied ? 'OPEN' : 'CLOSED', openFraction, occupantId:null, reservedBy:null,
        holdRemaining:occupied ? this.#entrance.layout.holdSeconds : 0,
        panels:createSlidingDoorPanels(this.#entrance.layout, openFraction),
      });
      this.#refreshEntranceLayout();
    }
    this.current = null;
    this.pending = [];
    this.flashes = [];
    this.worldMode = 'AUTOPILOT: STANDBY';
    this.focusLabel = '✦ THE FLOOR IS YOURS ✦';
    this.subtitle = 'คลับพักก่อน กด START เมื่ออยากป่วนต่อ';
    this.#log(cancelledGifts
      ? 'เจ้าของกด STOP — ยกเลิก Gift ที่รับแล้ว ' + cancelledGifts + ' รายการ และเคลียร์คิว'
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
      if (event.type === 'gift') this.#log('รับ Gift ขณะหยุด: ' + event.giftId + ' ยังไม่เข้าคิว', 'gift');
      return { accepted:false, reason:'stopped', eventId:event.eventId };
    }
    const strictViewerSlots=Boolean(this.#autonomy?.viewerActorIds||this.#autonomy?.requireViewerId);
    const viewerCommand=this.#viewerCommand(event);
    if (strictViewerSlots && this.#autonomy?.releaseViewerSlotsOnSafeExit
      && viewerCommand !== 'JOIN' && this.#viewerExitAdmissionLocked(event.viewer)) {
      this.#remember(event.eventId);
      this.stats.viewerExitLockedRejected += 1;
      this.#log(`${event.viewer.displayName}: ต้อง JOIN กลับเข้าคลับก่อนจึงจะสั่งแอ็กชันใหม่ได้`, 'system');
      return { accepted:false, reason:'viewer-exit-locked', eventId:event.eventId, sequence:null };
    }
    const supportedActorEvent=!(event.type==='gift'&&!GIFT_EFFECTS[event.giftId]);
    if (strictViewerSlots && this.#autonomy?.requireViewerJoin && viewerCommand!=='JOIN' && supportedActorEvent) {
      const existing=this.#findPlayer(event.viewer);
      if (!existing || !this.#viewerJoinedActorIds.has(existing.id)) {
        this.#remember(event.eventId);
        this.stats.viewerJoinRequiredRejected+=1;
        this.#log(`${event.viewer.displayName}: ปฏิเสธ ${viewerCommand||event.type} · ต้อง JOIN ให้เสร็จก่อน`, 'system');
        return { accepted:false, reason:'viewer-not-joined', eventId:event.eventId, sequence:null };
      }
    }
    const viewerSlot = event.type === 'gift' && !GIFT_EFFECTS[event.giftId]
      ? null : this.#resolveViewerSlot(event.viewer);
    if (viewerSlot?.reason) {
      this.#remember(event.eventId);
      const idRequired = viewerSlot.reason === 'viewer-id-required';
      if (idRequired) this.stats.viewerIdRejected += 1;
      else this.stats.viewerCapacityRejected += 1;
      this.#log(idRequired
        ? `${event.viewer.displayName}: ต้องใช้ viewer ID ที่ไม่ซ้ำในโหมดหลายผู้ชม`
        : `${event.viewer.displayName}: ปฏิเสธ viewer-capacity-full · ไม่มี viewer slot ว่าง`, 'system');
      return { accepted:false, reason:viewerSlot.reason, eventId:event.eventId, sequence:null };
    }
    let action;
    if (event.type === 'gift') {
      const effect = GIFT_EFFECTS[event.giftId];
      if (!effect) {
        this.#remember(event.eventId);
        this.stats.unknownGift += 1;
        const liveGift = String(event.giftId).startsWith('tiktok:');
        this.#log(liveGift
          ? 'TikFinity Gift ' + event.giftId + ' รับทราบแล้ว แต่ไม่ได้เล่นเอฟเฟกต์'
          : 'ไม่รู้จัก Gift ID ' + event.giftId + '; ไม่เรียกเอฟเฟกต์', 'system');
        return { accepted:false, reason:'unknown-gift' };
      }
      action = { source:'gift', type:effect.type, label:effect.label, length:effect.length, priority:effect.priority, event, eventId:event.eventId };
      this.#log(event.viewer.displayName + ' เรียก ' + effect.label + ' ×' + event.count + ' (จำลอง)', 'gift');
    } else if (event.type === 'chat') {
      this.commentCount += 1;
      action = { source:'chat', type:'chat', label:'CHAT', length:0.45, priority:eventPriority(event), event, eventId:event.eventId };
      this.#log(event.viewer.displayName + ': ' + safeChat(event.text), 'comment');
    } else if (event.type === 'follow') {
      action = { source:'viewer', type:'join', label:'WELCOME', length:2.2, priority:eventPriority(event), event, eventId:event.eventId };
      this.#log(event.viewer.displayName + ' เข้ามาร่วมวง (จำลอง)', 'comment');
    } else {
      const effect = MOCK_EFFECTS[event.action];
      action = { source:'mock', type:effect.type, label:effect.label, length:effect.length, priority:eventPriority(event), event, eventId:event.eventId };
    }
    action.viewerActorId = strictViewerSlots ? viewerSlot?.character?.id ?? null : null;
    const result = this.#enqueue(action);
    if (result.accepted) {
      if (strictViewerSlots&&viewerSlot?.character) this.#bindViewerSlot(viewerSlot.character, event.viewer);
      this.#remember(event.eventId);
    }
    if (result.accepted && event.type === 'gift') this.giftCount += event.count;
    if (result.accepted && this.current?.source === 'world') this.current.endsAt = Math.min(this.current.endsAt, this.sceneTime + 0.85);
    return result;
  }

  /** Advance frozen game time; paused/stopped states never advance or schedule effects. */
  advance(deltaSeconds) {
    if (this.state !== 'running' || !Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return;
    const dt = Math.min(deltaSeconds, 0.1);
    this.sceneTime += dt;
    this.runSeconds += dt;
    this.#rebuildActorSpatialHash();
    this.#advanceEntrance(dt);
    this.#advanceBar(dt);
    this.#advanceSofa(dt);
    this.#advanceAutonomy(dt);
    this.#actorSpatialHash = null;
    this.flashes = this.flashes.filter(flash => this.sceneTime - flash.born < flash.life);
    if (this.current && this.sceneTime >= this.current.endsAt) this.#finishCurrent();
    if (!this.current && this.pending.length) this.#startNext();
    if (!this.current && !this.pending.length && this.sceneTime >= this.nextWorldAt) {
      this.#scheduleWorldEvent();
      this.nextWorldAt = this.sceneTime + 15 + this.#random() * 13;
      if (this.pending.length) this.#startNext();
    }
    if (!this.current && this.sceneTime >= this.nextSubtitleAt) {
      const cast = this.characters.filter(character => !character.user);
      const character = randomChoice(cast.length ? cast : this.characters, this.#random);
      const pool = this.#spicy ? HEADLINERS.concat(SPICY_LINES) : HEADLINERS;
      this.#setCaption(randomChoice(pool, this.#random)(character), true, false);
      this.nextSubtitleAt = this.sceneTime + 17 + this.#random() * 10;
    }
    this.#releaseSafelyExitedViewerSlots();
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
      actorCapacity:this.#actorCapacity,
      viewerActorIds:this.#autonomy?.viewerActorIds ? [...this.#autonomy.viewerActorIds] : null,
      characters:this.characters.map(character => ({
        ...character,
        position:{...character.position},
        action:character.action ? {...character.action,route:undefined} : null,
        lastBarResult:character.lastBarResult ? {...character.lastBarResult} : null,
        lastSofaResult:character.lastSofaResult ? {...character.lastSofaResult} : null,
        lastEntranceResult:character.lastEntranceResult ? {...character.lastEntranceResult} : null,
        autonomy:character.autonomy ? {
          ...character.autonomy,
          destination:character.autonomy.destination ? {...character.autonomy.destination} : null,
          diagnostics:character.autonomy.diagnostics ? {...character.autonomy.diagnostics} : null,
          route:undefined,
        } : null,
      })),
      bar:{occupantId:this.#barOccupant,approach:{...this.#barLayout.approach}},
      sofa:this.#sofaLayout ? {
        id:this.#sofaLayout.id,occupantId:this.#sofaOccupant,seatAnchor:{...this.#sofaLayout.seatAnchor},
        entryAnchor:{...this.#sofaLayout.entryAnchor},approach:{...this.#sofaLayout.approach},
      } : null,
      entranceDoor:this.#entrance ? {
        id:this.#entrance.layout.id,state:this.#entrance.state,openFraction:this.#entrance.openFraction,
        occupantId:this.#entrance.occupantId,reservedBy:this.#entrance.reservedBy,
        insideApproach:{...this.#entrance.layout.insideApproach},outsideApproach:{...this.#entrance.layout.outsideApproach},
        bouncerIds:[...this.#guardActorIds],
      } : null,
      current:this.current ? {...this.current,actors:[...this.current.actors]} : null,
      pendingCount:this.pending.length,
      flashes:this.flashes.map(flash => ({...flash})),
      subtitle:this.subtitle,
      focusLabel:this.focusLabel,
      worldMode:this.worldMode,
      logs:this.logs.map(item => ({...item})),
      stats:{...this.stats,queueDepth:this.pending.length,queueCapacity:MAX_PENDING_EVENTS},
      clock:formatTime(this.runSeconds),
      epoch:this.epoch,
      cue:this.cue ? {id:this.cue.id,text:this.cue.text,urgent:this.cue.urgent} : null,
    };
  }

  projectStage() {
    const snapshot = this.project();
    return {
      protocol:snapshot.protocol,state:snapshot.state,sceneTime:snapshot.sceneTime,runSeconds:snapshot.runSeconds,
      giftCount:snapshot.giftCount,chaosCount:snapshot.chaosCount,commentCount:snapshot.commentCount,worldCount:snapshot.worldCount,
      actorCapacity:snapshot.actorCapacity,characters:snapshot.characters,bar:snapshot.bar,entranceDoor:snapshot.entranceDoor,
      current:snapshot.current,flashes:snapshot.flashes,subtitle:snapshot.subtitle,focusLabel:snapshot.focusLabel,
      worldMode:snapshot.worldMode,clock:snapshot.clock,epoch:snapshot.epoch,cue:snapshot.cue,
    };
  }

  /** Admission order currently waiting to play. Gifts in this list have not been dropped. */
  queueSnapshot() {
    return this.pending.map(item => ({
      sequence:item.sequence,eventId:item.eventId,priority:item.priority,source:item.source,gift:isGiftAdmission(item),
    }));
  }

  #remember(id) {
    this.#seen.add(id);
    this.#seenOrder.push(id);
    if (this.#seenOrder.length > DEDUPE_WINDOW) this.#seen.delete(this.#seenOrder.shift());
  }

  #between(range) {
    const amount = Math.max(0, Math.min(0.999999, Number(this.#random()) || 0));
    return range[0] + (range[1] - range[0]) * amount;
  }

  start() {
    if (this.state === 'running') return false;
    const fresh = this.state === 'stopped';
    const preserveOpenEntrance = this.#entrance?.state === 'OPEN' && this.#entranceTriggerOccupied();
    this.state = 'running';
    if (fresh) {
      this.epoch += 1;
      this.sceneTime = 0;
      this.runSeconds = 0;
      this.nextWorldAt = 7;
      this.nextSubtitleAt = 3;
      this.current = null;
      this.pending = [];
      this.flashes = [];
      this.worldMode = 'CLUB: GROOVING';
      this.#resetAutonomy();
    }
    if (this.#entrance) {
      // The first run begins closed so the production sensor can open it on
      // approach. STOP leaves it open around a threshold actor; preserve that
      // safe state through a fresh reset while the same sensor stays occupied.
      const occupied = preserveOpenEntrance && this.#entranceTriggerOccupied();
      const openFraction = occupied ? 1 : 0;
      Object.assign(this.#entrance, {
        state:occupied ? 'OPEN' : 'CLOSED',
        openFraction,
        occupantId:null,
        reservedBy:null,
        holdRemaining:occupied ? this.#entrance.layout.holdSeconds : 0,
        panels:createSlidingDoorPanels(this.#entrance.layout, openFraction),
      });
      this.#refreshEntranceLayout();
    }
    this.#setCaption(fresh
      ? 'เอ้า! NO CHILL CLUB เปิดแล้ว ใครจะเต้นมั่วก่อนวะเนี่ย!'
      : 'กลับมาแล้ว! ทุกคนเต้นต่อดิ รออะไรอยู่', true, true);
    this.#log(fresh ? 'เปิดเกม: ระบบเล่นเองจนกว่าเจ้าของจะกดหยุด' : 'กลับมาเล่นเกมต่อ', 'system');
    return true;
  }

  #resetAutonomy() {
    this.#viewerExitLocks.clear();
    if (!this.#autonomy) return;
    this.#settledOverlapDwell.clear();
    this.#autonomy.cursor.clear();
    const occupied=this.characters.filter(character=>character.user&&character.position)
      .map(character=>({position:{...character.position},radius:this.#physicsCollisionRadius(character)}));
    const viewerAtEntrance=this.#entrance&&this.characters.some(character=>character.user&&this.#entranceActorInTrigger(character));
    const recoveryDoorPanels=this.#entrance
      ? createSlidingDoorPanels(this.#entrance.layout,viewerAtEntrance?1:0)
      : [];
    const resetPosition=(registration,character)=>{
      const start={...registration.start};
      if(!this.#worldPhysics)return start;
      const radius=this.#physicsCollisionRadius(character);
      const safe=position=>{
        if(position.x<0||position.y<0||position.x>=this.#staticLayout.width||position.y>=this.#staticLayout.height)return false;
        if(!sweptCircleClear(this.#worldPhysics,position,position,radius)
          ||!sweptCircleClearAgainstSolids(position,position,radius,recoveryDoorPanels))return false;
        return occupied.every(other=>Math.hypot(position.x-other.position.x,position.y-other.position.y)
          >=Math.max(this.#autonomy.minimumSpacing,radius+other.radius)-1e-6);
      };
      if(safe(start))return start;
      const candidates=[];
      if(character.position)candidates.push({...character.position});
      for(let y=0;y<this.#staticLayout.height;y+=1)for(let x=0;x<this.#staticLayout.width;x+=1)candidates.push({x,y});
      candidates.sort((a,b)=>Math.hypot(a.x-start.x,a.y-start.y)-Math.hypot(b.x-start.x,b.y-start.y)
        ||a.y-b.y||a.x-b.x);
      const selected=candidates.find(safe);
      if(!selected)throw new Error(`No collision-free recovery position for Director actor ${registration.id}`);
      return {...selected};
    };
    for (let index = 0; index < this.#autonomy.actors.length; index += 1) {
      const registration = this.#autonomy.actors[index];
      const character = this.characters[registration.id];
      character.user = null;
      character.identityKey = null;
      character.avatarRef = null;
      character.position = resetPosition(registration,character);
      if(this.#worldPhysics)occupied.push({position:{...character.position},radius:this.#physicsCollisionRadius(character)});
      character.action = null;
      character.lastBarResult = null;
      character.lastSofaResult = null;
      character.lastEntranceResult = null;
      character.autonomy = {
        state:this.#guardActorIds.has(registration.id) ? 'guarding' : 'idle', activityId:null, activityKind:null, destination:null,
        fixedPosition:registration.fixedPosition,
        role:this.#guardActorIds.has(registration.id)?'security':registration.role, zoneId:registration.zoneId, groupId:registration.groupId,
        remaining:this.#guardActorIds.has(registration.id) ? 0 : this.#between(this.#autonomy.idleSeconds), cooldownRemaining:0,
        route:null, index:0, blockedFor:0, replanCooldownRemaining:0, replansSinceLastMovement:0,
        routeFailureStreak:0, previousActivityId:null, settledStackRecoveryInProgress:false, settledStackRecoveryCooldownRemaining:0, diagnostics:autonomyDiagnostics(),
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

  #physicsRadius(character) {
    return character.user ? this.#worldPhysics.viewerRadius : this.#worldPhysics.actorRadius;
  }

  #physicsCollisionRadius(character) {
    return Math.max(this.#physicsRadius(character),this.#autonomy.minimumSpacing/2);
  }

  #rebuildActorSpatialHash() {
    if (!this.#worldPhysics) return;
    this.#actorSpatialHash = new SpatialHash(this.#worldPhysics.hashCellSize);
    for (const character of this.characters) {
      if ((!character.user && !this.#autonomousCharacter(character)) || !character.position) continue;
      this.#actorSpatialHash.insert(character.id, character, circleBounds(character.position, this.#physicsRadius(character)));
    }
  }

  #canMoveInPhysicsWorld(character, position, recordAutonomyBlock = false) {
    const start = character.position, radius = this.#physicsCollisionRadius(character);
    if(recordAutonomyBlock&&character.autonomy?.diagnostics)character.autonomy.diagnostics.movementProposals+=1;
    const recordBlock=kind=>{
      if(!recordAutonomyBlock||!character.autonomy?.diagnostics)return;
      const diagnostics=character.autonomy.diagnostics;diagnostics.movementBlockAttempts+=1;
      if(kind==='actor')diagnostics.movementBlockedByActor+=1;
      else if(kind==='door')diagnostics.movementBlockedByDoor+=1;
      else diagnostics.movementBlockedBySolid+=1;
    };
    if (!sweptCircleClear(this.#worldPhysics, start, position, radius)) {recordBlock('solid');return false;}
    if (this.#entrance && !sweptCircleClearAgainstSolids(start,position,radius,this.#entrance.panels)) {recordBlock('door');return false;}
    if (this.#autonomy?.actorContact === 'soft') return true;
    const otherRadius = Math.max(this.#worldPhysics.actorRadius, this.#worldPhysics.viewerRadius,this.#autonomy.minimumSpacing/2);
    const candidates = this.#actorSpatialHash?.query({
      minX:Math.min(start.x, position.x) - radius - otherRadius,
      minY:Math.min(start.y, position.y) - radius - otherRadius,
      maxX:Math.max(start.x, position.x) + radius + otherRadius,
      maxY:Math.max(start.y, position.y) + radius + otherRadius,
    }) || [];
    const clear=sweptActorCirclesClear(start, position, radius, character.id, candidates, actor => this.#physicsCollisionRadius(actor));
    if(!clear)recordBlock('actor');
    return clear;
  }

  #setCharacterPosition(character, position) {
    this.#actorSpatialHash?.remove(character.id);
    character.position = { ...position };
    if (this.#actorSpatialHash && (character.user || this.#autonomousCharacter(character))) {
      this.#actorSpatialHash.insert(character.id, character, circleBounds(character.position, this.#physicsRadius(character)));
    }
  }

  #refreshEntranceLayout() {
    if (!this.#staticLayout) return;
    const blocked = new Map(this.#staticLayout.blocked.map(point => [`${point.x},${point.y}`, point]));
    if (this.#entrance && this.#entrance.state !== 'OPEN') {
      for (const point of this.#entrance.closedBlocks) blocked.set(`${point.x},${point.y}`, point);
    }
    this.#barLayout = Object.freeze({ ...this.#staticLayout, blocked:Object.freeze([...blocked.values()]) });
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
    if (this.#autonomy.actorContact === 'soft') return [];
    const blocked = new Map();
    if (this.#worldPhysics) {
      const spacing = Math.max(this.#autonomy.minimumSpacing, this.#worldPhysics.actorRadius + this.#worldPhysics.viewerRadius);
      for (const other of this.characters) {
        if (other.id === excludedId || (!other.user && !this.#autonomousCharacter(other))) continue;
        const p = other.position;
        if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
        const minX = Math.max(0, Math.floor(p.x - spacing)), maxX = Math.min(this.#barLayout.width - 1, Math.ceil(p.x + spacing));
        const minY = Math.max(0, Math.floor(p.y - spacing)), maxY = Math.min(this.#barLayout.height - 1, Math.ceil(p.y + spacing));
        for (let x = minX; x <= maxX; x += 1) for (let y = minY; y <= maxY; y += 1) {
          if (Math.hypot(x - p.x, y - p.y) < spacing - 1e-6) blocked.set(`${x},${y}`, { x, y });
        }
      }
      if (includeReservations) {
        for (const other of this.characters) {
          if (other.id === excludedId || !this.#autonomousCharacter(other)) continue;
          const destination = other.autonomy?.destination;
          if (!destination || !['navigating','dancing'].includes(other.autonomy?.state)) continue;
          const minX = Math.max(0, Math.floor(destination.x - spacing)), maxX = Math.min(this.#barLayout.width - 1, Math.ceil(destination.x + spacing));
          const minY = Math.max(0, Math.floor(destination.y - spacing)), maxY = Math.min(this.#barLayout.height - 1, Math.ceil(destination.y + spacing));
          for (let x = minX; x <= maxX; x += 1) for (let y = minY; y <= maxY; y += 1) {
            if (Math.hypot(x - destination.x, y - destination.y) < spacing - 1e-6) blocked.set(`${x},${y}`, { x, y });
          }
        }
      }
      return [...blocked.values()];
    }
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
    // New standing-club previews allow temporary actor overlap and crossing.
    // Static furniture/walls remain in the registered layout's blocked cells.
    if (this.#autonomy?.actorContact === 'soft') return [];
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
    if (this.#reservedTrafficActorId !== character.id) {
      for (const cell of this.#reservedBarTraffic) blocked.push(cell);
    }
    return blocked.filter(cell => !startCells.has(`${cell.x},${cell.y}`));
  }

  #entranceMovementBlocks(character, direction, blockedFor = 0) {
    // Dense floors can occupy every grid cell in a valid exit corridor. Start
    // with a static outbound route, let swept collision stop at real bodies,
    // then replan around current bodies after a brief safe wait.
    if (direction!=='out') return this.#movementBlocks(character);
    return blockedFor>=0.75?this.#movementBlocks(character,0,false):[];
  }

  #barTrafficCells() {
    if (!this.#worldPhysics || this.#barOccupant === null) return [];
    const character = this.characters[this.#barOccupant], action = character?.action;
    if (!character || !['requested','navigating','waiting'].includes(action?.state)) return [];
    const route = routeToTarget(character.position, this.#barLayout.approach, this.#barLayout);
    if (!route?.length) return [];
    const cells = new Map();
    // Protect only the viewer's next few physical steps. This gives that
    // reserved action right of way without freezing a corridor across the club.
    for (const point of route.slice(0, 5)) {
      const x = Math.round(point.x), y = Math.round(point.y);
      for (let dx = -1; dx <= 1; dx += 1) for (let dy = -1; dy <= 1; dy += 1) {
        const cell = { x:x + dx, y:y + dy };
        if (cell.x < 0 || cell.y < 0 || cell.x >= this.#barLayout.width || cell.y >= this.#barLayout.height) continue;
        cells.set(`${cell.x},${cell.y}`, cell);
      }
    }
    return [...cells.values()];
  }

  #entranceTrafficCells(character, action) {
    if (!this.#worldPhysics || !character || !action) return [];
    const destination=action.phase==='approach'
      ? (action.direction==='in'?this.#entrance.layout.outsideApproach:this.#entrance.layout.insideApproach)
      : this.#entranceCrossingTarget(character,action);
    const route=action.state==='waiting'
      ? routeToTarget(character.position,destination,this.#barLayout)
      : action.route?.slice(Math.max(0,(action.index||0)-1))
        ||routeToTarget(character.position,destination,this.#barLayout);
    if (!route?.length) return [];
    const cells=new Map();
    for (const point of route.slice(0,5)) {
      const x=Math.round(point.x),y=Math.round(point.y);
      for (let dx=-1;dx<=1;dx+=1)for(let dy=-1;dy<=1;dy+=1){
        const cell={x:x+dx,y:y+dy};
        if(cell.x<0||cell.y<0||cell.x>=this.#barLayout.width||cell.y>=this.#barLayout.height)continue;
        cells.set(`${cell.x},${cell.y}`,cell);
      }
    }
    return [...cells.values()];
  }

  #barTrafficContains(position) {
    return this.#reservedBarTraffic.some(cell => Math.hypot(position.x - cell.x, position.y - cell.y) < 0.86);
  }

  #routeOutOfBarTraffic(character) {
    const position = character.position, lane = new Set(this.#reservedBarTraffic.map(cell => `${cell.x},${cell.y}`));
    // An actor already standing on the reserved lane needs a safe way out. Let
    // its escape route traverse the cells it already occupies, then keep the
    // destination outside the lane and moving away from its owner. Swept solid
    // actor collision remains authoritative on every movement step.
    const trafficOwner=this.#reservedTrafficActorId===null?null:this.characters[this.#reservedTrafficActorId];
    const blocked=this.#movementBlocks(character).filter(cell=>!lane.has(`${cell.x},${cell.y}`));
    let best = null;
    for (let radius = 1; radius <= 4; radius += 1) {
      for (let x = Math.max(0, Math.floor(position.x) - radius); x <= Math.min(this.#barLayout.width - 1, Math.ceil(position.x) + radius); x += 1) {
        for (let y = Math.max(0, Math.floor(position.y) - radius); y <= Math.min(this.#barLayout.height - 1, Math.ceil(position.y) + radius); y += 1) {
          const target = { x, y }, key = `${x},${y}`;
          if (lane.has(key) || Math.hypot(position.x - x, position.y - y) < 0.7) continue;
          const route = routeToTarget(position, target, this.#barLayout, blocked);
          if (!route || route.length < 2 || this.#barTrafficContains(target)) continue;
          if (trafficOwner?.position) {
            let previousDistance=Math.hypot(position.x-trafficOwner.position.x,position.y-trafficOwner.position.y);
            const movingTowardOwner=route.slice(1).some(point=>{
              const distance=Math.hypot(point.x-trafficOwner.position.x,point.y-trafficOwner.position.y);
              const approaches=distance<previousDistance-1e-6;previousDistance=distance;return approaches;
            });
            if(movingTowardOwner)continue;
          }
          const score = route.length + Math.hypot(position.x - x, position.y - y) * 0.1;
          if (!best || score < best.score) best = { route, target, score };
        }
      }
      if (best) break;
    }
    if (best) return best.route;
    if (!this.#worldPhysics) return null;
    // A dense but collision-free crowd can leave no free integer cell for a
    // grid route even when a continuous swept step out of the reserved lane
    // is clear. Keep the displacement in Director world coordinates and run
    // it through the same static and actor collision checks as normal motion.
    const angleOffset = (character.id * 7 % 16) * Math.PI / 8;
    for (const radius of [1,1.25,1.5,1.75,2,2.5,3]) {
      for (let direction = 0; direction < 16; direction += 1) {
        const angle = angleOffset + direction * Math.PI / 8;
        const target = {
          x:position.x + Math.cos(angle) * radius,
          y:position.y + Math.sin(angle) * radius,
        };
        if (this.#barTrafficContains(target) || !this.#canAutonomyMove(character, target)) continue;
        return [{ ...position }, target];
      }
    }
    return null;
  }

  #routeAutonomyTarget(character,target,searchKind='activity-selection') {
    const diagnostics=character.autonomy?.diagnostics;
    const startedAt=diagnostics?globalThis.performance?.now?.()??0:0;
    if(diagnostics){
      diagnostics.routeSearchAttempts+=1;
      const counter={
        'activity-selection':'activitySelectionRouteSearches',
        'autonomy-replan':'autonomyReplanRouteSearches',
        'bar-request':'barRequestRouteSearches',
        'bar-retry':'barRetryRouteSearches',
      }[searchKind];
      if(counter)diagnostics[counter]+=1;
    }
    const finish=route=>{
      if(diagnostics){
        diagnostics.routeSearchElapsedMs+=Math.max(0,(globalThis.performance?.now?.()??startedAt)-startedAt);
        const outcomeCounter={
          'activity-selection':route?'activitySelectionRouteSuccesses':'activitySelectionRouteFailures',
          'autonomy-replan':route?'autonomyReplanRouteSuccesses':'autonomyReplanRouteFailures',
          'bar-request':route?'barRequestRouteSuccesses':'barRequestRouteFailures',
          'bar-retry':route?'barRetryRouteSuccesses':'barRetryRouteFailures',
        }[searchKind];
        if(outcomeCounter)diagnostics[outcomeCounter]+=1;
      }
      return route;
    };
    const navigation=this.#autonomy?.navigation;
    if(!this.#worldPhysics||!navigation)return finish(routeToTarget(character.position,target,this.#barLayout,this.#movementBlocks(character)));
    const {step,columns,rows,staticNodes,staticEdges}=navigation;
    const radius=this.#physicsCollisionRadius(character),start={...character.position};
    const panels=this.#entrance?.panels||[];
    const reservations=this.#autonomy.actorContact === 'soft' ? [] : this.characters.filter(other=>other.id!==character.id&&this.#autonomousCharacter(other)
      &&other.autonomy?.state==='navigating'&&other.autonomy.destination)
      .map(other=>other.autonomy.destination);
    const point=(ix,iy)=>({x:ix*step,y:iy*step});
    const key=(ix,iy)=>`${ix},${iy}`;
    const nodeClearCache=new Map();
    const candidateActors=(from,to)=>this.#actorSpatialHash?.query({
      minX:Math.min(from.x,to.x)-radius*2,minY:Math.min(from.y,to.y)-radius*2,
      maxX:Math.max(from.x,to.x)+radius*2,maxY:Math.max(from.y,to.y)+radius*2,
    })||[];
    const segmentClear=(from,to)=>{
      if(!sweptCircleClear(this.#worldPhysics,from,to,radius)
        ||(panels.length&&!sweptCircleClearAgainstSolids(from,to,radius,panels)))return false;
      if(this.#autonomy.actorContact !== 'soft'
        && !sweptActorCirclesClear(from,to,radius,character.id,candidateActors(from,to),actor=>this.#physicsCollisionRadius(actor)))return false;
      for(const reserved of reservations){
        const dx=to.x-from.x,dy=to.y-from.y,length2=dx*dx+dy*dy;
        const t=length2?Math.max(0,Math.min(1,((reserved.x-from.x)*dx+(reserved.y-from.y)*dy)/length2)):0;
        if(Math.hypot(reserved.x-(from.x+t*dx),reserved.y-(from.y+t*dy))<this.#autonomy.minimumSpacing-1e-6)return false;
      }
      return true;
    };
    const nodeClear=(ix,iy)=>{
      const k=key(ix,iy);if(nodeClearCache.has(k))return nodeClearCache.get(k);
      const valid=ix>=0&&iy>=0&&ix<columns&&iy<rows&&staticNodes.has(k)&&segmentClear(point(ix,iy),point(ix,iy));
      nodeClearCache.set(k,valid);return valid;
    };
    const goalX=Math.round(target.x/step),goalY=Math.round(target.y/step),goalKey=key(goalX,goalY),goalNode=point(goalX,goalY);
    if(!nodeClear(goalX,goalY)||!segmentClear(goalNode,target))return finish(null);
    const open=[],costs=new Map(),previous=new Map();
    const heuristic=(ix,iy)=>Math.hypot(goalX-ix,goalY-iy)*step;
    const startsX=[Math.floor(start.x/step),Math.ceil(start.x/step)],startsY=[Math.floor(start.y/step),Math.ceil(start.y/step)];
    for(const ix of new Set(startsX))for(const iy of new Set(startsY)){
      if(!nodeClear(ix,iy))continue;
      const node=point(ix,iy);if(!segmentClear(start,node))continue;
      const k=key(ix,iy),cost=Math.hypot(node.x-start.x,node.y-start.y);
      if(costs.has(k)&&costs.get(k)<=cost)continue;
      costs.set(k,cost);previous.set(k,null);priorityPush(open,{key:k,ix,iy,cost,priority:cost+heuristic(ix,iy)});
    }
    if(!open.length)return finish(null);
    const directions=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
    while(open.length){
      const current=priorityPop(open),currentCost=costs.get(current.key);
      if(diagnostics)diagnostics.routeSearchExpandedNodes+=1;
      if(currentCost===undefined||current.cost>currentCost+1e-9)continue;
      if(current.key===goalKey){
        const reversed=[];let cursor=current.key;
        while(cursor){const [ix,iy]=cursor.split(',').map(Number);reversed.push(point(ix,iy));cursor=previous.get(cursor);}
        reversed.reverse();const route=[start];
        for(const routePoint of reversed){const last=route.at(-1);if(Math.hypot(last.x-routePoint.x,last.y-routePoint.y)>1e-6)route.push(routePoint);}
        const last=route.at(-1);
        if(Math.hypot(last.x-target.x,last.y-target.y)>1e-6){
          if(!segmentClear(last,target))return finish(null);
          route.push({x:target.x,y:target.y});
        }
        return finish(route);
      }
      for(const [dx,dy] of directions){
        const ix=current.ix+dx,iy=current.iy+dy,k=key(ix,iy);
        if(!nodeClear(ix,iy))continue;
        const from=point(current.ix,current.iy),to=point(ix,iy),edgeKey=current.key<k?`${current.key}>${k}`:`${k}>${current.key}`;
        let clear=staticEdges.get(edgeKey);
        if(clear===undefined){clear=sweptCircleClear(this.#worldPhysics,from,to,radius);staticEdges.set(edgeKey,clear);}
        if(!clear||!segmentClear(from,to))continue;
        const cost=currentCost+Math.hypot(dx,dy)*step;
        if(cost+1e-9>=(costs.get(k)??Infinity))continue;
        costs.set(k,cost);previous.set(k,current.key);priorityPush(open,{key:k,ix,iy,cost,priority:cost+heuristic(ix,iy)});
      }
    }
    return finish(null);
  }

  #staticAutonomyRouteAvailable(character,target) {
    const navigation=this.#autonomy?.navigation;
    if(!this.#worldPhysics||!navigation)return Boolean(routeToTarget(character.position,target,this.#staticLayout,[]));
    const {step,staticComponents}=navigation;
    const goalX=Math.round(target.x/step),goalY=Math.round(target.y/step),goalComponent=staticComponents.get(`${goalX},${goalY}`);
    if(goalComponent===undefined)return false;
    const radius=this.#physicsCollisionRadius(character);
    const goalNode={x:goalX*step,y:goalY*step};
    if(!sweptCircleClear(this.#worldPhysics,goalNode,target,radius))return false;
    const startsX=[Math.floor(character.position.x/step),Math.ceil(character.position.x/step)];
    const startsY=[Math.floor(character.position.y/step),Math.ceil(character.position.y/step)];
    for(const ix of new Set(startsX))for(const iy of new Set(startsY)){
      if(staticComponents.get(`${ix},${iy}`)!==goalComponent)continue;
      if(sweptCircleClear(this.#worldPhysics,character.position,{x:ix*step,y:iy*step},radius))return true;
    }
    return false;
  }

  #softActivityOccupancyScore(character, target) {
    const sigma = Math.max(0.65, this.#autonomy.minimumSpacing * 1.25);
    const bounds = this.#autonomy.collision;
    const contribution = (position, weight) => {
      if (!position || !Number.isFinite(position.x) || !Number.isFinite(position.y)) return 0;
      const distance = Math.hypot(target.x - position.x, target.y - position.y);
      const proximity = Math.exp(-0.5 * (distance / sigma) ** 2);
      const silhouetteOverlap = this.#footprintsOverlap(target, bounds, position, bounds, 6);
      return weight * (proximity + (silhouetteOverlap ? 0.75 : 0));
    };
    let score = 0;
    const actionInProgress = action => action && ['requested','navigating','waiting','interacting'].includes(action.state);
    for (const other of this.characters) {
      if (other.id === character.id || (!other.user && !this.#autonomousCharacter(other))) continue;
      const state = other.autonomy;
      if (state?.state === 'navigating' && state.destination) {
        // A moving actor is a transient crossing; its chosen endpoint is a soft
        // commitment that helps later selections avoid rebuilding the same stack.
        score += contribution(state.destination, 0.92);
        score += contribution(other.position, 0.08);
      } else if (state) {
        score += contribution(other.position, state.state === 'guarding' ? 1.15 : 1);
      } else if (other.user) {
        // Viewers and their current spotlight position count for readability,
        // but never become navigation obstacles.
        score += contribution(other.position, actionInProgress(other.action) ? 0.18 : 1);
      }
    }
    return score;
  }

  #rankAutonomyActivities(character, registration, { recovery = false, avoidPoint = null } = {}) {
    const primaryIds = registration.activityIds;
    const cursor = this.#autonomy.cursor.get(character.id) || 0;
    const candidates = new Map();
    const add = activity => {
      if (!activity || (recovery && ['bar','sofa'].includes(activity.kind))) return;
      if (recovery && avoidPoint && Math.hypot(activity.target.x - avoidPoint.x, activity.target.y - avoidPoint.y) < 0.9) return;
      candidates.set(activity.id, activity);
    };
    for (const id of primaryIds) add(this.#autonomy.activities.get(id));
    const zones = new Set([...candidates.values()].map(activity => activity.zoneId).filter(Boolean));
    if (!zones.size && registration.zoneId) zones.add(registration.zoneId);
    const origin = avoidPoint || character.position;
    const local = registration.fixedPosition?[]:[...this.#autonomy.activities.values()]
      .filter(activity => activity.kind !== 'bar' && activity.kind !== 'sofa' && zones.has(activity.zoneId))
      .sort((a, b) => Math.hypot(a.target.x - origin.x, a.target.y - origin.y)
        - Math.hypot(b.target.x - origin.x, b.target.y - origin.y) || a.id.localeCompare(b.id));
    for (const activity of local.slice(0, 18)) add(activity);
    if (recovery && !registration.fixedPosition && candidates.size < 2) {
      const nearby = [...this.#autonomy.activities.values()]
        .filter(activity => activity.kind !== 'bar' && activity.kind !== 'sofa')
        .sort((a, b) => Math.hypot(a.target.x - origin.x, a.target.y - origin.y)
          - Math.hypot(b.target.x - origin.x, b.target.y - origin.y) || a.id.localeCompare(b.id));
      for (const activity of nearby.slice(0, 24)) add(activity);
    }
    const ranked = [...candidates.values()].map(activity => {
      const primaryIndex = primaryIds.indexOf(activity.id);
      const cycleRank = primaryIndex >= 0
        ? (primaryIndex - cursor + primaryIds.length) % primaryIds.length
        : primaryIds.length + 1;
      const travel = Math.hypot(activity.target.x - character.position.x, activity.target.y - character.position.y);
      // Older isolated Director fixtures predate zone/group metadata. Keep
      // their explicit activity cycle stable; the registered club scene uses
      // zone-aware activities and receives the crowd-readability score.
      const occupancyAware = Boolean(registration.zoneId || registration.groupId || activity.zoneId || activity.groupId);
      const crowd = occupancyAware ? this.#softActivityOccupancyScore(character, activity.target) : 0;
      const fallbackCost = primaryIndex >= 0 ? 0 : 0.35;
      const repeatCost = activity.id === character.autonomy?.previousActivityId ? 3.5 : 0;
      const stableTie = (hash(String(character.id) + '|' + activity.id) % 10000) / 10000000;
      const smartObjectPriority = primaryIndex === cursor && ['bar','sofa'].includes(activity.kind) ? -100 : 0;
      return {
        activity,
        choiceIndex:primaryIndex >= 0 ? primaryIndex : cursor,
        fallback:primaryIndex < 0,
        score:smartObjectPriority + crowd * 3.5 + travel * 0.035 + cycleRank * 0.65 + fallbackCost + repeatCost + stableTie,
      };
    });
    ranked.sort((a, b) => a.score - b.score || a.activity.id.localeCompare(b.activity.id));
    return ranked;
  }

  #chooseAutonomyActivity(character, { recovery = false, avoidPoint = null } = {}) {
    const state = character.autonomy;
    const diagnostics = state.diagnostics;
    const failuresBefore = diagnostics.pathFailures;
    diagnostics.activityChoiceCalls += 1;
    const registration = this.#autonomy.actors.find(item => item.id === character.id);
    const ids = registration.activityIds;
    const initial = this.#autonomy.cursor.get(character.id) || 0;
    const candidates = this.#rankAutonomyActivities(character, registration, { recovery, avoidPoint });
    for (const candidate of candidates) {
      const activity = candidate.activity;
      const choiceIndex = candidate.choiceIndex;
      if (activity.kind === 'sofa') {
        if (recovery || this.#sofaOccupant !== null) continue;
        const eventId = 'autonomy:sofa:' + this.epoch + ':' + character.id + ':' + Math.floor(this.sceneTime * 10);
        if (!this.#requestSofa(character, eventId, { autonomous:true, durationSeconds:this.#between(activity.durationSeconds) })) continue;
        this.#autonomy.cursor.set(character.id, (choiceIndex + 1) % ids.length);
        state.routeFailureStreak = 0;
        state.diagnostics.activityStarts += 1;
        state.diagnostics.navigationRequests += 1;
        state.groupId = activity.groupId || registration.groupId || null;
        return true;
      }
      if (activity.kind === 'bar') {
        if (recovery || this.#barOccupant !== null) { diagnostics.barReservationSkips += 1; continue; }
        const eventId = 'autonomy:bar:' + this.epoch + ':' + character.id + ':' + Math.floor(this.sceneTime * 10);
        this.#requestBar(character, eventId);
        if (this.#barOccupant !== character.id || character.action?.objectId !== 'bar' || character.action?.state !== 'requested') {
          if (character.lastBarResult?.reason === 'unreachable') {
            diagnostics.pathFailures += 1;
            diagnostics.staticallyUnreachablePaths += 1;
          } else if (character.lastBarResult?.reason === 'occupied') {
            diagnostics.pathFailures += 1;
            diagnostics.crowdBlockedPaths += 1;
          }
          continue;
        }
        this.#autonomy.cursor.set(character.id, (choiceIndex + 1) % ids.length);
        state.routeFailureStreak = 0;
        state.activityId = activity.id;
        state.activityKind = activity.kind;
        state.destination = { ...activity.target };
        state.groupId = activity.groupId || registration.groupId || null;
        state.route = null;
        state.index = 0;
        state.duration = this.#between(activity.durationSeconds);
        state.remaining = 0;
        state.blockedFor = 0;
        state.state = 'navigating';
        diagnostics.activityStarts += 1;
        diagnostics.navigationRequests += 1;
        return true;
      }
      if(registration.fixedPosition){
        if(character.position.x!==registration.start.x||character.position.y!==registration.start.y
          ||activity.target.x!==registration.start.x||activity.target.y!==registration.start.y){
          diagnostics.fixedPositionInvariantFailures+=1;
          continue;
        }
        const heldState={dance:'dancing',social:'socializing',watch:'watching',reaction:'reacting'}[activity.kind];
        if(!heldState)continue;
        this.#autonomy.cursor.set(character.id,(choiceIndex+1)%ids.length);
        state.routeFailureStreak=0;state.activityId=activity.id;state.activityKind=activity.kind;
        state.destination={...registration.start};state.groupId=activity.groupId||registration.groupId||null;
        state.route=null;state.index=0;state.duration=this.#between(activity.durationSeconds);
        state.remaining=state.duration;state.cooldownRemaining=0;state.blockedFor=0;state.state=heldState;
        diagnostics.activityStarts+=1;
        return true;
      }
      const reserved = this.#autonomy.actorContact !== 'soft' && this.characters.some(other => other.id !== character.id
        && this.#autonomousCharacter(other)
        && ['navigating','dancing'].includes(other.autonomy?.state)
        && other.autonomy.destination?.x === activity.target.x
        && other.autonomy.destination?.y === activity.target.y);
      if (reserved) { diagnostics.reservedDestinationSkips += 1; continue; }
      diagnostics.pathRequests += 1;
      const route = this.#routeAutonomyTarget(character, activity.target, 'activity-selection');
      if (!route) {
        diagnostics.pathFailures += 1;
        if (this.#staticAutonomyRouteAvailable(character, activity.target)) diagnostics.crowdBlockedPaths += 1;
        else diagnostics.staticallyUnreachablePaths += 1;
        continue;
      }
      if (recovery && state.activityId) diagnostics.activityAbandons += 1;
      this.#autonomy.cursor.set(character.id, (choiceIndex + 1) % ids.length);
      state.routeFailureStreak = 0;
      state.activityId = activity.id;
      state.activityKind = activity.kind;
      state.destination = { ...activity.target };
      state.groupId = activity.groupId || registration.groupId || null;
      state.route = route;
      state.index = 1;
      state.duration = this.#between(activity.durationSeconds);
      state.remaining = 0;
      state.cooldownRemaining = 0;
      state.blockedFor = 0;
      state.state = 'navigating';
      state.settledStackRecoveryInProgress = recovery;
      if (recovery) {
        state.settledStackRecoveryCooldownRemaining = 6;
        diagnostics.settledStackRecoveriesStarted += 1;
      }
      if (candidate.fallback) diagnostics.activityOccupancyFallbackSelections += 1;
      diagnostics.activityStarts += 1;
      diagnostics.navigationRequests += 1;
      return true;
    }
    diagnostics.noActivityAvailableCycles += 1;
    this.#autonomy.cursor.set(character.id, (initial + 1) % ids.length);
    if (recovery) {
      diagnostics.settledStackRecoveriesNoAlternate += 1;
      return false;
    }
    if (diagnostics.pathFailures > failuresBefore) {
      state.routeFailureStreak = Math.min(4, (state.routeFailureStreak || 0) + 1);
      const retryDelay = Math.min(3, 0.75 + 0.55 * 2 ** (state.routeFailureStreak - 1));
      const stagger = 0.35 * this.#random();
      state.remaining = retryDelay + stagger;
      diagnostics.pathRetryCooldownSeconds += retryDelay + stagger;
      diagnostics.failedSelectionCycles += 1;
    } else {
      state.routeFailureStreak = 0;
      state.remaining = Math.min(0.75, this.#autonomy.idleSeconds[0]);
    }
    return false;
  }

  #updatePersistentSettledOverlapRecovery(dt) {
    if (!this.#autonomy) return;
    const groups = new Map();
    const stationaryStates = new Set(['idle','dancing','socializing','watching','reacting','guarding']);
    const actionInProgress = action => action && ['requested','navigating','waiting','interacting'].includes(action.state);
    for (const character of this.characters) {
      if ((!character.user && !this.#autonomousCharacter(character)) || !character.position) continue;
      const autonomy = character.autonomy;
      if (autonomy) {
        if (!stationaryStates.has(autonomy.state) || actionInProgress(character.action)) continue;
      } else if (actionInProgress(character.action)) continue;
      const key = (Math.round(character.position.x * 1000) / 1000) + ',' + (Math.round(character.position.y * 1000) / 1000);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(character);
    }
    const current = new Map();
    for (const [key, members] of groups) {
      if (members.length < 2) continue;
      const previous = this.#settledOverlapDwell.get(key);
      const entry = previous || { elapsed:0, nextAttemptAt:0, unresolvedRecorded:false };
      entry.elapsed += dt;
      current.set(key, entry);
      if (entry.elapsed < 2 || this.sceneTime + 1e-9 < entry.nextAttemptAt) continue;
      const movable = members.filter(character => {
        const state = character.autonomy;
        return state && state.state !== 'guarding' && !this.#guardActorIds.has(character.id)
          && !state.fixedPosition && !character.user && !actionInProgress(character.action)
          && state.settledStackRecoveryCooldownRemaining <= 1e-9;
      });
      const fixedCount = members.length - movable.length;
      const moveCount = fixedCount > 0 ? movable.length : Math.max(0, movable.length - 1);
      if (!moveCount) {
        if (!entry.unresolvedRecorded) {
          for (const member of members) if (member.autonomy) member.autonomy.diagnostics.settledStackRecoveriesNoAlternate += 1;
          entry.unresolvedRecorded = true;
        }
        entry.nextAttemptAt = this.sceneTime + 3;
        continue;
      }
      const constraint = character => {
        const state = character.autonomy;
        const priority = { idle:0, reacting:1, socializing:2, watching:3, dancing:4 }[state?.state] ?? 5;
        return priority * 100 + Math.max(0, state?.remaining || 0) * 0.1 + character.id * 0.00001;
      };
      movable.sort((a, b) => constraint(a) - constraint(b));
      const relocating = movable.slice(0, moveCount);
      let started = 0;
      for (const actor of relocating) {
        if (this.#chooseAutonomyActivity(actor, { recovery:true, avoidPoint:{ ...actor.position } })) started += 1;
      }
      if (started) {
        entry.nextAttemptAt = this.sceneTime + 3;
        entry.unresolvedRecorded = false;
      } else {
        if (!entry.unresolvedRecorded) {
          for (const actor of relocating) actor.autonomy.diagnostics.settledStackRecoveriesNoAlternate += 1;
          entry.unresolvedRecorded = true;
        }
        entry.nextAttemptAt = this.sceneTime + 3;
      }
    }
    this.#settledOverlapDwell.clear();
    for (const [key, entry] of current) this.#settledOverlapDwell.set(key, entry);
  }

  #replanAutonomy(character) {
    const state = character.autonomy;
    const activity = this.#autonomy.activities.get(state.activityId);
    if (!activity) return false;
    if(state.replansSinceLastMovement>0)state.diagnostics.duplicateNoProgressReplans+=1;
    state.replansSinceLastMovement=(state.replansSinceLastMovement||0)+1;
    state.diagnostics.routeReplans+=1;
    const route = this.#routeAutonomyTarget(character,activity.target,'autonomy-replan');
    if (!route) {
      state.diagnostics.routeReplanFailures+=1;
      if(this.#staticAutonomyRouteAvailable(character,activity.target))state.diagnostics.crowdBlockedPaths+=1;
      else state.diagnostics.staticallyUnreachablePaths+=1;
      return false;
    }
    state.diagnostics.recoveredNavigationRequests+=1;
    state.route = route;
    state.index = 1;
    return true;
  }

  #releaseBlockedAutonomyActivity(character) {
    const state = character.autonomy;
    const activity = this.#autonomy.activities.get(state.activityId);
    state.diagnostics.activityAbandons+=1;
    state.previousActivityId=state.activityId;
    state.state = 'idle';
    state.remaining = this.#between(this.#autonomy.idleSeconds);
    state.cooldownRemaining = this.#between(activity?.cooldownSeconds || [3, 6]);
    state.activityId = null;
    state.activityKind = null;
    state.settledStackRecoveryInProgress = false;
    state.destination = null;
    state.route = null;
    state.index = 0;
    state.blockedFor = 0;
    state.replanCooldownRemaining=0;
    state.replansSinceLastMovement=0;
  }

  #finishAutonomyActivity(character, completed = true) {
    const state=character.autonomy;
    if(!state)return;
    const activity=this.#autonomy.activities.get(state.activityId);
    if(completed)state.diagnostics.activityCompletions+=1;
    else state.diagnostics.activityAbandons+=1;
    state.previousActivityId=state.activityId;
    state.state='idle';
    state.remaining=this.#between(this.#autonomy.idleSeconds);
    state.cooldownRemaining=this.#between(activity?.cooldownSeconds||[3,6]);
    state.activityId=null;state.activityKind=null;state.destination=null;state.groupId=null;state.route=null;state.index=0;state.blockedFor=0;
    state.settledStackRecoveryInProgress=false;
    state.replanCooldownRemaining=0;state.replansSinceLastMovement=0;
  }

  #canAutonomyMove(character, position, recordBlock = false) {
    if (this.#worldPhysics) return this.#canMoveInPhysicsWorld(character, position,recordBlock);
    if (this.#autonomy?.actorContact === 'soft') return true;
    for (const other of this.characters) {
      if (other.id === character.id || (!other.user && !this.#autonomousCharacter(other))) continue;
      if (Math.hypot(position.x - other.position.x, position.y - other.position.y) < this.#autonomy.minimumSpacing - 1e-6
        || this.#footprintsOverlap(position, this.#autonomy.collision, other.position, this.#collisionFor(other))) {
        if(recordBlock&&character.autonomy?.diagnostics){character.autonomy.diagnostics.movementBlockAttempts+=1;character.autonomy.diagnostics.movementBlockedByActor+=1;}
        return false;
      }
    }
    return true;
  }

  #canBarMove(character, position) {
    if (!this.#autonomy) return true;
    if (this.#worldPhysics) return this.#canMoveInPhysicsWorld(character, position);
    if (this.#autonomy.actorContact === 'soft') return true;
    for (const other of this.characters) {
      if (other.id === character.id || (!other.user && !this.#autonomousCharacter(other))) continue;
      if (Math.hypot(position.x - other.position.x, position.y - other.position.y) < this.#autonomy.minimumSpacing - 1e-6
        || this.#footprintsOverlap(position, this.#autonomy.viewerCollision, other.position, this.#collisionFor(other))) return false;
    }
    return true;
  }

  #barRouteBlocks(character, action) {
    const occupied = this.#worldPhysics
      ? this.#autonomyBlockedCells(character.id, false)
      : this.#movementBlocks(character, 0, false);
    return [...occupied, ...(action.blockedBarSteps || [])];
  }

  #replanBar(character, action, failedStep = null) {
    action.blockedBarSteps ||= [];
    const staticBlockedStep = this.#worldPhysics && failedStep
      ? !sweptCircleClear(this.#worldPhysics, character.position, failedStep, this.#physicsCollisionRadius(character))
      : Boolean(failedStep);
    if (staticBlockedStep && failedStep && Number.isInteger(failedStep.x) && Number.isInteger(failedStep.y)
      && !action.blockedBarSteps.some(point => point.x === failedStep.x && point.y === failedStep.y)
      && action.blockedBarSteps.length < 32) {
      action.blockedBarSteps.push({ x:failedStep.x, y:failedStep.y });
    }
    // In physics worlds, route around actor bodies from the swept contacts
    // reported during movement. Treating every standing actor as a permanent
    // grid wall makes a reserved route impossible in a full room.
    const blocked = this.#barRouteBlocks(character, action);
    const route = this.#worldPhysics
      ? this.#routeAutonomyTarget(character,this.#barLayout.approach,'bar-retry')
      : routeToTarget(character.position, this.#barLayout.approach, this.#barLayout, blocked);
    if (!route) {
      if (this.#worldPhysics) {
        action.state = 'waiting';
        action.route = null;
        action.index = 0;
        action.waitElapsed ||= 0;
        action.retryElapsed = 0;
        action.blockedFor = 0;
        return false;
      }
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
    const barActor = this.#barOccupant === null ? null : this.characters[this.#barOccupant];
    const barAction = barActor?.action;
    const movingBarAction = ['requested','navigating','waiting'].includes(barAction?.state);
    const entranceActor=this.characters.find(character=>character.action?.objectId==='club-entrance'
      &&['requested','navigating','waiting'].includes(character.action.state));
    const entranceAction=entranceActor?.action;
    const movingEntranceAction=Boolean(entranceActor&&entranceAction);
    // Doorway access has priority over a bar approach so a reserved bar lane
    // cannot keep the door's inside/outside landing cell occupied. BAR keeps
    // its reservation and resumes its route as soon as the entrance releases.
    const trafficActor=this.#autonomy.actorContact === 'soft' ? null : movingEntranceAction?entranceActor:movingBarAction?barActor:null;
    const trafficAction=movingEntranceAction?entranceAction:movingBarAction?barAction:null;
    const routeKey = trafficActor
      ? (trafficAction.route || []).slice(trafficAction.index || 0,(trafficAction.index || 0)+5)
        .map(point => `${Math.round(point.x)},${Math.round(point.y)}`).join(';')
      : '';
    // Reconcile blocked traffic periodically while the viewer waits and when
    // an NPC newly enters or starts routing through an already-reserved lane.
    // A moving crowd actor can otherwise step into the route after its first
    // reservation scan and leave the viewer retrying the same collision.
    const waitReconciliation = trafficAction?.state === 'waiting'
      ? Math.floor((movingBarAction?barAction.waitElapsed||0:entranceAction.elapsed||0) / 0.6)
      : 0;
    const laneOccupancySignature = trafficActor && this.#reservedBarTraffic.length
      ? this.#autonomy.actors.map(registration => {
        const character = this.characters[registration.id], state = character?.autonomy;
        if (!state || character.id === trafficActor.id || this.#guardActorIds.has(character.id)
          || character.action && !['completed','cancelled','resumed'].includes(character.action.state)) return '';
        const inLane = this.#barTrafficContains(character.position);
        const routeCrossesLane = state.state === 'navigating'
          && state.route?.slice(state.index).some(point => this.#barTrafficContains(point));
        return inLane || routeCrossesLane
          ? `${character.id}:${Math.floor(character.position.x)},${Math.floor(character.position.y)}:${state.state}:${state.activityKind||''}:${inLane?1:0}:${routeCrossesLane?1:0}`
          : '';
      }).filter(Boolean).join(';')
      : '';
    const barTrafficKey = trafficActor
      ? `${trafficActor.id},${Math.floor(trafficActor.position.x)},${Math.floor(trafficActor.position.y)},${trafficAction.state},${trafficAction.index},${routeKey},${waitReconciliation},${laneOccupancySignature}`
      : '';
    const barTrafficChanged = barTrafficKey !== this.#barTrafficKey;
    if (barTrafficChanged) {
      this.#barTrafficKey = barTrafficKey;
      this.#reservedTrafficActorId = trafficActor?.id ?? null;
      this.#reservedBarTraffic = movingEntranceAction ? this.#entranceTrafficCells(entranceActor,entranceAction)
        : movingBarAction ? this.#barTrafficCells() : [];
    }
    if (barTrafficChanged && this.#reservedBarTraffic.length) {
      const lane = new Set(this.#reservedBarTraffic.map(cell => `${cell.x},${cell.y}`));
      for (const registration of this.#autonomy.actors) {
        const character = this.characters[registration.id], state = character?.autonomy;
        if (!state || state.state==='guarding' || character.id === trafficActor?.id || this.#guardActorIds.has(character.id)
          || character.action && !['completed','cancelled','resumed'].includes(character.action.state)) continue;
        const inLane = this.#barTrafficContains(character.position);
        const routeCrossesLane = state.state === 'navigating'
          && state.route?.slice(state.index).some(point => lane.has(`${Math.round(point.x)},${Math.round(point.y)}`));
        if (!inLane && !routeCrossesLane) continue;
        const continuingYield = state.activityKind === 'yield' && state.destination
          && !this.#barTrafficContains(state.destination);
        if (continuingYield) continue;
        const target = state.destination;
        const route = target
          ? routeToTarget(character.position,target,this.#barLayout,this.#movementBlocks(character))
          : null;
        if (route && route.slice(1).every(point => !lane.has(`${Math.round(point.x)},${Math.round(point.y)}`))) {
          state.route = route;
          state.index = 1;
          state.state = 'navigating';
          state.blockedFor = 0;
          continue;
        }
        if (inLane) {
          const yieldRoute = this.#routeOutOfBarTraffic(character);
          if (yieldRoute) {
            state.state = 'navigating';
            state.activityId = 'bar-yield';
            state.activityKind = 'yield';
            state.destination = { ...yieldRoute.at(-1) };
            state.route = yieldRoute;
            state.index = 1;
            state.remaining = 0;
            state.duration = 0;
            state.blockedFor = 0;
            continue;
          }
        }
        this.#releaseBlockedAutonomyActivity(character);
      }
    } else if (barTrafficChanged && !this.#reservedBarTraffic.length) this.#reservedBarTraffic = [];
        this.#updatePersistentSettledOverlapRecovery(dt);
    actorsLoop: for (const registration of this.#autonomy.actors) {
      const character = this.characters[registration.id];
      const state = character.autonomy;
      if (!state) continue;
      state.settledStackRecoveryCooldownRemaining = Math.max(0, (state.settledStackRecoveryCooldownRemaining || 0) - dt);
      if (state.state === 'guarding') continue;
      if(character.action?.objectId==='bar'&&state.activityKind==='bar'){
        if(character.action.state==='cancelled'){
          this.#finishAutonomyActivity(character,false);continue;
        }
        // #advanceBar completes the smart-object action immediately before
        // autonomy advances. Close the autonomous activity in that same tick
        // instead of letting its deliberately route-less bar state navigate.
        if(character.action.state==='completed'){
          this.#finishAutonomyActivity(character,true);continue;
        }
      }
      if (character.action?.objectId === 'club-entrance' && !['completed','cancelled','resumed'].includes(character.action.state)) continue;
      if (character.action?.objectId === 'vip-sofa' && !['completed','cancelled','resumed'].includes(character.action.state)) continue;
      if (character.action?.objectId === 'bar' && !['completed','cancelled','resumed'].includes(character.action.state)) continue;
      if (state.state === 'idle') {
        if(state.remaining>1e-9)state.diagnostics.schedulerWaitSeconds+=dt;
        else if(state.cooldownRemaining>1e-9)state.diagnostics.cooldownSeconds+=dt;
        state.remaining = Math.max(0, state.remaining - dt);
        state.cooldownRemaining = Math.max(0, state.cooldownRemaining - dt);
        if (state.remaining <= 1e-9 && state.cooldownRemaining <= 1e-9) this.#chooseAutonomyActivity(character);
        continue;
      }
      const holdingMetrics={dancing:'dancingSeconds',socializing:'socializingSeconds',watching:'watchingSeconds',reacting:'reactingSeconds'};
      if (holdingMetrics[state.state]) {
        state.diagnostics[holdingMetrics[state.state]]+=dt;
        state.remaining -= dt;
        if (state.remaining <= 1e-9) {
          this.#finishAutonomyActivity(character,true);
        }
        continue;
      }
      if (state.state !== 'navigating') continue;
      state.diagnostics.navigatingSeconds+=dt;
      if(!Array.isArray(state.route)){
        // A navigation state without a route violates the Director-owned
        // movement contract. Release it safely at the actor's actual position.
        state.diagnostics.routeInvariantRecoveries+=1;
        this.#releaseBlockedAutonomyActivity(character);
        continue;
      }
      let distance = this.#autonomy.speed * dt;
      while (distance > 1e-9 && state.index < state.route.length) {
        const target = state.route[state.index];
        const dx = target.x - character.position.x, dy = target.y - character.position.y;
        const length = Math.hypot(dx, dy);
        if (length <= distance + 1e-9) {
          if (!this.#canAutonomyMove(character, target,true)) {
            if(state.blockedFor<=1e-9)state.diagnostics.movementBlockEpisodes+=1;
            state.blockedFor += dt;
            state.diagnostics.blockedRouteSeconds+=dt;
            state.diagnostics.maximumBlockedForSeconds=Math.max(state.diagnostics.maximumBlockedForSeconds,state.blockedFor);
            if(state.blockedFor>=0.6
              &&(!this.#replanAutonomy(character)||state.blockedFor>=2)){
              this.#releaseBlockedAutonomyActivity(character);
            }
            continue actorsLoop;
          }
          this.#setCharacterPosition(character, target);
          state.blockedFor = 0;
          state.replanCooldownRemaining=0;state.replansSinceLastMovement=0;
          distance -= length;
          state.index += 1;
        } else {
          const next = { x:character.position.x + dx * distance / length, y:character.position.y + dy * distance / length };
          if (!this.#canAutonomyMove(character, next,true)) {
            if(state.blockedFor<=1e-9)state.diagnostics.movementBlockEpisodes+=1;
            state.blockedFor += dt;
            state.diagnostics.blockedRouteSeconds+=dt;
            state.diagnostics.maximumBlockedForSeconds=Math.max(state.diagnostics.maximumBlockedForSeconds,state.blockedFor);
            if(state.blockedFor>=0.6
              &&(!this.#replanAutonomy(character)||state.blockedFor>=2)){
              this.#releaseBlockedAutonomyActivity(character);
            }
            continue actorsLoop;
          }
          this.#setCharacterPosition(character, next);
          state.blockedFor = 0;
          state.replanCooldownRemaining=0;state.replansSinceLastMovement=0;
          distance = 0;
        }
      }
      if (state.index >= state.route.length) {
        const activity = this.#autonomy.activities.get(state.activityId);
        const holdState={dance:'dancing',social:'socializing',watch:'watching',reaction:'reacting'}[activity?.kind]||null;
        if (state.settledStackRecoveryInProgress) {
          state.diagnostics.settledStackRecoveriesCompleted += 1;
          state.settledStackRecoveryInProgress = false;
        }
        state.state = holdState||'idle';
        state.remaining = holdState ? state.duration : this.#between(this.#autonomy.idleSeconds);
        state.route = null;
        state.index = 0;
        state.blockedFor = 0;
        if (state.activityKind === 'yield') {
          state.activityId = null;
          state.activityKind = null;
          state.destination = null;
          state.cooldownRemaining = Math.max(state.cooldownRemaining || 0, 1);
        }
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
    const player = viewer ? this.#playerForAction(item) : null;
    if (player) this.#activateViewerSlot(player, item.event.viewer);
    const ids = item.source === 'world' ? item.actors
      : item.type === 'wave' ? this.#pickActors(4)
        : item.type === 'chaos' ? [player?.id ?? 0, ...this.#pickActors(3)]
          : player ? [player.id] : this.#pickActors(2);
    const actors = [...new Set(ids)].slice(0, 4);
    const action = {
      source:item.source, type:item.type, actors, who:viewer, viewerIdentityKey:player?.identityKey||null,
      eventId:item.eventId, length:item.length, label:item.label,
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
    const priorViewer = this.#findPlayer(viewer);
    const wasHere = Boolean(priorViewer?.user);
    const character = this.#playerForAction(item);
    if (!character) {
      this.current = { source:'chat', type:'chat', actors:[], who:viewer.displayName, label:'VIEWER REJECTED',
        text:'viewer-slot-lost', length:0.1, startedAt:this.sceneTime, endsAt:this.sceneTime + 0.1 };
      return;
    }
    this.#activateViewerSlot(character, viewer);
    const safe = sanitizeChatText(text);
    const command = safe.text.toUpperCase().trim();
    if (!safe.speakable) {
      this.#log('ข้ามข้อความที่อาจไม่เหมาะกับการอ่านออกอากาศ', 'system');
      this.current = { source:'chat', type:'chat', actors:[], who:viewer.displayName, label:'CHAT SKIPPED', length:0.1, startedAt:this.sceneTime, endsAt:this.sceneTime + 0.1 };
      return;
    }
    if (this.#entrance && (command==='ENTER'||command==='EXIT')) {
      if (command==='ENTER'&&!wasHere) this.#setCharacterPosition(character,this.#entrance.layout.outsideApproach);
      const direction=command==='ENTER'?'in':'out';
      const result=this.requestEntrance(character.id,direction,item.eventId);
      if (direction==='out'&&result.accepted&&this.#autonomy?.releaseViewerSlotsOnSafeExit) {
        this.#viewerExitLocks.set(this.#viewerIdentityKey(viewer),{actorId:character.id,eventId:item.eventId});
      }
      character.lastActive=this.sceneTime;
      character.speechText=command;character.speechUntil=this.sceneTime+2.4;
      character.speechDemo=String(item.event?.eventId||'').startsWith('mock:');
      this.current={source:'chat',type:command.toLowerCase(),actors:[character.id],who:viewer.displayName,label:command,text:result.accepted?'ENTRANCE':String(result.reason||'REJECTED'),length:0.1,startedAt:this.sceneTime,endsAt:this.sceneTime+0.1};
      this.focusLabel=`✦ ${viewer.displayName} · ${command} ✦`;
      this.worldMode=`AUTOPILOT: ${command}`;
      return;
    }
    if (command === 'JOIN') {
      const enteredBefore = character.lastEntranceResult?.direction === 'in'
        && character.lastEntranceResult.state === 'completed';
      let entranceReceipt = null;
      if (this.#entrance && !enteredBefore) {
        // A viewer left outside by an earlier rejected JOIN keeps the same
        // actor identity and retries through the same entrance contract.
        if (!wasHere || !character.lastEntranceResult) {
          this.#setCharacterPosition(character,this.#entrance.layout.outsideApproach);
        }
        const clearInsideTarget = this.#autonomy?.viewerEntryTargets.get(character.id) || null;
        entranceReceipt = this.requestEntrance(character.id,'in',item.eventId,
          this.#entrance.layout.insideClearTarget?{clearInside:true,clearInsideTarget}:undefined);
      }
      character.lastActive = this.sceneTime;
      if (entranceReceipt && !entranceReceipt.accepted) {
        const reason = entranceReceipt.reason || 'rejected';
        const demo = String(item.event?.eventId || '').startsWith('mock:');
        this.current = { source:'chat', type:'join', actors:[character.id], who:viewer.displayName,
          label:'JOIN REJECTED', text:reason, length:0.55, startedAt:this.sceneTime,
          endsAt:this.sceneTime + 0.55, demo };
        this.focusLabel = `✦ ${viewer.displayName} JOIN REJECTED · ${reason} ✦`;
        this.worldMode = `ENTRY BLOCKED: ${reason.toUpperCase()}`;
        return;
      }
      const spoken = entranceReceipt?.accepted
        ? `กำลังเปิดทางให้ ${viewer.displayName} เข้าคลับ`
        : wasHere
          ? `กลับมาแล้ว ${viewer.displayName}! ที่นี่ยังเต้นไม่เลิกเลย`
          : `เฮ้ย ${viewer.displayName} มาแล้ว! เข้ามาป่วนด้วยกันเลย`;
      this.#setCaption(spoken, true, false);
      const demo = String(item.event?.eventId || '').startsWith('mock:');
      character.speechText = entranceReceipt?.accepted ? 'กำลังเข้า' : 'มาแล้ว';
      character.speechUntil = this.sceneTime + 2.4;
      character.speechDemo = demo;
      this.current = { source:'chat', type:'join', actors:[character.id], who:viewer.displayName, label:'JOIN',
        text:entranceReceipt?.accepted ? 'กำลังเข้าคลับ' : 'มาแล้ว', length:0.55,
        startedAt:this.sceneTime, endsAt:this.sceneTime + 0.55, demo };
      this.focusLabel = entranceReceipt?.accepted
        ? `✦ ${viewer.displayName} ENTERING ✦`
        : `✦ ${viewer.displayName} JOINED ✦`;
      this.worldMode = entranceReceipt?.accepted ? 'AUTOPILOT: ENTERING' : 'AUTOPILOT: WELCOME';
      return;
    }
    if (command === 'VIP') {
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
    const character = this.#playerForAction(item);
    if (!character) return;
    this.#activateViewerSlot(character, item.event.viewer);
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
    while (result.length < count && result.length < this.#actorCapacity) {
      const id = Math.floor(this.#random() * this.#actorCapacity);
      if (!result.includes(id)) result.push(id);
      else result.push((id + result.length + 1) % this.#actorCapacity);
    }
    return result.slice(0, count);
  }

  #findPlayer(viewer) {
    const key = viewer.providerUserId ? `id:${viewer.providerUserId}` : `name:${viewer.displayName.toLocaleLowerCase('th-TH')}`;
    return this.characters.find((character) => character.identityKey === key) || null;
  }

  #viewerIdentityKey(viewer) {
    return viewer.providerUserId ? `id:${viewer.providerUserId}` : `name:${viewer.displayName.toLocaleLowerCase('th-TH')}`;
  }

  #viewerCommand(event) {
    return event?.type==='chat' ? sanitizeChatText(event.text).text.toUpperCase().trim() : '';
  }

  #viewerExitAdmissionLocked(viewer) {
    const identityKey=this.#viewerIdentityKey(viewer);
    if (this.#viewerExitLocks.has(identityKey)) return true;
    return this.pending.some(item=>item.viewerActorId!==null&&item.viewerActorId!==undefined
      &&item.event?.type==='chat'&&this.#viewerIdentityKey(item.event.viewer)===identityKey
      &&this.#viewerCommand(item.event)==='EXIT');
  }

  #clearViewerExitLock(character, expectedExitEventId=null) {
    if (!character?.identityKey) return false;
    const lock=this.#viewerExitLocks.get(character.identityKey);
    if (!lock || lock.actorId!==character.id
      || (expectedExitEventId!==null&&lock.eventId!==expectedExitEventId)) return false;
    this.#viewerExitLocks.delete(character.identityKey);
    return true;
  }

  #resolveViewerSlot(viewer) {
    const strictSlots=Boolean(this.#autonomy?.viewerActorIds||this.#autonomy?.requireViewerId);
    if(!strictSlots)return {legacy:true};
    if (this.#autonomy?.requireViewerId && !viewer.providerUserId) return { reason:'viewer-id-required' };
    const existing = this.#findPlayer(viewer);
    if (existing) return { character:existing, newlyClaimed:false };
    const exitLock=this.#autonomy?.releaseViewerSlotsOnSafeExit
      ? this.#viewerExitLocks.get(this.#viewerIdentityKey(viewer)) : null;
    if (exitLock) {
      const character=this.characters[exitLock.actorId];
      if (!character || character.user!==null
        || (character.identityKey!==null&&character.identityKey!==this.#viewerIdentityKey(viewer))) {
        return { reason:'viewer-capacity-full' };
      }
      return { character, newlyClaimed:character.identityKey===null };
    }
    const allowed = this.#autonomy?.viewerActorIds
      ? this.characters.filter(character => this.#autonomy.viewerActorIds.has(character.id))
      : this.characters.filter(character => !this.#autonomousCharacter(character));
    const character = allowed.find(item => item.user === null && item.identityKey === null && !this.#autonomousCharacter(item));
    return character ? { character, newlyClaimed:true } : { reason:'viewer-capacity-full' };
  }

  #getPlayer(viewer) {
    const name = viewer.displayName;
    const existing = this.#findPlayer(viewer);
    if (existing) {
      existing.user = name;
      if (viewer.avatarRef != null) existing.avatarRef = viewer.avatarRef;
      return existing;
    }
    let character = this.characters.find((item) => item.user === null && !this.#autonomousCharacter(item));
    if (!character) {
      const spotlight = new Set(this.current?.actors || []);
      const eligible = this.characters.filter((item) => !this.#autonomousCharacter(item));
      const candidates = eligible.filter((item) => !spotlight.has(item.id) && item.id !== this.#barOccupant);
      character = (candidates.length ? candidates : eligible.length ? eligible : this.characters)
        .slice().sort((a, b) => a.lastActive - b.lastActive)[0];
      this.#log(`${character.user || 'ผู้ชม'} ออกจากช่องบนจอเพื่อให้ผู้เล่นใหม่เข้ามา`, 'system');
    }
    const idHash = hash(name);
    character.user = name;
    character.color = COLORS[idHash % COLORS.length];
    character.identityKey = this.#viewerIdentityKey(viewer);
    character.avatarRef = viewer.avatarRef || null;
    character.action = null;
    character.lastBarResult = null;
    character.lastSofaResult = null;
    character.shape = SHAPES[(idHash >>> 5) % SHAPES.length];
    character.mood = 'happy';
    character.pose = idHash % 3;
    character.lastActive = this.sceneTime;
    return character;
  }

  #bindViewerSlot(character, viewer) {
    const name = viewer.displayName;
    const identityKey=this.#viewerIdentityKey(viewer);
    if (this.#autonomy?.viewerActorIds||this.#autonomy?.requireViewerId) {
      if(character.identityKey&&character.identityKey!==identityKey)return false;
    }
    const wasUnclaimed = character.identityKey === null;
    if (wasUnclaimed && (this.#autonomy?.viewerActorIds||this.#autonomy?.requireViewerId)) {
      this.#viewerJoinedActorIds.delete(character.id);
      character.action=null;
      character.lastEntranceResult=null;
      character.lastBarResult=null;
      character.lastSofaResult=null;
      character.specialUntil=0;
      character.speechText='';
      character.speechUntil=0;
      character.speechDemo=false;
      character.avatarRef=null;
    }
    character.identityKey = identityKey;
    if (wasUnclaimed || character.user!==name) {
      const idHash = hash(name);
      character.color = COLORS[idHash % COLORS.length];
      character.shape = SHAPES[(idHash >>> 5) % SHAPES.length];
      character.mood = 'happy'; character.pose = idHash % 3; character.lastActive = this.sceneTime;
    }
    return true;
  }

  #activateViewerSlot(character, viewer) {
    if (!this.#bindViewerSlot(character, viewer)) return false;
    character.user = viewer.displayName;
    if (viewer.avatarRef != null) character.avatarRef=viewer.avatarRef;
    return true;
  }

  #playerForAction(item) {
    if(this.#autonomy?.viewerActorIds||this.#autonomy?.requireViewerId){
      const character = Number.isInteger(item.viewerActorId) ? this.characters[item.viewerActorId] : null;
      return character && character.identityKey === this.#viewerIdentityKey(item.event.viewer) ? character : null;
    }
    return this.#getPlayer(item.event.viewer);
  }
requestEntrance(actorId, direction, eventId = null, options = {}) {
    const character=this.characters[actorId], entrance=this.#entrance;
    if (!entrance || !character || !['in','out'].includes(direction)) return { accepted:false,reason:'unavailable' };
    if (character.action?.objectId==='club-entrance' && !['completed','cancelled','resumed'].includes(character.action.state)) {
      return { accepted:false,reason:'duplicate' };
    }
    if (entrance.reservedBy!==null && entrance.reservedBy!==character.id) {
      character.lastEntranceResult={eventId,direction,state:'cancelled',reason:'occupied'};
      return { accepted:false,reason:'occupied' };
    }
    if (this.#barOccupant===character.id || this.#sofaOccupant===character.id) {
      character.lastEntranceResult={eventId,direction,state:'cancelled',reason:'busy'};
      return { accepted:false,reason:'busy' };
    }
    const approach=direction==='in'?entrance.layout.outsideApproach:entrance.layout.insideApproach;
    const route=routeToTarget(character.position,approach,this.#barLayout,this.#entranceMovementBlocks(character,direction));
    const staticRouteAvailable=route||this.#worldPhysics&&routeToTarget(character.position,approach,this.#barLayout,[]);
    if (!staticRouteAvailable) {
      character.lastEntranceResult={eventId,direction,state:'cancelled',reason:'unreachable'};
      character.action={objectId:'club-entrance',eventId,direction,state:'cancelled',reason:'unreachable'};
      return { accepted:false,reason:'unreachable' };
    }
    entrance.reservedBy=character.id;
    character.lastEntranceResult=null;
    character.action={objectId:'club-entrance',eventId,direction,state:'requested',phase:'approach',route:route||null,index:route?1:0,elapsed:0,blockedFor:0,retryElapsed:0};
    if(direction==='in'&&options?.clearInside===true&&entrance.layout.insideClearTarget){
      character.action.clearInside=true;
      const configuredTarget=this.#autonomy?.viewerEntryTargets.get(character.id);
      if(options.clearInsideTarget&&(!configuredTarget||options.clearInsideTarget.x!==configuredTarget.x||options.clearInsideTarget.y!==configuredTarget.y)){
        entrance.reservedBy=null;
        character.lastEntranceResult={eventId,direction,state:'cancelled',reason:'invalid-target'};
        character.action={objectId:'club-entrance',eventId,direction,state:'cancelled',reason:'invalid-target'};
        return {accepted:false,reason:'invalid-target'};
      }
      if(configuredTarget)character.action.clearInsideTarget={...configuredTarget};
    }
    return { accepted:true,eventId,actorId:character.id };
  }

  cancelEntrance(actorId, reason='cancelled') {
    const character=this.characters[actorId], entrance=this.#entrance, action=character?.action;
    if (!entrance || !character || action?.objectId!=='club-entrance' || ['completed','cancelled','resumed'].includes(action.state)) return false;
    const safeReason=String(reason||'cancelled').slice(0,48);
    if (action.phase==='crossing') { action.cancelRequested=true; action.reason=safeReason; return true; }
    action.state='cancelled'; action.reason=safeReason;
    character.lastEntranceResult={eventId:action.eventId,direction:action.direction,state:'cancelled',reason:safeReason};
    if (action.direction==='out') this.#clearViewerExitLock(character,action.eventId);
    entrance.reservedBy=null; entrance.occupantId=null; entrance.holdRemaining=entrance.layout.holdSeconds;
    return true;
  }

  #entranceActorNearThreshold(actor, layout=this.#entrance?.layout) {
    if (!layout || !actor?.position) return false;
    const difference=actor.position.x-actor.position.y-(layout.center.x-layout.center.y);
    const total=actor.position.x+actor.position.y-(layout.center.x+layout.center.y);
    return Math.abs(difference)<=layout.span/2+this.#physicsRadius(actor)
      && Math.abs(total)<=layout.thickness+this.#physicsRadius(actor)*2;
  }

  #entranceActorInTrigger(actor, layout=this.#entrance?.layout) {
    if (!layout || !actor?.position) return false;
    return this.#entranceActorNearThreshold(actor,layout)
      || [layout.insideApproach,layout.outsideApproach].some(point=>Math.hypot(actor.position.x-point.x,actor.position.y-point.y)<=layout.triggerRadius);
  }

  #entranceCrossingTarget(character, action) {
    const layout=this.#entrance.layout;
    if (action.direction==='in') return action.clearInside&&(action.clearInsideTarget||layout.insideClearTarget)||layout.insideApproach;
    if (this.#autonomy?.releaseViewerSlotsOnSafeExit&&this.#autonomy.viewerActorIds?.has(character.id))
      return this.#autonomy.viewerExitClearTarget;
    return layout.outsideApproach;
  }

  #releaseSafelyExitedViewerSlots() {
    const autonomy=this.#autonomy;
    if (!autonomy?.releaseViewerSlotsOnSafeExit || !this.#entrance) return;
    const target=autonomy.viewerExitClearTarget, entrance=this.#entrance;
    for (const actorId of autonomy.viewerActorIds || []) {
      const actor=this.characters[actorId], identityKey=actor?.identityKey;
      const action=actor?.action, result=actor?.lastEntranceResult;
      if (!actor?.user || !identityKey || !identityKey.startsWith('id:')
        || result?.direction!=='out' || result.state!=='completed'
        || action?.objectId!=='club-entrance' || action.direction!=='out' || action.state!=='resumed'
        || action.eventId!==result.eventId || !result.eventId
        || Math.hypot(actor.position.x-target.x,actor.position.y-target.y)>1e-6
        || this.#entranceActorInTrigger(actor)
        || entrance.occupantId===actor.id || entrance.reservedBy===actor.id
        || this.#barOccupant===actor.id || this.#sofaOccupant===actor.id
        || actor.specialUntil>this.sceneTime || actor.speechUntil>this.sceneTime) continue;
      const pendingOwnerEvent=this.pending.some(item=>item.viewerActorId===actor.id);
      const activeOwnerAction=this.current?.source!=='world'&&this.current?.actors?.includes(actor.id);
      if (pendingOwnerEvent||activeOwnerAction) continue;
      this.#viewerJoinedActorIds.delete(actor.id);
      actor.lastEntranceResult={...result,slotReleased:true,slotReleasedAt:this.sceneTime};
      actor.user=null;
      actor.identityKey=null;
      actor.avatarRef=null;
      actor.speechText='';
      actor.speechUntil=0;
      actor.speechDemo=false;
    }
  }

  #entranceTriggerOccupied() {
    if (!this.#entrance) return false;
    return this.characters.some(actor=>(actor.user||this.#autonomousCharacter(actor))
      &&!this.#guardActorIds.has(actor.id)&&this.#entranceActorInTrigger(actor,this.#entrance.layout));
  }

  #advanceEntrance(dt) {
    const entrance=this.#entrance;
    if (!entrance) return;
    const layout=entrance.layout;
    const activeActors=this.characters.filter(actor=>actor.user||this.#autonomousCharacter(actor));
    const approachingActors=activeActors.filter(actor=>!this.#guardActorIds.has(actor.id));
    const triggerOccupied=approachingActors.some(actor=>this.#entranceActorInTrigger(actor,layout));
    if (entrance.state==='CLOSED'&&triggerOccupied) {
      entrance.state='OPENING';entrance.holdRemaining=layout.holdSeconds;
    } else if (entrance.state==='CLOSING'&&triggerOccupied) {
      entrance.state='OPENING';entrance.holdRemaining=layout.holdSeconds;
    }
    if (entrance.state==='OPENING') {
      entrance.openFraction=Math.min(1,entrance.openFraction+dt/layout.openingSeconds);
      entrance.panels=createSlidingDoorPanels(layout,entrance.openFraction);
      if (entrance.openFraction>=1-1e-9) { entrance.openFraction=1; entrance.state='OPEN'; this.#refreshEntranceLayout(); }
    } else if (entrance.state==='OPEN' && entrance.reservedBy===null) {
      if (triggerOccupied) entrance.holdRemaining=layout.holdSeconds;
      else entrance.holdRemaining=Math.max(0,entrance.holdRemaining-dt);
      if (entrance.holdRemaining<=1e-9) { entrance.state='CLOSING'; this.#refreshEntranceLayout(); }
    } else if (entrance.state==='CLOSING') {
      if (triggerOccupied || activeActors.some(actor=>this.#entranceActorNearThreshold(actor,layout))) {
        entrance.state='OPENING';
      } else {
        const nextFraction=Math.max(0,entrance.openFraction-dt/layout.closingSeconds);
        const nextPanels=createSlidingDoorPanels(layout,nextFraction);
        const safe=activeActors.every(actor=>sweptCircleClearAgainstSolids(actor.position,actor.position,this.#physicsRadius(actor),nextPanels));
        if (!safe) entrance.state='OPENING';
        else {
          entrance.openFraction=nextFraction;entrance.panels=nextPanels;
          if (nextFraction<=1e-9) { entrance.openFraction=0;entrance.state='CLOSED';this.#refreshEntranceLayout(); }
        }
      }
    }

    for (const character of this.characters) {
      const action=character.action;
      if (action?.objectId!=='club-entrance') continue;
      if (action.state==='completed') {
        action.state='resumed';
        if (this.#autonomy?.viewerActorIds?.has(character.id)) {
          if (action.direction==='in') this.#viewerJoinedActorIds.add(character.id);
          else if (action.direction==='out') this.#viewerJoinedActorIds.delete(character.id);
        }
        continue;
      }
      if (['cancelled','resumed'].includes(action.state)) continue;
      action.elapsed+=dt;
      if (action.elapsed>layout.navigationTimeoutSeconds && action.phase!=='crossing') { this.cancelEntrance(character.id,'timeout'); continue; }
      if (action.elapsed>layout.navigationTimeoutSeconds && action.phase==='crossing' && !action.cancelRequested) {
        action.cancelRequested=true;action.reason='timeout';action.elapsed=0;
      }
      if (action.state==='requested') action.state='navigating';
      if (action.state==='waiting') {
        if (entrance.state==='CLOSED'||entrance.state==='CLOSING') entrance.state='OPENING';
        if (entrance.state==='OPEN') {
          action.retryElapsed=(action.retryElapsed||0)+dt;
          if (action.retryElapsed<0.2) continue;
          action.retryElapsed=0;
          const destination=this.#entranceCrossingTarget(character,action);
          const route=routeToTarget(character.position,destination,this.#barLayout,this.#entranceMovementBlocks(character,action.direction,action.blockedFor));
          if (!route) {
            if (!this.#worldPhysics||!routeToTarget(character.position,destination,this.#barLayout,[])) {
              this.cancelEntrance(character.id,'unreachable');continue;
            }
            action.blockedFor+=dt;
            continue;
          }
          action.phase='crossing';action.state='navigating';action.route=route;action.index=1;entrance.occupantId=character.id;
        }
        continue;
      }
      if (action.state!=='navigating') continue;
      if (!action.route) {
        action.retryElapsed=(action.retryElapsed||0)+dt;
        if(action.retryElapsed<0.2)continue;
        action.retryElapsed=0;
        const destination=action.phase==='approach'
          ? (action.direction==='in'?layout.outsideApproach:layout.insideApproach)
          : this.#entranceCrossingTarget(character,action);
        action.route=routeToTarget(character.position,destination,this.#barLayout,this.#entranceMovementBlocks(character,action.direction,action.blockedFor));
        if (!action.route) { action.blockedFor+=dt;continue; }
        action.index=1;action.blockedFor=0;
      }
      let distance=(this.#autonomousCharacter(character)&&this.#autonomy?this.#autonomy.speed:this.#barLayout.speed)*dt;
      while (distance>1e-9&&action.index<action.route.length) {
        const target=action.route[action.index],dx=target.x-character.position.x,dy=target.y-character.position.y,length=Math.hypot(dx,dy);
        if (length<=distance+1e-9) {
          if (!this.#canDoorMove(character,target)) { action.blockedFor+=dt;break; }
          this.#setCharacterPosition(character,target);distance-=length;action.index+=1;action.blockedFor=0;
        } else {
          const next={x:character.position.x+dx*distance/length,y:character.position.y+dy*distance/length};
          if (!this.#canDoorMove(character,next)) { action.blockedFor+=dt;break; }
          this.#setCharacterPosition(character,next);distance=0;action.blockedFor=0;
        }
      }
      if (action.index<action.route.length) {
        if (action.blockedFor>=0.75) { action.route=null;action.index=0;action.retryElapsed=0; }
        continue;
      }
      if (action.phase==='approach') {
        action.phase='waiting';action.state='waiting';entrance.occupantId=character.id;
        if (entrance.state==='CLOSED'||entrance.state==='CLOSING') entrance.state='OPENING';
      } else if (action.phase==='crossing') {
        const terminal=action.cancelRequested?'cancelled':'completed';
        const reason=action.cancelRequested?action.reason||'cancelled':null;
        action.state=terminal;if(reason)action.reason=reason;
        character.lastEntranceResult={eventId:action.eventId,direction:action.direction,state:terminal,reason};
        if (terminal==='cancelled'&&action.direction==='out') this.#clearViewerExitLock(character,action.eventId);
        else if (terminal==='completed'&&action.direction==='in') this.#clearViewerExitLock(character);
        entrance.occupantId=null;entrance.reservedBy=null;entrance.holdRemaining=layout.holdSeconds;
      }
    }
  }

  #canDoorMove(character, position) {
    return Boolean(this.#worldPhysics&&this.#canMoveInPhysicsWorld(character,position));
  }

  #requestBar(character, eventId) {
    if (character.action?.objectId==='club-entrance'&&!['completed','cancelled','resumed'].includes(character.action.state)) {
      character.lastBarResult={eventId,state:'cancelled',reason:'busy'};return;
    }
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
    const occupied=this.#worldPhysics
      ? []
      : this.#autonomy
        ? this.#movementBlocks(character, 0, false)
      : this.characters.filter(other=>other.id!==character.id && !other.user).flatMap(other=>{
        const p=other.position;
        if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return [];
        const xs=[Math.floor(p.x),Math.ceil(p.x)],ys=[Math.floor(p.y),Math.ceil(p.y)];
        return xs.flatMap(x=>ys.map(y=>({x,y})));
      });
    const route=this.#worldPhysics
      ? this.#routeAutonomyTarget(character,this.#barLayout.approach,'bar-request')
      : routeToTarget(character.position,this.#barLayout.approach,this.#barLayout,occupied);
    if (!route) {
      const reason=this.#worldPhysics&&this.#staticAutonomyRouteAvailable(character,this.#barLayout.approach)?'occupied':'unreachable';
      character.lastBarResult={eventId,state:'cancelled',reason};character.action={eventId,state:'cancelled',reason};return;
    }
    this.#barOccupant=character.id;
    character.action={objectId:'bar',eventId,state:'requested',route,index:1,remaining:0,noProgressSeconds:0};
  }

  #advanceBar(dt) {
    for (const character of this.characters) {
      if(character.action?.objectId!=='bar')continue;
      if(character.action.state==='completed'){
        character.action={...character.action,state:'resumed'};
        if(character.autonomy?.activityKind==='bar')this.#finishAutonomyActivity(character,true);
      }else if(character.action.state==='cancelled'&&character.autonomy?.activityKind==='bar')this.#finishAutonomyActivity(character,false);
    }
    if (this.#barOccupant === null) return;
    const character=this.characters[this.#barOccupant], action=character.action;
    if (action.state === 'requested') {action.state='navigating';return;}
    if (action.state === 'waiting' && this.#worldPhysics) {
      if(character.autonomy?.activityKind==='bar')character.autonomy.diagnostics.reservationWaitSeconds+=dt;
      action.waitElapsed=(action.waitElapsed||0)+dt;
      action.retryElapsed=(action.retryElapsed||0)+dt;
      if(action.waitElapsed>=PHYSICS_BAR_WAIT_TIMEOUT_SECONDS){
        action.state='cancelled';action.reason='occupied';
        character.lastBarResult={eventId:action.eventId,state:'cancelled',reason:'occupied'};
        this.#barOccupant=null;
        return;
      }
      if(action.retryElapsed>=PHYSICS_BAR_RETRY_INTERVAL_SECONDS){
        action.retryElapsed=0;
        const route=this.#worldPhysics
          ? this.#routeAutonomyTarget(character,this.#barLayout.approach,'bar-retry')
          : routeToTarget(character.position,this.#barLayout.approach,this.#barLayout,this.#barRouteBlocks(character,action));
        if(route){action.route=route;action.index=1;action.state='navigating';action.blockedFor=0;return;}
        action.blockedBarSteps=[];
      }
      return;
    }
    if (action.state === 'navigating') {
      const positionAtStart={...character.position};
      let distance=this.#barLayout.speed*dt;
      while(distance>0 && action.index<action.route.length) {
        const target=action.route[action.index], dx=target.x-character.position.x, dy=target.y-character.position.y, length=Math.hypot(dx,dy);
        if(length<=distance+1e-9){
          if (!this.#canBarMove(character,target)) {
            if(this.#worldPhysics&&Math.hypot(character.position.x-positionAtStart.x,character.position.y-positionAtStart.y)<=1e-6){
              action.noProgressSeconds=(action.noProgressSeconds||0)+dt;
              if(action.noProgressSeconds>=PHYSICS_BAR_STALL_TIMEOUT_SECONDS){action.state='cancelled';action.reason='stalled';character.lastBarResult={eventId:action.eventId,state:'cancelled',reason:'stalled'};this.#barOccupant=null;return;}
            }
            this.#replanBar(character,action,target);return;
          }
          this.#setCharacterPosition(character,target);distance-=length;action.index++;
        } else {
          const next={x:character.position.x+dx*distance/length,y:character.position.y+dy*distance/length};
          if (!this.#canBarMove(character,next)) {
            if(this.#worldPhysics&&Math.hypot(character.position.x-positionAtStart.x,character.position.y-positionAtStart.y)<=1e-6){
              action.noProgressSeconds=(action.noProgressSeconds||0)+dt;
              if(action.noProgressSeconds>=PHYSICS_BAR_STALL_TIMEOUT_SECONDS){action.state='cancelled';action.reason='stalled';character.lastBarResult={eventId:action.eventId,state:'cancelled',reason:'stalled'};this.#barOccupant=null;return;}
            }
            this.#replanBar(character,action,target);return;
          }
          this.#setCharacterPosition(character,next);distance=0;
        }
      }
      if(this.#worldPhysics&&Math.hypot(character.position.x-positionAtStart.x,character.position.y-positionAtStart.y)>1e-6)action.noProgressSeconds=0;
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
    if (this.#worldPhysics) return this.#canMoveInPhysicsWorld(character, position);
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
        this.#setCharacterPosition(character,target);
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
        this.#setCharacterPosition(character,next);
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
      this.#setCharacterPosition(character,this.#sofaLayout.seatAnchor);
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
