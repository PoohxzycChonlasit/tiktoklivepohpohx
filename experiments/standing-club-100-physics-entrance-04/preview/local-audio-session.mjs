import { AudioDirector } from '../../../public/src/audio-director.mjs';

const AUDIO_STATES = new Set(['disabled', 'starting', 'running', 'suspended', 'error']);

function stopTracks(tracks) {
  for (const track of tracks || []) {
    try { track.stop(); } catch { /* A browser may already have ended this track. */ }
  }
}

function waitForContextClose(context, timeoutMs = 1200) {
  if (!context || context.state === 'closed') return Promise.resolve(true);
  if (typeof context.addEventListener !== 'function') return Promise.resolve(false);
  return new Promise((resolve) => {
    let timer = 0;
    const finish = (closed) => {
      globalThis.clearTimeout?.(timer);
      context.removeEventListener?.('statechange', onStateChange);
      resolve(closed);
    };
    const onStateChange = () => {
      if (context.state === 'closed') finish(true);
    };
    context.addEventListener('statechange', onStateChange);
    timer = globalThis.setTimeout(() => finish(context.state === 'closed'), timeoutMs);
    if (context.state === 'closed') finish(true);
  });
}

/** One owner-controlled AudioDirector instance for the isolated game preview. */
export class LocalAudioSession {
  constructor({
    AudioDirectorType = AudioDirector,
    MediaStreamType = globalThis.MediaStream,
    onState = () => {},
    onError = () => {},
  } = {}) {
    this.MediaStreamType = MediaStreamType;
    this.onState = onState;
    this.onError = onError;
    this.requested = false;
    this.status = 'disabled';
    this.error = null;
    this.generation = 0;
    this.startPromise = null;
    this.contextStateHandler = null;
    this.watchedContext = null;
    this.director = new AudioDirectorType({
      onError: (message) => {
        this.error = String(message || 'Audio error');
        if (this.requested) this.#setStatus('error');
        this.onError(this.error);
      },
    });
    // This proof uses the procedural music graph only; browser TTS is excluded.
    this.director.setVoiceEnabled?.(false);
  }

  get isRunning() {
    return this.status === 'running'
      && this.director.enabled === true
      && this.director.ac?.state === 'running';
  }

  snapshot() {
    const context = this.director.ac;
    const state = this.status;
    return {
      requested: this.requested,
      state: AUDIO_STATES.has(state) ? state : 'error',
      contextState: context?.state || 'none',
      audioEnabled: this.director.enabled === true,
      bpm: Number(this.director.bpm) || null,
      sampleRate: Number(context?.sampleRate) || null,
      error: this.error,
    };
  }

  #setStatus(status) {
    this.status = AUDIO_STATES.has(status) ? status : 'error';
    this.onState(this.snapshot());
  }

  #watchContext(context) {
    if (context === this.watchedContext) return;
    this.#unwatchContext();
    if (!context?.addEventListener) return;
    this.watchedContext = context;
    this.contextStateHandler = () => this.#refreshState();
    context.addEventListener('statechange', this.contextStateHandler);
  }

  #unwatchContext() {
    if (this.watchedContext && this.contextStateHandler) {
      this.watchedContext.removeEventListener?.('statechange', this.contextStateHandler);
    }
    this.watchedContext = null;
    this.contextStateHandler = null;
  }

  #refreshState() {
    if (!this.requested) return this.#setStatus('disabled');
    const context = this.director.ac;
    if (this.error) return this.#setStatus('error');
    if (context?.state === 'running' && this.director.enabled) return this.#setStatus('running');
    if (context?.state === 'suspended' || context?.state === 'interrupted' || context?.state === 'running') {
      return this.#setStatus('suspended');
    }
    if (this.director.arming) return this.#setStatus('starting');
    this.error = context?.state === 'closed' ? 'AudioContext closed unexpectedly' : 'Web Audio is unavailable';
    this.onError(this.error);
    return this.#setStatus('error');
  }

  /** Call directly from the owner's click handler so browser activation is present. */
  enable() {
    if (this.isRunning) return Promise.resolve(this.snapshot());
    if (this.startPromise) return this.startPromise;

    this.requested = true;
    this.error = null;
    this.#setStatus('starting');
    const generation = ++this.generation;
    let result;
    try {
      // Do not defer this call through a timer or a queued microtask.
      result = this.director.start();
    } catch (error) {
      this.error = String(error?.message || error || 'Could not start local audio');
      this.#setStatus('error');
      return Promise.resolve(this.snapshot());
    }

    this.startPromise = Promise.resolve(result)
      .then(() => {
        if (generation !== this.generation || !this.requested) {
          this.director.stop();
          return this.snapshot();
        }
        this.#watchContext(this.director.ac);
        this.#refreshState();
        return this.snapshot();
      })
      .catch((error) => {
        this.error = String(error?.message || error || 'Could not start local audio');
        this.#setStatus('error');
        return this.snapshot();
      })
      .finally(() => { this.startPromise = null; });
    return this.startPromise;
  }

  pause() {
    if (!this.requested) return this.snapshot();
    try { this.director.pause(); }
    catch (error) {
      this.error = String(error?.message || error || 'Could not pause local audio');
      this.#setStatus('error');
      return this.snapshot();
    }
    this.#setStatus('suspended');
    return this.snapshot();
  }

  resume() { return this.requested ? this.enable() : Promise.resolve(this.snapshot()); }

  async disable() {
    const context = this.director.ac;
    this.generation += 1;
    this.requested = false;
    this.error = null;
    this.#unwatchContext();
    try { this.director.stop(); }
    catch (error) {
      this.error = String(error?.message || error || 'Could not stop local audio');
      this.#setStatus('error');
      return { ...this.snapshot(), contextClosed: context?.state === 'closed' };
    }
    this.#setStatus('disabled');
    const contextClosed = await waitForContextClose(context);
    return { ...this.snapshot(), contextClosed };
  }

  /**
   * Compose recorder-owned clones so stopping a take cannot stop the
   * AudioDirector's reusable MediaStreamDestination track.
   */
  createCapture(videoSource) {
    const videoTracks = videoSource?.getVideoTracks?.() || [];
    const videoOnly = (reason) => ({
      stream: videoSource || null,
      audioIncluded: false,
      reason,
      ownedTracks: [],
      videoTrackCount: videoTracks.length,
      audioTrackCount: 0,
      cleanup() {},
    });

    if (!videoSource || videoTracks.length !== 1) return videoOnly('one-canvas-video-track-required');
    if (!this.isRunning) return videoOnly(this.status === 'disabled' ? 'audio-disabled' : `audio-${this.status}`);
    if (!this.MediaStreamType) return videoOnly('MediaStream-unavailable');

    let mixed = null;
    try { mixed = this.director.captureMix(videoTracks[0]); }
    catch (error) { return videoOnly(`captureMix-error:${String(error?.message || error)}`); }
    if (!mixed || typeof mixed.getVideoTracks !== 'function' || typeof mixed.getAudioTracks !== 'function') {
      return videoOnly('captureMix-unavailable');
    }
    const mixedVideo = mixed.getVideoTracks();
    const mixedAudio = mixed.getAudioTracks();
    if (mixedVideo.length !== 1 || mixedAudio.length !== 1) return videoOnly('expected-one-video-and-one-audio-track');
    if (![mixedVideo[0], mixedAudio[0]].every((track) => typeof track.clone === 'function')) {
      return videoOnly('safe-track-clone-unavailable');
    }

    const ownedTracks = [];
    try {
      ownedTracks.push(mixedVideo[0].clone(), mixedAudio[0].clone());
      const stream = new this.MediaStreamType();
      for (const track of ownedTracks) stream.addTrack(track);
      const outputVideo = stream.getVideoTracks?.() || [];
      const outputAudio = stream.getAudioTracks?.() || [];
      if (outputVideo.length !== 1 || outputAudio.length !== 1) throw new Error('Combined stream track validation failed');
      return {
        stream,
        audioIncluded: true,
        reason: null,
        ownedTracks,
        videoTrackCount: outputVideo.length,
        audioTrackCount: outputAudio.length,
        cleanup() { stopTracks(ownedTracks); },
      };
    } catch (error) {
      stopTracks(ownedTracks);
      return videoOnly(`combined-stream-error:${String(error?.message || error)}`);
    }
  }
}

export function createLocalAudioSession(options) {
  return new LocalAudioSession(options);
}
