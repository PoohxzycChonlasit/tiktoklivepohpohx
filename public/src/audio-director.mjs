/** One local audio graph. The page that is not the program output stays silent. */
export class AudioDirector {
  constructor({ onError = () => {} } = {}) {
    this.onError = onError;
    this.musicEnabled = true;
    this.voiceEnabled = true;
    this.programLocal = true;
    this.level = 32;
    this.ac = null;
    this.master = null;
    this.noise = null;
    this.timer = null;
    this.step = 0;
    this.nextAt = 0;
    this.enabled = false;
    this.arming = false;
    this.bpm = 120;
    this.mediaDest = null;
    this.lastVoiceAt = -Infinity;
    this.lastCueId = 0;
  }

  setProgramLocal(local) {
    const next = Boolean(local);
    if (next === this.programLocal) return;
    this.programLocal = next;
    if (!next) {
      this.stopVoice();
      this.#silenceMusic();
    }
  }

  async probe() {
    try {
      const context = await this.#ensureContext();
      if (!context) return 'unavailable';
      await context.resume();
      return context.state;
    } catch {
      return 'unavailable';
    }
  }

  async start() {
    if (!this.programLocal || !this.musicEnabled || this.enabled || this.arming) return;
    this.arming = true;
    try {
      const context = await this.#ensureContext();
      if (!context) { this.onError('เบราว์เซอร์นี้ไม่รองรับ Web Audio'); return; }
      await context.resume();
      if (!this.programLocal || !this.musicEnabled || context.state !== 'running') return;
      this.enabled = true;
      this.master.gain.setTargetAtTime(this.level / 450, context.currentTime, 0.08);
      this.nextAt = context.currentTime + 0.08;
      this.timer = setInterval(() => this.#schedule(), 45);
    } catch (error) {
      this.onError(`เปิดเพลงไม่ได้: ${error.message || 'audio error'}`);
    } finally {
      this.arming = false;
    }
  }

  async #ensureContext() {
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Context) return null;
    if (!this.ac || this.ac.state === 'closed') {
      this.ac = new Context();
      this.master = this.ac.createGain(); this.master.gain.value = 0;
      const limiter = this.ac.createDynamicsCompressor();
      limiter.threshold.value = -12; limiter.ratio.value = 6;
      this.master.connect(limiter); limiter.connect(this.ac.destination);
      this.noise = this.ac.createBuffer(1, Math.floor(this.ac.sampleRate * 0.21), this.ac.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    }
    return this.ac;
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    if (this.musicEnabled) void this.start();
    else this.#silenceMusic();
  }

  setLevel(level) {
    this.level = Math.max(0, Math.min(100, Number(level) || 0));
    if (this.ac && this.master && this.enabled) {
      this.master.gain.setTargetAtTime(this.musicEnabled ? this.level / 450 : 0, this.ac.currentTime, 0.07);
    }
  }

  setVoiceEnabled(enabled) {
    this.voiceEnabled = Boolean(enabled);
    if (!this.voiceEnabled) this.stopVoice();
  }

  say(text, priority = false, cueId = 0) {
    const speech = globalThis.speechSynthesis;
    if (!this.programLocal || !this.voiceEnabled || !speech || !text) return false;
    if (cueId && cueId === this.lastCueId) return false;
    const now = performance.now() / 1000;
    if (!priority && (now - this.lastVoiceAt < 7 || speech.speaking || speech.pending)) return false;
    this.lastVoiceAt = now;
    if (cueId) this.lastCueId = cueId;
    try {
      if (priority) speech.cancel();
      const utterance = new globalThis.SpeechSynthesisUtterance(String(text).slice(0, 180));
      utterance.lang = 'th-TH'; utterance.rate = 1.12; utterance.pitch = 1.15; utterance.volume = 0.86;
      const thai = speech.getVoices().find((voice) => voice.lang.toLowerCase().startsWith('th'));
      if (thai) utterance.voice = thai;
      speech.speak(utterance);
      return true;
    } catch (error) {
      this.onError(`Voice TTS unavailable: ${error.message || 'speech error'}`);
      return false;
    }
  }

  stopVoice() {
    const speech = globalThis.speechSynthesis;
    if (speech) {
      try { speech.cancel(); } catch { /* Browser teardown can reject cancellation. */ }
    }
  }

  pause() { this.stopVoice(); this.#silenceMusic(); }

  stop() {
    this.stopVoice();
    this.#silenceMusic();
    if (this.ac) {
      const oldContext = this.ac;
      this.ac = null; this.master = null; this.noise = null; this.mediaDest = null;
      if (oldContext.state !== 'closed') void oldContext.close().catch(() => {});
    }
  }

  #silenceMusic() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null; this.enabled = false;
    if (this.ac && this.master && this.ac.state !== 'closed') {
      this.master.gain.setTargetAtTime(0, this.ac.currentTime, 0.05);
    }
  }

  captureMix(videoTrack) {
    if (!this.ac || !this.master || typeof MediaStream === 'undefined') return null;
    if (!this.mediaDest) {
      this.mediaDest = this.ac.createMediaStreamDestination();
      this.master.connect(this.mediaDest);
    }
    const stream = new MediaStream();
    if (videoTrack) stream.addTrack(videoTrack);
    for (const track of this.mediaDest.stream.getAudioTracks()) stream.addTrack(track);
    return stream;
  }

  #tone(when, frequency, duration, type = 'sine', gain = 0.1, finalFrequency = null) {
    const oscillator = this.ac.createOscillator(); const envelope = this.ac.createGain();
    oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, when);
    if (finalFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(35, finalFrequency), when + Math.min(duration, 0.2));
    envelope.gain.setValueAtTime(0.0001, when); envelope.gain.exponentialRampToValueAtTime(Math.max(0.001, gain), when + 0.005);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    oscillator.connect(envelope); envelope.connect(this.master);
    oscillator.start(when); oscillator.stop(when + duration + 0.02);
  }

  #noiseHit(when, duration, gain = 0.06, highpass = 1400) {
    const source = this.ac.createBufferSource(); const filter = this.ac.createBiquadFilter(); const envelope = this.ac.createGain();
    source.buffer = this.noise; filter.type = 'highpass'; filter.frequency.value = highpass;
    envelope.gain.setValueAtTime(gain, when); envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    source.connect(filter); filter.connect(envelope); envelope.connect(this.master);
    source.start(when); source.stop(when + duration + 0.01);
  }

  #schedule() {
    if (!this.enabled || !this.ac || !this.master || this.ac.state !== 'running') return;
    try {
      const stepTime = (60 / this.bpm) / 2;
      while (this.nextAt < this.ac.currentTime + 0.13) {
        const step = this.step % 16; const time = this.nextAt;
        if (step % 2 === 0) this.#tone(time, 145, 0.19, 'sine', 0.6, 47);
        if ([2, 6, 10, 14].includes(step)) this.#noiseHit(time, 0.13, 0.15, 1000);
        this.#noiseHit(time, 0.052, step % 2 === 0 ? 0.04 : 0.028, 4200);
        const notes = [73.42,73.42,87.31,110,73.42,130.81,110,87.31];
        if (step % 2 === 0) this.#tone(time, notes[Math.floor(this.step / 2) % notes.length], 0.24, 'triangle', 0.17);
        if (step === 0 || step === 8) [220,261.63,329.63].forEach((note, index) => this.#tone(time + index * 0.008, note, 0.34, 'sine', 0.027));
        this.step += 1; this.nextAt += stepTime;
      }
    } catch (error) { this.onError(`หยุดเพลงเพราะ audio error: ${error.message || 'unknown error'}`); this.#silenceMusic(); }
  }
}
