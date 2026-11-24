import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createLocalAudioSession } from './local-audio-session.mjs';

class FakeTrack {
  constructor(kind, label = kind) { this.kind = kind; this.label = label; this.readyState = 'live'; this.cloneCount = 0; }
  clone() { this.cloneCount += 1; return new FakeTrack(this.kind, `${this.label}-clone-${this.cloneCount}`); }
  stop() { this.readyState = 'ended'; }
}

class FakeStream {
  constructor(tracks = []) { this.tracks = [...tracks]; }
  addTrack(track) { this.tracks.push(track); }
  getTracks() { return [...this.tracks]; }
  getVideoTracks() { return this.tracks.filter((track) => track.kind === 'video'); }
  getAudioTracks() { return this.tracks.filter((track) => track.kind === 'audio'); }
}

function fakeContext() {
  const listeners = new Set();
  return {
    state: 'suspended', sampleRate: 48000,
    addEventListener(name, listener) { if (name === 'statechange') listeners.add(listener); },
    removeEventListener(name, listener) { if (name === 'statechange') listeners.delete(listener); },
    change(state) { this.state = state; for (const listener of listeners) listener(); },
  };
}

function createFakeDirectorClass({ startState = 'running' } = {}) {
  const instances = [];
  class FakeDirector {
    constructor({ onError = () => {} } = {}) {
      this.onError = onError;
      this.ac = null;
      this.enabled = false;
      this.arming = false;
      this.bpm = 120;
      this.voiceEnabled = true;
      this.startCount = 0;
      this.stopCount = 0;
      this.pauseCount = 0;
      this.captureCount = 0;
      this.baseAudioTrack = new FakeTrack('audio', 'destination');
      instances.push(this);
    }
    async start() {
      this.startCount += 1;
      this.arming = true;
      await Promise.resolve();
      this.ac = fakeContext();
      this.ac.change(startState);
      this.enabled = startState === 'running';
      this.arming = false;
      if (startState === 'unavailable') this.onError('Web Audio is unavailable');
    }
    pause() { this.pauseCount += 1; this.enabled = false; }
    setVoiceEnabled(enabled) { this.voiceEnabled = Boolean(enabled); }
    stop() {
      this.stopCount += 1;
      this.enabled = false;
      const context = this.ac;
      this.ac = null;
      context?.change('closed');
    }
    captureMix(videoTrack) {
      this.captureCount += 1;
      return new FakeStream([videoTrack, this.baseAudioTrack]);
    }
  }
  return { FakeDirector, instances };
}

test('local audio is disabled by default and creates one dormant AudioDirector', () => {
  const { FakeDirector, instances } = createFakeDirectorClass();
  const states = [];
  const audio = createLocalAudioSession({ AudioDirectorType: FakeDirector, MediaStreamType: FakeStream, onState: (state) => states.push(state.state) });
  assert.equal(instances.length, 1);
  assert.deepEqual(audio.snapshot(), {
    requested: false, state: 'disabled', contextState: 'none', audioEnabled: false, bpm: 120, sampleRate: null, error: null,
  });
  assert.equal(instances[0].startCount, 0);
  assert.equal(instances[0].voiceEnabled, false);
  assert.deepEqual(states, []);
});

test('enable starts the existing AudioDirector once and reports its real running state', async () => {
  const { FakeDirector, instances } = createFakeDirectorClass();
  const audio = createLocalAudioSession({ AudioDirectorType: FakeDirector, MediaStreamType: FakeStream });
  const started = await audio.enable();
  assert.equal(started.state, 'running');
  assert.equal(started.contextState, 'running');
  assert.equal(started.sampleRate, 48000);
  assert.equal(instances.length, 1);
  assert.equal(instances[0].startCount, 1);
  assert.equal(instances[0].voiceEnabled, false);
  await audio.enable();
  assert.equal(instances[0].startCount, 1);
});

test('capture clones one audio and one video track and preserves the shared audio destination', async () => {
  const { FakeDirector, instances } = createFakeDirectorClass();
  const audio = createLocalAudioSession({ AudioDirectorType: FakeDirector, MediaStreamType: FakeStream });
  await audio.enable();
  const videoTrack = new FakeTrack('video', 'canvas');
  const source = new FakeStream([videoTrack]);
  const capture = audio.createCapture(source);
  assert.equal(capture.audioIncluded, true);
  assert.equal(capture.videoTrackCount, 1);
  assert.equal(capture.audioTrackCount, 1);
  assert.deepEqual(capture.stream.getTracks().map((track) => track.kind), ['video', 'audio']);
  assert.notEqual(capture.stream.getAudioTracks()[0], instances[0].baseAudioTrack);
  capture.cleanup();
  assert.equal(capture.stream.getAudioTracks()[0].readyState, 'ended');
  assert.equal(instances[0].baseAudioTrack.readyState, 'live');
  assert.equal(instances[0].captureCount, 1);
});

test('disabled and unavailable capture paths truthfully fall back to the source video stream', async () => {
  const { FakeDirector } = createFakeDirectorClass();
  const video = new FakeStream([new FakeTrack('video', 'canvas')]);
  const disabled = createLocalAudioSession({ AudioDirectorType: FakeDirector, MediaStreamType: FakeStream }).createCapture(video);
  assert.equal(disabled.stream, video);
  assert.equal(disabled.audioIncluded, false);
  assert.equal(disabled.reason, 'audio-disabled');

  const audio = createLocalAudioSession({ AudioDirectorType: createFakeDirectorClass({ startState: 'suspended' }).FakeDirector, MediaStreamType: FakeStream });
  assert.equal((await audio.enable()).state, 'suspended');
  const suspended = audio.createCapture(video);
  assert.equal(suspended.stream, video);
  assert.equal(suspended.audioIncluded, false);
  assert.equal(suspended.reason, 'audio-suspended');
});

test('disable closes the context and returns to disabled state', async () => {
  const { FakeDirector, instances } = createFakeDirectorClass();
  const audio = createLocalAudioSession({ AudioDirectorType: FakeDirector, MediaStreamType: FakeStream });
  await audio.enable();
  const result = await audio.disable();
  assert.equal(result.state, 'disabled');
  assert.equal(result.contextClosed, true);
  assert.equal(instances[0].stopCount, 1);
  assert.equal(audio.snapshot().contextState, 'none');
});

test('reset and repeat recording reuse the one Director without killing its destination track', async () => {
  const { FakeDirector, instances } = createFakeDirectorClass();
  const audio = createLocalAudioSession({ AudioDirectorType: FakeDirector, MediaStreamType: FakeStream });
  const video1 = new FakeStream([new FakeTrack('video', 'canvas-1')]);
  await audio.enable();
  const first = audio.createCapture(video1);
  assert.equal(first.audioIncluded, true);
  first.cleanup();
  await audio.disable();
  assert.equal(audio.snapshot().state, 'disabled');
  assert.equal((await audio.enable()).state, 'running');
  const second = audio.createCapture(new FakeStream([new FakeTrack('video', 'canvas-2')]));
  assert.equal(second.audioIncluded, true);
  assert.equal(instances.length, 1);
  assert.equal(instances[0].startCount, 2);
  assert.equal(instances[0].captureCount, 2);
  second.cleanup();
  assert.equal(instances[0].baseAudioTrack.readyState, 'live');
  await audio.disable();
});

test('missing running context reports failure/fallback instead of an audio success', async () => {
  const { FakeDirector } = createFakeDirectorClass({ startState: 'unavailable' });
  const errors = [];
  const audio = createLocalAudioSession({ AudioDirectorType: FakeDirector, MediaStreamType: FakeStream, onError: (error) => errors.push(error) });
  const state = await audio.enable();
  assert.equal(state.state, 'error');
  assert.equal(state.audioEnabled, false);
  assert.ok(state.error);
  assert.ok(errors.length >= 1);
  const video = new FakeStream([new FakeTrack('video', 'canvas')]);
  const capture = audio.createCapture(video);
  assert.equal(capture.audioIncluded, false);
  assert.equal(capture.stream, video);
});

test('only recorder clones are owned by a take; shared audio is not stopped twice', async () => {
  const { FakeDirector, instances } = createFakeDirectorClass();
  const audio = createLocalAudioSession({ AudioDirectorType: FakeDirector, MediaStreamType: FakeStream });
  await audio.enable();
  const sharedTrack = instances[0].baseAudioTrack;
  const captureA = audio.createCapture(new FakeStream([new FakeTrack('video', 'a')]));
  const captureB = audio.createCapture(new FakeStream([new FakeTrack('video', 'b')]));
  assert.equal(instances.length, 1);
  assert.equal(instances[0].startCount, 1);
  assert.notEqual(captureA.stream.getAudioTracks()[0], captureB.stream.getAudioTracks()[0]);
  captureA.cleanup();
  assert.equal(sharedTrack.readyState, 'live');
  assert.equal(captureB.stream.getAudioTracks()[0].readyState, 'live');
  captureB.cleanup();
  assert.equal(sharedTrack.readyState, 'live');
  await audio.disable();
});

test('opt-in audio controls remain visible in the Thai mock panel', async () => {
  const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
  const css = await readFile(new URL('./thai-mock-live-test-panel.css', import.meta.url), 'utf8');
  assert.match(html, /id="local-audio-controls"[^>]*hidden/);
  assert.match(html, /id="local-audio-toggle"/);
  assert.match(html, /id="local-audio-record"/);
  assert.match(html, /id="local-audio-capture-frame"/);
  assert.match(html, /thai-mock-live-test-panel\.css\?mission=07l-minimal-local-audio-integration-01/);
  assert.match(css, /section:not\(#thai-mock-live-test-panel\):not\(#local-audio-controls\)/);
  const scene = await readFile(new URL('./scene.mjs', import.meta.url), 'utf8');
  assert.match(scene, /ncc-07l-audio-recording-sequence/);
  assert.match(scene, /capture\?\.sequence\|\|1\)>1\?'-repeat'/);
  assert.match(scene, /window\.addEventListener\('pagehide',stopPreviewMediaForExit,\{once:true\}\)/);
  assert.match(scene, /void localAudioSession\.disable\(\)\.catch/);
});
