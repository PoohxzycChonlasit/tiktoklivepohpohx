import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createOwnerEventRecord,
  isOwnerEventTerminal,
  observeOwnerEventLifecycle,
  recordOwnerGatewayOutcome,
} from './thai-mock-live-event-lifecycle.mjs';

const EVENT_ID = 'mock:standing:gift:3';
const VIEWER_ID = 'id:mock:viewer:b';
const STARTED_AT = 24.4;
const ENDS_AT = 31.2;
const WALL_START = 50_000;
const MONOTONIC_START = 1_000;

function observe(record, projection, wallNow, monotonicNow = wallNow) {
  return observeOwnerEventLifecycle(record, projection, wallNow, monotonicNow);
}

function giftAction() {
  return {
    source:'gift', type:'solo', label:'GIFT FOCUS', who:'Viewer B', actors:[99],
    eventId:EVENT_ID, length:6.8, startedAt:STARTED_AT, endsAt:ENDS_AT,
  };
}

function acceptedGiftRecord() {
  const record = createOwnerEventRecord({
    input:'GIFT · Solo Dance', kind:'gift', before:'98 NPCs + two viewers',
    actorIdentity:VIEWER_ID, actorName:'Viewer B', now:WALL_START, monotonicNow:MONOTONIC_START,
    receivedAtSceneTime:20, timeoutMs:30000,
  });
  record.viewer = { providerUserId:'mock:viewer:b', displayName:'Viewer B' };
  recordOwnerGatewayOutcome(record, {
    gatewayAccepted:true, eventId:EVENT_ID, actorIdentity:VIEWER_ID, actorName:'Viewer B',
    eventTimestampMs:WALL_START - 1,
    directorReceipt:{ accepted:true, reason:'accepted', sequence:5, eventId:EVENT_ID },
  }, WALL_START + 10, MONOTONIC_START + 10);
  return record;
}

function activeGiftObservation(sceneTime=25) {
  const action = giftAction();
  const actor = {
    id:99, identityKey:VIEWER_ID, user:'Viewer B', specialUntil:ENDS_AT,
    action:{ objectId:'club-entrance', state:'resumed' },
  };
  return {
    directorState:'running', sceneTime, queued:false, current:action, actor,
    started:{ eventId:EVENT_ID, sequence:5, sceneTime:STARTED_AT, actorIdentity:VIEWER_ID, current:action, actor },
  };
}

test('observer deadline does not become a terminal gameplay outcome while Gift is active',()=>{
  const record=acceptedGiftRecord();
  const active=activeGiftObservation();

  observe(record,active,WALL_START + 90_000,MONOTONIC_START + 30_001);

  assert.equal(record.status,'TIMEOUT');
  assert.match(record.result,/observation deadline/i);
  assert.match(record.result,/still active/i);
  assert.equal(record.startedAction.eventId,EVENT_ID);
  assert.equal(record.actorIdentity,VIEWER_ID);
  assert.equal(record.startedActor.id,99);
  assert.equal(record.receivedAtSceneTime,20);
  assert.equal(record.eventTimestampMs,WALL_START - 1);
  assert.equal(record.timeline.find(item=>item.state==='ACTIVE').sceneTime,STARTED_AT);
  assert.equal(record.timeline.at(-1).sceneTime,25);
  assert.equal(record.timeline.at(-1).atMonotonicMs,MONOTONIC_START + 30_001);
  assert.equal(isOwnerEventTerminal(record),false);
});

test('a timed-out active Gift reconciles to completed from later Director simulation time',()=>{
  const record=acceptedGiftRecord();
  const active=activeGiftObservation();
  observe(record,active,WALL_START + 90_000,MONOTONIC_START + 30_001);
  observe(record,active,WALL_START + 90_500,MONOTONIC_START + 30_500);

  assert.equal(record.status,'TIMEOUT');
  assert.equal(record.timeline.filter(item=>item.state==='TIMEOUT').length,1,
    'repeated polling must not append duplicate timeout transitions');

  const completed={
    ...active, sceneTime:ENDS_AT, current:null,
    actor:{...active.actor,specialUntil:ENDS_AT},
  };
  observe(record,completed,WALL_START + 95_000,MONOTONIC_START + 36_000);

  assert.equal(record.status,'COMPLETED');
  assert.equal(record.result,'GIFT completed · Director show window ended');
  assert.deepEqual(record.timeline.map(item=>item.state),['RECEIVED','QUEUED','ACTIVE','TIMEOUT','COMPLETED']);
  assert.equal(isOwnerEventTerminal(record),true);
});

test('queued Gift remains queued past deadline, then its active action remains observable as timed out',()=>{
  const record=acceptedGiftRecord();
  observe(record,{directorState:'running',sceneTime:40,queued:true,started:null},WALL_START + 90_000,MONOTONIC_START + 30_001);
  assert.equal(record.status,'QUEUED');
  assert.equal(isOwnerEventTerminal(record),false);
  const active=activeGiftObservation();
  observe(record,active,WALL_START + 91_000,MONOTONIC_START + 31_000);
  assert.equal(record.status,'TIMEOUT');
  assert.match(record.result,/still active/i);
  assert.equal(record.startedAction.eventId,EVENT_ID);
  assert.equal(isOwnerEventTerminal(record),false);
});

test('normal Gift completion remains authoritative and terminal',()=>{
  const record=acceptedGiftRecord();
  const active=activeGiftObservation();
  observe(record,active,WALL_START + 1_000,MONOTONIC_START + 1_000);
  observe(record,{...active,sceneTime:ENDS_AT,current:null},WALL_START + 2_000,MONOTONIC_START + 2_000);
  assert.equal(record.status,'COMPLETED');
  assert.equal(isOwnerEventTerminal(record),true);
});

test('a genuinely rejected Gift remains rejected and is never made successful by later projection',()=>{
  const record=acceptedGiftRecord();
  recordOwnerGatewayOutcome(record,{
    gatewayAccepted:false, gatewayReason:'director-stopped', eventId:EVENT_ID,
    directorReceipt:{accepted:false,reason:'director-stopped',eventId:EVENT_ID},
  },WALL_START + 20,MONOTONIC_START + 20);
  observe(record,activeGiftObservation(ENDS_AT),WALL_START + 40_000,MONOTONIC_START + 40_000);
  assert.equal(record.status,'REJECTED');
  assert.equal(isOwnerEventTerminal(record),true);
});

test('a mismatched playback identity is rejected rather than attached to Viewer B',()=>{
  const record=acceptedGiftRecord();
  const observation=activeGiftObservation();
  observation.started={...observation.started,actorIdentity:'id:mock:viewer:a'};
  observe(record,observation,WALL_START + 1_000,MONOTONIC_START + 1_000);
  assert.equal(record.status,'REJECTED');
  assert.match(record.result,/identity\/action did not match/i);
});

test('a stale playback receipt for the same viewer cannot claim a newer Gift event',()=>{
  const record=acceptedGiftRecord();
  const observation=activeGiftObservation();
  observation.started={...observation.started,eventId:'mock:standing:gift:2'};
  observation.started.current={...observation.started.current,eventId:'mock:standing:gift:2'};
  observe(record,observation,WALL_START + 1_000,MONOTONIC_START + 1_000);
  assert.equal(record.status,'REJECTED');
  assert.match(record.result,/identity\/action did not match/i);
  assert.equal(record.startedAction,null);
});
