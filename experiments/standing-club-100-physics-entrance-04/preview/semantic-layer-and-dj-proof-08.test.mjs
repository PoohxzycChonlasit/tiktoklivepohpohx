import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { balconyRoleAssignments } from './club-space-roles.mjs';
import { SEMANTIC_PROOF_08, drawDjPerformance, drawEastLowerFrontRail08, sampleDjPerformance } from './semantic-layer-and-dj-proof-08.mjs';

const root=path.dirname(fileURLToPath(import.meta.url));

test('04F-08 applies the rail-clearance anchor only as a mission-scoped override',()=>{
  const baseline=balconyRoleAssignments(100).filter(actor=>actor.zoneId==='east-lower-balcony');
  assert.deepEqual(baseline.map(actor=>[actor.start.x,actor.start.y]),[[25,19],[25,22]]);
  const proof=balconyRoleAssignments(100,{startOverrides:{'east-lower-balcony':[{x:24,y:19},{x:24,y:22}]}})
    .filter(actor=>actor.zoneId==='east-lower-balcony');
  assert.deepEqual(proof.map(actor=>[actor.start.x,actor.start.y]),[[24,19],[24,22]]);
  assert.deepEqual(SEMANTIC_PROOF_08.eastLower.actorIds,[8,12]);
  assert.equal(SEMANTIC_PROOF_08.eastLower.correctedAnchorX,24);
  assert.deepEqual(SEMANTIC_PROOF_08.eastLower.order,['rear-wall-windows','deck-and-fascia','building-side-trim','fixed-guests','single-foreground-rail']);
});

test('04F-08 DJ performance selects repeatable authored phases without changing world position',()=>{
  const times=[0,1.31,2.41,3.91,4.61,5.2];
  const states=times.map(time=>sampleDjPerformance(time).state);
  assert.deepEqual(states,['neutral','mixer-hand','adjust-controls','audience-gesture','return-neutral','neutral']);
  for(const time of [0,1.38,2.51,4.02,5.19]){
    const pose=sampleDjPerformance(time);
    assert.ok(pose.blend>=0&&pose.blend<=1);
    assert.equal(sampleDjPerformance(time).state,pose.state);
  }
  assert.deepEqual(SEMANTIC_PROOF_08.dj.footWorld,{x:21,y:21});
  assert.equal(SEMANTIC_PROOF_08.dj.frames.neutral.alphaBounds[3],875);
  assert.deepEqual(SEMANTIC_PROOF_08.dj.frames.mixerHand.alphaBounds,[233,58,743,1655]);
  assert.deepEqual(SEMANTIC_PROOF_08.dj.frames.adjustControls.alphaBounds,[169,53,761,1652]);
  assert.deepEqual(SEMANTIC_PROOF_08.dj.frames.audienceGesture.alphaBounds,[78,55,747,1654]);
});

test('04F-08 pose frames share the fixed foot line during crossfade',()=>{
  const calls=[];
  const ctx={save(){},restore(){},drawImage(image,x,y,width,height){calls.push({image:image.id,x,y,width,height});},globalAlpha:1};
  const images={neutral:{id:'neutral',naturalWidth:512,naturalHeight:896},
    mixerHand:{id:'mixerHand',naturalWidth:948,naturalHeight:1659},
    adjustControls:{id:'adjustControls',naturalWidth:948,naturalHeight:1659},
    audienceGesture:{id:'audienceGesture',naturalWidth:948,naturalHeight:1659}};
  const foot={x:451,y:486};
  drawDjPerformance(ctx,images,foot,1.31,1.5);
  assert.equal(calls.length,2);
  for(const call of calls){
    const key=call.image;
    const bottom=SEMANTIC_PROOF_08.dj.frames[key].alphaBounds[3];
    const fit=call.height/images[key].naturalHeight;
    assert.ok(Math.abs(call.y+bottom*fit-foot.y)<1e-8,`${key} lower alpha edge stays on the fixed stage foot line`);
  }
});

test('04F-08 single foreground railing uses its own registered SVG viewBox',()=>{
  const calls=[];
  drawEastLowerFrontRail08({drawImage(...args){calls.push(args.slice(1));}},{id:'rail'});
  assert.deepEqual(calls,[[676,420,270,100]]);
});

test('04F-08 keeps replacement art and same-state comparison confined to East Lower and DJ',async()=>{
  const [scene,html,server,backwall,deck,rail,trim,stage,mixer,front]=await Promise.all([
    readFile(path.join(root,'scene.mjs'),'utf8'),readFile(path.join(root,'index.html'),'utf8'),readFile(path.join(root,'capture-server.py'),'utf8'),
    readFile(path.join(root,'assets/semantic-layer-and-dj-proof-08/east-lower-backwall.png')),
    readFile(path.join(root,'assets/semantic-layer-and-dj-proof-08/east-lower-deck.svg'),'utf8'),
    readFile(path.join(root,'assets/semantic-layer-and-dj-proof-08/east-lower-front-rail.svg'),'utf8'),
    readFile(path.join(root,'assets/semantic-layer-and-dj-proof-08/east-lower-building-trim.svg'),'utf8'),
    readFile(path.join(root,'assets/semantic-layer-and-dj-proof-08/dj-stage-floor.svg'),'utf8'),
    readFile(path.join(root,'assets/semantic-layer-and-dj-proof-08/dj-mixer-deck.svg'),'utf8'),
    readFile(path.join(root,'assets/semantic-layer-and-dj-proof-08/dj-console-front.svg'),'utf8'),
  ]);
  assert.ok(backwall.length>100_000);
  for(const [source,id] of [[deck,'deck-surface-and-mask'],[rail,'east-lower-single-foreground-railing'],[trim,'east-lower-building-foreground-trim'],[stage,'dj-stage-floor-replacement'],[mixer,'independent-mixer-equipment'],[front,'independent-foreground-console-panel']])
    assert.ok(source.includes(`id="${id}"`),`${id} is a named editable layer`);
  assert.match(html,/semantic-composition-toggle/);
  assert.match(scene,/semanticCompositionEnabled/);
  assert.match(scene,/balconyStartOverrides:SEMANTIC_LAYER_DJ_PROOF_MISSION/);
  assert.match(scene,/drawEastLowerBaselineRail08/);
  assert.match(scene,/compositionEnabled:semanticCompositionEnabled/);
  const captureFinalizer=scene.slice(scene.indexOf('function finishPerformanceMeasurement'),scene.indexOf('function startPerformanceMeasurement'));
  assert.match(captureFinalizer,/fixedGuests:physical\.filter\(/);
  assert.match(captureFinalizer,/actorCount:physical\.length/);
  assert.doesNotMatch(captureFinalizer,/active\.filter\(/);
  const captureTrace=scene.slice(scene.indexOf("document.querySelector('#capture-trace')"),scene.indexOf('async function finalizeRecorderCapture'));
  assert.match(captureTrace,/mission:SEMANTIC_LAYER_DJ_PROOF_MISSION\?'04F-SEMANTIC-LAYER-AND-DJ-PROOF-08'/);
  assert.match(server,/ncc-04f-semantic-layer-and-dj-proof-08-100-before-360x640\.png/);
  assert.match(server,/ncc-04f-semantic-layer-and-dj-proof-08-100-before-east-lower-focus-1080x1920\.png/);
  assert.match(server,/ncc-04f-semantic-layer-and-dj-proof-08-100-after-dj-focus-360x640\.png/);
  assert.match(server,/ncc-04f-semantic-layer-and-dj-proof-08-100-semantic-layer-and-dj-proof-08-motion\.webm/);
});
