import { WorldDirector } from '../../../public/src/world-director.mjs?mission=04f-balcony-art-integration-06';
import { MockEventSource } from '../../../public/src/mock-event-source.mjs';
import { project } from '../../full-2d-isometric-club-01/scene-geometry.mjs';
import { createPhysicsStandingClubConfig } from './physics-config.mjs?mission=05-static-balcony-stability-baseline-r1';
import { BALCONY_SUPPORT_SURFACES, DIRECTOR_ROLE_SURFACES, balconyFrontRailDepth, balconyFrontRailY, balconyUsableAt, roleSurfaceScreenPoint } from './scene-support.mjs';
import { drawBalconyDeckSurfaces, drawBalconyForegroundRails, drawBalconyGeometryDebug } from './balcony-composition.mjs';
import { drawIntegratedBalconyArchitecture, drawIntegratedBalconyRail } from './balcony-art-integration-06.mjs';
import { drawEastLowerDeck, drawEastLowerFrontRail, eastLowerVisibleRail } from './balcony-real-deck-proof-07.mjs';
import { EAST_LOWER_AUTHORED_09, EAST_LOWER_AUTHORED_DECK, eastLowerAuthoredFoot, eastLowerAuthoredFrontRailY, eastLowerAuthoredPointInDeck, eastLowerAuthoredRailDepth,
  drawEastLowerAuthoredDebug, drawEastLowerAuthoredRail, drawEastLowerAuthoredStatic } from './east-lower-authored-art-proof-09.mjs';
import { SEMANTIC_PROOF_08, drawDjConsoleFront, drawDjMixerDeck, drawDjPerformance,
  drawEastLowerFrontRail08, drawSemanticLayerAndDjBase } from './semantic-layer-and-dj-proof-08.mjs';
import { CLUB_STANDING_TABLES } from './club-space-roles.mjs';
import { createSlidingDoorPanels, createWorldPhysics, sweptCircleClear, sweptCircleClearAgainstSolids } from '../../../public/src/world-physics.mjs';
import { detectCounterflowPasses } from './counterflow-metrics.mjs';
import {
  DANCE_BPM, WALK_CYCLE, advanceActorMotion, createArticulatedMaskParts, createArticulatedRig,
  danceSelection, direction8FromWorldDelta, drawArticulatedRig, drawCircularPortrait,
  idlePose, sampleDancePose, sampleWalkPose,
} from '../../standing-club-real-motion-02/preview/motion-library.mjs?mission=04f-customer-runtime-quality-03';
import { PARTY_DANCE_ROUTINES as DANCE_ROUTINES } from './party-dance-catalog.mjs';
import { PARTY_APPEARANCE_LOOKS, createPartyAppearanceParts } from './party-appearance-catalog.mjs';
import { PartyLifeController } from './party-life-controller.mjs';
import { attachPartyLifeControls } from './party-life-controls.mjs';
import { buildAppearanceContactSheet, buildDanceAnimationContactSheet, savePartyContactSheet } from './party-life-evidence.mjs';
import { customerCharacterForActorId, customerMaskPolygons } from './customer-character-catalog.mjs';
import { buildCustomerDanceContactSheet, buildCustomerDesignContactSheet, buildCustomerPortraitContactSheet, buildCustomerSilhouetteContactSheet, buildCustomerWalkContactSheet } from './customer-character-evidence.mjs';
import { PresentationController } from './presentation-controller.mjs?mission=04e-owner-visible-defect-recovery-02-r9';
import { attachPresentationControls } from './presentation-controls.mjs?mission=04e-owner-visible-defect-recovery-02-r9';
import { applyCameraTransform, drawConcertLighting } from './presentation-renderer.mjs?mission=04e-owner-visible-defect-recovery-02-r9';
import { actorViewportBounds, buildRenderVisibilityFrame, summarizeRenderVisibility } from './render-observability.mjs?mission=04e-owner-visible-defect-recovery-02-r9';
import { attachOwnerDashboard, viewerControlsEnabled } from './owner-dashboard.mjs?mission=04e-owner-visible-defect-recovery-02-r9';
import { gzipEvidenceText } from './evidence-compression.mjs?mission=04e-owner-visible-defect-recovery-02-r9';
import { startDownscaledCanvasCapture } from './mobile-video-capture.mjs?mission=04f-customer-runtime-quality-03';
import { mountThaiMockLiveTestPanel } from './thai-mock-live-test-panel.mjs?mission=06-thai-mock-live-test-lab-01';
import { drawViewerFootMarker, drawViewerGiftCue, drawViewerGiftFootHighlight, drawViewerNameplate, resolveViewerGiftCue, resolveViewerMarker } from './viewer-identification-overlay.mjs?mission=07g-viewer-gift-feedback-01';
import { createLocalAudioSession } from './local-audio-session.mjs?mission=07l-minimal-local-audio-integration-01';

const canvas=document.querySelector('#club');
const runtimeParams=new URLSearchParams(window.location.search);
const LOCAL_AUDIO_PROOF_MODE=runtimeParams.get('audio-proof')==='1';
const GIFT_LIFECYCLE_RECONCILIATION_MODE=LOCAL_AUDIO_PROOF_MODE
  &&runtimeParams.get('audio-proof-run')==='07m-gift-lifecycle-reconciliation-01';
const AUDIO_PROOF_ARM=GIFT_LIFECYCLE_RECONCILIATION_MODE
  ?(runtimeParams.get('audio-proof-arm')==='control'?'control':'candidate'):null;
const AUDIO_PROOF_SEQUENCE_KEY=GIFT_LIFECYCLE_RECONCILIATION_MODE
  ?`ncc-07m-gift-lifecycle-reconciliation-01-${AUDIO_PROOF_ARM}-recording-sequence`
  :'ncc-07l-audio-recording-sequence';
const CANVAS_DESYNCHRONIZED=runtimeParams.get('canvas-desync')==='1';
const ctx=canvas.getContext('2d',{alpha:false,desynchronized:CANVAS_DESYNCHRONIZED});
const status=document.querySelector('#status');
const feed=document.querySelector('#event-feed');
const metrics=document.querySelector('#metrics');
const renderVisibilityStatus=document.querySelector('#render-visibility');
const evidenceStatus=document.querySelector('#evidence-status');
const portraitAttachmentGuides=document.querySelector('#portrait-attachment-guides');
const balconyDebugToggle=document.querySelector('#balcony-debug-toggle');
const refScale={x:canvas.width/941,y:canvas.height/1672};
const motionCaptureDurationMs=LOCAL_AUDIO_PROOF_MODE?12000:['04f-balcony-real-deck-proof-07','04f-east-lower-authored-art-proof-09'].includes(runtimeParams.get('mission'))?12000:60000;
const VIEWER=Object.freeze({providerUserId:'mock:viewer:minoz',displayName:'MinoZ',avatarRef:'assets/mock-portrait-v1.png'});
const TWO_VIEWER_20_SCENARIO=runtimeParams.get('owner-test')==='06h-two-viewer-prototype-01'
  &&runtimeParams.get('viewer-scenario')==='two'&&runtimeParams.get('physical-actors')==='20';
const TWO_VIEWER_100_SCENARIO=runtimeParams.get('owner-test')==='07b-100-actor-multiviewer-integration-01'
  &&runtimeParams.get('viewer-scenario')==='two'&&runtimeParams.get('physical-actors')==='100';
const TWO_VIEWER_MOCK_SCENARIO=TWO_VIEWER_20_SCENARIO||TWO_VIEWER_100_SCENARIO;
const VIEWER_IDENTIFICATION_ENABLED=TWO_VIEWER_100_SCENARIO&&runtimeParams.get('viewer-markers')==='on';
const VIEWER_GIFT_FEEDBACK_ENABLED=VIEWER_IDENTIFICATION_ENABLED&&runtimeParams.get('viewer-gift-feedback')==='on';
const VIEWER_B_SLOT=TWO_VIEWER_100_SCENARIO?99:19;
const MOCK_VIEWERS=TWO_VIEWER_MOCK_SCENARIO?Object.freeze([
  Object.freeze({providerUserId:'mock:viewer:a',displayName:'Viewer A',avatarRef:VIEWER.avatarRef}),
  Object.freeze({providerUserId:'mock:viewer:b',displayName:'Viewer B',avatarRef:VIEWER.avatarRef}),
  Object.freeze({providerUserId:'mock:viewer:c',displayName:'Viewer C',avatarRef:VIEWER.avatarRef}),
]):Object.freeze([VIEWER]);
const DOOR_PROOF_MODE=runtimeParams.get('proof')==='anti-crush';
const STATIC_BALCONY_BASELINE_MISSION=runtimeParams.get('mission')==='05-static-balcony-and-stability-baseline-01';
const physicalActorText=runtimeParams.get('physical-actors');
const TARGET_PHYSICAL_COUNT=physicalActorText==='20'?20:100;
const TARGET_NPC_COUNT=TARGET_PHYSICAL_COUNT-(TWO_VIEWER_MOCK_SCENARIO?2:1);
const BALCONY_STATIONARY_MISSION=runtimeParams.get('mission')==='04f-balcony-stationary-visual-fix-04';
const BALCONY_ARCHITECTURE_MISSION=runtimeParams.get('mission')==='04f-balcony-architecture-and-placement-05';
const BALCONY_ART_INTEGRATION_MISSION=runtimeParams.get('mission')==='04f-balcony-art-integration-06';
const BALCONY_REAL_DECK_PROOF_MISSION=runtimeParams.get('mission')==='04f-balcony-real-deck-proof-07';
const SEMANTIC_LAYER_DJ_PROOF_MISSION=runtimeParams.get('mission')==='04f-semantic-layer-and-dj-proof-08';
const BALCONY_AUTHORED_ART_MISSION=runtimeParams.get('mission')==='04f-east-lower-authored-art-proof-09';
// Owner baseline: balconies are static environment art. The old visual-proof
// routes remain available as historical experiments, but no live guest is
// assigned to any balcony in the recovered owner preview.
const BALCONY_GUESTS_ENABLED=false;
const BALCONY_ART_BASE_MISSION=BALCONY_ART_INTEGRATION_MISSION||BALCONY_REAL_DECK_PROOF_MISSION;
const BALCONY_VISUAL_MISSION=BALCONY_STATIONARY_MISSION||BALCONY_ARCHITECTURE_MISSION||BALCONY_ART_BASE_MISSION||SEMANTIC_LAYER_DJ_PROOF_MISSION||BALCONY_AUTHORED_ART_MISSION;
let integratedBalconyCompositionEnabled=BALCONY_ART_BASE_MISSION&&runtimeParams.get('composition')!=='off';
let eastLowerPrototypeEnabled=BALCONY_REAL_DECK_PROOF_MISSION&&runtimeParams.get('prototype')!=='off';
let semanticCompositionEnabled=SEMANTIC_LAYER_DJ_PROOF_MISSION&&runtimeParams.get('composition')!=='off';
// 04F-09 was rejected by the owner; keep its isolated experiment available,
// but only enable it when explicitly requested with composition=on.
let authoredArtCompositionEnabled=BALCONY_AUTHORED_ART_MISSION&&runtimeParams.get('composition')==='on';
const BALCONY_RENDER_SURFACES=BALCONY_REAL_DECK_PROOF_MISSION
  ?BALCONY_SUPPORT_SURFACES.map(eastLowerVisibleRail):BALCONY_SUPPORT_SURFACES;
const SEMANTIC_RENDER_SURFACES=SEMANTIC_LAYER_DJ_PROOF_MISSION
  ?BALCONY_SUPPORT_SURFACES.map(eastLowerVisibleRail):BALCONY_RENDER_SURFACES;
const CUSTOMER_RUNTIME_QUALITY_MISSION=runtimeParams.get('mission')==='04f-customer-runtime-quality-03';
const CUSTOMER_REDESIGN_MISSION=CUSTOMER_RUNTIME_QUALITY_MISSION||BALCONY_VISUAL_MISSION||runtimeParams.get('mission')==='04f-customer-character-redesign-02';
const PARTY_LIFE_MISSION=CUSTOMER_REDESIGN_MISSION||runtimeParams.get('mission')==='04f-party-life-visual-slice-01';
const CUSTOMER_REDESIGN_PERF_CONTROL=runtimeParams.get('mission')==='04f-party-life-visual-slice-01'&&runtimeParams.get('perf-control')==='customer-redesign-02';
const LIGHT_CAMERA_MISSION=runtimeParams.get('mission')==='04e-live-light-and-camera-01';
const OWNER_DEFECT_MISSION=runtimeParams.get('mission')==='04e-owner-visible-defect-recovery-02';
const OWNER_EVIDENCE_RUN=OWNER_DEFECT_MISSION&&/^[a-z0-9-]{1,16}$/.test(runtimeParams.get('evidence-run')||'')?runtimeParams.get('evidence-run'):'';
const STAGED_EVIDENCE_MISSION=STATIC_BALCONY_BASELINE_MISSION||LIGHT_CAMERA_MISSION||PARTY_LIFE_MISSION||OWNER_DEFECT_MISSION||BALCONY_VISUAL_MISSION;
const FLOW_RUN=/^(A|B|C)$/.test(runtimeParams.get('flow')||'')?runtimeParams.get('flow'):'B';
const runtimeSeedText=runtimeParams.get('seed');
const runtimeSeed=runtimeSeedText!==null&&/^\d+$/.test(runtimeSeedText)?Number(runtimeSeedText)>>>0:null;
const targetSpacingText=runtimeParams.get('target-spacing');
const requestedTargetSpacing=targetSpacingText!==null&&/^(0\.5|0\.62)$/.test(targetSpacingText)?Number(targetSpacingText):0.62;
const requestedActivityChoiceProfile=runtimeParams.get('activity-choice-profile');
const activityChoiceProfile=['zone-spread-v1','off-lattice-v1'].includes(requestedActivityChoiceProfile)?requestedActivityChoiceProfile:'current';
const zoneProfile=runtimeParams.get('zone-profile')==='balanced'?'balanced':'current';
const startingZoneShares=zoneProfile==='balanced'?Object.freeze({'stage-audience':0.16,'cocktail-groups':0.22,'bar-customers':0.14,'entrance-lobby':0.06,'dance-floor':0.42}):null;
const evidenceStem=STATIC_BALCONY_BASELINE_MISSION
  ?`ncc-05-static-balcony-and-stability-baseline-01-${TARGET_PHYSICAL_COUNT}`
  :PARTY_LIFE_MISSION
  ?`${BALCONY_AUTHORED_ART_MISSION?'ncc-04f-east-lower-authored-art-proof-09':SEMANTIC_LAYER_DJ_PROOF_MISSION?'ncc-04f-semantic-layer-and-dj-proof-08':BALCONY_REAL_DECK_PROOF_MISSION?'ncc-04f-balcony-real-deck-proof-07':BALCONY_ART_INTEGRATION_MISSION?'ncc-04f-balcony-art-integration-06':BALCONY_ARCHITECTURE_MISSION?'ncc-04f-balcony-architecture-and-placement-05':BALCONY_STATIONARY_MISSION?'ncc-04f-balcony-stationary-visual-fix-04':CUSTOMER_RUNTIME_QUALITY_MISSION?'ncc-04f-customer-runtime-quality-03':CUSTOMER_REDESIGN_MISSION?'ncc-04f-customer-character-redesign-02':'ncc-04f-party-life-visual-slice-01'}-${TARGET_PHYSICAL_COUNT}`
  :OWNER_DEFECT_MISSION
  ?`ncc-04e-owner-visible-defect-recovery-02${OWNER_EVIDENCE_RUN?`-${OWNER_EVIDENCE_RUN}`:''}-${TARGET_PHYSICAL_COUNT}`
  :LIGHT_CAMERA_MISSION
  ?`standing-club-100-physics-04e-live-light-and-camera-01-${TARGET_PHYSICAL_COUNT}`
  :runtimeParams.get('mission')==='04e-visual-alignment-02'
    ?'standing-club-100-physics-04e-visual-alignment-02'
    :'standing-club-100-physics-04e-club-space-and-roles';
function seededRuntimeRandom(seed){let state=seed>>>0;return()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return(state>>>0)/0x100000000;};}
const DOOR_PROOF_STAGING=Object.freeze({x:16,y:16});
const FIXED_STEP=1/30;
const diagnostics=[];
const assetLoadStates=[];
const assetLoadFailures=[];
const localAudioControls=document.querySelector('#local-audio-controls');
const localAudioToggle=document.querySelector('#local-audio-toggle');
const localAudioStatus=document.querySelector('#local-audio-status');
const localAudioRecordButton=document.querySelector('#local-audio-record');
const localAudioCaptureFrameButton=document.querySelector('#local-audio-capture-frame');
const localAudioCaptureStatus=document.querySelector('#local-audio-capture-status');
if(localAudioControls)localAudioControls.hidden=!LOCAL_AUDIO_PROOF_MODE;
function setAudioProofCaptureStatus(message){
  evidenceStatus.textContent=message;
  if(LOCAL_AUDIO_PROOF_MODE&&localAudioCaptureStatus)localAudioCaptureStatus.textContent=message;
}
function renderLocalAudioStatus(snapshot){
  const state=snapshot?.state||'disabled',contextState=snapshot?.contextState||'none';
  if(localAudioStatus)localAudioStatus.textContent=`${state} · AudioContext: ${contextState}${snapshot?.error?` · ${snapshot.error}`:''}`;
  if(localAudioToggle){localAudioToggle.textContent=snapshot?.requested?'Disable Local Audio':'Enable Local Audio';localAudioToggle.disabled=state==='starting';}
}
const localAudioSession=createLocalAudioSession({
  onState:renderLocalAudioStatus,
  onError:message=>diagnostics.push({type:'local-audio',message:String(message||'audio error')}),
});
renderLocalAudioStatus(localAudioSession.snapshot());
localAudioToggle?.addEventListener('click',async()=>{
  if(recorder?.state==='recording'){
    setAudioProofCaptureStatus('Stop the current recording before changing local audio.');
    return;
  }
  localAudioToggle.disabled=true;
  const result=localAudioSession.snapshot().requested
    ?await localAudioSession.disable()
    :await localAudioSession.enable();
  renderLocalAudioStatus(result);
  localAudioToggle.disabled=false;
});
const renderVisibilityFrames=[];
const canvasContextEvents=[];
let renderFrameNumber=0;
const frameIntervals=[];
const directorStepDurations=[];
const frameRenderDurations=[];
const frameWorkDurations=[];
const reportBuildDurations=[];
const motionTrace=[];
let completedCapturedMotionTrace=[];
let completedCapturedTransitions=[];
let completedCapturedCounterflowEvents=[];
const runtimeCollisionFailures=[];
let congestionPairSamples=0;
let congestionPairTotal=0;
let peakCloseActorPairs=0;
const transitions=[];
const stateTransitionCounts=new Map();
const counterflowEvents=[];
const actorMotion=new Map();
const renderedPortraitAttachments=new Map();
const renderedViewerMarkers=new Map();
const renderedViewerGiftCues=new Map();
const dancingNpcIds=new Set();
const renderedLookIds=new Set();
const renderedDanceIds=new Set();
const renderedCustomerDesignIds=new Set();
let nearbyVisualClonePairSamples=0,nearbyVisualClonePairTotal=0,nearbyVisualClonePairPeak=0;
const renderState=new Map();
const eventReceipts=new Map();
const ownerTestPlayReceipts=new Map();
const ownerTestEventViewers=new Map();
const eventJournal=[];
let currentAnimationPoseMs=0,currentSpriteBuildMs=0,actorSpriteFrameHits=0,actorSpriteFrameMisses=0,actorSpriteFrameEvictions=0;
let actorSpriteFrameBytes=0,actorSpriteFramePeakEntries=0;
const actorSpriteFrameEvictionsByMode={idle:0,walk:0,dance:0};
const activeCounterflowPairs=new Set();
const doorStateEvidence={};
const pendingDoorStateEvidence=new Set();
const doorStateTransitions=[];
const doorCaptureFailures=[];
const timingMeasurements={uncaptured:null,captured:null};
let crossingPasses=0;
let eventSequence=0;
let lastFrame=0;
let sampleClock=0;
let recorder=null;
let recorderStopTimer=0;
let localAudioRecordingSequence=(()=>{
  try{return Math.max(0,Number(sessionStorage.getItem(AUDIO_PROOF_SEQUENCE_KEY))||0);}
  catch{return 0;}
})();
let recorderStream=null;
let recorderFinalized=false;
let recordingChunks=[];
let videoCaptureSession=null;
let recorderVideoSource=null;
let recorderCapture=null;
let recorderMetadata=null;
let latestAudioCaptureReceipt=null;
let pageLeaving=false;
let giftTimer=0;
let report=null;
let accumulator=0;
let cachedState=null;
const presentationController=new PresentationController({width:canvas.width,height:canvas.height});
const presentationControls=attachPresentationControls(presentationController,document);
const dashboardMission=STATIC_BALCONY_BASELINE_MISSION?'05-static-balcony-and-stability-baseline-01':BALCONY_AUTHORED_ART_MISSION?'04f-east-lower-authored-art-proof-09':SEMANTIC_LAYER_DJ_PROOF_MISSION?'04f-semantic-layer-and-dj-proof-08':BALCONY_REAL_DECK_PROOF_MISSION?'04f-balcony-real-deck-proof-07':BALCONY_ART_INTEGRATION_MISSION?'04f-balcony-art-integration-06':BALCONY_ARCHITECTURE_MISSION?'04f-balcony-architecture-and-placement-05':BALCONY_STATIONARY_MISSION?'04f-balcony-stationary-visual-fix-04':OWNER_DEFECT_MISSION?'04e-owner-visible-defect-recovery-02':LIGHT_CAMERA_MISSION?'04e-live-light-and-camera-01':CUSTOMER_RUNTIME_QUALITY_MISSION?'04f-customer-runtime-quality-03':CUSTOMER_REDESIGN_MISSION?'04f-customer-character-redesign-02':PARTY_LIFE_MISSION?'04f-party-life-visual-slice-01':'04e-club-space-and-roles-01';
const ownerDashboard=attachOwnerDashboard({mission:dashboardMission,controller:presentationController,controls:presentationControls,root:document});
let partyLifeController=null;
let latestSceneTime=0;
let presentationFrame=presentationController.tick(0);
let previousSimPositions=new Map();
let currentSimPositions=new Map();
let collisionSampleCount=0;
let collisionViolationCount=0;
let expectedActorOverlapPairSamples=0;
let actorOverlapSampleFrames=0;
let groundingChecks=0;
let groundingViolations=0;
let groundSupportViolations=0;
let activeTimingMeasurement=null;
let completedCapturedVisibilityFrames=[];
let latestRenderVisibility=null;
let lastDashboardReportAt=0;
let npcEntranceCycle=null;
let entranceCycleSequence=0;
let lastObservedDoorState=null;
let observedDirectorEpoch=null;
let doorProofRun=null;

window.addEventListener('error',event=>diagnostics.push({type:'error',message:String(event.message||'runtime error')}));
window.addEventListener('unhandledrejection',event=>diagnostics.push({type:'unhandledrejection',message:String(event.reason?.message||event.reason||'unhandled rejection')}));
canvas.addEventListener('contextlost',event=>canvasContextEvents.push({type:'contextlost',timeMs:Number(performance.now().toFixed(1))}));
canvas.addEventListener('contextrestored',()=>canvasContextEvents.push({type:'contextrestored',timeMs:Number(performance.now().toFixed(1))}));

const assetURL=path=>new URL(path,import.meta.url);
async function fetchJSON(path,{cache='default'}={}){const response=await fetch(assetURL(path),{cache});if(!response.ok)throw new Error(`Could not load ${path} (${response.status})`);return response.json();}
function loadImage(path){return new Promise((resolve,reject)=>{const startedAt=performance.now(),record={id:path,state:'loading'};assetLoadStates.push(record);const image=new Image();image.onload=()=>{record.state='ready';record.width=image.naturalWidth;record.height=image.naturalHeight;record.loadMs=Number((performance.now()-startedAt).toFixed(3));resolve(image);};image.onerror=()=>{record.state='error';record.loadMs=Number((performance.now()-startedAt).toFixed(3));assetLoadFailures.push({id:path,message:'Image load failed'});reject(new Error(`Could not load image ${path}`));};image.src=assetURL(path).href;});}

const identityPath=BALCONY_AUTHORED_ART_MISSION?'./east-lower-authored-art-proof-09-source-identity.json':SEMANTIC_LAYER_DJ_PROOF_MISSION?'./semantic-layer-and-dj-proof-08-source-identity.json':BALCONY_REAL_DECK_PROOF_MISSION?'./balcony-real-deck-proof-07-source-identity.json':BALCONY_ART_INTEGRATION_MISSION?'./balcony-art-integration-06-source-identity.json':BALCONY_ARCHITECTURE_MISSION?'./balcony-architecture-and-placement-05-source-identity.json':BALCONY_STATIONARY_MISSION?'./balcony-stationary-visual-fix-04-source-identity.json':CUSTOMER_RUNTIME_QUALITY_MISSION?'./customer-runtime-quality-03-source-identity.json':CUSTOMER_REDESIGN_MISSION||CUSTOMER_REDESIGN_PERF_CONTROL?'./customer-redesign-02-source-identity.json':'./club-space-source-identity.json';
const [environmentManifest,registrationManifest,npcManifest,sourceIdentity,customerManifest]=await Promise.all([
  fetchJSON('../../full-environment-asset-rebuild-01/asset-manifest.json'),
  fetchJSON('../../asset-registration-02/asset-manifest.json'),
  fetchJSON('../../full-environment-asset-rebuild-01/assets/npc-art-correction-01/manifest.json'),
  fetchJSON(`${identityPath}?v=${SEMANTIC_LAYER_DJ_PROOF_MISSION?'04f-semantic-layer-and-dj-proof-08':BALCONY_REAL_DECK_PROOF_MISSION?'04f-balcony-real-deck-proof-07-r4':BALCONY_ART_INTEGRATION_MISSION?'04f-balcony-art-integration-06':BALCONY_ARCHITECTURE_MISSION?'04f-balcony-architecture-and-placement-05':BALCONY_STATIONARY_MISSION?'04f-balcony-stationary-visual-fix-04':CUSTOMER_RUNTIME_QUALITY_MISSION?'04f-customer-runtime-quality-03':CUSTOMER_REDESIGN_MISSION?'04f-customer-character-redesign-02':CUSTOMER_REDESIGN_PERF_CONTROL?'04f-customer-character-redesign-02-control':OWNER_DEFECT_MISSION?'04e-owner-visible-defect-recovery-02-r9':PARTY_LIFE_MISSION?'04f-party-life-visual-slice-01':'04e-live-light-and-camera-01'}`,{cache:CUSTOMER_RUNTIME_QUALITY_MISSION||BALCONY_VISUAL_MISSION?'no-store':'default'}),
  CUSTOMER_REDESIGN_MISSION?fetchJSON('./customer-character-runtime-manifest.json'):Promise.resolve(null),
]);
const environment=new Map();
for(const id of ['floor','architecture','vegetation','entrance']){
  const metadata=environmentManifest.assets.find(item=>item.id===id);
  if(!metadata)throw new Error(`Approved environment layer is missing: ${id}`);
  const path=id==='entrance'?'./assets/entrance-foreground-sliding-cutout.png':`../../full-environment-asset-rebuild-01/${metadata.file}`;
  environment.set(id,{metadata,image:await loadImage(path)});
}
const [integratedBalconyArchitecture,integratedBalconyRailAtlas]=BALCONY_ART_BASE_MISSION
  ?await Promise.all([loadImage('./assets/balcony-art-integration-06/architecture-integrated.png'),loadImage('./assets/balcony-art-integration-06/front-rails.png')])
  :[null,null];
const [eastLowerDeckArtwork,eastLowerFrontRailArtwork]=BALCONY_REAL_DECK_PROOF_MISSION
  ?await Promise.all([loadImage('./assets/balcony-real-deck-proof-07/east-lower-deck.svg?v=04f-balcony-real-deck-proof-07-r4'),loadImage('./assets/balcony-real-deck-proof-07/east-lower-front-rail.svg?v=04f-balcony-real-deck-proof-07-r4')])
  :[null,null];
const semanticLayerAssets=SEMANTIC_LAYER_DJ_PROOF_MISSION?{
  eastLowerBackwall:await loadImage('./assets/semantic-layer-and-dj-proof-08/east-lower-backwall.png?v=08'),
  eastLowerDeck:await loadImage('./assets/semantic-layer-and-dj-proof-08/east-lower-deck.svg?v=08'),
  eastLowerFrontRail:await loadImage('./assets/semantic-layer-and-dj-proof-08/east-lower-front-rail.svg?v=08'),
  baselineDeck:await loadImage('./assets/semantic-layer-and-dj-proof-08/east-lower-deck.svg?v=07-baseline'),
  baselineFrontRail:await loadImage('./assets/semantic-layer-and-dj-proof-08/east-lower-front-rail.svg?v=07-baseline'),
  eastLowerTrim:await loadImage('./assets/semantic-layer-and-dj-proof-08/east-lower-building-trim.svg?v=08'),
  djStageFloor:await loadImage('./assets/semantic-layer-and-dj-proof-08/dj-stage-floor.svg?v=08'),
  djMixerDeck:await loadImage('./assets/semantic-layer-and-dj-proof-08/dj-mixer-deck.svg?v=08'),
  djConsoleFront:await loadImage('./assets/semantic-layer-and-dj-proof-08/dj-console-front.svg?v=08'),
  architecture:environment.get('architecture').image,
}:null;
const authoredEastLowerAssets=BALCONY_AUTHORED_ART_MISSION?{
  substrate:await loadImage('./assets/east-lower-authored-art-proof-09/source/east-lower-wall-substrate.svg?v=09'),
  wall:await loadImage('./assets/east-lower-authored-art-proof-09/source/east-lower-wall-no-cap.png?v=09'),
  deck:await loadImage('./assets/east-lower-authored-art-proof-09/source/east-lower-deck-fascia.png?v=09'),
  rail:await loadImage('./assets/east-lower-authored-art-proof-09/source/east-lower-single-rail.png?v=09'),
}:null;
const semanticDjImages=SEMANTIC_LAYER_DJ_PROOF_MISSION?{
  neutral:await loadImage('../../full-environment-asset-rebuild-01/assets/npc-art-correction-01/sprites/npc-04-idle.png'),
  mixerHand:await loadImage('./assets/semantic-layer-and-dj-proof-08/dj-mixer-hand.png?v=08'),
  adjustControls:await loadImage('./assets/semantic-layer-and-dj-proof-08/dj-adjust-controls.png?v=08'),
  audienceGesture:await loadImage('./assets/semantic-layer-and-dj-proof-08/dj-audience-gesture.png?v=08'),
}:null;
const bar=registrationManifest.objects.bar;
const [barStanding,roundTable,hexTable,squareTable,portrait,fallback,viewerAtlas]=await Promise.all([
  loadImage('../../standing-club-real-motion-02/preview/assets/bar-counter-front-standing.png'),
  loadImage('../../standing-club-real-motion-02/preview/assets/cocktail-table-round.png'),
  loadImage('../../standing-club-real-motion-02/preview/assets/cocktail-table-hex.png'),
  loadImage('../../standing-club-real-motion-02/preview/assets/cocktail-table-square.png'),
  loadImage('../../full-2d-isometric-club-01/assets/mock-portrait-v1.png'),
  loadImage('../../full-2d-isometric-club-01/assets/character-sheet.png'),
  loadImage('../../full-2d-isometric-club-01/preview/assets/viewer-body-atlas.png'),
]);
const tableImages={round:roundTable,hex:hexTable,square:squareTable};
const npcRigs=new Map();
for(const definition of npcManifest.characters||[]){
  const source=await loadImage(`../../full-environment-asset-rebuild-01/assets/npc-art-correction-01/${definition.poses.idle.file}`);
  npcRigs.set(definition.directorActorId,createArticulatedRig(source,{
    width:definition.poses.idle.frameSizePx.width,
    height:definition.poses.idle.frameSizePx.height,
    footAnchorPx:definition.poses.idle.footAnchorPx,
    neckAnchorPx:{x:256,y:230},
    renderHeightPx:npcManifest.renderHeightPx,
  }));
}
if(npcRigs.size!==5||[1,2,3,4,5].some(id=>!npcRigs.has(id)))throw new Error('Expected five existing approved Director NPC identities.');

const customerRigs=new Map(),customerPortraits=new Map(),customerBodySources=new Map();
let customerAssetPrepareMs=0,customerRigBuildMs=0;
if(CUSTOMER_REDESIGN_MISSION){
  if(customerManifest?.characters?.length!==12)throw new Error('Customer redesign requires twelve runtime character records.');
  const prepareStartedAt=performance.now();
  const loaded=await Promise.all(customerManifest.characters.map(async character=>({character,
    body:await loadImage(`./${character.bodyFile}`),portrait:await loadImage(`./${character.portraitFile}`)})));
  customerAssetPrepareMs=performance.now()-prepareStartedAt;
  const rigStartedAt=performance.now();
  for(const {character,body,portrait} of loaded){
    const rig=createArticulatedRig(body,{width:character.frameWidthPx,height:character.frameHeightPx,
      footAnchorPx:character.footAnchorPx,neckAnchorPx:character.neckAnchorPx,renderHeightPx:character.renderHeightPx,
      maskPolygons:customerMaskPolygons(character.maskProfile),includeUnderlay:true});
    customerRigs.set(character.id,rig);customerPortraits.set(character.id,portrait);customerBodySources.set(character.id,body);
  }
  customerRigBuildMs=performance.now()-rigStartedAt;
  if(customerRigs.size!==12||customerPortraits.size!==12)throw new Error('Expected twelve independent customer body rigs and portrait heads.');
}

const viewerSource=document.createElement('canvas');viewerSource.width=512;viewerSource.height=896;
viewerSource.getContext('2d').drawImage(viewerAtlas,0,0,627,627,0,0,512,896);
const viewerRig=createArticulatedRig(viewerSource,{
  width:512,height:896,footAnchorPx:{x:268,y:827},neckAnchorPx:{x:267,y:131},renderHeightPx:120,portraitHead:true,
});
const costumeMasks=CUSTOMER_REDESIGN_MISSION?null:createArticulatedMaskParts();
const partyAppearancePartsById=CUSTOMER_REDESIGN_MISSION?new Map():new Map(PARTY_APPEARANCE_LOOKS.map(look=>[look.id,createPartyAppearanceParts(look,costumeMasks)]));
if(!bar?.directorLayout||CLUB_STANDING_TABLES.length<5)throw new Error('Standing bar/table data did not register.');
const partyAppearances=CUSTOMER_REDESIGN_MISSION?customerManifest.characters:PARTY_APPEARANCE_LOOKS;
partyLifeController=new PartyLifeController({looks:partyAppearances,dances:DANCE_ROUTINES,
  defaultAppearanceForActorId:actorId=>CUSTOMER_REDESIGN_MISSION?customerCharacterForActorId(actorId,customerManifest.characters).id:PARTY_APPEARANCE_LOOKS[(actorId*5+3)%PARTY_APPEARANCE_LOOKS.length].id});
const pageMissionTitle=BALCONY_AUTHORED_ART_MISSION?'No Chill Club · East Lower Authored Art 09':SEMANTIC_LAYER_DJ_PROOF_MISSION?'No Chill Club · East Lower + DJ Layers 08':BALCONY_REAL_DECK_PROOF_MISSION?'No Chill Club · East Lower Real Deck Proof 07':BALCONY_ART_INTEGRATION_MISSION?'No Chill Club · Balcony Art Integration 06':BALCONY_ARCHITECTURE_MISSION?'No Chill Club · Balcony Architecture and Placement 05':BALCONY_STATIONARY_MISSION?'No Chill Club · Balcony Stationary Visual Fix 04':CUSTOMER_RUNTIME_QUALITY_MISSION?'No Chill Club · 12 Original Customers · Runtime Quality 03':CUSTOMER_REDESIGN_MISSION?'No Chill Club · 12 Original Customers · 04F':PARTY_LIFE_MISSION?'No Chill Club · Party Life · 04F':'No Chill Club · สตูดิโอเจ้าของ · 04E';
document.title=pageMissionTitle;document.querySelector('#page-title').textContent=pageMissionTitle;
document.querySelector('#party-life-controls').hidden=!PARTY_LIFE_MISSION;
document.querySelector('#portrait-debug').hidden=!CUSTOMER_RUNTIME_QUALITY_MISSION;
document.querySelector('#balcony-debug-controls').hidden=!(BALCONY_ARCHITECTURE_MISSION||BALCONY_ART_BASE_MISSION||SEMANTIC_LAYER_DJ_PROOF_MISSION||BALCONY_AUTHORED_ART_MISSION);
document.querySelector('#balcony-art-controls').hidden=!BALCONY_ART_INTEGRATION_MISSION;
if(BALCONY_ART_INTEGRATION_MISSION)document.querySelector('#balcony-art-integrated-toggle').checked=integratedBalconyCompositionEnabled;
document.querySelector('#balcony-real-deck-controls').hidden=!BALCONY_REAL_DECK_PROOF_MISSION;
document.querySelector('#semantic-proof-controls').hidden=!SEMANTIC_LAYER_DJ_PROOF_MISSION;
document.querySelector('#east-lower-authored-controls').hidden=!BALCONY_AUTHORED_ART_MISSION;
if(BALCONY_AUTHORED_ART_MISSION){
  document.querySelector('#east-lower-authored-toggle').checked=authoredArtCompositionEnabled;
  document.querySelector('#balcony-debug-controls legend').textContent='East Lower · authored deck, anchors and rail diagnostics';
  document.querySelector('#balcony-debug-toggle').parentElement.lastChild.textContent=' Show authored deck, fixed Director feet, sill and single-rail guides';
  document.querySelector('#record-label').value='east-lower-authored-art-proof-09';
  document.querySelector('#record').textContent='Record 12-second East Lower in-place motion';
}
if(BALCONY_REAL_DECK_PROOF_MISSION){
  document.querySelector('#east-lower-prototype-toggle').checked=eastLowerPrototypeEnabled;
  document.querySelector('#balcony-debug-controls legend').textContent='East Lower · owner geometry diagnostics';
  document.querySelector('#balcony-debug-toggle').parentElement.lastChild.textContent=' Show only East Lower deck, anchors, elevation and single rail guides';
  document.querySelector('#record').textContent='Record 12-second in-place motion';
}
if(SEMANTIC_LAYER_DJ_PROOF_MISSION){
  document.querySelector('#balcony-debug-controls legend').textContent='East Lower · 08 layer and anchor diagnostics';
  document.querySelector('#balcony-debug-toggle').parentElement.lastChild.textContent=' Show East Lower deck, fixed feet, elevation and single rail guides';
  document.querySelector('#record-label').value='semantic-layer-and-dj-proof-08';
  document.querySelector('#record').textContent='Record 60-second East Lower + DJ motion';
  document.querySelector('#semantic-composition-toggle').checked=semanticCompositionEnabled;
}
if(CUSTOMER_REDESIGN_MISSION){
  document.querySelector('#party-life-controls h2').textContent='ลูกค้าใหม่ 12 แบบ · เดิน 8 จังหวะ · เต้น 24 แบบ';
  document.querySelector('#party-life-controls legend').textContent='เลือกดีไซน์ตัวละคร';
  document.querySelector('#party-apply-look').textContent='ใช้ดีไซน์';
  document.querySelector('#party-record-showcase').textContent='บันทึกตัวอย่างตัวละครและท่าเต้น';
  document.querySelector('#party-capture-looks').textContent='จับภาพ 12 ดีไซน์';
  document.querySelector('#party-capture-silhouettes').hidden=false;
  document.querySelector('#party-capture-portraits').hidden=false;
  document.querySelector('#party-capture-walk').hidden=false;
  document.querySelector('#party-capture-silhouettes').textContent='ภาพเงา 12 แบบ';
  document.querySelector('#party-capture-portraits').textContent='ภาพหัวโปรไฟล์วงกลม';
  document.querySelector('#party-capture-walk').textContent='ภาพ 8 จังหวะเดิน';
  document.querySelector('#party-capture-dances').textContent='จับภาพ 24 ท่าเต้น';
  document.querySelector('#party-life-controls .flow').textContent='ใช้ภาพร่างใหม่แยกตัวละครจริง พร้อมศีรษะวงกลมที่ยึดกับคอ การเดินและท่าเต้นยังมาจาก motion rig เดิม';
}
if(STATIC_BALCONY_BASELINE_MISSION)document.querySelector('#record-label').value='05-static-balcony-and-stability-baseline-01';
else if(BALCONY_ARCHITECTURE_MISSION)document.querySelector('#record-label').value='balcony-architecture-and-placement-05';
else if(BALCONY_REAL_DECK_PROOF_MISSION)document.querySelector('#record-label').value='balcony-real-deck-proof-07';
else if(BALCONY_STATIONARY_MISSION)document.querySelector('#record-label').value='balcony-stationary-visual-fix-04';
else if(CUSTOMER_RUNTIME_QUALITY_MISSION)document.querySelector('#record-label').value='customer-runtime-quality-03';
else if(OWNER_DEFECT_MISSION)document.querySelector('#record-label').value='owner-defect-recovery';
const WALK_SPRITE_FRAMES=16,DANCE_SPRITE_FRAMES=12;
const actorSpriteFrames=new Map();
const MAX_ACTOR_SPRITE_FRAMES=CUSTOMER_REDESIGN_MISSION?2400:1800;
function snapshotSpriteCacheCounters(){return {hits:actorSpriteFrameHits,misses:actorSpriteFrameMisses,evictions:actorSpriteFrameEvictions,
  estimatedCanvasBytes:actorSpriteFrameBytes,peakEntries:actorSpriteFramePeakEntries,evictionsByMode:{...actorSpriteFrameEvictionsByMode}};}
function measuredSpriteCache(start){const now=snapshotSpriteCacheCounters();return {
  hits:now.hits-start.hits,misses:now.misses-start.misses,
  hitRate:Number(((now.hits-start.hits)/Math.max(1,now.hits-start.hits+now.misses-start.misses)).toFixed(4)),
  evictions:now.evictions-start.evictions,evictionsByMode:Object.fromEntries(Object.keys(now.evictionsByMode).map(mode=>[mode,now.evictionsByMode[mode]-start.evictionsByMode[mode]])),
  entries:actorSpriteFrames.size,maximum:MAX_ACTOR_SPRITE_FRAMES,peakEntries:now.peakEntries,
  estimatedCanvasBytes:now.estimatedCanvasBytes,estimatedCanvasMiB:Number((now.estimatedCanvasBytes/(1024*1024)).toFixed(2)),
};}
function currentSpriteCacheSummary(){return measuredSpriteCache({hits:0,misses:0,evictions:0,estimatedCanvasBytes:0,peakEntries:0,
  evictionsByMode:{idle:0,walk:0,dance:0}});}
const danceById=new Map(DANCE_ROUTINES.map(routine=>[routine.id,routine]));
const config=createPhysicsStandingClubConfig(bar,{actorCount:TARGET_NPC_COUNT,activityTargetSpacing:requestedTargetSpacing,activityChoiceProfile,startingZoneShares,
  balconyGuestsEnabled:BALCONY_GUESTS_ENABLED,
  balconyStartOverrides:SEMANTIC_LAYER_DJ_PROOF_MISSION?{'east-lower-balcony':[{x:24,y:19},{x:24,y:22}]}:{},
  viewerActorIds:TWO_VIEWER_MOCK_SCENARIO?[0,VIEWER_B_SLOT]:null,
  requireViewerId:TWO_VIEWER_MOCK_SCENARIO,
  requireViewerJoin:TWO_VIEWER_100_SCENARIO,
  viewerEntryTargets:TWO_VIEWER_MOCK_SCENARIO?[{actorId:VIEWER_B_SLOT,target:{x:12,y:15}}]:[],
  releaseViewerSlotsOnSafeExit:TWO_VIEWER_MOCK_SCENARIO,
  viewerExitClearTarget:TWO_VIEWER_MOCK_SCENARIO?{x:18,y:20}:null});
const director=new WorldDirector({random:runtimeSeed===null?Math.random:seededRuntimeRandom(runtimeSeed),barLayout:config.layout,actorCapacity:TARGET_PHYSICAL_COUNT});
const directorActorConfigById=new Map(config.actors.map(actor=>[actor.id,actor]));
director.configureAutonomy(config);
const partyLifeControls=attachPartyLifeControls({actors:config.actors,looks:partyAppearances,dances:DANCE_ROUTINES,
  appearanceLabel:CUSTOMER_REDESIGN_MISSION?'original customer designs':'costume looks',
  onApplyAppearance:(actorId,lookId)=>partyLifeController.setAppearance(actorId,lookId,latestSceneTime),
  onPlayDance:(actorId,routineId)=>partyLifeController.playDance(actorId,routineId,latestSceneTime),
  onStopDance:actorId=>partyLifeController.stopDance(actorId,latestSceneTime),
  onShowcase:actorId=>{
    const started=partyLifeController.startShowcase(actorId,latestSceneTime);if(!started)return false;
    presentationController.setCameraPreset('dance-floor');
    document.querySelector('#record-label').value=CUSTOMER_RUNTIME_QUALITY_MISSION?'customer-runtime-quality-03':CUSTOMER_REDESIGN_MISSION?'customer-character-redesign':'party-life-showcase';
    window.setTimeout(()=>document.querySelector('#record').click(),80);
    return true;
  },
  onCaptureLooks:async()=>CUSTOMER_REDESIGN_MISSION
    ?savePartyContactSheet(buildCustomerDesignContactSheet({characters:partyAppearances,rigs:customerRigs,portraits:customerPortraits,
      drawRig:drawArticulatedRig,drawCircularPortrait,idlePose,profileHeadRadiusPx:customerManifest.profileHeadRadiusPx}),`${evidenceStem}-12-designs-motion-sheet.png`,sendEvidence)
    :savePartyContactSheet(buildAppearanceContactSheet({looks:PARTY_APPEARANCE_LOOKS,rig:npcRigs.get(1),partsById:partyAppearancePartsById,drawRig:drawArticulatedRig}),
      'ncc-04f-party-life-visual-slice-01-appearance-contact-sheet.png',sendEvidence),
  onCaptureSilhouettes:async()=>CUSTOMER_REDESIGN_MISSION
    ?savePartyContactSheet(buildCustomerSilhouetteContactSheet({characters:partyAppearances,bodySources:customerBodySources}),`${evidenceStem}-12-silhouettes.png`,sendEvidence)
    :'Silhouette proof is available in the customer redesign mission.',
  onCapturePortraits:async()=>CUSTOMER_REDESIGN_MISSION
    ?savePartyContactSheet(buildCustomerPortraitContactSheet({characters:partyAppearances,portraits:customerPortraits,
      drawCircularPortrait}),`${evidenceStem}-12-profile-heads.png`,sendEvidence)
    :'Portrait proof is available in the customer redesign mission.',
  onCaptureWalk:async()=>CUSTOMER_REDESIGN_MISSION
    ?savePartyContactSheet(buildCustomerWalkContactSheet({characters:partyAppearances,rigs:customerRigs,portraits:customerPortraits,
      drawRig:drawArticulatedRig,drawCircularPortrait,sampleWalkPose,profileHeadRadiusPx:customerManifest.profileHeadRadiusPx}),`${evidenceStem}-8-walk-phases.png`,sendEvidence)
    :'Walk proof is available in the customer redesign mission.',
  onCaptureDances:async()=>CUSTOMER_REDESIGN_MISSION
    ?savePartyContactSheet(buildCustomerDanceContactSheet({characters:partyAppearances,rigs:customerRigs,portraits:customerPortraits,
      dances:DANCE_ROUTINES,drawRig:drawArticulatedRig,drawCircularPortrait,sampleDancePose,danceBpm:DANCE_BPM,profileHeadRadiusPx:customerManifest.profileHeadRadiusPx}),`${evidenceStem}-24-dance-motion-sheet.png`,sendEvidence)
    :savePartyContactSheet(buildDanceAnimationContactSheet({dances:DANCE_ROUTINES,rigs:[...npcRigs.values()],looks:PARTY_APPEARANCE_LOOKS,
      partsById:partyAppearancePartsById,samplePose:sampleDancePose,drawRig:drawArticulatedRig,danceBpm:DANCE_BPM}),
      'ncc-04f-party-life-visual-slice-01-dance-animation-contact-sheet.png',sendEvidence)});
function actorVisualFor(actor){
  const role=actor.autonomy?.role||null;
  if(CUSTOMER_REDESIGN_MISSION&&role!=='security'&&role!=='dj'){
    const design=partyLifeController.appearanceFor(actor.id,role||'customer')||customerCharacterForActorId(actor.id,customerManifest.characters);
    return {rig:customerRigs.get(design.id),rigKey:`customer-${design.id}`,design,
      portrait:actor.user&&actor.avatarRef===VIEWER.avatarRef?portrait:customerPortraits.get(design.id),legacy:false};
  }
  const rig=actor.user?viewerRig:npcRigs.get(((actor.id-1)%npcManifest.characters.length)+1);
  return {rig,rigKey:actor.user?'viewer':`npc-${((actor.id-1)%npcManifest.characters.length)+1}`,
    design:null,portrait:actor.user?portrait:null,legacy:true};
}
function actorScreenFoot(actor,position=actor.position){
  if(BALCONY_AUTHORED_ART_MISSION&&authoredArtCompositionEnabled&&actor?.autonomy?.zoneId==='east-lower-balcony')return eastLowerAuthoredFoot(position)||project(position.x,position.y);
  const surface=actor?.autonomy?.zoneId&&DIRECTOR_ROLE_SURFACES.find(item=>item.id===actor.autonomy.zoneId);
  return surface?roleSurfaceScreenPoint(surface.id,position):project(position.x,position.y);
}
function actorRenderScale(actor){
  if(actor?.autonomy?.role==='dj')return 1.5;
  if(actor?.autonomy?.role==='balcony-guest')return .68;
  return 1;
}
if(DOOR_PROOF_MODE){
  // Fixture-only deterministic spawn, before the Director clock starts. The
  // viewer then moves only through ordinary Director entrance/BAR actions.
  Object.assign(director.characters[0],{
    user:VIEWER.displayName,identityKey:`id:${VIEWER.providerUserId}`,avatarRef:VIEWER.avatarRef,
    action:null,lastBarResult:null,lastEntranceResult:null,lastSofaResult:null,position:{...DOOR_PROOF_STAGING},
  });
}
const world=createWorldPhysics(config.layout,config.worldPhysics);
const events=new MockEventSource();
events.subscribe(({event,error})=>{
  if(error){director.rejectInvalid(error);diagnostics.push({type:'event',message:String(error?.message||error)});return;}
  if(event)eventReceipts.set(event.eventId,director.ingest(event));
});
director.start();events.start();
if(DOOR_PROOF_MODE){
  // start() resets autonomy; park unrelated activity timers afterward so the
  // entrance driver and viewer remain collision-readable during this fixture.
  for(const actor of director.characters.filter(item=>item.autonomy))actor.autonomy.remaining=1000;
}else{
  // Actor 3 is the configured entry guest. Let its normal entrance-clear
  // activity move it away from the sensor instead of reserving the sole door
  // with a scripted preview-opening entrance before a viewer can JOIN.
  director.characters[3].autonomy.remaining=0;
}

function drawReferenceLayer(id,target=ctx){
  const {metadata,image}=environment.get(id);
  const size=metadata.renderSize||[941,1672];
  target.save();target.scale(refScale.x,refScale.y);target.drawImage(image,...metadata.anchor,...size);target.restore();
}
function drawRegistered(target,image,origin,scale){target.drawImage(image,origin[0],origin[1],image.width*scale[0],image.height*scale[1]);}
function emitComment(text,viewer=VIEWER){
  eventSequence+=1;const eventId=`mock:standing:${eventSequence}`;
  const receipt=events.emit({type:'chat',eventId,timestampMs:Date.now(),viewer:{...viewer},text});
  eventJournal.unshift(`${viewer.displayName}: ${text} · ${receipt?.accepted?'sent':receipt?.reason||'rejected'}`);eventJournal.length=Math.min(5,eventJournal.length);
  feed.replaceChildren(...eventJournal.map(value=>{const li=document.createElement('li');li.textContent=value;return li;}));
  return receipt;
}
function viewerActor(viewer=VIEWER){return director.characters.find(actor=>actor.identityKey===`id:${viewer.providerUserId}`)||null;}
function entranceAvailableForJoin(state=director.project()){
  const door=state.entranceDoor;
  if(door?.reservedBy!==null&&door?.reservedBy!==undefined)return false;
  return !state.characters.some(actor=>actor.action?.objectId==='club-entrance'
    &&!['completed','cancelled','resumed'].includes(actor.action.state));
}
function emitJoin(viewer=VIEWER){
  const actor=viewerActor(viewer);
  const alreadyEntered=actor?.lastEntranceResult?.direction==='in'&&actor.lastEntranceResult.state==='completed';
  if(actor?.action?.objectId==='club-entrance'&&!['completed','cancelled','resumed'].includes(actor.action.state))
    return {accepted:false,preflightRejected:true,reason:'join-in-progress'};
  if(!alreadyEntered&&!entranceAvailableForJoin()){
    status.textContent='Mock JOIN not sent: the Director entrance reservation is occupied. Try again when it clears.';
    return {accepted:false,preflightRejected:true,reason:'entrance-occupied'};
  }
  return emitComment('JOIN',viewer);
}
function emitExit(viewer=VIEWER){return viewerActor(viewer)?emitComment('EXIT',viewer):{accepted:false,reason:'no-viewer-to-exit'};}
function emitGift(effect,viewer=VIEWER){
  eventSequence+=1;const labels={solo:'Solo Dance',party:'Party Mode',chaos:'Chaos Drop'};const eventId=`mock:standing:gift:${eventSequence}`;
  const receipt=events.emit({type:'gift',eventId,timestampMs:Date.now(),viewer:{...viewer},giftId:`mock:${effect}`,giftName:`Mock ${labels[effect]}`,count:1,streakFinal:true});
  eventJournal.unshift(`${viewer.displayName}: ${labels[effect]} Gift · ${receipt?.accepted?'sent':receipt?.reason||'rejected'}`);eventJournal.length=Math.min(5,eventJournal.length);
  feed.replaceChildren(...eventJournal.map(value=>{const li=document.createElement('li');li.textContent=value;return li;}));return receipt;
}
function replayJoinBar(){
  window.clearTimeout(giftTimer);
  const receipt=emitJoin();
  if(!receipt.accepted){giftTimer=window.setTimeout(replayJoinBar,350);return;}
  const tryBar=()=>{const actor=viewerActor();if(actor?.lastEntranceResult?.state==='completed'&&actor.action?.state==='resumed')emitComment('BAR');else giftTimer=window.setTimeout(tryBar,350);};
  giftTimer=window.setTimeout(tryBar,350);
}

document.querySelector('#join').addEventListener('click',emitJoin);
document.querySelector('#exit').addEventListener('click',emitExit);
document.querySelector('#bar').addEventListener('click',()=>emitComment('BAR'));
document.querySelector('#dance').addEventListener('click',()=>emitComment('DANCE'));
document.querySelector('#replay').addEventListener('click',replayJoinBar);
document.querySelector('#gift-solo').addEventListener('click',()=>emitGift('solo'));
document.querySelector('#gift-party').addEventListener('click',()=>emitGift('party'));
document.querySelector('#gift-chaos').addEventListener('click',()=>emitGift('chaos'));
document.querySelector('#pause').addEventListener('click',()=>{director.pause();localAudioSession.pause();});
document.querySelector('#resume').addEventListener('click',()=>{director.start();void localAudioSession.resume();});
document.querySelector('#stop').addEventListener('click',()=>{
  director.stop();
  if(recorder?.state==='recording'){
    evidenceStatus.textContent='Stopping recording before local audio…';
    const activeRecorder=recorder;
    activeRecorder.addEventListener('stop',()=>void localAudioSession.disable(),{once:true});
    activeRecorder.stop();
  }else void localAudioSession.disable();
});
document.querySelector('#mobile-join').addEventListener('click',emitJoin);
document.querySelector('#mobile-exit').addEventListener('click',emitExit);
document.querySelector('#mobile-bar').addEventListener('click',()=>emitComment('BAR'));
document.querySelector('#mobile-gift').addEventListener('click',()=>emitGift('solo'));

function ownerTestOutcome(gatewayReceipt,kind,viewer=VIEWER){
  const eventId=gatewayReceipt?.event?.eventId||null;
  if(eventId&&gatewayReceipt?.event?.viewer?.providerUserId){
    ownerTestEventViewers.set(eventId,gatewayReceipt.event.viewer.providerUserId);
    while(ownerTestEventViewers.size>64)ownerTestEventViewers.delete(ownerTestEventViewers.keys().next().value);
  }
  return {gatewayAccepted:gatewayReceipt?.accepted===true,gatewayReason:gatewayReceipt?.reason||null,
    preflightRejected:gatewayReceipt?.preflightRejected===true,reason:gatewayReceipt?.reason||null,eventId,kind,
    eventTimestampMs:gatewayReceipt?.event?.timestampMs??null,
    actorIdentity:`id:${viewer.providerUserId}`,actorName:viewer.displayName,
    directorReceipt:eventId?eventReceipts.get(eventId)||null:null};
}
function releaseRecorderResources(){
  const capture=recorderCapture,videoSession=videoCaptureSession,videoSource=recorderVideoSource;
  recorderCapture=null;videoCaptureSession=null;recorderVideoSource=null;recorderStream=null;recorderMetadata=null;
  try{capture?.cleanup?.();}catch(error){diagnostics.push({type:'capture-cleanup',message:String(error?.message||error)});}
  try{
    if(videoSession?.stop)videoSession.stop();
    else videoSource?.getTracks?.().forEach(track=>track.stop());
  }catch(error){diagnostics.push({type:'capture-cleanup',message:String(error?.message||error)});}
}
function stopPreviewMediaForExit(){
  if(pageLeaving)return;
  pageLeaving=true;
  window.clearTimeout(recorderStopTimer);recorderStopTimer=0;
  if(activeTimingMeasurement?.kind==='captured')finishPerformanceMeasurement('captured');
  if(recorder&&['recording','paused'].includes(recorder.state)){
    recorderFinalized=true;
    try{recorder.stop();}catch(error){diagnostics.push({type:'capture-stop',message:String(error?.message||error)});}
  }else recorderFinalized=true;
  recordingChunks=[];
  releaseRecorderResources();
  void localAudioSession.disable().catch(error=>diagnostics.push({type:'local-audio-cleanup',message:String(error?.message||error)}));
}
window.addEventListener('pagehide',stopPreviewMediaForExit,{once:true});
if(['06-thai-mock-live-test-lab-01','06b-owner-event-outcome-and-ux-01','06c-join-entrance-reliability-01','06d-first-join-experience-01','06h-two-viewer-prototype-01','07b-100-actor-multiviewer-integration-01'].includes(runtimeParams.get('owner-test'))){
  document.body.classList.add('thai-mock-live-test-mode');
  document.querySelector('main')?.classList.add('owner-test-layout');
  document.querySelector('#page-title').textContent='No Chill Club · ห้องทดสอบเจ้าของ · Mock LIVE';
  director.subscribePlayed(({eventId,sequence})=>{
    if(!eventId)return;
    queueMicrotask(()=>{
      const snapshot=director.project();
      const providerUserId=ownerTestEventViewers.get(eventId)||VIEWER.providerUserId;
      const actor=snapshot.characters.find(item=>item.identityKey===`id:${providerUserId}`)||null;
      ownerTestPlayReceipts.set(eventId,{sequence,sceneTime:snapshot.sceneTime,actorIdentity:actor?.identityKey||null,
        current:snapshot.current?{...snapshot.current,actors:[...snapshot.current.actors]}:null,
        bar:snapshot.bar?{...snapshot.bar}:null,entranceDoor:snapshot.entranceDoor?{...snapshot.entranceDoor}:null,
        actor:actor?{...actor,position:{...actor.position},action:actor.action?{...actor.action}:null,
          lastEntranceResult:actor.lastEntranceResult?{...actor.lastEntranceResult}:null}:null});
      while(ownerTestPlayReceipts.size>64)ownerTestPlayReceipts.delete(ownerTestPlayReceipts.keys().next().value);
    });
  });
  window.__thaiMockLiveTestLab=mountThaiMockLiveTestPanel({
    root:document.querySelector('#thai-mock-live-test-panel'),providerUserId:VIEWER.providerUserId,viewers:MOCK_VIEWERS,
    getSnapshot:()=>director.project(),
    sendComment:(text,{kind='comment',viewer=VIEWER}={})=>ownerTestOutcome(emitComment(text,viewer),kind,viewer),
    // The lab sends the existing JOIN chat through MockEventSource directly.
    // WorldDirector still owns entrance sensing, movement, and solid collision;
    // this avoids the preview button's separate crowd-proximity precheck.
    sendJoin:viewer=>ownerTestOutcome(emitJoin(viewer),'join',viewer),
    sendExit:viewer=>ownerTestOutcome(emitExit(viewer),'exit',viewer),
    sendBar:viewer=>ownerTestOutcome(viewerActor(viewer)?emitComment('BAR',viewer):{accepted:false,preflightRejected:true,reason:'no-viewer'},'bar',viewer),
    sendGift:(effect,viewer)=>ownerTestOutcome(emitGift(effect,viewer),'gift',viewer),
    getEventLifecycle:(eventId,viewer=VIEWER)=>{
      const snapshot=director.project();
      const started=ownerTestPlayReceipts.get(eventId)||null;
      const actor=snapshot.characters.find(item=>item.identityKey===`id:${viewer.providerUserId}`)
        ||(started?.actorIdentity===`id:${viewer.providerUserId}`&&Number.isInteger(started.actor?.id)
          &&snapshot.characters[started.actor.id]?.identityKey===null
          &&snapshot.characters[started.actor.id]?.lastEntranceResult?.eventId===eventId
          ?snapshot.characters[started.actor.id]:null);
      const displaced=snapshot.logs.find(item=>item.text.includes(eventId)&&item.text.includes('ถอด'));
      return {directorState:snapshot.state,sceneTime:snapshot.sceneTime,current:snapshot.current,bar:snapshot.bar?{...snapshot.bar}:null,
        entranceDoor:snapshot.entranceDoor?{...snapshot.entranceDoor}:null,actor:actor?{...actor,position:{...actor.position},action:actor.action?{...actor.action}:null,
          lastEntranceResult:actor.lastEntranceResult?{...actor.lastEntranceResult}:null}:null,
        slotReleased:Boolean(actor?.identityKey===null&&actor.lastEntranceResult?.eventId===eventId&&actor.lastEntranceResult?.slotReleased),
        queued:director.queueSnapshot().some(item=>item.eventId===eventId),started,
        rejectedReason:displaced?'Director queue displaced this event before playback':null};
    },
    resetScenario:()=>{
      // Reconstruct the preview from its deterministic URL configuration so
      // viewer actors, receipts, queued gifts and autonomy all return to the
      // same baseline. The new page owns the sole Director after navigation.
      stopPreviewMediaForExit();
      try { sessionStorage.setItem('ncc-thai-mock-live-test-reset','1'); } catch {}
      window.location.reload();
    },
  });
}

function poseForActor(actor,state,sceneTime,motion){
  const viewer=Boolean(actor.user);
  const balconyGuest=actor.autonomy?.role==='balcony-guest';
  const guard=config.guardActorIds.includes(actor.id);
  const giftActive=state.current?.source==='gift'&&(state.current.actors||[]).includes(actor.id);
  const danceRequested=viewer&&actor.specialUntil>sceneTime;
  const autonomyMode={socializing:'social',watching:'watch',reacting:'reaction'}[actor.autonomy?.state]||null;
  let mode=motion.moving?'walk':actor.action?.state==='interacting'&&actor.action?.objectId==='bar'?'bar'
    :giftActive||danceRequested||actor.autonomy?.state==='dancing'?'dance':autonomyMode||(guard?'guard':'idle');
  if(actor.autonomy?.role==='dj'&&!motion.moving)mode='watch';
  let target=idlePose(),routineId=null,clipEpoch=null,phaseOffset=null;
  if(mode==='walk')target=sampleWalkPose(motion.phase);
  if(mode==='bar')target={torso:-.04,leftArm:.28,rightArm:-.72,leftLeg:0,rightLeg:0,leftKnee:0,rightKnee:0,bounce:0};
  if(mode==='guard')target={torso:.01,leftArm:-.12+Math.sin(sceneTime*1.3+actor.id)*.025,rightArm:.14+Math.sin(sceneTime*1.1+actor.id)*.025,leftLeg:0,rightLeg:0,leftKnee:0,rightKnee:0,bounce:Math.sin(sceneTime*1.1+actor.id)*.003};
  if(mode==='social')target={torso:.025*Math.sin(sceneTime*1.5+actor.id),leftArm:-.24+.12*Math.sin(sceneTime*2.8+actor.id),rightArm:-.18+.11*Math.sin(sceneTime*2.4+actor.id*.7),leftLeg:.025,rightLeg:-.02,leftKnee:0,rightKnee:0,bounce:.003*Math.abs(Math.sin(sceneTime*2+actor.id))};
  if(mode==='watch')target={torso:-.045+.012*Math.sin(sceneTime*.8+actor.id),leftArm:.12+.025*Math.sin(sceneTime*1.1+actor.id),rightArm:-.1+.025*Math.sin(sceneTime*1.2+actor.id),leftLeg:0,rightLeg:0,leftKnee:0,rightKnee:0,bounce:.003*Math.sin(sceneTime*.8+actor.id)};
  if(actor.autonomy?.role==='dj'&&!motion.moving)target={torso:-.04+.012*Math.sin(sceneTime*2.1),leftArm:-.72+.16*Math.sin(sceneTime*2.8),rightArm:-.9+.2*Math.sin(sceneTime*2.3),leftLeg:0,rightLeg:0,leftKnee:0,rightKnee:0,bounce:.008*Math.sin(sceneTime*2.1)};
  if(mode==='reaction')target={torso:-.035+.018*Math.sin(sceneTime*5+actor.id),leftArm:-.9+.12*Math.sin(sceneTime*6+actor.id),rightArm:-.85+.14*Math.sin(sceneTime*5.5+actor.id),leftLeg:.08,rightLeg:-.08,leftKnee:.06,rightKnee:.04,bounce:.014*Math.abs(Math.sin(sceneTime*5+actor.id))};
  if(balconyGuest&&mode==='reaction')target={torso:.01*Math.sin(sceneTime*1.4+actor.id),
    leftArm:-.72+.16*Math.sin(sceneTime*3.4+actor.id),rightArm:-.68+.18*Math.sin(sceneTime*3.1+actor.id*.7),
    leftLeg:0,rightLeg:0,leftKnee:0,rightKnee:0,bounce:0};
  if(balconyGuest&&!motion.moving)target={...target,leftLeg:0,rightLeg:0,leftKnee:0,rightKnee:0,bounce:0};
  if(mode==='dance'){
    const selected=danceSelection(actor.id,sceneTime,actor.id*.39,DANCE_ROUTINES);
    routineId=selected.routine.id;clipEpoch=selected.clipEpoch;phaseOffset=selected.phaseOffset;
    target=sampleDancePose(routineId,sceneTime,selected.phaseOffset,DANCE_ROUTINES);
  }
  const manualDance=partyLifeController.danceFor(actor.id);
  if(manualDance&&!motion.moving&&!['requested','navigating','waiting','interacting'].includes(actor.action?.state)){
    partyLifeController.activateDance(actor.id,sceneTime);
    const activeManualDance=partyLifeController.danceFor(actor.id);
    mode='dance';routineId=activeManualDance.routineId;clipEpoch=null;phaseOffset=0;
    target=sampleDancePose(routineId,sceneTime-(activeManualDance.startedAt??sceneTime),0,DANCE_ROUTINES);
  }
  let blend=renderState.get(actor.id);
  if(!blend){blend={mode,routineId,from:target,start:sceneTime,last:target};renderState.set(actor.id,blend);}
  else if(blend.mode!==mode||(mode==='dance'&&blend.routineId!==routineId)){
    blend={mode,routineId,from:blend.last||idlePose(),start:sceneTime,last:blend.last};renderState.set(actor.id,blend);
  }
  blend.mode=mode;blend.routineId=routineId;
  const amount=Math.max(0,Math.min(1,(sceneTime-blend.start)/.18));
  const eased=amount*amount*(3-2*amount);
  const poseValue={};for(const key of Object.keys(target))poseValue[key]=(blend.from?.[key]||0)*(1-eased)+target[key]*eased;
  blend.last=poseValue;
  return {mode,pose:poseValue,routineId,clipEpoch,phaseOffset,transitioning:amount<1};
}

function actorSprite(rigKey,rig,mode,frame,routineId=''){
  const key=`${rigKey}:${mode}:${routineId}:${frame}`;
  let cached=actorSpriteFrames.get(key);
  if(cached){actorSpriteFrameHits+=1;actorSpriteFrames.delete(key);actorSpriteFrames.set(key,cached);return cached;}
  actorSpriteFrameMisses+=1;
  const spriteBuildStartedAt=performance.now();
  const scale=rig.renderHeightPx/rig.height,padding=18;
  const anchor={x:padding+rig.footAnchorPx.x*scale,y:padding+rig.footAnchorPx.y*scale};
  const image=document.createElement('canvas');
  image.width=Math.ceil(rig.width*scale)+padding*2;image.height=Math.ceil(rig.height*scale)+padding*2;
  const target=image.getContext('2d',{alpha:true});
  const foot={x:anchor.x,y:anchor.y};let framePose=idlePose();
  if(mode==='walk')framePose=sampleWalkPose(frame/WALK_SPRITE_FRAMES);
  else if(mode==='dance'){
    const routine=danceById.get(routineId);
    if(!routine)throw new RangeError(`Missing cached dance routine ${routineId}`);
    framePose=sampleDancePose(routineId,frame/DANCE_SPRITE_FRAMES*routine.beats*60/DANCE_BPM,0,DANCE_ROUTINES);
  }
  const anchors=drawArticulatedRig(target,rig,foot,framePose);
  cached=Object.freeze({image,anchorX:anchor.x,anchorY:anchor.y,canvasBytes:image.width*image.height*4,
    neckOffset:Object.freeze({x:anchors.neck.x-foot.x,y:anchors.neck.y-foot.y})});
  actorSpriteFrames.set(key,cached);
  actorSpriteFrameBytes+=cached.canvasBytes;actorSpriteFramePeakEntries=Math.max(actorSpriteFramePeakEntries,actorSpriteFrames.size);
  currentSpriteBuildMs+=performance.now()-spriteBuildStartedAt;
  while(actorSpriteFrames.size>MAX_ACTOR_SPRITE_FRAMES){
    const oldestKey=actorSpriteFrames.keys().next().value,oldest=actorSpriteFrames.get(oldestKey),evictedMode=oldestKey.split(':')[1]||'idle';
    actorSpriteFrames.delete(oldestKey);actorSpriteFrameBytes-=oldest?.canvasBytes||0;actorSpriteFrameEvictions+=1;
    actorSpriteFrameEvictionsByMode[evictedMode]=(actorSpriteFrameEvictionsByMode[evictedMode]||0)+1;
  }
  return cached;
}

function drawActor(actor,point,state){
  const movement=advanceActorMotion(actorMotion,actor.id,actor.position,actor.autonomy?.state==='navigating'||['requested','navigating'].includes(actor.action?.state));
  const visual=actorVisualFor(actor),rig=visual.rig;
  if(!rig)return;
  const scaleFactor=actorRenderScale(actor);
  const viewerMarker=VIEWER_IDENTIFICATION_ENABLED?resolveViewerMarker(actor,config.viewerActorIds||[],MOCK_VIEWERS):null;
  const viewerMarkerFoot=viewerMarker?drawViewerFootMarker(ctx,canvas,point,viewerMarker.color,viewerMarker.glow):null;
  const giftCue=VIEWER_GIFT_FEEDBACK_ENABLED&&viewerMarker?resolveViewerGiftCue(state,actor,viewerMarker):null;
  const giftFoot=giftCue?drawViewerGiftFootHighlight(ctx,canvas,point):null;
  if(SEMANTIC_LAYER_DJ_PROOF_MISSION&&semanticCompositionEnabled&&actor.autonomy?.role==='dj'){
    const poseStartedAt=performance.now();
    ctx.save();ctx.globalAlpha=.25;ctx.fillStyle='#08020f';ctx.beginPath();ctx.ellipse(point.x,point.y+3,24*scaleFactor,8*scaleFactor,0,0,Math.PI*2);ctx.fill();ctx.restore();
    const performancePose=drawDjPerformance(ctx,semanticDjImages,point,state.sceneTime,scaleFactor);
    currentAnimationPoseMs+=performance.now()-poseStartedAt;
    renderState.set(actor.id,{mode:'dj-performance',routineId:null,poseState:performancePose.state,last:performancePose.state});
    return {mode:'dj-performance',poseState:performancePose.state,frame:performancePose.frame};
  }
  const poseStartedAt=performance.now(),animation=poseForActor(actor,state,state.sceneTime,movement);
  currentAnimationPoseMs+=performance.now()-poseStartedAt;
  const look=CUSTOMER_REDESIGN_MISSION?null:partyLifeController.appearanceFor(actor.id,actor.autonomy?.role||(actor.user?'viewer':null));
  const appearanceParts=look?partyAppearancePartsById.get(look.id):null;
  if(look)renderedLookIds.add(look.id);
  if(visual.design){renderedCustomerDesignIds.add(visual.design.id);activeTimingMeasurement?.customerDesignIds.add(visual.design.id);}
  if(animation.mode==='dance'&&animation.routineId){
    renderedDanceIds.add(animation.routineId);
    if(activeTimingMeasurement?.kind==='captured')activeTimingMeasurement.danceRoutineIds.add(animation.routineId);
  }
  if(look&&activeTimingMeasurement?.kind==='captured')activeTimingMeasurement.appearanceIds.add(look.id);
  const flip=movement.direction8>=3&&movement.direction8<=5;
  ctx.save();ctx.globalAlpha=.25;ctx.fillStyle='#08020f';ctx.beginPath();ctx.ellipse(point.x,point.y+3,(actor.user?27:24)*scaleFactor,8*scaleFactor,0,0,Math.PI*2);ctx.fill();ctx.restore();
  let anchors;
  if(['idle','walk','dance'].includes(animation.mode)&&!animation.transitioning){
    let frame=0;
    if(animation.mode==='walk')frame=Math.floor(movement.phase*WALK_SPRITE_FRAMES)%WALK_SPRITE_FRAMES;
    else if(animation.mode==='dance'){
      const routine=danceById.get(animation.routineId),duration=routine.beats*60/DANCE_BPM;
      const phase=(((state.sceneTime+animation.phaseOffset)%duration)+duration)%duration/duration;
      frame=Math.floor(phase*DANCE_SPRITE_FRAMES)%DANCE_SPRITE_FRAMES;
    }
    const sprite=actorSprite(visual.rigKey,rig,animation.mode,frame,animation.routineId||'');
    ctx.save();ctx.translate(point.x,point.y);ctx.scale((flip?-1:1)*scaleFactor,scaleFactor);ctx.drawImage(sprite.image,-sprite.anchorX,-sprite.anchorY);ctx.restore();
    if(appearanceParts){
      let costumePose=idlePose();
      if(animation.mode==='walk')costumePose=sampleWalkPose(frame/WALK_SPRITE_FRAMES);
      else if(animation.mode==='dance'){
        const routine=danceById.get(animation.routineId);
        costumePose=sampleDancePose(animation.routineId,frame/DANCE_SPRITE_FRAMES*routine.beats*60/DANCE_BPM,0,DANCE_ROUTINES);
      }
      drawArticulatedRig(ctx,rig,point,costumePose,{flip,scaleFactor,appearanceParts,drawBase:false});
    }
    anchors={neck:{x:point.x+(flip?-sprite.neckOffset.x:sprite.neckOffset.x)*scaleFactor,y:point.y+sprite.neckOffset.y*scaleFactor},foot:{...point}};
  }else anchors=drawArticulatedRig(ctx,rig,point,animation.pose,{flip,scaleFactor,appearanceParts});
  if(visual.design||actor.user){
    const attachmentScale=rig.renderHeightPx/rig.height*scaleFactor;
    const designAnchors=visual.design?customerManifest.characters.find(character=>character.id===visual.design.id):null;
    const offsetFromNeck=designAnchors?{
      x:(flip?-1:1)*(designAnchors.portraitCenterPx.x-designAnchors.neckAnchorPx.x)*attachmentScale,
      y:(designAnchors.portraitCenterPx.y-designAnchors.neckAnchorPx.y)*attachmentScale,
    }:{x:0,y:-16};
    const center={x:anchors.neck.x+offsetFromNeck.x,y:anchors.neck.y+offsetFromNeck.y};
    const radius=CUSTOMER_REDESIGN_MISSION?customerManifest.profileHeadRadiusPx:18;
    const guidesEnabled=CUSTOMER_RUNTIME_QUALITY_MISSION&&portraitAttachmentGuides.checked;
    drawCircularPortrait(ctx,visual.portrait,fallback,center,radius,1,guidesEnabled);
    renderedPortraitAttachments.set(actor.id,{kind:visual.design?(actor.user&&actor.avatarRef===VIEWER.avatarRef?'viewer-profile':'synthetic-customer'):'viewer-profile',
      neck:{x:Number(anchors.neck.x.toFixed(3)),y:Number(anchors.neck.y.toFixed(3))},
      center:{x:Number(center.x.toFixed(3)),y:Number(center.y.toFixed(3))},
      foot:{x:Number(point.x.toFixed(3)),y:Number(point.y.toFixed(3))},offsetFromNeck:{x:Number(offsetFromNeck.x.toFixed(3)),y:Number(offsetFromNeck.y.toFixed(3))},radiusPx:radius,
      designId:visual.design?.id||null,sourceFaceCutout:Boolean(visual.design),debugGuidesEnabled:guidesEnabled});
  }else renderedPortraitAttachments.delete(actor.id);
  if(viewerMarker){
    const attachment=renderedPortraitAttachments.get(actor.id);
    const headCenter=attachment?.center||{x:point.x,y:point.y-34};
    const nameplate=drawViewerNameplate(ctx,canvas,headCenter,attachment?.radiusPx||18,viewerMarker);
    const giftNameplate=giftCue?drawViewerGiftCue(ctx,canvas,nameplate,giftCue):null;
    const marker={actorId:actor.id,providerUserId:viewerMarker.providerUserId,displayName:viewerMarker.displayName,
      shortId:viewerMarker.shortId,color:viewerMarker.color,world:{...actor.position},identityKey:actor.identityKey,
      footSourcePx:{x:Number(point.x.toFixed(3)),y:Number(point.y.toFixed(3))},
      portraitHeadSourcePx:attachment?{...attachment.center}:null,portraitAttached:Boolean(attachment),
      actionState:actor.action?.state||null,animationMode:renderState.get(actor.id)?.mode||null,
      footScreenPx:viewerMarkerFoot,nameplateScreenPx:nameplate,giftCue:giftCue?{...giftCue,footScreenPx:giftFoot,nameplateScreenPx:giftNameplate}:null};
    renderedViewerMarkers.set(actor.id,marker);
    if(giftCue)renderedViewerGiftCues.set(actor.id,marker.giftCue);
  }
  if(config.guardActorIds.includes(actor.id)){
    ctx.save();ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#1a0b24';ctx.strokeText('SECURITY',point.x,point.y-128);ctx.fillStyle='#ffd76b';ctx.fillText('SECURITY',point.x,point.y-128);ctx.restore();
  }
  return {mode:animation.mode,routineId:animation.routineId,clipEpoch:animation.clipEpoch,walkFrame:movement.moving?Math.floor(movement.phase*WALK_CYCLE.length)%WALK_CYCLE.length:null,direction8:movement.direction8,worldDistance:movement.distance};
}

function drawSlidingDoor(state,alreadyScaled=false){
  const door=config.entranceDoor;
  const fraction=state.entranceDoor?.openFraction||0;
  const projectedDoor=project(door.center.x,door.center.y);
  const centerX=projectedDoor.x,peakY=1263,baseY=projectedDoor.y,leftEdge=centerX-door.span*47/(2*refScale.x),rightEdge=centerX+door.span*47/(2*refScale.x);
  const slidePx=door.slideDistance*47/refScale.x*fraction;
  ctx.save();if(!alreadyScaled)ctx.scale(refScale.x,refScale.y);
  const drawLeaf=(side)=>{
    const left=side<0?leftEdge:centerX,right=side<0?centerX:rightEdge;
    ctx.save();ctx.translate(side*slidePx,0);
    ctx.beginPath();
    if(side<0){ctx.moveTo(left,baseY);ctx.lineTo(left,1315);ctx.bezierCurveTo(left+9,1286,centerX-22,1267,centerX,peakY);ctx.lineTo(centerX,baseY);}
    else{ctx.moveTo(centerX,peakY);ctx.bezierCurveTo(centerX+22,1267,right-9,1286,right,1315);ctx.lineTo(right,baseY);}
    ctx.closePath();
    const gradient=ctx.createLinearGradient(left,0,right,0);gradient.addColorStop(0,'#5b1478');gradient.addColorStop(.45,'#a317b0');gradient.addColorStop(1,'#411158');
    ctx.shadowColor='#f435ff';ctx.shadowBlur=12;ctx.fillStyle=gradient;ctx.fill();ctx.shadowBlur=0;
    ctx.lineWidth=3;ctx.strokeStyle='#ffd54c';ctx.stroke();
    ctx.beginPath();
    if(side<0){ctx.moveTo(left+8,baseY-13);ctx.lineTo(left+8,1318);ctx.bezierCurveTo(left+17,1290,centerX-31,1277,centerX-5,1270);}
    else{ctx.moveTo(centerX+5,1270);ctx.bezierCurveTo(centerX+31,1277,right-17,1290,right-8,1318);ctx.lineTo(right-8,baseY-13);}
    ctx.lineTo(side<0?centerX-5:centerX+5,baseY-13);ctx.closePath();
    ctx.lineWidth=2;ctx.strokeStyle='#ffdb4a';ctx.stroke();
    ctx.beginPath();ctx.moveTo(side<0?left+12:centerX+12,1363);ctx.lineTo(side<0?centerX-12:right-12,1363);ctx.strokeStyle='#ff5be9';ctx.lineWidth=2;ctx.stroke();
    ctx.restore();
  };
  drawLeaf(-1);drawLeaf(1);
  if(fraction<.35){ctx.save();ctx.globalAlpha=.72*(1-fraction/.35);ctx.strokeStyle='#fff080';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(centerX,1280);ctx.lineTo(centerX,1425);ctx.stroke();ctx.restore();}
  ctx.restore();
}

function drawStandingTable(table){
  const point=project(table.world.x,table.world.y);const image=tableImages[table.variant];
  const scale=table.renderHeight/image.height;const footX=image.width*.5;const footY=image.height;
  ctx.drawImage(image,point.x-footX*scale,point.y-footY*scale,image.width*scale,image.height*scale);
}
function drawArchitectureOcclusion(vertices){
  const image=environment.get('architecture').image;
  ctx.save();ctx.beginPath();ctx.moveTo(vertices[0][0],vertices[0][1]);
  for(let index=1;index<vertices.length;index+=1)ctx.lineTo(vertices[index][0],vertices[index][1]);
  ctx.closePath();ctx.clip();ctx.drawImage(image,0,0);ctx.restore();
}
function drawBalconyRailOccluder(surface){
  drawBalconyForegroundRails(ctx,[surface]);
}
function drawIntegratedBalconyRailOccluder(surface){
  drawIntegratedBalconyRail(ctx,integratedBalconyRailAtlas,surface);
}
function drawEastLowerRailOccluder(){
  drawEastLowerFrontRail(ctx,eastLowerFrontRailArtwork);
}
function drawEastLowerRailOccluder08(){
  drawEastLowerFrontRail08(ctx,semanticLayerAssets.eastLowerFrontRail);
}
function drawEastLowerBaselineRail08(){
  drawEastLowerFrontRail(ctx,semanticLayerAssets.baselineFrontRail);
}
function drawEastLowerAuthoredRail09(){
  drawEastLowerAuthoredRail(ctx,authoredEastLowerAssets.rail);
}
function drawDjBoothFront(){
  // Reuse the exact transparent source pixels of the integrated console face.
  // The shape clip gives the physical DJ correct counter-front occlusion.
  drawArchitectureOcclusion([[365,480],[657,480],[657,628],[365,628]]);
}
function interpolatedPosition(actor,alpha){
  const previous=previousSimPositions.get(actor.id),current=currentSimPositions.get(actor.id)||actor.position;
  if(!previous||!current)return actor.position;
  return {x:previous.x+(current.x-previous.x)*alpha,y:previous.y+(current.y-previous.y)*alpha};
}
function drawDepthComposition(state,alpha,camera){
  renderedViewerMarkers.clear();
  renderedViewerGiftCues.clear();
  const actors=state.characters.filter(character=>character.autonomy||character.user);
  const items=[],actorVisibility=[];
  const barFoot={x:bar.render.originScreenPx[0]+600*bar.render.sourceScale[0],y:bar.render.originScreenPx[1]+600*bar.render.sourceScale[1]};
  items.push({kind:'bar-service-role',depth:barFoot.y/refScale.y,actorId:-1,draw:()=>drawBarService(state,barFoot,camera)});
  if(SEMANTIC_LAYER_DJ_PROOF_MISSION&&semanticCompositionEnabled){
    items.push({kind:'dj-mixer-equipment',depth:SEMANTIC_PROOF_08.dj.boothDepth.mixer,actorId:-8,
      draw:()=>drawDjMixerDeck(ctx,semanticLayerAssets.djMixerDeck)});
    items.push({kind:'dj-console-front',depth:SEMANTIC_PROOF_08.dj.boothDepth.front,actorId:-5,
      draw:()=>drawDjConsoleFront(ctx,semanticLayerAssets.djConsoleFront)});
  }else items.push({kind:'dj-booth-front-occluder',depth:628,actorId:-5,draw:drawDjBoothFront});
  const renderSurfaces=!BALCONY_GUESTS_ENABLED?[]:BALCONY_AUTHORED_ART_MISSION
    ?BALCONY_SUPPORT_SURFACES.filter(surface=>!authoredArtCompositionEnabled||surface.id!=='east-lower-balcony')
    :SEMANTIC_LAYER_DJ_PROOF_MISSION?SEMANTIC_RENDER_SURFACES:BALCONY_RENDER_SURFACES;
  if(BALCONY_AUTHORED_ART_MISSION&&authoredArtCompositionEnabled){
    items.push({kind:'east-lower-authored-single-rail',depth:eastLowerAuthoredRailDepth(),actorId:-6,draw:drawEastLowerAuthoredRail09});
  }
  for(const surface of renderSurfaces){
    const depth=balconyFrontRailDepth(surface);
    const eastLowerPrototypeRail=BALCONY_REAL_DECK_PROOF_MISSION&&eastLowerPrototypeEnabled&&surface.id==='east-lower-balcony';
    const drawRail=SEMANTIC_LAYER_DJ_PROOF_MISSION&&semanticCompositionEnabled&&surface.id==='east-lower-balcony'?drawEastLowerRailOccluder08
      :SEMANTIC_LAYER_DJ_PROOF_MISSION&&surface.id==='east-lower-balcony'?drawEastLowerBaselineRail08
      :eastLowerPrototypeRail?drawEastLowerRailOccluder
      :BALCONY_ART_BASE_MISSION&&integratedBalconyCompositionEnabled?drawIntegratedBalconyRailOccluder:drawBalconyRailOccluder;
    items.push({kind:`${surface.id}-front-rail`,depth,actorId:-6,draw:()=>drawRail(surface)});
  }
  const doorDepth=project(config.entranceDoor.center.x,config.entranceDoor.center.y).y;
  // This is the approved transparent entrance artwork, placed at the wall's
  // registered ground line. Rear floor actors draw first and are naturally
  // occluded by its opaque wall/arch pixels; actors in front of the threshold
  // still draw over the carpet and the two sliding leaves.
  items.push({kind:'entrance-foreground-occluder',depth:doorDepth,actorId:-4,
    draw:()=>ctx.drawImage(entranceForegroundLayer,0,0,canvas.width/refScale.x,canvas.height/refScale.y)});
  items.push({kind:'sliding-door',depth:doorDepth,actorId:-3,draw:()=>drawSlidingDoor(state,true)});
  for(const table of CLUB_STANDING_TABLES){const point=project(table.world.x,table.world.y);items.push({kind:`standing-table-${table.variant}`,depth:point.y,draw:()=>drawStandingTable(table)});}
  const transform=ctx.getTransform();
  for(const actor of actors){
    const position=interpolatedPosition(actor,alpha),point=actorScreenFoot(actor,position);
    const rig=actorVisualFor(actor).rig,scaleFactor=actorRenderScale(actor);
    const rigScale=rig.renderHeightPx/rig.height,padding=18,imageWidth=Math.ceil(rig.width*rigScale)+padding*2,imageHeight=Math.ceil(rig.height*rigScale)+padding*2;
    const rawAnchorX=padding+rig.footAnchorPx.x*rigScale,anchorY=(padding+rig.footAnchorPx.y*rigScale)*scaleFactor;
    const halfWidth=Math.max(rawAnchorX,imageWidth-rawAnchorX)*scaleFactor;
    actorVisibility.push({...actorViewportBounds({actorId:actor.id,foot:point,widthPx:halfWidth*2,heightPx:imageHeight*scaleFactor,
      anchorXPx:halfWidth,anchorYPx:anchorY,transform,viewportWidth:canvas.width,viewportHeight:canvas.height}),
      zoneId:actor.autonomy?.zoneId||null,role:actor.autonomy?.role||(actor.user?'viewer':'unknown'),world:{...position}});
    items.push({kind:actor.user?'viewer':'npc',actorId:actor.id,depth:point.y,draw:()=>drawActor(actor,point,state)});
  }
  if(BALCONY_AUTHORED_ART_MISSION&&document.querySelector('#balcony-debug-toggle')?.checked
    ||BALCONY_ARCHITECTURE_MISSION&&document.querySelector('#balcony-debug-toggle')?.checked
    ||BALCONY_ART_INTEGRATION_MISSION&&document.querySelector('#balcony-debug-toggle')?.checked
    ||BALCONY_REAL_DECK_PROOF_MISSION&&document.querySelector('#balcony-debug-toggle')?.checked
    ||SEMANTIC_LAYER_DJ_PROOF_MISSION&&document.querySelector('#balcony-debug-toggle')?.checked){
    const debugSurface=SEMANTIC_LAYER_DJ_PROOF_MISSION
      ?SEMANTIC_RENDER_SURFACES.filter(surface=>surface.id==='east-lower-balcony')
      :BALCONY_REAL_DECK_PROOF_MISSION?BALCONY_RENDER_SURFACES.filter(surface=>surface.id==='east-lower-balcony'):BALCONY_SUPPORT_SURFACES;
    const debugActorSet=BALCONY_AUTHORED_ART_MISSION||BALCONY_REAL_DECK_PROOF_MISSION||SEMANTIC_LAYER_DJ_PROOF_MISSION
      ?actors.filter(actor=>actor.autonomy?.zoneId==='east-lower-balcony'):actors;
    items.push({kind:'balcony-debug-overlay',actorId:-99,depth:Number.POSITIVE_INFINITY,
      draw:()=>BALCONY_AUTHORED_ART_MISSION&&authoredArtCompositionEnabled
        ?drawEastLowerAuthoredDebug(ctx,debugActorSet,actorScreenFoot)
        :drawBalconyGeometryDebug(ctx,debugSurface,debugActorSet,actorScreenFoot)});
  }
  items.sort((a,b)=>a.depth-b.depth||(a.actorId??-1)-(b.actorId??-1));
  let drawActorCalls=0;
  for(const item of items){if(item.kind==='viewer'||item.kind==='npc')drawActorCalls+=1;item.draw();}
  return {actors,items,actorVisibility,drawActorCalls,transform,viewerMarkers:[...renderedViewerMarkers.values()],
    viewerGiftCues:[...renderedViewerGiftCues.values()],
    actorDrawOrder:items.filter(item=>item.kind==='viewer'||item.kind==='npc').map(item=>item.actorId),
    depthOrder:items.map(item=>item.kind==='viewer'||item.kind==='npc'?`actor:${item.actorId}`:`layer:${item.kind}`)};
}

function drawBarService(state,foot,camera){
  const rig=npcRigs.get(4);if(!rig)return;
  const reach=Math.sin(state.sceneTime*2.5);
  const pose={torso:-.025,leftArm:-.42,rightArm:-.72+reach*.14,leftLeg:0,rightLeg:0,leftKnee:0,rightKnee:0,bounce:Math.sin(state.sceneTime*1.4)*.006};
  ctx.save();ctx.setTransform(1,0,0,1,0,0);applyCameraTransform(ctx,camera,canvas.width,canvas.height);
  drawArticulatedRig(ctx,rig,foot,pose,{scaleFactor:1});
  const glassX=foot.x+22+reach*8,glassY=foot.y-54;
  ctx.save();ctx.shadowColor='#ffca48';ctx.shadowBlur=9;ctx.lineWidth=2;ctx.strokeStyle='#ffe37a';ctx.fillStyle='rgba(245,53,240,.68)';
  ctx.beginPath();ctx.moveTo(glassX-6,glassY-10);ctx.lineTo(glassX+6,glassY-10);ctx.lineTo(glassX+4,glassY+5);ctx.quadraticCurveTo(glassX,glassY+9,glassX-4,glassY+5);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  // Repaint only the registered source pixels that form the front fascia.
  const [originX,originY]=bar.render.originScreenPx,[scaleX,scaleY]=bar.render.sourceScale;
  ctx.beginPath();ctx.moveTo(originX+100*scaleX,originY+340*scaleY);ctx.lineTo(originX+barStanding.width*scaleX,originY+810*scaleY);
  ctx.lineTo(originX+barStanding.width*scaleX,originY+barStanding.height*scaleY);ctx.lineTo(originX+100*scaleX,originY+590*scaleY);ctx.closePath();ctx.clip();
  drawRegistered(ctx,barStanding,bar.render.originScreenPx,bar.render.sourceScale);
  ctx.restore();
}

function createCachedLayer(draw){
  const layer=document.createElement('canvas');layer.width=canvas.width;layer.height=canvas.height;
  const layerContext=layer.getContext('2d',{alpha:true});draw(layerContext);return layer;
}
function buildStaticBaseLayer(){
  return createCachedLayer(target=>{
    drawReferenceLayer('floor',target);
    if(BALCONY_AUTHORED_ART_MISSION){
      drawReferenceLayer('architecture',target);
      const surfaces=authoredArtCompositionEnabled?BALCONY_SUPPORT_SURFACES.filter(surface=>surface.id!=='east-lower-balcony'):BALCONY_SUPPORT_SURFACES;
      drawBalconyDeckSurfaces(target,surfaces,{scaleX:refScale.x,scaleY:refScale.y});
      if(authoredArtCompositionEnabled)drawEastLowerAuthoredStatic(target,authoredEastLowerAssets,{scaleX:refScale.x,scaleY:refScale.y});
    }else if(SEMANTIC_LAYER_DJ_PROOF_MISSION&&semanticCompositionEnabled){
      drawReferenceLayer('architecture',target);
      drawSemanticLayerAndDjBase(target,semanticLayerAssets,{scaleX:refScale.x,scaleY:refScale.y});
    }else if(SEMANTIC_LAYER_DJ_PROOF_MISSION){
      drawReferenceLayer('architecture',target);
      drawBalconyDeckSurfaces(target,BALCONY_SUPPORT_SURFACES,{scaleX:refScale.x,scaleY:refScale.y});
    }else if(BALCONY_ART_BASE_MISSION&&integratedBalconyCompositionEnabled){
      drawIntegratedBalconyArchitecture(target,integratedBalconyArchitecture,{scaleX:refScale.x,scaleY:refScale.y});
    }else{
      drawReferenceLayer('architecture',target);
      // The recovered empty architecture already contains the six static
      // balcony tiers. Do not add the rejected runtime deck/rail overlays.
    }
    drawReferenceLayer('vegetation',target);
    if(SEMANTIC_LAYER_DJ_PROOF_MISSION&&!semanticCompositionEnabled){
      drawEastLowerDeck(target,semanticLayerAssets.baselineDeck,{scaleX:refScale.x,scaleY:refScale.y});
    }
    if(BALCONY_REAL_DECK_PROOF_MISSION&&eastLowerPrototypeEnabled){
      drawEastLowerDeck(target,eastLowerDeckArtwork,{scaleX:refScale.x,scaleY:refScale.y});
    }
  });
}
let staticBaseLayer=buildStaticBaseLayer();
document.querySelector('#balcony-art-integrated-toggle')?.addEventListener('change',event=>{
  if(!BALCONY_ART_INTEGRATION_MISSION)return;
  integratedBalconyCompositionEnabled=Boolean(event.currentTarget.checked);
  staticBaseLayer=buildStaticBaseLayer();
  evidenceStatus.textContent=`Balcony composition: ${integratedBalconyCompositionEnabled?'integrated source art':'05 overlay baseline'}; simulation state unchanged.`;
});
document.querySelector('#east-lower-prototype-toggle')?.addEventListener('change',event=>{
  if(!BALCONY_REAL_DECK_PROOF_MISSION)return;
  eastLowerPrototypeEnabled=Boolean(event.currentTarget.checked);
  staticBaseLayer=buildStaticBaseLayer();
  evidenceStatus.textContent=`East Lower art prototype ${eastLowerPrototypeEnabled?'ON':'OFF'} · registered Director anchors unchanged.`;
});
document.querySelector('#semantic-composition-toggle')?.addEventListener('change',event=>{
  if(!SEMANTIC_LAYER_DJ_PROOF_MISSION)return;
  semanticCompositionEnabled=Boolean(event.currentTarget.checked);
  staticBaseLayer=buildStaticBaseLayer();
  evidenceStatus.textContent=`Semantic composition ${semanticCompositionEnabled?'ON':'OFF · 04F-07 baseline'}; World Director state and actor positions unchanged.`;
});
document.querySelector('#east-lower-authored-toggle')?.addEventListener('change',event=>{
  if(!BALCONY_AUTHORED_ART_MISSION)return;
  authoredArtCompositionEnabled=Boolean(event.currentTarget.checked);
  staticBaseLayer=buildStaticBaseLayer();
  evidenceStatus.textContent=`East Lower authored art ${authoredArtCompositionEnabled?'ON':'OFF · flattened baseline'} · Director anchors and simulation unchanged.`;
});
const staticForegroundLayer=createCachedLayer(target=>{
  drawRegistered(target,barStanding,bar.render.originScreenPx,bar.render.sourceScale);
});
const entranceForegroundLayer=createCachedLayer(target=>drawReferenceLayer('entrance',target));

function drawSpotlight(state){
  if(state.current?.source!=='gift'||state.sceneTime>=state.current.endsAt)return;
  for(const id of state.current.actors||[]){const actor=state.characters.find(item=>item.id===id);if(!actor)continue;const p=actorScreenFoot(actor);
    const radius=42+Math.sin(state.sceneTime*8+id)*5;ctx.save();ctx.globalAlpha=.18+.08*Math.sin(state.sceneTime*7+id);
    const light=ctx.createRadialGradient(p.x,p.y,1,p.x,p.y,radius*2);light.addColorStop(0,'rgba(255,226,87,.7)');light.addColorStop(.45,'rgba(236,44,226,.26)');light.addColorStop(1,'rgba(236,44,226,0)');
    ctx.fillStyle=light;ctx.beginPath();ctx.arc(p.x,p.y,radius*2,0,Math.PI*2);ctx.fill();ctx.restore();
  }
}
function drawOverlay(state,actors){
  ctx.save();const top=ctx.createLinearGradient(0,0,0,230);top.addColorStop(0,'rgba(12,5,25,.9)');top.addColorStop(1,'rgba(12,5,25,0)');ctx.fillStyle=top;ctx.fillRect(0,0,canvas.width,240);
  ctx.fillStyle='#fff';ctx.font='bold 31px system-ui';ctx.fillText('NO CHILL CLUB',34,52);
  const npcCount=actors.filter(actor=>actor.autonomy).length,viewerCount=actors.filter(actor=>actor.user).length;
  ctx.font='bold 18px system-ui';ctx.fillStyle='#ff5488';ctx.fillText('● DEMO SIMULATION',35,89);ctx.fillStyle='#f1dcff';ctx.fillText(`● ${viewerCount} MOCK VIEWER`,275,89);ctx.fillStyle='#ffe34d';ctx.fillText(`● ${npcCount} NPC INSTANCES`,490,89);
  ctx.font='bold 13px system-ui';ctx.fillStyle='#ffd66d';ctx.fillText(`PHYSICAL ACTORS ${actors.length}/${TARGET_PHYSICAL_COUNT} · NO LIVE CONNECTION`,35,119);
  const balconyCount=actors.filter(actor=>actor.autonomy?.role==='balcony-guest').length;
  ctx.font='bold 11px system-ui';ctx.fillStyle='#d5b6e6';ctx.fillText(`DJ PERFORMER · ${balconyCount} DIRECTOR BALCONY ACTORS · ${CLUB_STANDING_TABLES.length} STANDING TABLES`,35,140);
  ctx.restore();
  const viewer=viewerActor();
  const viewerSummary=actors.filter(actor=>actor.user).map(actor=>`${actor.user} #${actor.id+1} (${actor.position.x.toFixed(1)},${actor.position.y.toFixed(1)})`).join(' / ');
  const barState=state.bar.occupantId===null?'บาร์ว่าง':`บาร์มีผู้ใช้ · ตัวละคร ${state.bar.occupantId}`;
  const entranceReady=entranceAvailableForJoin(state);
  const viewerEntered=viewerControlsEnabled(viewer);
  document.querySelector('#join').disabled=(!entranceReady&&!viewer)||Boolean(viewer&&!viewerEntered);
  document.querySelector('#mobile-join').disabled=(!entranceReady&&!viewer)||Boolean(viewer&&!viewerEntered);
  document.querySelector('#exit').disabled=!viewerEntered;
  document.querySelector('#mobile-exit').disabled=!viewerEntered;
  for(const selector of ['#bar','#dance','#gift-solo','#gift-party','#gift-chaos'])document.querySelector(selector).disabled=!viewerEntered;
  document.querySelector('#mobile-bar').disabled=!viewerEntered;
  document.querySelector('#mobile-gift').disabled=!viewerEntered;
  const joinState=entranceReady?'ทางเข้าว่าง':`NPC ${director.characters[3].lastEntranceResult?.state||director.characters[3].action?.state||'กำลังเคลียร์'} ทางเข้า`;
  const npcCycleLabel=npcEntranceCycle?.stage==='in'?'กำลังเข้า':npcEntranceCycle?.stage==='out'?'กำลังออก'
    :npcEntranceCycle?.stage==='return'?'กำลังกลับเข้า':npcEntranceCycle?.stage==='blocked'?'เส้นทางประตูติดขัด'
      :npcEntranceCycle?.stage==='completed'?(npcEntranceCycle.exitAfterEntry?'เข้าออกครบแล้ว':'ทางเข้าว่าง'):null;
  const npcCycleStatus=npcCycleLabel?` · NPC 3 ${npcCycleLabel}`:'';
  status.textContent=`${state.state==='running'?'กำลังทำงาน':state.state==='paused'?'พักจำลอง':'หยุดจำลอง'} · ${viewerSummary?`ผู้ชม ${viewerSummary}`:'ผู้ชมจำลอง 0 คน'} · ตัวละครจริง ${actors.length}/${TARGET_PHYSICAL_COUNT} · NPC ${npcCount} คน · ${barState} · ประตู ${state.entranceDoor.state} · ${joinState}${npcCycleStatus}`;
}
function percentile(values,p){if(!values.length)return 0;const sorted=[...values].sort((a,b)=>a-b);return sorted[Math.floor((sorted.length-1)*p)]||0;}
function minimumActorDistance(actors){
  let minimum=Infinity;
  for(let left=0;left<actors.length;left+=1)for(let right=left+1;right<actors.length;right+=1){
    const a=actors[left].position,b=actors[right].position;minimum=Math.min(minimum,Math.hypot(a.x-b.x,a.y-b.y));
  }
  return minimum===Infinity?null:Number(minimum.toFixed(4));
}
function doorGeometryParity(door){
  const fraction=door.openFraction,panels=createSlidingDoorPanels(config.entranceDoor,fraction),center=project(config.entranceDoor.center.x,config.entranceDoor.center.y);
  const rawColliderRanges=panels.map(panel=>{
    const xs=panel.vertices.map(point=>project(point.x,point.y).x);
    return [Math.min(...xs),Math.max(...xs)];
  });
  const halfSpan=config.entranceDoor.span*47/2,slide=config.entranceDoor.slideDistance*47*fraction;
  const visualRanges=[[center.x-halfSpan-slide,center.x-slide],[center.x+slide,center.x+halfSpan+slide]];
  const maximumEdgeError=Math.max(...rawColliderRanges.flatMap((range,index)=>range.map((value,edge)=>Math.abs(value-visualRanges[index][edge]))));
  return {state:door.state,openFraction:fraction,visualPanelCount:2,colliderPanelCount:panels.length,
    visualRangesPx:visualRanges.map(range=>range.map(value=>Number(value.toFixed(4)))),colliderRangesPx:rawColliderRanges.map(range=>range.map(value=>Number(value.toFixed(4)))),
    maximumEdgeErrorPx:Number(maximumEdgeError.toFixed(6)),panelsMatch:panels.length===2&&maximumEdgeError<1e-5};
}
function guardStationReport(state){
  const doorDepth=project(config.entranceDoor.center.x,config.entranceDoor.center.y).y;
  return config.guardActorIds.map(id=>{
    const actor=state.characters.find(item=>item.id===id),station=config.actors.find(item=>item.id===id)?.start;
    const screen=actor?project(actor.position.x,actor.position.y):null;
    const distance=actor&&station?Math.hypot(actor.position.x-station.x,actor.position.y-station.y):null;
    return {id,station:{...station},world:actor?{...actor.position}:null,stationDrift:Number((distance??Infinity).toFixed(4)),
      atStation:distance!==null&&distance<=0.05,autonomyState:actor?.autonomy?.state||null,screenFoot:screen,
      depthInFrontOfDoor:screen?screen.y>doorDepth:false,
      grounded:actor&&config.groundSupportAt(actor.position,config.worldPhysics.actorRadius)!==null
        &&sweptCircleClear(world,actor.position,actor.position,config.worldPhysics.actorRadius),
      clearOfVisiblePanelCollider:actor?sweptCircleClearAgainstSolids(actor.position,actor.position,config.worldPhysics.actorRadius,
        createSlidingDoorPanels(config.entranceDoor,state.entranceDoor.openFraction)):false};
  });
}
function validateRuntimeCollision(state){
  const actors=state.characters.filter(actor=>actor.autonomy||actor.user);
  const panels=createSlidingDoorPanels(config.entranceDoor,state.entranceDoor.openFraction);
  for(const actor of actors){
    const from=previousSimPositions.get(actor.id),to=currentSimPositions.get(actor.id);
    if(!from||!to)continue;
    groundingChecks+=1;
    const radius=actor.user?config.worldPhysics.viewerRadius:config.worldPhysics.actorRadius;
    const supported=config.groundSupportSweepClear(from,to,radius);
    const groundClear=supported&&sweptCircleClear(world,from,to,radius),doorClear=sweptCircleClearAgainstSolids(from,to,radius,panels);
    if(!supported)groundSupportViolations+=1;
    if(!groundClear||!doorClear){
      collisionViolationCount+=1;groundingViolations+=1;
      if(runtimeCollisionFailures.length<50)runtimeCollisionFailures.push({sceneTime:Number(state.sceneTime.toFixed(3)),actorId:actor.id,
        from:{...from},to:{...to},radius,supported,groundClear,doorClear,
        supportFrom:config.groundSupportAt(from,radius)?.surfaceId||null,supportTo:config.groundSupportAt(to,radius)?.surfaceId||null,
        doorState:state.entranceDoor?.state||null,openFraction:state.entranceDoor?.openFraction??null});
    }
  }
  collisionSampleCount+=1;
  let overlappingPairs=0;
  for(let left=0;left<actors.length;left+=1)for(let right=left+1;right<actors.length;right+=1){
    const a=actors[left].position,b=actors[right].position;
    if(Math.hypot(a.x-b.x,a.y-b.y)<config.minimumSpacing-1e-5)overlappingPairs+=1;
  }
  expectedActorOverlapPairSamples+=overlappingPairs;
  if(overlappingPairs>0)actorOverlapSampleFrames+=1;
}

function stationaryCategory(actor,movement,state){
  if(movement?.moving)return 'walking';
  const action=actor.action?.state;
  if(['requested','navigating','waiting','interacting'].includes(action))return `smart-object-${actor.action?.objectId||'unknown'}-${action}`;
  if(config.guardActorIds.includes(actor.id)||actor.autonomy?.state==='guarding')return 'stationary-guard';
  if(actor.user&&state.current?.source==='gift'&&(state.current.actors||[]).includes(actor.id))return 'viewer-spotlight';
  return ({dancing:'dancing-in-place',socializing:'standing-conversation',watching:'watching-dj',reacting:'spontaneous-reaction',idle:'idle-or-cooldown'})[actor.autonomy?.state]
    ||(actor.user?'viewer-idle':'stationary-unknown');
}

function recordSamples(state,actors){
  const projected=actors.map(actor=>{
    const movement=actorMotion.get(actor.id);
    const animation=renderState.get(actor.id);
    const visual=actorVisualFor(actor),rig=visual.rig;
    const foot=actorScreenFoot(actor),scaleFactor=actorRenderScale(actor),assetId=visual.design?`${visual.design.id}-body`:
      actor.user?'viewer-body-atlas':`npc-${String(((actor.id-1)%npcManifest.characters.length)+1).padStart(2,'0')}-idle`;
    const frameHeight=(rig?.renderHeightPx||100)*scaleFactor,frameWidth=rig?frameHeight*rig.width/rig.height:50;
    const spriteFrameBoundsPx={left:foot.x-frameWidth/2,top:foot.y-frameHeight,right:foot.x+frameWidth/2,bottom:foot.y};
    const characterBaseId=visual.design?`customer-${visual.design.id}`:actor.user?'viewer':`npc-${((actor.id-1)%npcManifest.characters.length)+1}`;
    const appearance=CUSTOMER_REDESIGN_MISSION?visual.design:partyLifeController.appearanceFor(actor.id,actor.autonomy?.role||(actor.user?'viewer':null));
    const panels=createSlidingDoorPanels(config.entranceDoor,state.entranceDoor.openFraction);
    const radius=actor.user?config.worldPhysics.viewerRadius:config.worldPhysics.actorRadius;
    const support=config.groundSupportAt(actor.position,radius);
    const grounded=support!==null&&sweptCircleClear(world,actor.position,actor.position,radius);
    const clearOfDoor=sweptCircleClearAgainstSolids(actor.position,actor.position,radius,panels);
    const stationRegistration=actor.autonomy?.role==='balcony-guest'?directorActorConfigById.get(actor.id):null;
    const authoredEastLower=BALCONY_AUTHORED_ART_MISSION&&authoredArtCompositionEnabled&&actor.autonomy?.zoneId==='east-lower-balcony';
    const balconySurface=stationRegistration?BALCONY_SUPPORT_SURFACES.find(surface=>surface.id===actor.autonomy.zoneId):null;
    const frontRailY=authoredEastLower?eastLowerAuthoredFrontRailY(actor.position):balconySurface?balconyFrontRailY(balconySurface,foot.x):null;
    const usableDeck=authoredEastLower?(eastLowerAuthoredPointInDeck(foot,.06)?{surfaceId:'east-lower-balcony'}:null):balconySurface?balconyUsableAt(foot):null;
    const sample={wallTimeMs:Number(performance.now().toFixed(1)),id:actor.id,identity:actor.user?'viewer':'npc',assetId,characterBaseId,appearanceId:appearance?.id||null,
      customerDesignId:visual.design?.id||null,portraitKind:visual.design?(actor.user&&actor.avatarRef===VIEWER.avatarRef?'viewer-profile':'synthetic-customer'):(actor.user?'viewer-profile':null),avatarRef:actor.avatarRef||null,role:actor.autonomy?.role||'viewer',zoneId:actor.autonomy?.zoneId||null,
    groupId:actor.autonomy?.groupId||null,positionZoneId:config.zoneAtWorldPoint(actor.position),world:{...actor.position},screenFootPx:foot,
      fixedPosition:Boolean(actor.autonomy?.fixedPosition),assignedAnchorWorld:stationRegistration?{...stationRegistration.start}:null,
      anchorDeltaWorld:stationRegistration?{x:Number((actor.position.x-stationRegistration.start.x).toFixed(6)),y:Number((actor.position.y-stationRegistration.start.y).toFixed(6))}:null,
      frontRailY:Number.isFinite(frontRailY)?Number(frontRailY.toFixed(3)):null,
      railClearancePx:Number.isFinite(frontRailY)?Number((frontRailY-foot.y).toFixed(3)):null,
      usableDeckSurfaceId:usableDeck?.surfaceId||null,
      deckAnchorValid:Boolean(balconySurface&&usableDeck?.surfaceId===balconySurface.id),
      renderScale:actorRenderScale(actor),
      grounded,supportSurfaceId:support?.surfaceId||null,elevation:support?.elevation??null,clearOfDoor,
      state:actor.autonomy?.state||actor.action?.state||'idle',actionState:actor.action?.state||null,actionObjectId:actor.action?.objectId||null,
      moving:Boolean(movement?.moving),motionCategory:stationaryCategory(actor,movement,state),spriteFrameBoundsPx,
      headAttachment:renderedPortraitAttachments.get(actor.id)||null,
      activityId:actor.autonomy?.activityId||null,activityKind:actor.autonomy?.activityKind||null,blockedFor:actor.autonomy?.blockedFor||0,
      animationMode:animation?.mode||'idle',animationPoseId:animation?.poseState||null,walkPhase:movement?.phase??0,
      walkFrame:movement?.moving?Math.floor(movement.phase*WALK_CYCLE.length)%WALK_CYCLE.length:null,direction8:movement?.direction8??null,
      worldDistance:movement?.distance??0,routineId:animation?.mode==='dance'?animation.routineId||danceSelection(actor.id,state.sceneTime,actor.id*.39,DANCE_ROUTINES).routine.id:null};
    return sample;
  });
  let closeActorPairs=0;
  let spriteFrameOverlapPairs=0;
  let nearbyVisualClonePairs=0;
  for(let left=0;left<actors.length;left+=1)for(let right=left+1;right<actors.length;right+=1){
    const distance=Math.hypot(actors[left].position.x-actors[right].position.x,actors[left].position.y-actors[right].position.y);
    if(distance<1)closeActorPairs+=1;
    if(distance<.7&&projected[left].appearanceId&&projected[left].appearanceId===projected[right].appearanceId
      &&projected[left].characterBaseId===projected[right].characterBaseId)nearbyVisualClonePairs+=1;
    const a=projected[left].spriteFrameBoundsPx,b=projected[right].spriteFrameBoundsPx;
    if(a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom)spriteFrameOverlapPairs+=1;
  }
  nearbyVisualClonePairSamples+=1;nearbyVisualClonePairTotal+=nearbyVisualClonePairs;nearbyVisualClonePairPeak=Math.max(nearbyVisualClonePairPeak,nearbyVisualClonePairs);
  congestionPairSamples+=1;congestionPairTotal+=closeActorPairs;peakCloseActorPairs=Math.max(peakCloseActorPairs,closeActorPairs);
  const previousSample=motionTrace.at(-1),previousActors=previousSample?.directorEpoch===state.epoch?previousSample.actors:[];
  const detected=detectCounterflowPasses(previousActors,projected,{maxPassingDistance:1.15});
  const currentPairs=new Set();
  for(const pass of detected){
    const key=[...pass.actorIds].sort((a,b)=>a-b).join(':');currentPairs.add(key);
    if(!activeCounterflowPairs.has(key)){
      crossingPasses+=1;
      const event={sceneTime:Number(state.sceneTime.toFixed(2)),...pass};
      counterflowEvents.push(event);
      if(activeTimingMeasurement?.kind==='captured')activeTimingMeasurement.counterflowEvents.push(event);
      if(counterflowEvents.length>500)counterflowEvents.shift();
    }
  }
  activeCounterflowPairs.clear();for(const key of currentPairs)activeCounterflowPairs.add(key);
  const previous=new Map(actors.map(actor=>[actor.id,actor.autonomy?.state||actor.action?.state||'idle']));
  for(const actor of actors){const old=previousActorState.get(actor.id);const now=actor.autonomy?.state||actor.action?.state||'idle';if(actor.autonomy?.state==='dancing')dancingNpcIds.add(actor.id);if(old&&old!==now){stateTransitionCounts.set(actor.id,(stateTransitionCounts.get(actor.id)||0)+1);const transition={time:Number(state.sceneTime.toFixed(2)),actorId:actor.id,from:old,to:now,role:actor.autonomy?.role||'viewer',zoneId:actor.autonomy?.zoneId||null,groupId:actor.autonomy?.groupId||null,activityId:actor.autonomy?.activityId||null,world:{...actor.position},action:actor.action?.state||null};transitions.push(transition);if(activeTimingMeasurement?.kind==='captured')activeTimingMeasurement.transitions.push(transition);}previousActorState.set(actor.id,now);}
  const traceSample={sceneTime:Number(state.sceneTime.toFixed(2)),directorEpoch:state.epoch,zeroViewers:!actors.some(actor=>actor.user),actorCount:actors.length,actors:projected,
    presentation:presentationController.snapshot(),
    partyLife:{nearbyVisualClonePairs,renderedAppearanceIds:[...renderedLookIds],renderedDanceRoutineIds:[...renderedDanceIds]},
    closeActorPairsWithinOneWorldUnit:closeActorPairs,
    settledExactCoordinateGroups:exactSettledGroups(projected),spriteFrameOverlapPairsApprox:spriteFrameOverlapPairs,
    barOccupantId:state.bar.occupantId,entranceDoor:{...doorGeometryParity(state.entranceDoor),occupantId:state.entranceDoor.occupantId,reservedBy:state.entranceDoor.reservedBy},
    guardStations:guardStationReport(state),crossingPasses,nearCounterflowPassesThisSample:detected.length,
    blockedRouteActors:actors.filter(actor=>(actor.autonomy?.blockedFor||0)>=1.5).map(actor=>({id:actor.id,blockedFor:actor.autonomy.blockedFor||0}))};
  motionTrace.push(traceSample);
  if(activeTimingMeasurement?.kind==='captured')activeTimingMeasurement.motionTrace.push(traceSample);
  if(motionTrace.length>1200)motionTrace.shift();if(transitions.length>5000)transitions.shift();
}
const previousActorState=new Map();

function exactSettledGroups(projected){
  const groups=new Map();
  for(const actor of projected){
    if(actor.moving||['requested','navigating','waiting','interacting'].includes(actor.actionState))continue;
    const x=Math.round(actor.world.x*1000)/1000,y=Math.round(actor.world.y*1000)/1000,key=`${x.toFixed(3)},${y.toFixed(3)}`;
    if(!groups.has(key))groups.set(key,{key,position:{x,y},members:[]});
    groups.get(key).members.push({id:actor.id,identity:actor.identity,state:actor.state,motionCategory:actor.motionCategory,
      activityId:actor.activityId,activityKind:actor.activityKind,actionObjectId:actor.actionObjectId,zoneId:actor.zoneId,groupId:actor.groupId});
  }
  return [...groups.values()].filter(group=>group.members.length>1);
}

function summarizeSettledOccupancy(samples){
  const dwell=new Map(),categorySamples={},activeKeys=new Set();
  let maximumStackSize=0,longestExactStackSeconds=0,longestFivePlusStackSeconds=0,settledPairSeconds=0,
    overlapActorSeconds=0,overlapSamples=0,peakSpriteFrameOverlapPairsApprox=0,totalSpriteFrameOverlapPairsApprox=0;
  let previousTime=null;
  for(const sample of samples){
    const delta=previousTime===null?0:Math.max(0,Math.min(.25,sample.sceneTime-previousTime));previousTime=sample.sceneTime;
    for(const actor of sample.actors){categorySamples[actor.motionCategory]=(categorySamples[actor.motionCategory]||0)+1;}
    const groups=sample.settledExactCoordinateGroups||[];activeKeys.clear();
    if(groups.length)overlapSamples+=1;
    for(const group of groups){
      const count=group.members.length;activeKeys.add(group.key);maximumStackSize=Math.max(maximumStackSize,count);
      settledPairSeconds+=count*(count-1)/2*delta;overlapActorSeconds+=count*delta;
      const previous=dwell.get(group.key),elapsed=previous&&sample.sceneTime-previous.lastTime<=.25?previous.elapsed+delta:0;
      const next={elapsed,lastTime:sample.sceneTime,actorIds:group.members.map(member=>member.id),position:group.position};dwell.set(group.key,next);
      longestExactStackSeconds=Math.max(longestExactStackSeconds,elapsed);
      if(count>=5)longestFivePlusStackSeconds=Math.max(longestFivePlusStackSeconds,elapsed);
    }
    for(const key of dwell.keys())if(!activeKeys.has(key))dwell.delete(key);
    const pairs=sample.spriteFrameOverlapPairsApprox||0;
    totalSpriteFrameOverlapPairsApprox+=pairs;peakSpriteFrameOverlapPairsApprox=Math.max(peakSpriteFrameOverlapPairsApprox,pairs);
  }
  const sampleSeconds=samples.length>1?Number((samples.at(-1).sceneTime-samples[0].sceneTime).toFixed(3)):0;
  return {sampleSeconds,sampleCount:samples.length,classificationSamples:Object.fromEntries(Object.entries(categorySamples).map(([key,count])=>[key,Number((count*.1).toFixed(2))])),
    exactSettledCoordinate:{maximumStackSize,longestPairStackSeconds:Number(longestExactStackSeconds.toFixed(2)),
      longestFivePlusStackSeconds:Number(longestFivePlusStackSeconds.toFixed(2)),overlapSamples,overlapActorSeconds:Number(overlapActorSeconds.toFixed(2)),
      settledPairSeconds:Number(settledPairSeconds.toFixed(2))},
    renderedSilhouetteProxy:{method:'conservative actor sprite-frame AABB overlap in 941x1672 reference pixels; includes transparent source margins',
      averageOverlappingPairs:Number((samples.length?totalSpriteFrameOverlapPairsApprox/samples.length:0).toFixed(2)),
      peakOverlappingPairs:peakSpriteFrameOverlapPairsApprox}};
}

function advanceNpcEntranceCycle(){
  if(!npcEntranceCycle)return;
  const actorId=npcEntranceCycle.actorId??3;
  const actor=director.characters.find(item=>item.id===actorId);
  if(!actor)return;
  if(!['in','out','return'].includes(npcEntranceCycle.stage)||actor.action?.eventId!==npcEntranceCycle.eventId
    ||actor.lastEntranceResult?.eventId!==npcEntranceCycle.eventId||actor.lastEntranceResult.state!=='completed'||actor.action.state!=='resumed')return;
  if(npcEntranceCycle.stage==='in'&&npcEntranceCycle.exitAfterEntry){
    const outEventId=`mock:postfix:npc-out:${npcEntranceCycle.sequence}`;
    const receipt=director.requestEntrance(actorId,'out',outEventId);
    if(receipt.accepted){npcEntranceCycle={...npcEntranceCycle,stage:'out',eventId:outEventId};eventJournal.unshift(`NPC ${actorId} completed ENTRY · starting EXIT`);eventJournal.length=Math.min(5,eventJournal.length);}
    else{npcEntranceCycle={...npcEntranceCycle,stage:'blocked',reason:receipt.reason};diagnostics.push({type:'npc-entrance-cycle',message:`NPC ${actorId} exit rejected: ${receipt.reason}`});}
  }else if(npcEntranceCycle.stage==='out'&&npcEntranceCycle.returnInside){
    const returnEventId=`mock:postfix:npc-return:${npcEntranceCycle.sequence}`;
    const receipt=director.requestEntrance(actorId,'in',returnEventId);
    if(receipt.accepted){npcEntranceCycle={...npcEntranceCycle,stage:'return',eventId:returnEventId};eventJournal.unshift(`NPC ${actorId} completed EXIT · returning inside`);eventJournal.length=Math.min(5,eventJournal.length);}
    else{npcEntranceCycle={...npcEntranceCycle,stage:'blocked',reason:receipt.reason};diagnostics.push({type:'npc-entrance-cycle',message:`NPC ${actorId} return rejected: ${receipt.reason}`});}
  }else{
    const label=npcEntranceCycle.exitAfterEntry?(npcEntranceCycle.firstDirection==='out'?'EXIT → ENTRY':'ENTRY → EXIT → RETURNED'):'ENTRY · clearing lane';
    eventJournal.unshift(`NPC ${actorId} completed ${label}`);eventJournal.length=Math.min(5,eventJournal.length);
    npcEntranceCycle={...npcEntranceCycle,stage:'completed'};
  }
}

function entranceSensorActorIds(state){
  const layout=config.entranceDoor;
  const nearThreshold=actor=>{
    const radius=actor.user?config.worldPhysics.viewerRadius:config.worldPhysics.actorRadius;
    const difference=actor.position.x-actor.position.y-(layout.center.x-layout.center.y);
    const total=actor.position.x+actor.position.y-(layout.center.x+layout.center.y);
    return Math.abs(difference)<=layout.span/2+radius&&Math.abs(total)<=layout.thickness+radius*2;
  };
  return state.characters.filter(actor=>actor.user||actor.autonomy)
    .filter(actor=>!config.guardActorIds.includes(actor.id))
    .filter(actor=>nearThreshold(actor)||[layout.insideApproach,layout.outsideApproach]
      .some(point=>Math.hypot(actor.position.x-point.x,actor.position.y-point.y)<=layout.triggerRadius))
    .map(actor=>actor.id);
}
function recordDoorProofSample(beforeState,state){
  if(!doorProofRun?.recording||doorProofRun.finished)return;
  const actor=state.characters.find(item=>item.id===doorProofRun.actorId);
  const previousActor=beforeState?.characters.find(item=>item.id===doorProofRun.actorId);
  if(!actor||!actor.position)return;
  const from=previousActor?.position||actor.position,to=actor.position;
  const radius=actor.user?config.worldPhysics.viewerRadius:config.worldPhysics.actorRadius;
  const panels=createSlidingDoorPanels(config.entranceDoor,state.entranceDoor.openFraction);
  const sensorBefore=entranceSensorActorIds(beforeState||state),sensorAfter=entranceSensorActorIds(state);
  const support=config.groundSupportAt(to,radius);
  const staticSweepClear=support!==null&&config.groundSupportSweepClear(from,to,radius)
    &&sweptCircleClear(world,from,to,radius);
  const panelSweepClear=sweptCircleClearAgainstSolids(from,to,radius,panels);
  const peers=state.characters.filter(item=>(item.user||item.autonomy)&&item.id!==actor.id);
  const minimumPeerDistance=peers.length?Math.min(...peers.map(item=>Math.hypot(to.x-item.position.x,to.y-item.position.y))):Infinity;
  const door=state.entranceDoor,beforeDoor=beforeState?.entranceDoor||door;
  const transitioned=beforeDoor.state!==door.state?{from:beforeDoor.state,to:door.state}:null;
  const geometry=doorGeometryParity(door);
  const sample={
    sequence:doorProofRun.samples.length,sceneTime:Number(state.sceneTime.toFixed(5)),dt:FIXED_STEP,
    transition:transitioned,
    door:{state:door.state,openFraction:door.openFraction,reservedBy:door.reservedBy,occupantId:door.occupantId,
      beforeState:beforeDoor.state,beforeOpenFraction:beforeDoor.openFraction,
      panelsWorld:panels.map(panel=>panel.vertices.map(point=>({x:Number(point.x.toFixed(6)),y:Number(point.y.toFixed(6))}))),
      visualPanelRangesPx:geometry.visualRangesPx,colliderPanelRangesPx:geometry.colliderRangesPx,maximumEdgeErrorPx:geometry.maximumEdgeErrorPx},
    sensorActorIdsBefore:sensorBefore,sensorActorIdsAfter:sensorAfter,
    actor:{id:actor.id,identityKey:actor.identityKey,position:{...to},previousPosition:{...from},
      actionState:actor.action?.state||null,actionPhase:actor.action?.phase||null,actionDirection:actor.action?.direction||null,
      lastEntranceResult:actor.lastEntranceResult?{...actor.lastEntranceResult}:null,lastBarResult:actor.lastBarResult?{...actor.lastBarResult}:null,
      stepDistance:Number(Math.hypot(to.x-from.x,to.y-from.y).toFixed(6)),
      maximumDirectorStep:config.layout.speed*FIXED_STEP+1e-6,grounded:staticSweepClear,
      supportSurfaceId:support?.surfaceId||null,elevation:support?.elevation??null,doorPanelSweepClear:panelSweepClear,
      minimumPeerDistance:Number(minimumPeerDistance.toFixed(6)),actorSeparated:minimumPeerDistance>=config.minimumSpacing-1e-5},
  };
  if(!sample.actor.grounded||!sample.actor.doorPanelSweepClear||!sample.actor.actorSeparated
    ||sample.actor.stepDistance>sample.actor.maximumDirectorStep){
    doorProofRun.violations.push({sequence:sample.sequence,grounded:sample.actor.grounded,panelSweepClear:sample.actor.doorPanelSweepClear,
      actorSeparated:sample.actor.actorSeparated,stepDistance:sample.actor.stepDistance,maximumDirectorStep:sample.actor.maximumDirectorStep});
  }
  if(transitioned?.from==='CLOSING'&&transitioned.to==='OPENING'){
    doorProofRun.reversal={sequence:sample.sequence,sceneTime:sample.sceneTime,openFractionBefore:beforeDoor.openFraction,
      openFractionAfter:door.openFraction,sensorActorIdsBefore:sensorBefore,sensorActorIdsAfter:sensorAfter,
      actorPosition:{...to},panelSweepClear};
  }
  doorProofRun.samples.push(sample);
}

function frame(now){
  const frameStartedAt=performance.now();let reportBuildDuration=0;
  const interval=lastFrame?now-lastFrame:0;lastFrame=now;const frameDelta=Math.min(.1,interval/1000);accumulator+=frameDelta;
  presentationFrame=presentationController.tick(frameDelta);
  let advanced=0;
  while(accumulator>=FIXED_STEP){
    const beforeState=cachedState||director.project();
    previousSimPositions=new Map(currentSimPositions);
    const directorStartedAt=performance.now();director.advance(FIXED_STEP);const directorDuration=performance.now()-directorStartedAt;
    directorStepDurations.push(directorDuration);if(directorStepDurations.length>1800)directorStepDurations.shift();
    if(activeTimingMeasurement)activeTimingMeasurement.directorStepMs.push(directorDuration);
    accumulator-=FIXED_STEP;advanced+=FIXED_STEP;
    cachedState=director.project();
    const nextPositions=new Map(cachedState.characters.filter(actor=>actor.autonomy||actor.user).map(actor=>[actor.id,{...actor.position}]));
    if(observedDirectorEpoch!==null&&cachedState.epoch!==observedDirectorEpoch){
      currentSimPositions=nextPositions;previousSimPositions=new Map(nextPositions);activeCounterflowPairs.clear();
    }else currentSimPositions=nextPositions;
    observedDirectorEpoch=cachedState.epoch;advanceNpcEntranceCycle();recordDoorProofSample(beforeState,cachedState);
    sampleClock+=FIXED_STEP;
    while(sampleClock>=.1){sampleClock-=.1;const actors=cachedState.characters.filter(actor=>actor.autonomy||actor.user);recordSamples(cachedState,actors);}
    validateRuntimeCollision(cachedState);
  }
  const state=cachedState||director.project();latestSceneTime=state.sceneTime;
  const showcaseWasActive=Boolean(partyLifeController.snapshot().showcase);
  partyLifeController.tick(latestSceneTime);
  if(showcaseWasActive&&!partyLifeController.snapshot().showcase){
    presentationController.returnToWide();partyLifeControls.setStatus('Showcase complete · returned to Wide Club.');
  }
  const alpha=Math.max(0,Math.min(1,accumulator/FIXED_STEP));
  currentAnimationPoseMs=0;currentSpriteBuildMs=0;
  const renderStartedAt=performance.now();ctx.save();applyCameraTransform(ctx,presentationFrame.camera,canvas.width,canvas.height);
  ctx.drawImage(staticBaseLayer,0,0);drawConcertLighting(ctx,presentationFrame);
  // The edited full-length bar has no stools; it remains behind the standing approach lane.
  ctx.drawImage(staticForegroundLayer,0,0);
  ctx.save();ctx.scale(refScale.x,refScale.y);drawSpotlight(state);const depth=drawDepthComposition(state,alpha,presentationFrame.camera);ctx.restore();
  ctx.restore();drawOverlay(state,depth.actors);
  const frameRenderMs=performance.now()-renderStartedAt;frameRenderDurations.push(frameRenderMs);if(frameRenderDurations.length>1200)frameRenderDurations.shift();
  if(interval>0)frameIntervals.push(interval);if(frameIntervals.length>1200)frameIntervals.shift();
  renderFrameNumber+=1;
  const contextAttributes=ctx.getContextAttributes?.()||{alpha:false,desynchronized:CANVAS_DESYNCHRONIZED};
  const visibilityFrame=buildRenderVisibilityFrame({frame:renderFrameNumber,wallTimeMs:now,intervalMs:interval,
    directorActorCount:state.characters.filter(actor=>actor.autonomy||actor.user).length,drawActorCalls:depth.drawActorCalls,
    actorVisibility:depth.actorVisibility,camera:presentationFrame.camera,transform:depth.transform,canvas,
    assetReadiness:assetLoadStates,contextAttributes,
    renderLayers:['static-environment','concert-lighting','bar-background','depth-sorted-world-and-actors',
      ...(VIEWER_IDENTIFICATION_ENABLED?['viewer-identification-overlay']:[]),'broadcast-hud'],
    actorDrawOrder:depth.actorDrawOrder,depthOrder:depth.depthOrder,presentation:presentationController.snapshot(),
    visibilityState:document.visibilityState,documentHidden:document.hidden});
  latestRenderVisibility=visibilityFrame;renderVisibilityFrames.push(visibilityFrame);
  if(renderVisibilityFrames.length>1800)renderVisibilityFrames.shift();
  if(activeTimingMeasurement?.kind==='captured')activeTimingMeasurement.visibilityFrames.push(visibilityFrame);
  if(activeTimingMeasurement){
    if(interval>0)activeTimingMeasurement.intervals.push(interval);
    activeTimingMeasurement.renderMs.push(frameRenderMs);
    const physical=state.characters.filter(actor=>actor.autonomy||actor.user),viewers=physical.filter(actor=>actor.user).length;
    activeTimingMeasurement.actorCountMin=Math.min(activeTimingMeasurement.actorCountMin,physical.length);
    activeTimingMeasurement.actorCountMax=Math.max(activeTimingMeasurement.actorCountMax,physical.length);
    activeTimingMeasurement.viewerCountMin=Math.min(activeTimingMeasurement.viewerCountMin,viewers);
    activeTimingMeasurement.viewerCountMax=Math.max(activeTimingMeasurement.viewerCountMax,viewers);
    if(now-activeTimingMeasurement.lastHeapSampleAt>=1000){
      activeTimingMeasurement.lastHeapSampleAt=now;
      if(performance.memory?.usedJSHeapSize)activeTimingMeasurement.heapBytes.push(performance.memory.usedJSHeapSize);
    }
  }
  if(state.entranceDoor){
    if(state.entranceDoor.state!==lastObservedDoorState){
      doorStateTransitions.push({sceneTime:Number(state.sceneTime.toFixed(3)),from:lastObservedDoorState,to:state.entranceDoor.state,
        openFraction:state.entranceDoor.openFraction,sensorActorIds:entranceSensorActorIds(state)});
      if(doorStateTransitions.length>500)doorStateTransitions.shift();
      lastObservedDoorState=state.entranceDoor.state;
    }
    if(!DOOR_PROOF_MODE)void captureDoorState(state.entranceDoor).catch(error=>doorCaptureFailures.push({state:state.entranceDoor?.state||null,message:String(error?.message||error)}));
  }
  if(!report||now-lastDashboardReportAt>=250){
  lastDashboardReportAt=now;const reportStartedAt=performance.now();
  const seated=state.characters.filter(actor=>actor.action?.state==='sitting'||actor.autonomy?.activityKind==='sofa');
  const active=depth.actors,viewers=active.filter(actor=>actor.user),npcs=active.filter(actor=>actor.autonomy);
  const expectedPortraitActors=active.filter(actor=>actor.user||!['security','dj'].includes(actor.autonomy?.role));
  const missingPortraitActorIds=expectedPortraitActors.filter(actor=>!renderedPortraitAttachments.has(actor.id)).map(actor=>actor.id);
  const activityDiagnostics={};
  for(const actor of npcs)for(const [key,value] of Object.entries(actor.autonomy.diagnostics||{}))activityDiagnostics[key]=(activityDiagnostics[key]||0)+value;
  const currentStateCounts={},roleCounts={},zoneCounts={},actionStateCounts={};
  for(const actor of npcs){const autonomy=actor.autonomy;currentStateCounts[autonomy.state]=(currentStateCounts[autonomy.state]||0)+1;
    roleCounts[autonomy.role]=(roleCounts[autonomy.role]||0)+1;if(autonomy.zoneId)zoneCounts[autonomy.zoneId]=(zoneCounts[autonomy.zoneId]||0)+1;}
  for(const actor of active)if(actor.action?.state)actionStateCounts[actor.action.state]=(actionStateCounts[actor.action.state]||0)+1;
  const movedActors=[...actorMotion.entries()].filter(([,motion])=>motion.distance>=0.1).map(([id])=>id);
  const meaningfulWalkers=npcs.filter(actor=>!config.guardActorIds.includes(actor.id)&&(actorMotion.get(actor.id)?.distance||0)>=2
    &&(actor.autonomy.diagnostics?.activityCompletions||0)>0).map(actor=>actor.id);
  const transitionsByActor=Object.fromEntries([...stateTransitionCounts.entries()].sort((a,b)=>a[0]-b[0]).map(([id,count])=>[id,count]));
  const barOwner=state.bar.occupantId===null?null:state.characters.find(actor=>actor.id===state.bar.occupantId);
  report={mission:STATIC_BALCONY_BASELINE_MISSION?'05-STATIC-BALCONY-AND-STABILITY-BASELINE-01':BALCONY_AUTHORED_ART_MISSION?'04F-EAST-LOWER-AUTHORED-ART-PROOF-09':SEMANTIC_LAYER_DJ_PROOF_MISSION?'04F-SEMANTIC-LAYER-AND-DJ-PROOF-08':BALCONY_REAL_DECK_PROOF_MISSION?'04F-BALCONY-REAL-DECK-PROOF-07':BALCONY_ART_INTEGRATION_MISSION?'04F-BALCONY-ART-INTEGRATION-06':BALCONY_ARCHITECTURE_MISSION?'04F-BALCONY-ARCHITECTURE-AND-PLACEMENT-05':BALCONY_STATIONARY_MISSION?'04F-BALCONY-STATIONARY-VISUAL-FIX-04':OWNER_DEFECT_MISSION?'04E-OWNER-VISIBLE-DEFECT-RECOVERY-02':CUSTOMER_RUNTIME_QUALITY_MISSION?'04F-CUSTOMER-RUNTIME-QUALITY-03':CUSTOMER_REDESIGN_MISSION?'04F-CUSTOMER-CHARACTER-REDESIGN-02':PARTY_LIFE_MISSION?'04F-PARTY-LIFE-VISUAL-SLICE-01':LIGHT_CAMERA_MISSION?'04E-LIVE-LIGHT-AND-CAMERA-01':'04E-CLUB-SPACE-AND-ROLES-01',flowRun:FLOW_RUN,randomSeed:runtimeSeed,zoneProfile,activityChoiceProfile:config.activityChoiceProfile,activityTargetSpacing:config.activityTargetSpacing,
    actorMinimumSpacing:config.minimumSpacing,registeredActivityCount:config.activities.length,stagingZones:config.stagingZones,
    activityTargetPlacement:config.activityTargetPlacement,
    canvas:{width:canvas.width,height:canvas.height},director:director.state,sceneTime:Number(state.sceneTime.toFixed(2)),viewer:viewers[0]||null,
     actorCount:active.length,physicalActorCapacity:TARGET_PHYSICAL_COUNT,npcCount:npcs.length,viewerCount:viewers.length,guardCount:npcs.filter(actor=>config.guardActorIds.includes(actor.id)).length,
     balconyPresentation:{mode:'static',visibleTierCount:6,liveGuestActors:npcs.filter(actor=>actor.autonomy?.role==='balcony-guest').length,
       source:'experiments/full-environment-asset-rebuild-01/assets/architecture-layer.png',approvedMasterComposited:false},
    decorativeCrowdCount:0,balconyActors:npcs.filter(actor=>actor.autonomy?.role==='balcony-guest').map(actor=>{
      const registration=directorActorConfigById.get(actor.id),screenFootPx=actorScreenFoot(actor);
      const authoredEastLower=BALCONY_AUTHORED_ART_MISSION&&authoredArtCompositionEnabled&&actor.autonomy?.zoneId==='east-lower-balcony';
      const surface=BALCONY_SUPPORT_SURFACES.find(item=>item.id===actor.autonomy.zoneId);
      const frontRailY=authoredEastLower?eastLowerAuthoredFrontRailY(actor.position):surface?balconyFrontRailY(surface,screenFootPx.x):null;
      const usableDeck=authoredEastLower?(eastLowerAuthoredPointInDeck(screenFootPx,.06)?{surfaceId:surface?.id}:null):surface?balconyUsableAt(screenFootPx):null;
      return {id:actor.id,zoneId:actor.autonomy.zoneId,position:{...actor.position},assignedAnchorWorld:registration?{...registration.start}:null,
        fixedPosition:Boolean(actor.autonomy.fixedPosition),screenFootPx,frontRailY,
        railClearancePx:Number.isFinite(frontRailY)?Number((frontRailY-screenFootPx.y).toFixed(3)):null,
        usableDeckSurfaceId:usableDeck?.surfaceId||null,deckAnchorValid:Boolean(surface&&usableDeck?.surfaceId===surface.id),
        renderScale:actorRenderScale(actor),state:actor.autonomy.state,activityId:actor.autonomy.activityId,
        support:config.groundSupportAt(actor.position,config.worldPhysics.actorRadius)};
    }),
    balconyArtConfiguration:BALCONY_AUTHORED_ART_MISSION?{mission:'04F-EAST-LOWER-AUTHORED-ART-PROOF-09',bay:'east-lower-balcony',composition:authoredArtCompositionEnabled?'authored-replacement':'flattened-facade-baseline',
      layerOrder:[...EAST_LOWER_AUTHORED_09.layerOrder],sourceTransform:{...EAST_LOWER_AUTHORED_09.sourceTransform},deckVertices:EAST_LOWER_AUTHORED_DECK,
      sourceLayers:['east-lower-wall-substrate.svg','east-lower-wall-no-cap.png','east-lower-deck-fascia.png','east-lower-single-rail.png'],
      fixedGuests:npcs.filter(actor=>actor.autonomy?.zoneId==='east-lower-balcony').map(actor=>({id:actor.id,world:{...actor.position},screenFootPx:actorScreenFoot(actor),deckAnchorValid:eastLowerAuthoredPointInDeck(actorScreenFoot(actor),.06)})),
      debugOverlay:Boolean(balconyDebugToggle?.checked),actorCount:active.length}:BALCONY_ART_INTEGRATION_MISSION?{composition:integratedBalconyCompositionEnabled?'integrated-source-art':'05-overlay-baseline',
      debugOverlay:Boolean(balconyDebugToggle?.checked),replacementRegions:[{id:'west-wing',x:0,y:245,width:265,height:280},{id:'east-wing',x:676,y:245,width:265,height:280}]}:null,
    roleSurfaces:config.roleSurfaces.map(({id,kind,elevation,directorBounds,screenVertices,artScreenVertices,usableScreenVertices,railScreenVertices,frontRailLine})=>({id,kind,elevation,directorBounds,screenVertices,artScreenVertices,usableScreenVertices,railScreenVertices,frontRailLine})),
    roleZones:config.roleZones,
    backgroundRoles:{dj:{simulated:true,actorId:4},barService:{simulated:false}},
    customerCharacterRuntime:CUSTOMER_REDESIGN_MISSION?{uniqueRenderedDesignIds:[...renderedCustomerDesignIds].sort(),
      designCount:customerRigs.size,bodyRigCount:customerRigs.size,profileHeadCount:customerPortraits.size,
      headAttachment:'per-frame articulated neck transform',sourceCount:customerManifest.characters.length,
      staffLegacyMappings:{guards:config.guardActorIds,dj:4},simulationOwner:'existing WorldDirector'}:null,
    portraitAttachmentDiagnostics:{expectedHeadActorCount:expectedPortraitActors.length,attachedActorCount:expectedPortraitActors.length-missingPortraitActorIds.length,
       missingActorIds:missingPortraitActorIds,allCustomerSourceFacesCutOut:CUSTOMER_REDESIGN_MISSION
         ?customerManifest.characters.every(character=>Boolean(character.headCutoutCenterPx)):null,
      guideModeEnabled:CUSTOMER_RUNTIME_QUALITY_MISSION&&portraitAttachmentGuides.checked},
    viewerIdentification:{enabled:VIEWER_IDENTIFICATION_ENABLED,mode:VIEWER_IDENTIFICATION_ENABLED?'opt-in-actor-attached':'off',
      eligibleActorIds:[...(config.viewerActorIds||[0])],markerCount:VIEWER_IDENTIFICATION_ENABLED?depth.viewerMarkers.length:0,
      markers:VIEWER_IDENTIFICATION_ENABLED?depth.viewerMarkers:[]},
    viewerGiftFeedback:{enabled:VIEWER_GIFT_FEEDBACK_ENABLED,mode:VIEWER_GIFT_FEEDBACK_ENABLED?'director-active-solo-gift':'off',
      activeCueCount:VIEWER_GIFT_FEEDBACK_ENABLED?depth.viewerGiftCues.length:0,
      cues:VIEWER_GIFT_FEEDBACK_ENABLED?depth.viewerGiftCues:[]},
    autonomousActors:npcs.map(actor=>({id:actor.id,role:actor.autonomy.role,renderScale:actorRenderScale(actor),zoneId:actor.autonomy.zoneId,groupId:actor.autonomy.groupId,state:actor.autonomy.state,activityId:actor.autonomy.activityId,position:{...actor.position},action:actor.action?.state||null,animation:renderState.get(actor.id)?.mode||'idle',routineId:renderState.get(actor.id)?.mode==='dance'?danceSelection(actor.id,state.sceneTime,actor.id*.39,DANCE_ROUTINES).routine.id:null,appearanceId:partyLifeController.appearanceFor(actor.id,actor.autonomy.role)?.id||null})),
    collisionMatrix:{actorActor:'pass-through',staticWorld:'solid',doorPanels:'solid',floorSupport:'required',barReservation:'logical-exclusive',decorativeCharacters:'nonphysical'},
    crowdActivity:{currentStateCounts,roleCounts,zoneCounts,actionStateCounts,uniqueActorsMoved:movedActors.length,uniqueOrdinaryNpcWalkers:meaningfulWalkers.length,
      uniqueNpcsThatDanced:dancingNpcIds.size,activityTransitions:[...stateTransitionCounts.values()].reduce((sum,count)=>sum+count,0),activityTransitionsByActor:transitionsByActor,
      congestion:{thresholdWorldUnits:1,sampleCount:congestionPairSamples,meanActorPairs:Number((congestionPairSamples?congestionPairTotal/congestionPairSamples:0).toFixed(3)),peakActorPairs:peakCloseActorPairs},
      settledOccupancy:summarizeSettledOccupancy(motionTrace),
      movementClassification:{deliberatelyStationarySecurity:roleCounts.security||0,dancingInPlace:currentStateCounts.dancing||0,
        socializingAtStandingPositions:currentStateCounts.socializing||0,watchingDJ:currentStateCounts.watching||0,
        spontaneousReactions:currentStateCounts.reacting||0,currentlyWalking:currentStateCounts.navigating||0,
        waitingForReservation:actionStateCounts.waiting||0,blockedByActorAttempts:activityDiagnostics.movementBlockedByActor||0,
        unreachableDestinationAttempts:activityDiagnostics.staticallyUnreachablePaths||0,failedPathAttempts:activityDiagnostics.pathFailures||0,
        crowdBlockedPathAttempts:activityDiagnostics.crowdBlockedPaths||0,cooldownSeconds:activityDiagnostics.cooldownSeconds||0,
        schedulerWaitSeconds:activityDiagnostics.schedulerWaitSeconds||0,actorInducedMovementBlocks:activityDiagnostics.movementBlockedByActor||0,
        persistentStuckActors:npcs.filter(actor=>(actor.autonomy?.blockedFor||0)>=1.5).length},
      diagnostics:activityDiagnostics},
    bar:state.bar,barReservation:barOwner?{actorId:barOwner.id,role:barOwner.autonomy?.role||'viewer',actionState:barOwner.action?.state||null,
      actionElapsedSeconds:barOwner.action?.reservationElapsed??null,waitElapsedSeconds:barOwner.action?.waitElapsed??null,
      noProgressSeconds:barOwner.action?.noProgressSeconds??null,lastResult:barOwner.lastBarResult?{...barOwner.lastBarResult}:null}:null,
    entranceDoor:{...state.entranceDoor,...doorGeometryParity(state.entranceDoor)},doorStateEvidence:{...doorStateEvidence},doorCaptureFailures:[...doorCaptureFailures],
    doorStateTransitions:[...doorStateTransitions],
    doorObstructionReopenObserved:doorStateTransitions.some(event=>event.from==='CLOSING'&&event.to==='OPENING'&&event.sensorActorIds.length>0),
    guardStations:guardStationReport(state),groundingChecks,groundingViolations,groundSupportViolations,
    frameIntervalMs:{p50:Number(percentile(frameIntervals,.5).toFixed(2)),p95:Number(percentile(frameIntervals,.95).toFixed(2)),p99:Number(percentile(frameIntervals,.99).toFixed(2)),n:frameIntervals.length},
    frameRenderMs:{p50:Number(percentile(frameRenderDurations,.5).toFixed(2)),p95:Number(percentile(frameRenderDurations,.95).toFixed(2)),p99:Number(percentile(frameRenderDurations,.99).toFixed(2)),n:frameRenderDurations.length},
    frameWorkMs:{p50:Number(percentile(frameWorkDurations,.5).toFixed(2)),p95:Number(percentile(frameWorkDurations,.95).toFixed(2)),p99:Number(percentile(frameWorkDurations,.99).toFixed(2)),n:frameWorkDurations.length},
    reportBuildMs:{p50:Number(percentile(reportBuildDurations,.5).toFixed(2)),p95:Number(percentile(reportBuildDurations,.95).toFixed(2)),p99:Number(percentile(reportBuildDurations,.99).toFixed(2)),n:reportBuildDurations.length},
    directorStepMs:{p50:Number(percentile(directorStepDurations,.5).toFixed(2)),p95:Number(percentile(directorStepDurations,.95).toFixed(2)),p99:Number(percentile(directorStepDurations,.99).toFixed(2)),n:directorStepDurations.length},
    runtimeDiagnostics:diagnostics.slice(-20),assetFailures:assetLoadFailures.slice(),assetLoadStates:assetLoadStates.map(({id,state,width,height})=>({id,state,width,height})),
    canvasContext:{requestedDesynchronized:CANVAS_DESYNCHRONIZED,actual:contextAttributes,events:canvasContextEvents.slice()},
    renderVisibility:{latest:latestRenderVisibility,recent:summarizeRenderVisibility(renderVisibilityFrames)},
    spriteFrameCache:currentSpriteCacheSummary(),
    collisionSamples:collisionSampleCount,collisionViolations:collisionViolationCount,
    actorOverlapPolicy:'expected',expectedActorOverlapPairSamples,actorOverlapSampleFrames,
    runtimeCollisionFailureSamples:runtimeCollisionFailures.slice(),
    routeStalls:npcs.filter(actor=>(actor.autonomy?.blockedFor||0)>=1.5).map(actor=>actor.id),
    routeStallMaxBlockedFor:Number(Math.max(0,...npcs.map(actor=>actor.autonomy?.blockedFor||0)).toFixed(3)),minimumPairDistance:minimumActorDistance(active),
    seatedActorCount:seated.length,oldSeatingActionCount:seated.length,crossingPasses,walkPoseKeys:WALK_CYCLE.length,danceRoutineCount:DANCE_ROUTINES.length,
    partyLife:{lookCount:PARTY_APPEARANCE_LOOKS.length,danceRoutineCount:DANCE_ROUTINES.length,
      availableAppearanceIds:PARTY_APPEARANCE_LOOKS.map(item=>item.id),availableDanceRoutineIds:DANCE_ROUTINES.map(item=>item.id),
      renderedAppearanceIds:[...renderedLookIds].sort(),renderedDanceRoutineIds:[...renderedDanceIds].sort(),
      nearbyVisualClonePairs:{sampleCount:nearbyVisualClonePairSamples,mean:Number((nearbyVisualClonePairSamples?nearbyVisualClonePairTotal/nearbyVisualClonePairSamples:0).toFixed(3)),peak:nearbyVisualClonePairPeak},
      controller:partyLifeController.snapshot()},
    zeroViewerSamples:motionTrace.filter(sample=>sample.zeroViewers).length,motionSamples:motionTrace.length,transitions:transitions.length,advanceSecondsThisFrame:advanced,
    counterflowEventCount:counterflowEvents.length,counterflowEvents:counterflowEvents.slice(-100),
    timingMeasurements,presentation:presentationController.snapshot(),sourceIdentity,
    doorProof:doorProofRun?{phase:doorProofRun.phase,passed:doorProofRun.passed??null,actorId:doorProofRun.actorId,
      sampleCount:doorProofRun.samples.length,reversal:doorProofRun.reversal||null}:null,
    memoryBytes:performance.memory?.usedJSHeapSize??null,measurementState:activeTimingMeasurement?.kind||null,npcEntranceCycle:npcEntranceCycle?{...npcEntranceCycle}:null};
  metrics.textContent=`ช่วงเฟรม p50/p95/p99 ${report.frameIntervalMs.p50}/${report.frameIntervalMs.p95}/${report.frameIntervalMs.p99} ms · วาดภาพ p95 ${report.frameRenderMs.p95} ms · รอบเฟรม p95 ${report.frameWorkMs.p95} ms · รายงาน p95 ${report.reportBuildMs.p95} ms · นักแสดง ${report.actorCount}/${TARGET_PHYSICAL_COUNT} · ชนวัตถุ/พื้นผิด ${report.collisionViolations}/${report.groundingViolations}`;
  const visibility=report.renderVisibility.latest,visibleZones=Object.entries(zoneCounts).map(([zone,count])=>`${zone} ${count}`).join(' · ');
  renderVisibilityStatus.textContent=`ในกรอบกล้องเห็น ${visibility.visibleActorCount}/${report.actorCount} ตัว · วาดจริง ${visibility.drawActorCalls} ครั้ง · อยู่นอกกรอบ ${visibility.offscreenActorIds.length} · โซน NPC: ${visibleZones||'ไม่มีข้อมูล'}`;
  reportBuildDuration=performance.now()-reportStartedAt;reportBuildDurations.push(reportBuildDuration);if(reportBuildDurations.length>1200)reportBuildDurations.shift();
  }
  const frameWorkMs=performance.now()-frameStartedAt;frameWorkDurations.push(frameWorkMs);if(frameWorkDurations.length>1200)frameWorkDurations.shift();
  if(activeTimingMeasurement){activeTimingMeasurement.frameWorkMs.push(frameWorkMs);if(reportBuildDuration)activeTimingMeasurement.reportBuildMs.push(reportBuildDuration);
    activeTimingMeasurement.animationPoseMs.push(currentAnimationPoseMs);activeTimingMeasurement.spriteBuildMs.push(currentSpriteBuildMs);
    const measuredInterval=activeTimingMeasurement.intervals.at(-1)??interval;
    activeTimingMeasurement.schedulingGapMs.push(Math.max(0,measuredInterval-frameWorkMs));}
  requestAnimationFrame(frame);
}
cachedState=director.project();observedDirectorEpoch=cachedState.epoch;currentSimPositions=new Map(cachedState.characters.filter(actor=>actor.autonomy||actor.user).map(actor=>[actor.id,{...actor.position}]));previousSimPositions=new Map(currentSimPositions);
requestAnimationFrame(frame);

async function sendEvidence(name,blob){
  if(!blob)throw new Error('Browser could not encode the requested evidence.');
  const response=await fetch(`/__capture__/${name}`,{method:'POST',headers:{'Content-Type':blob.type||'application/octet-stream'},body:blob});
  if(!response.ok)throw new Error(`Evidence server returned ${response.status} for ${name}`);
  return response.json();
}
async function capturePng(width,height,name,{preserveName=false}={}){
  if(LOCAL_AUDIO_PROOF_MODE&&width===360&&height===640&&!preserveName)
    name=`${AUDIO_PROOF_EVIDENCE_STEM}-${document.querySelector('#capture-stage').value}-360x640.png`;
  else if(STAGED_EVIDENCE_MISSION&&!preserveName)name=`${evidenceStem}-${document.querySelector('#capture-stage').value}-${width}x${height}.png`;
  const output=document.createElement('canvas');output.width=width;output.height=height;const out=output.getContext('2d');out.imageSmoothingEnabled=true;out.imageSmoothingQuality='high';out.drawImage(canvas,0,0,width,height);
  const blob=await new Promise(resolve=>output.toBlob(resolve,'image/png'));return sendEvidence(name,blob);
}
async function captureBalconyDebugPair(enabled){
  if(!(BALCONY_ARCHITECTURE_MISSION||BALCONY_ART_BASE_MISSION||SEMANTIC_LAYER_DJ_PROOF_MISSION||BALCONY_AUTHORED_ART_MISSION)||TARGET_PHYSICAL_COUNT!==100)return;
  balconyDebugToggle.checked=enabled;
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const mode=enabled?'on':'off',stem=SEMANTIC_LAYER_DJ_PROOF_MISSION||BALCONY_REAL_DECK_PROOF_MISSION||BALCONY_AUTHORED_ART_MISSION?`${evidenceStem}-east-lower-debug-${mode}`:BALCONY_REAL_DECK_PROOF_MISSION?`${evidenceStem}-east-lower-debug-${mode}`:
    BALCONY_ART_INTEGRATION_MISSION?`${evidenceStem}-debug-${mode}`:`ncc-04f-balcony-architecture-and-placement-05-100-debug-${mode}`;
  const [small,large]=await Promise.all([
    capturePng(360,640,`${stem}-360x640.png`,{preserveName:true}),
    capturePng(1080,1920,`${stem}-1080x1920.png`,{preserveName:true}),
  ]);
  evidenceStatus.textContent=`Saved ${small.file} and ${large.file}`;
}
async function captureSemanticFocus(kind){
  const isDj=kind==='dj',label=semanticCompositionEnabled?'after':'before';
  const focusId=isDj?'dj-focus':'east-lower-focus';
  const region=isDj?{x:320,y:270,width:300,height:533}:{x:641,y:255,width:300,height:533};
  presentationController.returnToWide();
  presentationControls.refresh(isDj?'DJ Focus · same Director snapshot':'East Lower Focus · same Director snapshot');
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const saved=[];
  for(const [width,height] of [[360,640],[1080,1920]]){
    const output=document.createElement('canvas');output.width=width;output.height=height;
    const out=output.getContext('2d');out.imageSmoothingEnabled=true;out.imageSmoothingQuality='high';
    out.drawImage(canvas,region.x*refScale.x,region.y*refScale.y,region.width*refScale.x,region.height*refScale.y,0,0,width,height);
    const blob=await new Promise(resolve=>output.toBlob(resolve,'image/png'));
    saved.push(await sendEvidence(`${evidenceStem}-${label}-${focusId}-${width}x${height}.png`,blob));
  }
  evidenceStatus.textContent=`Saved same-state ${label} ${focusId} crops: ${saved.map(item=>item.file).join(', ')}`;
  return saved;
}
async function captureEastLowerAuthoredFocus(label=authoredArtCompositionEnabled?'after':'before'){
  if(!BALCONY_AUTHORED_ART_MISSION)return null;
  const region={x:620,y:300,width:321,height:572},saved=[];
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  for(const [width,height] of [[360,640],[1080,1920]]){
    const output=document.createElement('canvas');output.width=width;output.height=height;
    const out=output.getContext('2d');out.imageSmoothingEnabled=true;out.imageSmoothingQuality='high';
    out.drawImage(canvas,region.x*refScale.x,region.y*refScale.y,region.width*refScale.x,region.height*refScale.y,0,0,width,height);
    const blob=await new Promise(resolve=>output.toBlob(resolve,'image/png'));
    saved.push(await sendEvidence(`${evidenceStem}-${label}-east-lower-focus-${width}x${height}.png`,blob));
  }
  return saved;
}
async function captureEastLowerAuthoredPair(){
  if(!BALCONY_AUTHORED_ART_MISSION||TARGET_PHYSICAL_COUNT!==100)return null;
  const wasRunning=director.project().state==='running',saved=[],toggle=document.querySelector('#east-lower-authored-toggle');
  if(wasRunning)director.pause();
  try{
    for(const [label,enabled] of [['before',false],['after',true]]){
      authoredArtCompositionEnabled=enabled;toggle.checked=enabled;staticBaseLayer=buildStaticBaseLayer();
      saved.push(...await captureEastLowerAuthoredFocus(label));
    }
  }finally{
    authoredArtCompositionEnabled=true;toggle.checked=true;staticBaseLayer=buildStaticBaseLayer();
    if(wasRunning)director.start();
  }
  evidenceStatus.textContent=`Saved matched same-camera East Lower before/after pair: ${saved.map(item=>item.file).join(', ')}`;
  return saved;
}
async function captureOwnerFocus(kind){
  if(!OWNER_DEFECT_MISSION&&!BALCONY_VISUAL_MISSION)return null;
  if(BALCONY_AUTHORED_ART_MISSION)return captureEastLowerAuthoredFocus();
  if(SEMANTIC_LAYER_DJ_PROOF_MISSION)return captureSemanticFocus(kind);
  const preset=kind==='dj'?'dj-focus':'balcony-focus',name=`${evidenceStem}-${kind==='dj'?'dj':'balcony'}-closeup.png`;
  presentationController.setCameraPreset(preset);presentationControls.refresh(kind==='dj'?'ภาพกำลังโฟกัสดีเจ':'ภาพกำลังโฟกัสชั้นลอย');
  const deadline=performance.now()+2800;
  await new Promise(resolve=>{const wait=()=>presentationController.snapshot().camera.transitioning&&performance.now()<deadline?requestAnimationFrame(wait):resolve();wait();});
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  return sendEvidence(name,blob);
}
function labelledEvidenceName(kind,extension){
  if(STATIC_BALCONY_BASELINE_MISSION)return `${evidenceStem}-${window.innerWidth<=360?'360x640':'1080x1920'}-${kind}.${extension}`;
  if(STAGED_EVIDENCE_MISSION){
    const allowed=new Set(['lighting-camera-vertical-slice','party-life-showcase','customer-character-redesign','customer-runtime-quality-03','profile-b-repeat','owner-defect-recovery','balcony-stationary-visual-fix-04','balcony-architecture-and-placement-05','balcony-art-integrated-debug-off','balcony-art-integrated-debug-on','balcony-art-baseline-debug-off','balcony-art-baseline-debug-on','balcony-real-deck-proof-07','semantic-layer-and-dj-proof-08','east-lower-authored-art-proof-09','05-static-balcony-and-stability-baseline-01']);
    const requested=document.querySelector('#record-label').value;
    const label=allowed.has(requested)?requested:'profile-b-repeat';
    return `${evidenceStem}-${label}-${kind}.${extension}`;
  }
  return `${evidenceStem}-${kind}.${extension}`;
}
async function captureDoorState(state){
  const snapshot=state;
  const stateName=snapshot?.state,openFraction=snapshot?.openFraction;
  if(!['CLOSED','OPENING','OPEN','CLOSING'].includes(stateName)||doorStateEvidence[stateName]||pendingDoorStateEvidence.has(stateName))return;
  const representative=stateName==='CLOSED'&&openFraction<=1e-9
    ||stateName==='OPENING'&&openFraction>=0.45&&openFraction<1-1e-9
    ||stateName==='OPEN'&&openFraction>=1-1e-9
    ||stateName==='CLOSING'&&openFraction<=0.55&&openFraction>1e-9;
  if(!representative)return;
  const capturedAt=new Date().toISOString();
  pendingDoorStateEvidence.add(stateName);
  const stem=`standing-club-100-physics-04e-club-space-and-roles-door-${stateName.toLowerCase()}`;
  try{
    // capturePng copies the already-rendered canvas synchronously before its
    // first await, so both resolutions represent this exact Director snapshot.
    const [small,large]=await Promise.all([
      capturePng(360,640,`${stem}-360x640.png`),capturePng(1080,1920,`${stem}-1080x1920.png`),
    ]);
    doorStateEvidence[stateName]={state:stateName,openFraction,capturedAt,geometry:doorGeometryParity(snapshot),captures:[small.file,large.file]};
    evidenceStatus.textContent=`Saved ${stateName} door frames at 360×640 and 1080×1920`;
  }catch(error){doorCaptureFailures.push({state:stateName,message:String(error?.message||error)});}
  finally{pendingDoorStateEvidence.delete(stateName);}
}
function captureDoorwayCloseup(name='standing-club-100-physics-04e-club-space-and-roles-doorway-guards.png'){
  const output=document.createElement('canvas');output.width=720;output.height=820;
  const out=output.getContext('2d');out.imageSmoothingEnabled=true;out.imageSmoothingQuality='high';
  out.fillStyle='#10091b';out.fillRect(0,0,output.width,output.height);out.drawImage(canvas,285,1180,510,640,0,0,720,820);
  return new Promise(resolve=>output.toBlob(resolve,'image/png')).then(blob=>sendEvidence(name,blob));
}
function captureEntranceWall(side){
  const isLeft=side==='left',output=document.createElement('canvas');output.width=500;output.height=620;
  const out=output.getContext('2d');out.imageSmoothingEnabled=true;out.imageSmoothingQuality='high';
  out.drawImage(canvas,isLeft?0:580,1250,500,620,0,0,500,620);
  const name=`standing-club-100-physics-04e-club-space-and-roles-${side}-entrance-closeup.png`;
  return new Promise(resolve=>output.toBlob(resolve,'image/png')).then(blob=>sendEvidence(name,blob));
}
function startDoorProofVideo(){
  const stream=canvas.captureStream(30),chunks=[];
  const media=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9'});
  let resolveSaved,rejectSaved;
  const saved=new Promise((resolve,reject)=>{resolveSaved=resolve;rejectSaved=reject;});
  media.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};
  media.onerror=event=>rejectSaved(event.error||new Error('Browser video recording failed.'));
  media.onstop=async()=>{
    stream.getTracks().forEach(track=>track.stop());
    try{
      const blob=new Blob(chunks,{type:'video/webm'});
      if(!blob.size)throw new Error('Browser produced an empty anti-crush video.');
      resolveSaved(await sendEvidence('standing-club-100-physics-04b-final-door-proof-video.webm',blob));
    }catch(error){rejectSaved(error);}
  };
  media.start(250);
  return {stop:async()=>{
    // Give even an early failed attempt one complete recorder timeslice so its
    // diagnostic trace is not hidden by an empty-container error.
    if(media.state==='recording')await new Promise(resolve=>window.setTimeout(resolve,300));
    if(media.state==='recording')media.stop();
    return saved;
  }};
}
function waitForProofCondition(predicate,timeoutMs){
  const deadline=performance.now()+timeoutMs;
  return new Promise(resolve=>{
    const poll=()=>{
      const snapshot=director.project();
      if(predicate(snapshot)){resolve(snapshot);return;}
      if(performance.now()>=deadline){resolve(null);return;}
      requestAnimationFrame(poll);
    };
    requestAnimationFrame(poll);
  });
}
async function runDoorAntiCrushProof(){
  if(!DOOR_PROOF_MODE){evidenceStatus.textContent='Open the preview with ?proof=anti-crush to run the deterministic fixture.';return;}
  if(doorProofRun&&!doorProofRun.finished){evidenceStatus.textContent='An anti-crush proof is already running.';return;}
  const initial=director.project(),viewer=initial.characters.find(actor=>actor.identityKey===`id:${VIEWER.providerUserId}`);
  const initialSensors=entranceSensorActorIds(initial),initialGrounded=viewer
    &&config.groundSupportAt(viewer.position,config.worldPhysics.viewerRadius)!==null
    &&sweptCircleClear(world,viewer.position,viewer.position,config.worldPhysics.viewerRadius);
  const initialPeerDistance=viewer?Math.min(...initial.characters.filter(actor=>(actor.user||actor.autonomy)&&actor.id!==viewer.id)
    .map(actor=>Math.hypot(viewer.position.x-actor.position.x,viewer.position.y-actor.position.y))):0;
  if(!viewer||viewer.id!==0||viewer.position.x!==DOOR_PROOF_STAGING.x||viewer.position.y!==DOOR_PROOF_STAGING.y
    ||initialSensors.includes(viewer.id)||!initialGrounded||initialPeerDistance<config.minimumSpacing-1e-5
    ||initial.characters.filter(actor=>actor.user||actor.autonomy).length!==TARGET_PHYSICAL_COUNT){
    evidenceStatus.textContent='Anti-crush fixture preconditions failed: actor spawn, ground, spacing, sensor or 100-actor count.';return;
  }
  doorProofRun={schemaVersion:1,mission:'04B-FINAL-DOOR-PROOF',actorId:viewer.id,identityKey:viewer.identityKey,
    avatarRef:viewer.avatarRef,actorSpawn:{...viewer.position},spawnIsInitialFixtureSetup:true,startedAt:new Date().toISOString(),
    phase:'waiting-for-natural-closing',recording:true,finished:false,passed:null,samples:[],violations:[],events:{},
    initial:{actorCount:TARGET_PHYSICAL_COUNT,npcCount:TARGET_NPC_COUNT,viewerCount:1,grounded:initialGrounded,
      sensorActorIds:initialSensors,minimumPeerDistance:Number(initialPeerDistance.toFixed(6))},reversal:null};
  let video=null;
  try{
    video=startDoorProofVideo();
    doorProofRun.videoStartedAt=new Date().toISOString();
    const driverEventId='npc:anti-crush-prime';
    const driverCycle=director.requestEntrance(3,'in',driverEventId);
    doorProofRun.events.npcDriver={kind:'existing WorldDirector entrance action',receipt:driverCycle,
      actorId:3,eventId:driverEventId};
    if(!driverCycle?.accepted)throw new Error(`Could not start the natural NPC door cycle: ${driverCycle?.reason||'unknown'}`);
    evidenceStatus.textContent='Recording browser proof; the Director NPC is entering and clearing the threshold naturally…';
    const primed=await waitForProofCondition(snapshot=>{
      const actor=snapshot.characters.find(item=>item.id===3);
      return actor?.lastEntranceResult?.eventId===driverEventId&&actor.lastEntranceResult.state==='completed';
    },30000);
    if(!primed)throw new Error('The Director NPC did not complete the natural entrance cycle within 30 seconds.');
    director.characters[3].autonomy.remaining=0;
    doorProofRun.npcClearingStartedAt=new Date().toISOString();
    const closing=await waitForProofCondition(snapshot=>snapshot.entranceDoor?.state==='CLOSING'
      &&entranceSensorActorIds(snapshot).length===0,30000);
    if(!closing)throw new Error('No natural CLOSING state observed within 30 seconds.');
    const exitStart=director.project(),exitViewer=exitStart.characters.find(actor=>actor.id===doorProofRun.actorId);
    const exitSensors=entranceSensorActorIds(exitStart);
    if(exitStart.entranceDoor.state!=='CLOSING'||exitSensors.includes(exitViewer.id))throw new Error('EXIT did not begin while the door was CLOSING and the fixture actor was outside the sensor.');
    doorProofRun.exitStartedAt=new Date().toISOString();
    doorProofRun.exitStart={doorState:exitStart.entranceDoor.state,openFraction:exitStart.entranceDoor.openFraction,
      sensorActorIds:exitSensors,actorPosition:{...exitViewer.position}};
    doorProofRun.phase='director-exit-issued-during-closing';
    const exitEventId='browser:anti-crush-viewer-exit';
    const exitReceipt=director.requestEntrance(doorProofRun.actorId,'out',exitEventId);
    doorProofRun.events.exit={eventId:exitEventId,source:'WorldDirector.requestEntrance',receipt:exitReceipt};
    if(!exitReceipt?.accepted)throw new Error(`Mock EXIT was rejected: ${exitReceipt?.reason||'unknown'}`);
    const exited=await waitForProofCondition(snapshot=>{
      const actor=snapshot.characters.find(item=>item.id===doorProofRun.actorId);
      return actor?.lastEntranceResult?.eventId===exitEventId&&actor.lastEntranceResult.state==='completed';
    },20000);
    if(!exited)throw new Error('The Director did not complete the mock EXIT action within 20 seconds.');
    const afterExit=exited.characters.find(actor=>actor.id===doorProofRun.actorId);
    doorProofRun.exitCompletedAt=new Date().toISOString();
    doorProofRun.exitResult={...afterExit.lastEntranceResult,position:{...afterExit.position},actionState:afterExit.action?.state||null};
    doorProofRun.phase='mock-bar-clearing-the-entrance-sensor';
    const barEventId=`mock:standing:${eventSequence+1}`;
    const barReceipt=emitComment('BAR');
    doorProofRun.events.bar={eventId:barEventId,receipt:barReceipt};
    if(!barReceipt?.accepted)throw new Error(`Mock BAR was rejected: ${barReceipt?.reason||'unknown'}`);
    const barDone=await waitForProofCondition(snapshot=>{
      const actor=snapshot.characters.find(item=>item.id===doorProofRun.actorId);
      return actor?.lastBarResult?.eventId===barEventId&&actor.lastBarResult.state==='completed'
        &&snapshot.bar.occupantId===null;
    },30000);
    if(!barDone)throw new Error('The Director did not complete mock BAR and release the slot within 30 seconds.');
    const closed=await waitForProofCondition(snapshot=>snapshot.entranceDoor?.state==='CLOSED'
      &&entranceSensorActorIds(snapshot).length===0&&snapshot.entranceDoor.reservedBy===null,10000);
    if(!closed)throw new Error('The door did not close after the actor cleared its sensor and reservations.');
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    doorProofRun.finalSnapshot=director.project();
    doorProofRun.phase='sequence-recorded';
  }catch(error){
    doorProofRun.error=String(error?.message||error);doorProofRun.phase='failed';
  }finally{
    doorProofRun.recording=false;doorProofRun.finished=true;doorProofRun.finishedAt=new Date().toISOString();
    const finalState=director.project(),actor=finalState.characters.find(item=>item.id===doorProofRun.actorId);
    const reversal=doorProofRun.samples.find(sample=>sample.transition?.from==='CLOSING'&&sample.transition?.to==='OPENING'
      &&sample.sensorActorIdsBefore.includes(doorProofRun.actorId));
    const fractionSafe=reversal&&reversal.door.openFraction+1e-9>=reversal.door.beforeOpenFraction;
    doorProofRun.assertions={
      actorStartedOutsideSensor:!doorProofRun.initial.sensorActorIds.includes(doorProofRun.actorId),
      exitIssuedWhileClosing:doorProofRun.exitStart?.doorState==='CLOSING'&&!doorProofRun.exitStart.sensorActorIds.includes(doorProofRun.actorId),
      proximityReopenedBeforeContact:Boolean(reversal&&fractionSafe&&reversal.actor.doorPanelSweepClear),
      actorMovedThroughDirectorSteps:doorProofRun.samples.some(sample=>sample.actor.stepDistance>0.01),
      noDoorPanelIntersection:doorProofRun.samples.length>0&&doorProofRun.samples.every(sample=>sample.actor.doorPanelSweepClear),
      noGroundingViolation:doorProofRun.samples.length>0&&doorProofRun.samples.every(sample=>sample.actor.grounded),
      noActorCollision:doorProofRun.samples.length>0&&doorProofRun.samples.every(sample=>sample.actor.actorSeparated),
      exitCompletedOutside:doorProofRun.exitResult?.state==='completed'
        &&doorProofRun.exitResult.position?.x===config.entranceDoor.outsideApproach.x
        &&doorProofRun.exitResult.position?.y===config.entranceDoor.outsideApproach.y,
      barCompletedAndReleased:actor?.lastBarResult?.state==='completed'&&finalState.bar.occupantId===null,
      doorClosedAfterSensorCleared:finalState.entranceDoor.state==='CLOSED'&&entranceSensorActorIds(finalState).length===0
        &&finalState.entranceDoor.reservedBy===null,
      panelGeometryMatchedEverySample:doorProofRun.samples.length>0&&doorProofRun.samples.every(sample=>sample.door.maximumEdgeErrorPx<1e-5),
    };
    doorProofRun.reversalSummary=reversal?{sequence:reversal.sequence,sceneTime:reversal.sceneTime,
      openFractionBefore:reversal.door.beforeOpenFraction,openFractionAfter:reversal.door.openFraction,
      sensorActorIdsBefore:reversal.sensorActorIdsBefore,sensorActorIdsAfter:reversal.sensorActorIdsAfter,
      actorPosition:reversal.actor.position,doorPanelSweepClear:reversal.actor.doorPanelSweepClear}:null;
    doorProofRun.passed=Object.values(doorProofRun.assertions).every(Boolean);
    if(!doorProofRun.finalSnapshot)doorProofRun.finalSnapshot=finalState;
    const saveErrors=[];doorProofRun.artifacts={video:null,guards:null,trace:null};
    if(video){
      try{doorProofRun.video=await video.stop();doorProofRun.videoStoppedAt=new Date().toISOString();doorProofRun.artifacts.video=doorProofRun.video.file;}
      catch(error){doorProofRun.videoError=String(error?.message||error);saveErrors.push(`video: ${doorProofRun.videoError}`);}
    }
    try{
      doorProofRun.guardScreenshot=await captureDoorwayCloseup('standing-club-100-physics-04b-final-door-proof-guards.png');
      doorProofRun.artifacts.guards=doorProofRun.guardScreenshot.file;
    }catch(error){saveErrors.push(`guards: ${String(error?.message||error)}`);}
    const payload={...doorProofRun,recording:undefined,finished:undefined,finalSnapshot:{
      sceneTime:doorProofRun.finalSnapshot.sceneTime,door:doorProofRun.finalSnapshot.entranceDoor,
      sensorActorIds:entranceSensorActorIds(doorProofRun.finalSnapshot),actor:doorProofRun.finalSnapshot.characters.find(item=>item.id===doorProofRun.actorId),
      bar:doorProofRun.finalSnapshot.bar,actorCount:doorProofRun.finalSnapshot.characters.filter(item=>item.user||item.autonomy).length,
    },sourceIdentity,generatedAt:new Date().toISOString()};
    try{
      doorProofRun.artifacts.trace='standing-club-100-physics-04b-final-door-proof-trace.json';
      payload.artifacts.trace=doorProofRun.artifacts.trace;
      doorProofRun.trace=await sendEvidence(doorProofRun.artifacts.trace,
        new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
      doorProofRun.artifacts.trace=doorProofRun.trace.file;
    }catch(error){saveErrors.push(`trace: ${String(error?.message||error)}`);}
    doorProofRun.saveErrors=saveErrors;
    const failedAssertions=Object.entries(doorProofRun.assertions).filter(([,passed])=>!passed).map(([name])=>name);
    const evidenceComplete=doorProofRun.artifacts.video&&doorProofRun.artifacts.guards&&doorProofRun.artifacts.trace;
    evidenceStatus.textContent=doorProofRun.passed&&evidenceComplete
      ?`Anti-crush proof PASS · CLOSING → OPENING · ${doorProofRun.samples.length} fixed-step samples · video/trace/guards saved`
      :`Anti-crush proof REVISE · ${doorProofRun.error||failedAssertions.join(', ')||'evidence incomplete'}${saveErrors.length?` · ${saveErrors.join('; ')}`:''} · trace ${doorProofRun.artifacts.trace?'saved':'not saved'}`;
  }
  return doorProofRun;
}
function finishPerformanceMeasurement(expectedKind=null){
  const active=activeTimingMeasurement;if(!active||(expectedKind&&active.kind!==expectedKind))return null;
  window.clearTimeout(active.timer);
  const elapsedMs=performance.now()-active.startedAt,physical=director.project().characters.filter(actor=>actor.autonomy||actor.user),viewers=physical.filter(actor=>actor.user).length;
  const memoryNow=performance.memory?.usedJSHeapSize??null,memoryValues=[active.memoryAtStart,...active.heapBytes,memoryNow].filter(Number.isFinite);
  const result={kind:active.kind,captureMode:active.kind==='captured'?(CUSTOMER_RUNTIME_QUALITY_MISSION||BALCONY_VISUAL_MISSION||STATIC_BALCONY_BASELINE_MISSION&&window.innerWidth<=360?'downscaled 360x640 canvas.captureStream(30)+MediaRecorder':'canvas.captureStream(30)+MediaRecorder'):'none',
    browserVideoResolution:active.kind==='captured'?(CUSTOMER_RUNTIME_QUALITY_MISSION||BALCONY_VISUAL_MISSION||STATIC_BALCONY_BASELINE_MISSION&&window.innerWidth<=360?{width:360,height:640}:{width:canvas.width,height:canvas.height}):null,
    startedAt:active.wallStartedAt,
    endedAt:new Date().toISOString(),sceneTimeAtStart:active.sceneTimeAtStart,sceneTimeAtEnd:director.sceneTime,
    sceneDurationSeconds:Number((director.sceneTime-active.sceneTimeAtStart).toFixed(3)),
    elapsedMs:Number(elapsedMs.toFixed(1)),frameIntervalMs:{p50:Number(percentile(active.intervals,.5).toFixed(2)),p95:Number(percentile(active.intervals,.95).toFixed(2)),p99:Number(percentile(active.intervals,.99).toFixed(2)),n:active.intervals.length},
    frameRenderMs:{p50:Number(percentile(active.renderMs,.5).toFixed(2)),p95:Number(percentile(active.renderMs,.95).toFixed(2)),p99:Number(percentile(active.renderMs,.99).toFixed(2)),n:active.renderMs.length},
    frameWorkMs:{p50:Number(percentile(active.frameWorkMs,.5).toFixed(2)),p95:Number(percentile(active.frameWorkMs,.95).toFixed(2)),p99:Number(percentile(active.frameWorkMs,.99).toFixed(2)),n:active.frameWorkMs.length},
    browserSchedulingGapMs:{p50:Number(percentile(active.schedulingGapMs,.5).toFixed(2)),p95:Number(percentile(active.schedulingGapMs,.95).toFixed(2)),p99:Number(percentile(active.schedulingGapMs,.99).toFixed(2)),n:active.schedulingGapMs.length},
    animationPoseMsPerFrame:{p50:Number(percentile(active.animationPoseMs,.5).toFixed(3)),p95:Number(percentile(active.animationPoseMs,.95).toFixed(3)),p99:Number(percentile(active.animationPoseMs,.99).toFixed(3)),n:active.animationPoseMs.length},
    spriteFrameBuildMsPerFrame:{p50:Number(percentile(active.spriteBuildMs,.5).toFixed(3)),p95:Number(percentile(active.spriteBuildMs,.95).toFixed(3)),p99:Number(percentile(active.spriteBuildMs,.99).toFixed(3)),n:active.spriteBuildMs.length},
    reportBuildMs:{p50:Number(percentile(active.reportBuildMs,.5).toFixed(2)),p95:Number(percentile(active.reportBuildMs,.95).toFixed(2)),p99:Number(percentile(active.reportBuildMs,.99).toFixed(2)),n:active.reportBuildMs.length},
    directorStepMs:{p50:Number(percentile(active.directorStepMs,.5).toFixed(2)),p95:Number(percentile(active.directorStepMs,.95).toFixed(2)),p99:Number(percentile(active.directorStepMs,.99).toFixed(2)),n:active.directorStepMs.length},
    heapBytes:{supported:memoryValues.length>0,start:active.memoryAtStart,end:memoryNow,p50:memoryValues.length?Number(percentile(memoryValues,.5).toFixed(0)):null,peak:memoryValues.length?Math.max(...memoryValues):null,samples:active.heapBytes.length},
    actorCount:{start:active.actorCountAtStart,end:physical.length,min:active.actorCountMin,max:active.actorCountMax},
    viewerCount:{start:active.viewerCountAtStart,end:viewers,min:active.viewerCountMin,max:active.viewerCountMax},
    renderVisibility:{summary:summarizeRenderVisibility(active.visibilityFrames),frames:active.visibilityFrames},
    customerCharacterRuntime:CUSTOMER_REDESIGN_MISSION?{
      uniqueDesignIds:[...active.customerDesignIds].sort(),designCount:customerRigs.size,
      assetPrepareMs:Number(customerAssetPrepareMs.toFixed(2)),rigAndMaskBuildMs:Number(customerRigBuildMs.toFixed(2)),
      sourceBytes:customerManifest.characters.reduce((sum,item)=>sum+(item.sourceBytes||0),0),
      decodedBodyAndPortraitBytes:customerManifest.characters.reduce((sum,item)=>sum+(item.frameWidthPx*item.frameHeightPx*4)+(128*128*4),0),
      rigCanvasBytes:customerManifest.characters.length*(customerManifest.canvasPx.width*customerManifest.canvasPx.height*4*8),
      profileHeadRadiusPx:customerManifest.profileHeadRadiusPx,headCutoutCount:customerManifest.characters.length,
    }:null,
    spriteFrameCache:measuredSpriteCache(active.spriteCacheStart),
    canvasDiagnostics:{requestedDesynchronized:CANVAS_DESYNCHRONIZED,actual:ctx.getContextAttributes?.()||null,
      contextEvents:canvasContextEvents.slice(),assetLoadStates:assetLoadStates.map(({id,state,width,height,loadMs})=>({id,state,width,height,loadMs})),assetFailures:assetLoadFailures.slice()},
    partyLife:{appearanceIds:[...active.appearanceIds].sort(),customerDesignIds:[...active.customerDesignIds].sort(),danceRoutineIds:[...active.danceRoutineIds].sort(),
      controllerEvents:partyLifeController.snapshot().events.slice(active.partyLifeEventStartIndex)},
    canvas:{width:canvas.width,height:canvas.height},
    balconyArtConfiguration:BALCONY_AUTHORED_ART_MISSION?report.balconyArtConfiguration:SEMANTIC_LAYER_DJ_PROOF_MISSION?{mission:'04F-SEMANTIC-LAYER-AND-DJ-PROOF-08',bay:'east-lower-balcony',compositionEnabled:semanticCompositionEnabled,
      layerOrder:[...SEMANTIC_PROOF_08.eastLower.order],wallSource:'semantic-layer-and-dj-proof-08/east-lower-backwall.png',
      fixedGuests:physical.filter(actor=>actor.autonomy?.zoneId==='east-lower-balcony').map(actor=>({id:actor.id,world:{...actor.position},screenFootPx:actorScreenFoot(actor)})),
      dj:{id:4,world:{...physical.find(actor=>actor.id===4)?.position},screenFootPx:physical.find(actor=>actor.id===4)?actorScreenFoot(physical.find(actor=>actor.id===4)):null,
        poseState:renderState.get(4)?.poseState||null,layerOrder:[...SEMANTIC_PROOF_08.dj.order]},debugOverlay:Boolean(balconyDebugToggle?.checked),actorCount:physical.length}
      :BALCONY_REAL_DECK_PROOF_MISSION?{mission:'04F-BALCONY-REAL-DECK-PROOF-07',bay:'east-lower-balcony',
      prototype:eastLowerPrototypeEnabled?'editable-vector-deck-and-rail':'04F-06-baseline',debugOverlay:Boolean(balconyDebugToggle?.checked),
      sourceLayers:['east-lower-deck.svg','east-lower-front-rail.svg'],actorCount:physical.length}
      :BALCONY_ART_INTEGRATION_MISSION?{composition:integratedBalconyCompositionEnabled?'integrated-source-art':'05-overlay-baseline',
        debugOverlay:Boolean(balconyDebugToggle?.checked),frontRailLayer:integratedBalconyCompositionEnabled?'pixel-matched-source-art-split':'05-screen-space-rail-overlay',actorCount:physical.length}:null,
    diagnostics:{start:active.diagnosticCountStart,end:diagnostics.length}};
  timingMeasurements[active.kind]=result;
  if(active.kind==='captured'){
    completedCapturedMotionTrace=active.motionTrace.slice();
    completedCapturedTransitions=active.transitions.slice();
    completedCapturedCounterflowEvents=active.counterflowEvents.slice();
    completedCapturedVisibilityFrames=active.visibilityFrames.slice();
  }
  activeTimingMeasurement=null;report={...report,timingMeasurements:JSON.parse(JSON.stringify(timingMeasurements))};
  evidenceStatus.textContent=`${result.kind} measurement finished · ${result.frameIntervalMs.n} frame intervals`;
  return result;
}
function startPerformanceMeasurement(kind,durationMs=30000){
  if(!['uncaptured','captured'].includes(kind)||activeTimingMeasurement||!Number.isFinite(durationMs)||durationMs<1000)return false;
  if(kind==='captured'){
    // Keep the measured browser window intact even if screenshot review or
    // trace export happens after the live ring buffer would otherwise roll on.
    motionTrace.length=0;completedCapturedMotionTrace=[];completedCapturedTransitions=[];completedCapturedCounterflowEvents=[];
    transitions.length=0;counterflowEvents.length=0;activeCounterflowPairs.clear();
    stateTransitionCounts.clear();previousActorState.clear();dancingNpcIds.clear();crossingPasses=0;
    congestionPairSamples=0;congestionPairTotal=0;peakCloseActorPairs=0;
    nearbyVisualClonePairSamples=0;nearbyVisualClonePairTotal=0;nearbyVisualClonePairPeak=0;
    renderedLookIds.clear();renderedDanceIds.clear();completedCapturedVisibilityFrames=[];
  }
  const physical=director.project().characters.filter(actor=>actor.autonomy||actor.user),viewers=physical.filter(actor=>actor.user).length,now=performance.now();
  const active={kind,startedAt:now,wallStartedAt:new Date().toISOString(),sceneTimeAtStart:director.sceneTime,durationMs,intervals:[],renderMs:[],directorStepMs:[],heapBytes:[],lastHeapSampleAt:now,
    motionTrace:kind==='captured'?[]:null,transitions:kind==='captured'?[]:null,counterflowEvents:kind==='captured'?[]:null,
    frameWorkMs:[],reportBuildMs:[],schedulingGapMs:[],animationPoseMs:[],spriteBuildMs:[],appearanceIds:new Set(),customerDesignIds:new Set(),danceRoutineIds:new Set(),partyLifeEventStartIndex:partyLifeController.snapshot().events.length,
    spriteCacheStart:snapshotSpriteCacheCounters(),memoryAtStart:performance.memory?.usedJSHeapSize??null,diagnosticCountStart:diagnostics.length,actorCountAtStart:physical.length,visibilityFrames:[],
    actorCountMin:physical.length,actorCountMax:physical.length,viewerCountAtStart:viewers,viewerCountMin:viewers,viewerCountMax:viewers};
  activeTimingMeasurement=active;active.timer=window.setTimeout(()=>finishPerformanceMeasurement(kind),durationMs);
  evidenceStatus.textContent=`กำลังวัดเฟรม ${kind==='captured'?'ขณะบันทึก':'ไม่บันทึกวิดีโอ'} ${Math.round(durationMs/1000)} วินาที · ตัวละครจริง ${physical.length} ตัว`;
  return true;
}
function startNpcEntranceCycle(){
  if(npcEntranceCycle&&['out','in','return'].includes(npcEntranceCycle.stage))return {accepted:false,reason:'cycle-in-progress'};
  entranceCycleSequence+=1;
  const actor=director.characters[3],inside=config.entranceDoor.insideApproach,outside=config.entranceDoor.outsideApproach;
  const direction=Math.hypot(actor.position.x-inside.x,actor.position.y-inside.y)<=Math.hypot(actor.position.x-outside.x,actor.position.y-outside.y)?'out':'in';
  const cycleEventId=`mock:postfix:npc-${direction}:${entranceCycleSequence}`;
  const receipt=director.requestEntrance(3,direction,cycleEventId);
  if(receipt.accepted)npcEntranceCycle={sequence:entranceCycleSequence,stage:direction,eventId:cycleEventId,firstDirection:direction,exitAfterEntry:true,returnInside:true};
  return receipt;
}
document.querySelector('#capture-360').addEventListener('click',()=>capturePng(360,640,evidenceStem+'-360x640.png').then(r=>evidenceStatus.textContent=`Saved ${r.file} · ${r.bytes} bytes`).catch(e=>evidenceStatus.textContent=e.message));
document.querySelector('#capture-1080').addEventListener('click',()=>capturePng(1080,1920,evidenceStem+'-1080x1920.png').then(r=>evidenceStatus.textContent=`Saved ${r.file} · ${r.bytes} bytes`).catch(e=>e.message));
localAudioCaptureFrameButton?.addEventListener('click',async()=>{
  const snapshot=director.project(),hasViewer=snapshot.characters.some(actor=>Boolean(actor.user));
  const stage=snapshot.current?.source==='gift'?'during':hasViewer?'after':'before';
  document.querySelector('#capture-stage').value=stage;
  try{
    const result=await capturePng(360,640,`${AUDIO_PROOF_EVIDENCE_STEM}-${stage}-360x640.png`,{preserveName:true});
    setAudioProofCaptureStatus(`Saved ${result.file} · ${result.bytes} bytes · canvas 360×640`);
  }catch(error){setAudioProofCaptureStatus(`Frame capture failed: ${String(error?.message||error)}`);}
});
document.querySelector('#capture-doorway').addEventListener('click',()=>captureDoorwayCloseup().then(r=>evidenceStatus.textContent=`Saved ${r.file} · ${r.bytes} bytes`).catch(e=>e.message));
document.querySelector('#capture-dj-focus').addEventListener('click',()=>captureOwnerFocus('dj').then(r=>{if(r)evidenceStatus.textContent=Array.isArray(r)?`Saved DJ focus ${r.map(item=>item.file).join(', ')}`:`บันทึกภาพดีเจใกล้แล้ว ${r.file} · ${r.bytes} ไบต์`;}).catch(e=>evidenceStatus.textContent=e.message));
document.querySelector('#capture-balcony-focus').addEventListener('click',()=>captureOwnerFocus('balcony').then(r=>{if(r)evidenceStatus.textContent=Array.isArray(r)?`Saved East Lower focus ${r.map(item=>item.file).join(', ')}`:`บันทึกภาพชั้นลอยใกล้แล้ว ${r.file} · ${r.bytes} ไบต์`;}).catch(e=>evidenceStatus.textContent=e.message));
document.querySelector('#capture-balcony-debug-off').addEventListener('click',()=>captureBalconyDebugPair(false).catch(e=>evidenceStatus.textContent=e.message));
document.querySelector('#capture-balcony-debug-on').addEventListener('click',()=>captureBalconyDebugPair(true).catch(e=>evidenceStatus.textContent=e.message));
document.querySelector('#capture-east-lower-authored-pair').addEventListener('click',()=>captureEastLowerAuthoredPair().catch(e=>evidenceStatus.textContent=e.message));
document.querySelector('#capture-left-wall').addEventListener('click',()=>captureEntranceWall('left').then(r=>evidenceStatus.textContent=`Saved ${r.file} · ${r.bytes} bytes`).catch(e=>e.message));
document.querySelector('#capture-right-wall').addEventListener('click',()=>captureEntranceWall('right').then(r=>evidenceStatus.textContent=`Saved ${r.file} · ${r.bytes} bytes`).catch(e=>e.message));
if(STATIC_BALCONY_BASELINE_MISSION)document.querySelector('#measure-uncaptured').textContent='Measure uncaptured · 60 s';
document.querySelector('#measure-uncaptured').addEventListener('click',()=>{if(!startPerformanceMeasurement('uncaptured',STATIC_BALCONY_BASELINE_MISSION?60000:30000))evidenceStatus.textContent='Measurement unavailable while another phase is active.';});
document.querySelector('#npc-door-cycle').addEventListener('click',()=>{const result=startNpcEntranceCycle();evidenceStatus.textContent=result.accepted?'Director NPC 3 door round-trip requested':`NPC entrance cycle rejected: ${result.reason}`;});
const doorProofButton=document.querySelector('#door-proof');
doorProofButton.hidden=!DOOR_PROOF_MODE;
if(DOOR_PROOF_MODE)evidenceStatus.textContent='Deterministic proof fixture: MinoZ is spawned at walkable (16,16), outside the door sensor; no door state is assigned.';
doorProofButton.addEventListener('click',()=>{void runDoorAntiCrushProof();});
document.querySelector('#capture-trace').addEventListener('click',async()=>{
  try{
    const captured=timingMeasurements.captured;
    const captureStart=captured?.sceneTimeAtStart,captureEnd=captured?.sceneTimeAtEnd;
    const motionSource=completedCapturedMotionTrace.length?completedCapturedMotionTrace:motionTrace;
    const capturedMotionTrace=Number.isFinite(captureStart)&&Number.isFinite(captureEnd)
      ?motionSource.filter(sample=>sample.sceneTime>=captureStart&&sample.sceneTime<=captureEnd)
      :[];
    const transitionSource=completedCapturedTransitions.length?completedCapturedTransitions:transitions;
    const counterflowSource=completedCapturedCounterflowEvents.length?completedCapturedCounterflowEvents:counterflowEvents;
    const capturedTransitions=Number.isFinite(captureStart)&&Number.isFinite(captureEnd)
      ?transitionSource.filter(item=>item.time>=captureStart&&item.time<=captureEnd):[];
    const capturedCounterflowEvents=Number.isFinite(captureStart)&&Number.isFinite(captureEnd)
      ?counterflowSource.filter(item=>item.sceneTime>=captureStart&&item.sceneTime<=captureEnd):[];
    const expectedMotionSampleCount=Number.isFinite(captureStart)&&Number.isFinite(captureEnd)
      ?Math.round((captureEnd-captureStart)/.1):0;
    const firstMotionSampleTime=capturedMotionTrace[0]?.sceneTime??null,lastMotionSampleTime=capturedMotionTrace.at(-1)?.sceneTime??null;
    const motionWindowCovered=expectedMotionSampleCount>0&&capturedMotionTrace.length>=Math.ceil(expectedMotionSampleCount*.98)
      &&firstMotionSampleTime>=captureStart&&firstMotionSampleTime<=captureStart+.15
      &&lastMotionSampleTime<=captureEnd&&lastMotionSampleTime>=captureEnd-.15;
     const payload={mission:SEMANTIC_LAYER_DJ_PROOF_MISSION?'04F-SEMANTIC-LAYER-AND-DJ-PROOF-08':STATIC_BALCONY_BASELINE_MISSION?'05-STATIC-BALCONY-AND-STABILITY-BASELINE-01':BALCONY_AUTHORED_ART_MISSION?'04F-EAST-LOWER-AUTHORED-ART-PROOF-09':BALCONY_REAL_DECK_PROOF_MISSION?'04F-BALCONY-REAL-DECK-PROOF-07':BALCONY_ART_INTEGRATION_MISSION?'04F-BALCONY-ART-INTEGRATION-06':BALCONY_ARCHITECTURE_MISSION?'04F-BALCONY-ARCHITECTURE-AND-PLACEMENT-05':BALCONY_STATIONARY_MISSION?'04F-BALCONY-STATIONARY-VISUAL-FIX-04':OWNER_DEFECT_MISSION?'04E-OWNER-VISIBLE-DEFECT-RECOVERY-02':CUSTOMER_RUNTIME_QUALITY_MISSION?'04F-CUSTOMER-RUNTIME-QUALITY-03':CUSTOMER_REDESIGN_MISSION?'04F-CUSTOMER-CHARACTER-REDESIGN-02':PARTY_LIFE_MISSION?'04F-PARTY-LIFE-VISUAL-SLICE-01':LIGHT_CAMERA_MISSION?'04E-LIVE-LIGHT-AND-CAMERA-01':'04E-CLUB-SPACE-AND-ROLES-01',
      captureLabel:STAGED_EVIDENCE_MISSION?document.querySelector('#record-label').value:null,
      characterPresentationMode:CUSTOMER_REDESIGN_MISSION?'twelve-original-customer-bodies':'legacy-five-body-rigs-with-costume-overlays',
      physicalActorTarget:TARGET_PHYSICAL_COUNT,presentation:presentationController.snapshot(),flowRun:FLOW_RUN,zoneProfile,randomSeed:runtimeSeed,
      activityTargetSpacing:config.activityTargetSpacing,actorMinimumSpacing:config.minimumSpacing,
      startingZoneShares:Object.fromEntries(config.stagingZones.map(zone=>[zone.id,zone.share])),
      viewport:{width:canvas.width,height:canvas.height},videoCaptureResolution:timingMeasurements.captured?.browserVideoResolution||null,
      captureWindow:{sceneTimeStart:captureStart,sceneTimeEnd:captureEnd,
        expectedMotionSampleCount,motionSampleCount:capturedMotionTrace.length,firstMotionSampleTime,lastMotionSampleTime,
        transitionCount:capturedTransitions.length,counterflowEventCount:capturedCounterflowEvents.length,
        aligned:motionWindowCovered&&capturedTransitions.every(item=>item.time>=captureStart&&item.time<=captureEnd)
          &&capturedCounterflowEvents.every(item=>item.sceneTime>=captureStart&&item.sceneTime<=captureEnd)},report,
       settledOccupancy:summarizeSettledOccupancy(capturedMotionTrace),sourceIdentity,
        balconyArtConfiguration:BALCONY_REAL_DECK_PROOF_MISSION?{mission:'04F-BALCONY-REAL-DECK-PROOF-07',bay:'east-lower-balcony',
          prototype:eastLowerPrototypeEnabled?'editable-vector-deck-and-rail':'04F-06-baseline',debugOverlay:Boolean(balconyDebugToggle?.checked),
          guestAnchors:[8,12],otherBaysChanged:false}
          :BALCONY_ART_INTEGRATION_MISSION?{composition:integratedBalconyCompositionEnabled?'integrated-source-art':'05-overlay-baseline',
            debugOverlay:Boolean(balconyDebugToggle?.checked),frontRailLayer:integratedBalconyCompositionEnabled?'pixel-matched-source-art-split':'05-screen-space-rail-overlay'}:null,
      renderDiagnostics:{frameTrace:completedCapturedVisibilityFrames,summary:summarizeRenderVisibility(completedCapturedVisibilityFrames),
        canvas:{width:canvas.width,height:canvas.height,requestedDesynchronized:CANVAS_DESYNCHRONIZED,
          actual:ctx.getContextAttributes?.()||null,events:canvasContextEvents.slice()},
        assetStates:assetLoadStates.map(({id,state,width,height})=>({id,state,width,height})),assetFailures:assetLoadFailures.slice(),
      renderLoop:{scheduler:'single-requestAnimationFrame',frames:renderFrameNumber,lastFrame:latestRenderVisibility,
        frameClearStrategy:'opaque-base-redraw; no clearRect'}},
      motionTrace:capturedMotionTrace,motionTraceExportIntervalSeconds:0.1,transitions:capturedTransitions,counterflowEvents:capturedCounterflowEvents,
      doorStateEvidence,doorCaptureFailures,doorStateTransitions,timingMeasurements,
      eventReceipts:[...eventReceipts.entries()],eventJournal:[...eventJournal],walkCycle:WALK_CYCLE,
      partyLife:partyLifeController.snapshot(),partyLifeCatalog:{looks:partyAppearances.map(({id,label,name,category})=>({id,label:label||name,category})),
        dances:DANCE_ROUTINES.map(({id,label,poses})=>({id,label,poseCount:poses.length,poses}))},
      danceRoutines:DANCE_ROUTINES.map(({id,label,poses})=>({id,label,poses})),walkCycleCount:WALK_CYCLE.length};
    const traceText=JSON.stringify(payload,null,2);
    const compressTrace=STATIC_BALCONY_BASELINE_MISSION||OWNER_DEFECT_MISSION||CUSTOMER_REDESIGN_MISSION||CUSTOMER_REDESIGN_PERF_CONTROL||BALCONY_VISUAL_MISSION;
    const traceBlob=compressTrace
      ?await gzipEvidenceText(traceText)
      :new Blob([traceText],{type:'application/json'});
    const traceExtension=compressTrace?'json.gz':'json';
    const result=await sendEvidence(labelledEvidenceName('trace',traceExtension),traceBlob);
    evidenceStatus.textContent=`Saved ${result.file} · ${result.bytes} bytes`;
  }catch(error){evidenceStatus.textContent=error.message;}
});
const AUDIO_PROOF_EVIDENCE_STEM=GIFT_LIFECYCLE_RECONCILIATION_MODE
  ?`ncc-07m-gift-lifecycle-reconciliation-01-${AUDIO_PROOF_ARM}`
  :'ncc-07l-minimal-local-audio-integration-01';
const AUDIO_PROOF_RESOURCE_PATHS=Object.freeze([
  '/experiments/standing-club-100-physics-entrance-04/preview/index.html',
  '/experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-test-panel.css?mission=07l-minimal-local-audio-integration-01',
  '/experiments/standing-club-100-physics-entrance-04/preview/scene.mjs',
  '/experiments/standing-club-100-physics-entrance-04/preview/local-audio-session.mjs',
  '/experiments/standing-club-100-physics-entrance-04/preview/physics-config.mjs',
  '/public/src/audio-director.mjs',
  '/public/src/world-director.mjs',
  '/public/src/mock-event-source.mjs',
  ...(GIFT_LIFECYCLE_RECONCILIATION_MODE?[
    '/experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-test-panel.mjs',
    '/experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-event-lifecycle.mjs',
  ]:[]),
]);
function bytesToHex(bytes){return[...new Uint8Array(bytes)].map(value=>value.toString(16).padStart(2,'0')).join('');}
async function sha256Hex(data){return bytesToHex(await crypto.subtle.digest('SHA-256',data));}
async function hashAudioProofSources(){
  const resources=[],errors=[];
  for(const path of AUDIO_PROOF_RESOURCE_PATHS){
    try{
      const response=await fetch(path,{cache:'no-store'});
      if(!response.ok)throw new Error(`HTTP ${response.status}`);
      const digest=await sha256Hex(await response.arrayBuffer());
      resources.push({path,sha256:digest});
    }catch(error){errors.push({path,message:String(error?.message||error)});}
  }
  const canonical=resources.map(item=>`${item.path}\t${item.sha256}`).join('\n');
  return{algorithm:'SHA-256; sorted resource path<TAB>hash rows',revision:resources.length===AUDIO_PROOF_RESOURCE_PATHS.length?`local-${await sha256Hex(new TextEncoder().encode(canonical))}`:null,
    expectedResourceCount:AUDIO_PROOF_RESOURCE_PATHS.length,resources,errors};
}
function mediaTrackSnapshot(track){
  let settings=null;try{settings=track.getSettings?.()||null;}catch{}
  return{kind:track.kind,label:track.label,readyState:track.readyState,enabled:track.enabled,settings};
}
function streamTrackSnapshot(stream){return(stream?.getTracks?.()||[]).map(mediaTrackSnapshot);}
function recorderButtonLabel(){
  return LOCAL_AUDIO_PROOF_MODE?'Record 12-second audio + video proof'
    :BALCONY_REAL_DECK_PROOF_MISSION?'Record 12-second in-place motion'
      :SEMANTIC_LAYER_DJ_PROOF_MISSION?'Record 60-second East Lower + DJ motion':'บันทึกการเล่น 60 วินาที';
}
function setRecorderControlLabel(value){
  document.querySelector('#record').textContent=value;
  if(LOCAL_AUDIO_PROOF_MODE&&localAudioRecordButton)localAudioRecordButton.textContent=value;
}
async function buildRecorderMetadata(capture,runId,sequence){
  const snapshot=director.project(),actors=snapshot.characters.filter(actor=>actor.autonomy||actor.user);
  return{
    mission:GIFT_LIFECYCLE_RECONCILIATION_MODE?'07M-GIFT-LIFECYCLE-RECONCILIATION-01':'07L-MINIMAL-LOCAL-AUDIO-INTEGRATION-01',
    captureArm:AUDIO_PROOF_ARM,runId,startedAt:new Date().toISOString(),
    browser:{userAgent:navigator.userAgent,viewport:{width:window.innerWidth,height:window.innerHeight},devicePixelRatio:window.devicePixelRatio,
      canvas:{width:canvas.width,height:canvas.height}},
    scenario:{seed:runtimeSeed,requestedPhysicalActorCount:TARGET_PHYSICAL_COUNT,actorCount:actors.length,npcCount:actors.filter(actor=>actor.autonomy).length,
      viewerSlots:config.viewerActorIds||[0],viewers:actors.filter(actor=>actor.user).map(actor=>({id:actor.id,identityKey:actor.identityKey,displayName:actor.user.displayName,
        position:{...actor.position},action:actor.action?{...actor.action}:null})),directorState:snapshot.state,current:snapshot.current?{...snapshot.current,actors:[...snapshot.current.actors]}:null},
    source:{currentResourceHashes:await hashAudioProofSources(),historicalPreviewManifest:{status:'stale historical manifest; not used as current source identity',sourceRevision:sourceIdentity?.sourceRevision||null}},
    audio:{...localAudioSession.snapshot(),voiceEnabled:localAudioSession.director.voiceEnabled===true,
      outputTrack:localAudioSession.director.mediaDest?.stream?.getAudioTracks?.().map(mediaTrackSnapshot)||[]},
    capture:{sequence,audioIncluded:capture?.audioIncluded===true,videoOnlyReason:capture?.reason||null,
      requestedFrameRate:30,durationLimitMs:motionCaptureDurationMs,trackCounts:{video:capture?.videoTrackCount||0,audio:capture?.audioTrackCount||0},
      inputTracks:streamTrackSnapshot(capture?.stream)},
  };
}
function audioBufferSignal(buffer){
  let samples=0,sumSquares=0,peak=0;
  for(let channel=0;channel<buffer.numberOfChannels;channel++){
    const data=buffer.getChannelData(channel);
    for(let index=0;index<data.length;index++){
      const value=data[index];samples++;sumSquares+=value*value;peak=Math.max(peak,Math.abs(value));
    }
  }
  const rms=samples?Math.sqrt(sumSquares/samples):0;
  return{channels:buffer.numberOfChannels,sampleRate:buffer.sampleRate,sampleFrames:buffer.length,durationSeconds:buffer.duration,
    rms:Number(rms.toFixed(8)),peak:Number(peak.toFixed(8)),nonSilent:rms>0.0001&&peak>0.001,method:'AudioContext.decodeAudioData'};
}
async function sampleDecodedAudioThroughMediaElement(blob,url,context){
  if(!context||typeof context.createMediaElementSource!=='function')return{available:false,nonSilent:false,reason:'same-running-AudioContext media-source probe unavailable'};
  const audio=document.createElement('audio');audio.preload='auto';audio.src=url;
  let source=null,analyser=null;
  try{
    source=context.createMediaElementSource(audio);analyser=context.createAnalyser();analyser.fftSize=2048;source.connect(analyser);
    await audio.play();
    const samples=new Float32Array(analyser.fftSize);let sumSquares=0,count=0,peak=0;
    for(let pass=0;pass<24;pass++){
      analyser.getFloatTimeDomainData(samples);
      for(const value of samples){sumSquares+=value*value;peak=Math.max(peak,Math.abs(value));count++;}
      await new Promise(resolve=>window.setTimeout(resolve,25));
    }
    const rms=count?Math.sqrt(sumSquares/count):0;
    return{available:true,nonSilent:rms>0.0001&&peak>0.001,method:'browser WebM decoder → MediaElementAudioSource → AnalyserNode (no speaker output)',
      sampleCount:count,rms:Number(rms.toFixed(8)),peak:Number(peak.toFixed(8)),durationSeconds:Number.isFinite(audio.duration)?audio.duration:null};
  }catch(error){return{available:false,nonSilent:false,reason:String(error?.message||error)};}
  finally{try{audio.pause();audio.removeAttribute('src');audio.load();source?.disconnect();analyser?.disconnect();}catch{}}
}
async function inspectRecordedAudio(blob,url){
  const context=localAudioSession.director.ac;
  if(!context||context.state==='closed')return{available:false,nonSilent:false,reason:'AudioContext is not available for recorded-media decode'};
  try{
    if(typeof context.decodeAudioData!=='function')throw new Error('decodeAudioData unavailable');
    const buffer=await context.decodeAudioData(await blob.arrayBuffer());
    return{available:true,...audioBufferSignal(buffer)};
  }catch(error){
    const fallback=await sampleDecodedAudioThroughMediaElement(blob,url,context);
    return{...fallback,decodeAudioDataError:String(error?.message||error)};
  }
}
function waitForMediaEvent(media,eventName,timeoutMs=4000){
  return new Promise((resolve,reject)=>{
    const cleanup=()=>{window.clearTimeout(timer);media.removeEventListener(eventName,onReady);media.removeEventListener('error',onError);};
    const onReady=()=>{cleanup();resolve();},onError=()=>{cleanup();reject(new Error('Browser could not decode recorded video metadata'));};
    const timer=window.setTimeout(()=>{cleanup();reject(new Error(`Timed out waiting for recorded video ${eventName}`));},timeoutMs);
    media.addEventListener(eventName,onReady,{once:true});media.addEventListener('error',onError,{once:true});
  });
}
async function inspectRecordedVideo(blob,url){
  const video=document.createElement('video');video.preload='auto';video.muted=true;video.playsInline=true;
  const metadataReady=waitForMediaEvent(video,'loadedmetadata');video.src=url;
  try{
    await metadataReady;
    const frameSamples=[];
    const frameProbe=new Promise(resolve=>{
      let done=false,timer=0;
      const finish=()=>{if(done)return;done=true;window.clearTimeout(timer);resolve();};
      timer=window.setTimeout(finish,5000);
      if(typeof video.requestVideoFrameCallback==='function'){
        const onFrame=(now,metadata)=>{
          frameSamples.push({presentedAtMs:Number(now.toFixed(2)),mediaTime:Number(metadata.mediaTime.toFixed(4)),
            presentedFrames:metadata.presentedFrames,width:metadata.width,height:metadata.height});
          if(frameSamples.length<12&&!done)video.requestVideoFrameCallback(onFrame);else finish();
        };
        video.requestVideoFrameCallback(onFrame);
      }
    });
    await video.play();await frameProbe;video.pause();
    const advancingTimestamps=frameSamples.some((frame,index)=>index>0&&frame.mediaTime>frameSamples[index-1].mediaTime);
    return{available:true,videoWidth:video.videoWidth,videoHeight:video.videoHeight,durationSeconds:Number.isFinite(video.duration)?video.duration:null,
      presentedFrameCount:frameSamples.length,frameSamples,advancingTimestamps,
      decodable:video.videoWidth>0&&video.videoHeight>0&&frameSamples.length>=2&&advancingTimestamps};
  }catch(error){return{available:false,decodable:false,reason:String(error?.message||error)};}
  finally{try{video.pause();video.removeAttribute('src');video.load();}catch{}}
}
async function finalizeRecorderCapture(error=null){
  if(recorderFinalized)return;
  recorderFinalized=true;window.clearTimeout(recorderStopTimer);recorderStopTimer=0;
  if(activeTimingMeasurement?.kind==='captured')finishPerformanceMeasurement('captured');
  const button=document.querySelector('#record');setRecorderControlLabel(recorderButtonLabel());
  const capture=recorderCapture,source=recorderVideoSource,stream=recorderStream,metadata=recorderMetadata;
  const mimeType=recorder?.mimeType||'browser default',tracksBeforeCleanup=streamTrackSnapshot(stream);
  const ownedTracksBeforeCleanup=(capture?.ownedTracks||[]).map(mediaTrackSnapshot);
  const sourceTracksBeforeCleanup=streamTrackSnapshot(source);
  const sharedAudioTracksBeforeCleanup=localAudioSession.director.mediaDest?.stream?.getAudioTracks?.().map(mediaTrackSnapshot)||[];
  const audioIncluded=capture?.audioIncluded===true;
  const blob=new Blob(recordingChunks,{type:mimeType.startsWith('video/')?mimeType:'video/webm'});
  releaseRecorderResources();
  const cleanup={ownedTrackStates:(capture?.ownedTracks||[]).map(mediaTrackSnapshot),sourceTrackStates:(source?.getTracks?.()||[]).map(mediaTrackSnapshot),
    sharedAudioTrackStates:localAudioSession.director.mediaDest?.stream?.getAudioTracks?.().map(mediaTrackSnapshot)||[],audioSession:localAudioSession.snapshot()};
  const buttonText=recorderButtonLabel();setRecorderControlLabel(buttonText);
  if(error){
    latestAudioCaptureReceipt={...(metadata||{}),capture:{...(metadata?.capture||{}),error:String(error?.message||error),mimeType,tracksBeforeCleanup},cleanup};
    window.__latestNccAudioCapture=latestAudioCaptureReceipt;
    setAudioProofCaptureStatus(`Browser MediaRecorder error: ${String(error?.message||error)}`);
    return;
  }
  if(!blob.size){
    latestAudioCaptureReceipt={...(metadata||{}),capture:{...(metadata?.capture||{}),error:'recorder-stopped-without-data',mimeType,tracksBeforeCleanup},cleanup};
    window.__latestNccAudioCapture=latestAudioCaptureReceipt;
    setAudioProofCaptureStatus('Browser MediaRecorder stopped without encoded data.');return;
  }
  setAudioProofCaptureStatus(`Inspecting recorded media · ${blob.size} bytes`);
  let mediaInspection={audio:{available:false,nonSilent:false,reason:'video-only capture'},video:{available:false,decodable:false}};
  let objectUrl=null;
  try{
    objectUrl=URL.createObjectURL(blob);
    if(audioIncluded)mediaInspection.audio=await inspectRecordedAudio(blob,objectUrl);
    mediaInspection.video=await inspectRecordedVideo(blob,objectUrl);
  }catch(inspectionError){mediaInspection.inspectionError=String(inspectionError?.message||inspectionError);}
  finally{if(objectUrl)URL.revokeObjectURL(objectUrl);}
  const finalSnapshot=director.project(),finalActors=finalSnapshot.characters.filter(actor=>actor.autonomy||actor.user);
  const receipt={...(metadata||{}),
    capture:{...(metadata?.capture||{}),mimeType,blobType:blob.type,blobBytes:blob.size,blobSha256:await sha256Hex(await blob.arrayBuffer()),
      audioIncluded,tracksBeforeCleanup,ownedTracksBeforeCleanup,sourceTracksBeforeCleanup,sharedAudioTracksBeforeCleanup},
    mediaInspection,cleanup,
    runtime:{actorCount:finalActors.length,npcCount:finalActors.filter(actor=>actor.autonomy).length,
      viewers:finalActors.filter(actor=>actor.user).map(actor=>({id:actor.id,identityKey:actor.identityKey,displayName:actor.user.displayName,
        position:{...actor.position},action:actor.action?{...actor.action}:null})),current:finalSnapshot.current?{...finalSnapshot.current,actors:[...finalSnapshot.current.actors]}:null,
      bar:finalSnapshot.bar?{...finalSnapshot.bar}:null,door:finalSnapshot.entranceDoor?{...finalSnapshot.entranceDoor}:null,
      eventReceipts:[...eventReceipts.entries()].slice(-12),eventJournal:eventJournal.slice(),diagnostics:diagnostics.slice(-20),
      collisionViolations:collisionViolationCount,groundingViolations,groundSupportViolations},
    ownerLifecycle:window.__thaiMockLiveTestLab?.evidence?.()||null,
  };
  latestAudioCaptureReceipt=receipt;window.__latestNccAudioCapture=receipt;
  if(LOCAL_AUDIO_PROOF_MODE){
    try{
      const repeatSuffix=(metadata?.capture?.sequence||1)>1?'-repeat':'';
      const saved=await sendEvidence(`${AUDIO_PROOF_EVIDENCE_STEM}-audio-video${repeatSuffix}.webm`,blob);
      const jsonBlob=new Blob([JSON.stringify({...receipt,saved:{file:saved.file,bytes:saved.bytes}},null,2)],{type:'application/json'});
      const receiptSaved=await sendEvidence(`${AUDIO_PROOF_EVIDENCE_STEM}-capture${repeatSuffix}.json`,jsonBlob);
      const audioSummary=receipt.mediaInspection.audio.nonSilent?'non-silent audio decoded':`audio NOT VERIFIED · ${receipt.mediaInspection.audio.reason||'silent signal'}`;
      setAudioProofCaptureStatus(`Saved ${saved.file} · ${saved.bytes} bytes · ${mimeType} · ${tracksBeforeCleanup.filter(track=>track.kind==='audio').length} audio track · ${audioSummary} · ${receiptSaved.file}`);
    }catch(saveError){setAudioProofCaptureStatus(`Recorded media inspection complete; evidence save failed: ${String(saveError?.message||saveError)}`);}
  }else{
    try{const result=await sendEvidence(labelledEvidenceName('motion','webm'),blob);setAudioProofCaptureStatus(`Saved ${result.file} · ${result.bytes} bytes`);
    }catch(saveError){setAudioProofCaptureStatus(`Video evidence save failed: ${String(saveError?.message||saveError)}`);}
  }
}
function supportedRecorderMime(audioIncluded){
  const candidates=audioIncluded?['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm']
    :['video/webm;codecs=vp9','video/webm;codecs=vp8'];
  return candidates.find(type=>MediaRecorder.isTypeSupported?.(type))||'';
}
function makeVideoOnlyCapture(source,reason){
  const tracks=source?.getVideoTracks?.()||[];
  return{stream:source,audioIncluded:false,reason,ownedTracks:[],videoTrackCount:tracks.length,audioTrackCount:0,cleanup(){}};
}
document.querySelector('#record').addEventListener('click',async()=>{
  if(recorder?.state==='recording'){
    evidenceStatus.textContent='Stopping browser recording and inspecting media…';recorder.stop();return;
  }
  if(recorder?.state==='inactive'&&!recorderFinalized){
    await new Promise(resolve=>window.setTimeout(resolve,300));await finalizeRecorderCapture();return;
  }
  const captureSequence=LOCAL_AUDIO_PROOF_MODE?++localAudioRecordingSequence:null;
  if(LOCAL_AUDIO_PROOF_MODE){try{sessionStorage.setItem(AUDIO_PROOF_SEQUENCE_KEY,String(captureSequence));}catch{}}
  const runId=`${AUDIO_PROOF_EVIDENCE_STEM}-${captureSequence||'standard'}-${new Date().toISOString().replace(/[:.]/g,'-')}`;
  try{
    videoCaptureSession=CUSTOMER_RUNTIME_QUALITY_MISSION||BALCONY_VISUAL_MISSION||STATIC_BALCONY_BASELINE_MISSION&&window.innerWidth<=360
      ?startDownscaledCanvasCapture(canvas,{width:360,height:640,fps:30}):null;
    recorderVideoSource=videoCaptureSession?.stream||canvas.captureStream(30);
    recorderCapture=localAudioSession.createCapture(recorderVideoSource);
    recorderStream=recorderCapture.stream;
    if(!recorderStream)throw new Error('No recorder MediaStream is available');
    const mimeType=supportedRecorderMime(recorderCapture.audioIncluded);
    try{recorder=mimeType?new MediaRecorder(recorderStream,{mimeType}):new MediaRecorder(recorderStream);}
    catch(error){
      if(!recorderCapture.audioIncluded)throw error;
      const reason=`combined-audio-recorder-unsupported:${String(error?.message||error)}`;
      recorderCapture.cleanup();recorderCapture=makeVideoOnlyCapture(recorderVideoSource,reason);recorderStream=recorderVideoSource;
      const videoMime=supportedRecorderMime(false);recorder=videoMime?new MediaRecorder(recorderStream,{mimeType:videoMime}):new MediaRecorder(recorderStream);
    }
    recorderMetadata=LOCAL_AUDIO_PROOF_MODE?await buildRecorderMetadata(recorderCapture,runId,captureSequence):null;
    recordingChunks=[];recorderFinalized=false;
  }catch(error){
    releaseRecorderResources();recorderFinalized=true;
    setAudioProofCaptureStatus(`Browser capture setup failed: ${String(error?.message||error)}`);return;
  }
  recorder.ondataavailable=event=>{if(event.data.size)recordingChunks.push(event.data);};
  recorder.onerror=event=>{void finalizeRecorderCapture(event?.error||event);};
  recorder.onstop=()=>{void finalizeRecorderCapture();};
  if(!startPerformanceMeasurement('captured',motionCaptureDurationMs)){
    releaseRecorderResources();recorderFinalized=true;recorder=null;
    setAudioProofCaptureStatus('Recording is unavailable while another measurement is active.');return;
  }
  try{
    recorder.start(250);setRecorderControlLabel(LOCAL_AUDIO_PROOF_MODE?'Recording audio + video…':'กำลังบันทึก… กดเพื่อหยุด');
    recorderStopTimer=window.setTimeout(()=>{if(recorder?.state==='recording')recorder.stop();},motionCaptureDurationMs);
    const trackKinds=streamTrackSnapshot(recorderStream).map(track=>`${track.kind}:${track.readyState}`).join(', ');
    setAudioProofCaptureStatus(`MediaRecorder ${recorder.mimeType||'browser default'} · ${videoCaptureSession?.width||canvas.width}×${videoCaptureSession?.height||canvas.height} · ${recorderCapture.audioIncluded?'audio+video':'video only'} (${recorderCapture.reason||'audio included'}) · ${trackKinds}`);
  }catch(error){
    if(activeTimingMeasurement?.kind==='captured')finishPerformanceMeasurement('captured');
    releaseRecorderResources();recorderFinalized=true;setRecorderControlLabel(recorderButtonLabel());
    setAudioProofCaptureStatus(`Browser recording start failed: ${String(error?.message||error)}`);
  }
});
localAudioRecordButton?.addEventListener('click',()=>document.querySelector('#record').click());

function exportContactSheet(){
  const sheet=document.createElement('canvas');sheet.width=1680;sheet.height=1170;const c=sheet.getContext('2d');c.fillStyle='#10061c';c.fillRect(0,0,sheet.width,sheet.height);c.fillStyle='#ffdc69';c.font='bold 25px system-ui';c.fillText('MAYA VALE · ARTICULATED MOTION FRAME KEYS',24,33);
  const cellW=210,cellH=140,top=54,scaleFactor=.64;
  for(let i=0;i<WALK_CYCLE.length;i++){const x=i*cellW;c.strokeStyle='#6c397e';c.strokeRect(x+5,top,cellW-10,cellH-5);c.fillStyle='#eedaf6';c.font='bold 15px system-ui';c.fillText(`WALK ${String(i+1).padStart(2,'0')}`,x+12,top+19);drawArticulatedRig(c,npcRigs.get(1),{x:x+105,y:top+cellH-13},sampleWalkPose(i/WALK_CYCLE.length),{scaleFactor});}
  const danceTop=top+cellH+20,tileW=210,tileH=134;
  DANCE_ROUTINES.forEach((routine,index)=>{const x=(index%8)*tileW,y=danceTop+Math.floor(index/8)*tileH;c.strokeStyle='#5d326e';c.strokeRect(x+5,y,tileW-10,tileH-4);c.fillStyle='#ffe55f';c.font='bold 13px system-ui';c.fillText(`${index+1}. ${routine.label}`,x+11,y+18);routine.poses.slice(0,3).forEach((_,poseIndex)=>{const poseValue=sampleDancePose(routine.id,poseIndex*(routine.beats*60/DANCE_BPM/3),0);drawArticulatedRig(c,npcRigs.get(1),{x:x+42+poseIndex*58,y:y+tileH-12},poseValue,{scaleFactor:.42});});});
  return new Promise(resolve=>sheet.toBlob(resolve,'image/png'));
}
document.querySelector('#capture-contact').addEventListener('click',()=>exportContactSheet().then(blob=>sendEvidence('standing-club-100-physics-04e-club-space-and-roles-contact-sheet.png',blob)).then(r=>evidenceStatus.textContent=`Saved ${r.file} · ${r.bytes} bytes`).catch(e=>evidenceStatus.textContent=e.message));

window.__standingClubPhysics=Object.freeze({
  presentation:()=>presentationController.snapshot(),
  replay:replayJoinBar,join:emitJoin,exit:emitExit,bar:()=>emitComment('BAR'),dance:()=>emitComment('DANCE'),gift:emitGift,
  report:()=>({report,motionTrace:motionTrace.slice(),transitions:transitions.slice(),counterflowEvents:counterflowEvents.slice(),
    crossingPasses,doorStateEvidence:{...doorStateEvidence},doorCaptureFailures:doorCaptureFailures.slice(),timingMeasurements:JSON.parse(JSON.stringify(timingMeasurements)),sourceIdentity}),
  localAudioDiagnostics:()=>({mode:LOCAL_AUDIO_PROOF_MODE,session:localAudioSession.snapshot(),voiceEnabled:localAudioSession.director.voiceEnabled===true,
    outputTracks:localAudioSession.director.mediaDest?.stream?.getAudioTracks?.().map(mediaTrackSnapshot)||[],
    recorderState:recorder?.state||'inactive',recorderMimeType:recorder?.mimeType||null,recorderTracks:streamTrackSnapshot(recorderStream),
    latestCapture:latestAudioCaptureReceipt}),
  captureAudioProofFrame:stage=>{
    if(!LOCAL_AUDIO_PROOF_MODE)throw new Error('Local audio proof capture is not enabled');
    const validStage=['before','during','after'].includes(stage)?stage:'during';
    document.querySelector('#capture-stage').value=validStage;
    return capturePng(360,640,`${AUDIO_PROOF_EVIDENCE_STEM}-${validStage}-360x640.png`,{preserveName:true});
  },
  manifest:Object.freeze({targetNPCCount:TARGET_NPC_COUNT,targetPhysicalCount:TARGET_PHYSICAL_COUNT,
    mockViewerScenario:TWO_VIEWER_100_SCENARIO?'two-viewer-100-slot':TWO_VIEWER_20_SCENARIO?'two-viewer-20-slot':'single-viewer-default',viewerActorIds:config.viewerActorIds||[0],viewerEntryTargets:config.viewerEntryTargets,
    collisionMatrix:{actorActor:'pass-through',staticWorld:'solid',doorPanels:'solid',floorSupport:'required',barReservation:'logical-exclusive',decorativeCharacters:0},
    staticSolids:config.worldPhysics.solids.map(({id,category,shape})=>({id,category,shape})),door:config.entranceDoor,guards:config.guardActorIds,
    stagingZones:config.stagingZones,roleZones:config.roleZones,roleSurfaces:config.roleSurfaces,
    activityTargetPlacement:config.activityTargetPlacement,
    activityTargets:config.activities.map(({id,kind,zoneId,groupId,target})=>({id,kind,zoneId,groupId,target:{...target}})),
    decorativeCrowd:{count:0,simulated:false},backgroundRoles:{dj:{simulated:true,actorId:4},barService:{simulated:false}},
    tables:CLUB_STANDING_TABLES,walkCycle:WALK_CYCLE.length,danceRoutines:DANCE_ROUTINES.map(({id,label})=>({id,label})),autonomyActors:config.actors}),
  entranceDiagnostics:()=>{
    const snapshot=director.project(),door=snapshot.entranceDoor;
    const viewer=snapshot.characters.find(actor=>actor.identityKey===`id:${VIEWER.providerUserId}`)||null;
    const radius=viewer?config.worldPhysics.viewerRadius:0;
    const panels=createSlidingDoorPanels(config.entranceDoor,door.openFraction);
    return {door:{...door,...doorGeometryParity(door)},sensorActorIds:entranceSensorActorIds(snapshot),
      panelColliders:panels.map(panel=>({id:panel.id,shape:panel.shape,vertices:panel.vertices.map(point=>({...point}))})),
      viewer:viewer?{id:viewer.id,identityKey:viewer.identityKey,position:{...viewer.position},action:viewer.action?{...viewer.action,route:undefined}:null,
        lastEntranceResult:viewer.lastEntranceResult?{...viewer.lastEntranceResult}:null,
        supportSurfaceId:config.groundSupportAt(viewer.position,radius)?.surfaceId||null,
        supported:config.groundSupportAt(viewer.position,radius)!==null,
        worldClear:sweptCircleClear(world,viewer.position,viewer.position,radius),
        panelClear:sweptCircleClearAgainstSolids(viewer.position,viewer.position,radius,panels)}:null};
  },
  mockViewerDiagnostics:()=>{
    const snapshot=director.project(),actors=snapshot.characters.filter(actor=>actor.autonomy||actor.user);
    return {scenario:TWO_VIEWER_100_SCENARIO?'two-viewer-100-slot':TWO_VIEWER_20_SCENARIO?'two-viewer-20-slot':'single-viewer-default',actorCapacity:snapshot.actorCapacity,
      activeActorCount:actors.length,npcCount:actors.filter(actor=>actor.autonomy).length,
      viewerSlots:config.viewerActorIds||[0],viewerSlotLifecycle:{releaseOnSafeExit:config.releaseViewerSlotsOnSafeExit,
        exitClearTarget:config.viewerExitClearTarget?{...config.viewerExitClearTarget}:null},
      viewers:actors.filter(actor=>actor.user).map(actor=>({id:actor.id,identityKey:actor.identityKey,
        user:actor.user,position:{...actor.position},action:actor.action?{...actor.action}:null,
        lastEntranceResult:actor.lastEntranceResult?{...actor.lastEntranceResult}:null,
        lastBarResult:actor.lastBarResult?{...actor.lastBarResult}:null,
        supported:config.groundSupportAt(actor.position,config.worldPhysics.viewerRadius)!==null})),
      viewerSlotState:(config.viewerActorIds||[]).map(id=>{
        const actor=snapshot.characters[id],radius=actor.user?config.worldPhysics.viewerRadius:config.worldPhysics.actorRadius;
        return {id,identityKey:actor.identityKey,user:actor.user,avatarRef:actor.avatarRef,position:{...actor.position},
          action:actor.action?{...actor.action,route:undefined}:null,
          lastEntranceResult:actor.lastEntranceResult?{...actor.lastEntranceResult}:null,
          lastBarResult:actor.lastBarResult?{...actor.lastBarResult}:null,
          supported:config.groundSupportAt(actor.position,radius)!==null,
          worldClear:sweptCircleClear(world,actor.position,actor.position,radius),
          panelClear:sweptCircleClearAgainstSolids(actor.position,actor.position,radius,createSlidingDoorPanels(config.entranceDoor,snapshot.entranceDoor.openFraction))};
      }),
      current:snapshot.current?{...snapshot.current,actors:[...snapshot.current.actors]}:null,
      queue:director.queueSnapshot(),queueStats:{...snapshot.stats},
      bar:snapshot.bar?{...snapshot.bar}:null,entranceDoor:snapshot.entranceDoor?{...snapshot.entranceDoor}:null,
      sensorActorIds:entranceSensorActorIds(snapshot),collisionViolations:collisionViolationCount,groundingViolations,groundSupportViolations};
  },
  pause:()=>director.pause(),resume:()=>director.start(),stop:()=>director.stop(),
  npcEntranceCycle:startNpcEntranceCycle,measure:(kind,durationMs)=>startPerformanceMeasurement(kind,durationMs),
  partyLife:Object.freeze({setAppearance:(actorId,lookId)=>partyLifeController.setAppearance(actorId,lookId,latestSceneTime),
    playDance:(actorId,routineId)=>partyLifeController.playDance(actorId,routineId,latestSceneTime),
    stopDance:actorId=>partyLifeController.stopDance(actorId,latestSceneTime),
    snapshot:()=>partyLifeController.snapshot(),lookCatalog:PARTY_APPEARANCE_LOOKS,danceCatalog:DANCE_ROUTINES}),
  partyLifeControls:Object.freeze({applyAppearance:()=>document.querySelector('#party-apply-look').click(),
    playDance:()=>document.querySelector('#party-play-dance').click(),startShowcase:()=>document.querySelector('#party-record-showcase').click()}),
  captureContactSheet:exportContactSheet,collisionDiagnostics:()=>({collisionSamples:collisionSampleCount,collisionViolations:collisionViolationCount,
    expectedActorOverlapPairSamples,actorOverlapSampleFrames,collisionMatrix:{actorActor:'pass-through',staticWorld:'solid',doorPanels:'solid',floorSupport:'required',barReservation:'logical-exclusive',decorativeCharacters:'nonphysical'},
    groundingChecks,groundingViolations,groundSupportViolations,runtimeCollisionFailures:runtimeCollisionFailures.slice(),frameIntervals:frameIntervals.slice(),diagnostics:diagnostics.slice()}),
});
