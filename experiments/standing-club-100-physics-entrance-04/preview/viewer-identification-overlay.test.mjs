import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveViewerGiftCue, resolveViewerMarker, transformViewerMarkerPoint, viewerNameplateOffsetCss } from './viewer-identification-overlay.mjs';

const slots=[0,99];
const profiles=[{providerUserId:'mock:viewer:a',displayName:'Viewer A'},{providerUserId:'mock:viewer:b',displayName:'Viewer B'},
  {providerUserId:'mock:viewer:c',displayName:'Viewer C'}];
const viewer=(id,providerUserId,name)=>({id,identityKey:`id:${providerUserId}`,user:name,position:{x:4,y:8}});

test('viewer marker uses the live provider identity and only eligible viewer slots',()=>{
  const marker=resolveViewerMarker(viewer(99,'mock:viewer:b','Viewer B'),slots,profiles);
  assert.equal(marker.actorId,99);
  assert.equal(marker.providerUserId,'mock:viewer:b');
  assert.equal(marker.displayName,'Viewer B');
  assert.equal(marker.shortId,'B');
  assert.equal(resolveViewerMarker({...viewer(24,'mock:npc:24','NPC'),autonomy:{role:'dancer'}},slots,profiles),null);
  assert.equal(resolveViewerMarker({...viewer(0,'mock:viewer:a','Viewer A'),identityKey:'id:mock:viewer:b'},slots,profiles),null);
  assert.equal(resolveViewerMarker(viewer(0,'mock:viewer:a','NPC'),slots,profiles),null);
  assert.equal(resolveViewerMarker(viewer(0,'mock:viewer:unregistered','Viewer'),slots,profiles),null);
  assert.equal(resolveViewerMarker({...viewer(0,'','Viewer A')},slots,profiles),null);
});

test('viewer marker identity follows safe slot reuse instead of slot label',()=>{
  const oldOwner=resolveViewerMarker(viewer(0,'mock:viewer:a','Viewer A'),slots,profiles);
  const released=resolveViewerMarker({id:0,identityKey:null,user:null},slots,profiles);
  const newOwner=resolveViewerMarker(viewer(0,'mock:viewer:c','Viewer C'),slots,profiles);
  assert.equal(oldOwner.providerUserId,'mock:viewer:a');
  assert.equal(released,null);
  assert.equal(newOwner.providerUserId,'mock:viewer:c');
  assert.equal(newOwner.shortId,'C');
  assert.notEqual(newOwner.color,oldOwner.color);
});

test('viewer marker uses the active camera and canvas transform',()=>{
  assert.deepEqual(transformViewerMarkerPoint({x:10,y:20},{a:2,b:0,c:0,d:3,e:5,f:-4}),{x:25,y:56});
});

test('narrow two-viewer nameplates offset by identity while desktop remains centered',()=>{
  assert.equal(viewerNameplateOffsetCss({shortId:'A'},360),-18);
  assert.equal(viewerNameplateOffsetCss({shortId:'B'},360),18);
  assert.equal(viewerNameplateOffsetCss({shortId:'C'},360),-18);
  assert.equal(viewerNameplateOffsetCss({shortId:'B'},696),0);
  assert.equal(viewerNameplateOffsetCss({shortId:'OTHER'},360),0);
});

const activeSoloGift={source:'gift',type:'solo',demo:true,eventId:'mock:gift:b:1',viewerIdentityKey:'id:mock:viewer:b',
  actors:[99],who:'Viewer B',startedAt:10,endsAt:16.8};
const actorB={...viewer(99,'mock:viewer:b','Viewer B'),specialUntil:16.8};
const markerB=resolveViewerMarker(actorB,slots,profiles);

test('gift cue waits for actual Director playback, not queued, rejected, or unrelated events',()=>{
  assert.equal(resolveViewerGiftCue({sceneTime:11,current:null},actorB,markerB),null);
  assert.equal(resolveViewerGiftCue({sceneTime:11,current:{...activeSoloGift,source:'dance'}},actorB,markerB),null);
  assert.equal(resolveViewerGiftCue({sceneTime:11,current:{...activeSoloGift,demo:false}},actorB,markerB),null);
  assert.equal(resolveViewerGiftCue({sceneTime:11,current:{...activeSoloGift,type:'party'}},actorB,markerB),null);
  assert.equal(resolveViewerGiftCue({sceneTime:11,current:{...activeSoloGift,startedAt:12}},actorB,markerB),null);
});

test('active Solo Dance feedback follows only its owned viewer and actual Director window',()=>{
  const cue=resolveViewerGiftCue({sceneTime:12,current:activeSoloGift},actorB,markerB);
  assert.deepEqual(cue,{actorId:99,providerUserId:'mock:viewer:b',displayName:'Viewer B',eventId:'mock:gift:b:1',label:'GIFT · Solo Dance',
    source:'director-current',startedAt:10,endsAt:16.8});
  const actorA=viewer(0,'mock:viewer:a','Viewer A');
  const markerA=resolveViewerMarker(actorA,slots,profiles);
  assert.equal(resolveViewerGiftCue({sceneTime:12,current:activeSoloGift},actorA,markerA),null);
  assert.equal(resolveViewerGiftCue({sceneTime:12,current:activeSoloGift},actorB,null),null);
  assert.equal(resolveViewerGiftCue({sceneTime:16.8,current:activeSoloGift},actorB,markerB),null);
  assert.equal(resolveViewerGiftCue({sceneTime:12,current:activeSoloGift},{...actorB,specialUntil:11},markerB),null);
});

test('released Viewer B action cannot leave feedback on a new slot owner',()=>{
  const actorC={...viewer(99,'mock:viewer:c','Viewer C'),specialUntil:16.8};
  const markerC=resolveViewerMarker(actorC,slots,profiles);
  assert.equal(resolveViewerGiftCue({sceneTime:12,current:activeSoloGift},actorC,markerC),null);
  assert.equal(resolveViewerGiftCue({sceneTime:12,current:{...activeSoloGift,who:'Viewer C'}},actorC,markerC),null,
    'the old action window is not retargeted when a slot changes owner');
});
