/**
 * Synthesizes a serene "Modern Betawi Royal Heritage" instrumental backsound
 * ("Gema Betawi" — Gambang rosewood, Kromong bronze chimes, Kecapi harp pluck,
 * and warm royal string pad in a lyrical D-pentatonic Betawi cadence at 72 BPM).
 * Uses the native Web Audio API so it requires zero external audio files and
 * works reliably in sandboxed environments.
 */

interface NoteStep {
  melody?: number; // Hz for Gambang
  chime?: number; // Hz for Kromong
  pluck?: number; // Hz for Kecapi
  pad?: number[]; // Hz chord for warm strings
}

// D Major / Betawi lyrical pentatonic frequencies (D4, E4, F#4, A4, B4, D5, E5, F#5)
const NOTE = {
  D2: 73.42,
  A2: 110.0,
  B2: 123.47,
  G2: 98.0,
  D3: 146.83,
  E3: 164.81,
  Fs3: 185.0,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  D4: 293.66,
  E4: 329.63,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  D5: 587.33,
  E5: 659.25,
  Fs5: 739.99,
};

// 32-step (8 bars of 4 eighth-notes at ~72 BPM -> 416ms per eighth note)
const SEQUENCE: NoteStep[] = [
  // Bar 1 (D)
  { melody: NOTE.Fs4, chime: NOTE.D4, pluck: NOTE.D3, pad: [NOTE.D3, NOTE.A3] },
  { pluck: NOTE.A3 },
  { melody: NOTE.A4, pluck: NOTE.D4 },
  { melody: NOTE.B4, pluck: NOTE.Fs4 },
  // Bar 2 (D -> A)
  { melody: NOTE.D5, chime: NOTE.A4, pluck: NOTE.A3 },
  { pluck: NOTE.E4 },
  { melody: NOTE.B4, pluck: NOTE.A4 },
  { melody: NOTE.A4, pluck: NOTE.Fs4 },
  // Bar 3 (G)
  { melody: NOTE.B4, chime: NOTE.G4, pluck: NOTE.G3, pad: [NOTE.G3, NOTE.D4] },
  { pluck: NOTE.D4 },
  { melody: NOTE.D5, pluck: NOTE.G4 },
  { melody: NOTE.E5, pluck: NOTE.B4 },
  // Bar 4 (D)
  { melody: NOTE.D5, chime: NOTE.D4, pluck: NOTE.D3, pad: [NOTE.D3, NOTE.A3] },
  { pluck: NOTE.A3 },
  { melody: NOTE.A4, pluck: NOTE.Fs4 },
  { pluck: NOTE.D4 },
  // Bar 5 (Bm7)
  { melody: NOTE.Fs5, chime: NOTE.B4, pluck: NOTE.B3, pad: [NOTE.B2, NOTE.Fs3] },
  { pluck: NOTE.Fs4 },
  { melody: NOTE.E5, pluck: NOTE.B4 },
  { melody: NOTE.D5, pluck: NOTE.A4 },
  // Bar 6 (G -> A)
  { melody: NOTE.B4, chime: NOTE.G4, pluck: NOTE.G3, pad: [NOTE.G3, NOTE.D4] },
  { melody: NOTE.A4, pluck: NOTE.D4 },
  { melody: NOTE.Fs4, pluck: NOTE.A3 },
  { melody: NOTE.E4, pluck: NOTE.E4 },
  // Bar 7 (A7sus4 -> A)
  { melody: NOTE.A4, chime: NOTE.A4, pluck: NOTE.A3, pad: [NOTE.A2, NOTE.E3] },
  { pluck: NOTE.E4 },
  { melody: NOTE.B4, pluck: NOTE.A4 },
  { melody: NOTE.Fs4, pluck: NOTE.E4 },
  // Bar 8 (D resolve)
  { melody: NOTE.D4, chime: NOTE.D4, pluck: NOTE.D3, pad: [NOTE.D3, NOTE.A3] },
  { pluck: NOTE.A3 },
  { melody: NOTE.Fs4, pluck: NOTE.D4 },
  { pluck: NOTE.A3 },
];

const STEP_DURATION_SEC = 0.44; // ~68-72 BPM lyrical feel

function createWarmReverb(ctx: AudioContext, duration = 2.4, decay = 2.6): ConvolverNode {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * duration);
  const impulse = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const n = i / length;
      // Smooth exponential decay with gentle early diffusion
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - n, decay);
    }
  }

  const convolver = ctx.createConvolver();
  convolver.buffer = impulse;
  return convolver;
}

export class BetawiBacksoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private wetBus: GainNode | null = null;
  private schedulerId: number | null = null;
  private nextNoteTime = 0;
  private currentStep = 0;
  private isPlaying = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(3200, ctx.currentTime);

      const dry = ctx.createGain();
      dry.gain.setValueAtTime(0.72, ctx.currentTime);

      const wet = ctx.createGain();
      wet.gain.setValueAtTime(0.36, ctx.currentTime);

      const reverb = createWarmReverb(ctx, 2.3, 2.8);

      dry.connect(lowpass);
      wet.connect(reverb);
      reverb.connect(lowpass);
      lowpass.connect(master);
      master.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = master;
      this.dryBus = dry;
      this.wetBus = wet;
    }

    return this.ctx;
  }

  // Rosewood Gambang mallet tone
  private playGambang(freq: number, time: number) {
    if (!this.ctx || !this.dryBus || !this.wetBus) return;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);

    // Subtle wooden overtone
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, time);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.14, time);
    osc2Gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.16, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + 0.72);

    osc1.connect(gain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(gain);

    gain.connect(this.dryBus);
    gain.connect(this.wetBus);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + 0.75);
    osc2.stop(time + 0.75);
  }

  // Bronze Kromong shimmer bell
  private playKromong(freq: number, time: number) {
    if (!this.ctx || !this.dryBus || !this.wetBus) return;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const shimmerGain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2.756, time);
    shimmerGain.gain.setValueAtTime(0.08, time);
    shimmerGain.gain.exponentialRampToValueAtTime(0.001, time + 0.45);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.09, time + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + 1.75);

    osc1.connect(gain);
    osc2.connect(shimmerGain);
    shimmerGain.connect(gain);

    gain.connect(this.dryBus);
    gain.connect(this.wetBus);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + 1.8);
    osc2.stop(time + 1.8);
  }

  // Warm Kecapi harp pluck
  private playKecapi(freq: number, time: number) {
    if (!this.ctx || !this.dryBus || !this.wetBus) return;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, time);
    filter.frequency.exponentialRampToValueAtTime(420, time + 0.55);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.095, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + 0.65);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.dryBus);
    gain.connect(this.wetBus);

    osc.start(time);
    osc.stop(time + 0.68);
  }

  // Soft royal string pad drone
  private playPad(freqs: number[], time: number) {
    if (!this.ctx || !this.wetBus) return;

    const duration = STEP_DURATION_SEC * 4.2;
    for (const freq of freqs) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.042, time + 0.45);
      gain.gain.setValueAtTime(0.042, time + duration - 0.55);
      gain.gain.exponentialRampToValueAtTime(0.0008, time + duration);

      osc.connect(gain);
      gain.connect(this.wetBus);

      osc.start(time);
      osc.stop(time + duration + 0.05);
    }
  }

  private scheduleStep(stepIndex: number, time: number) {
    const step = SEQUENCE[stepIndex % SEQUENCE.length];
    if (step.melody) this.playGambang(step.melody, time);
    if (step.chime) this.playKromong(step.chime, time);
    if (step.pluck) this.playKecapi(step.pluck, time);
    if (step.pad) this.playPad(step.pad, time);
  }

  private runScheduler = () => {
    if (!this.ctx || !this.isPlaying) return;
    const lookaheadSec = 0.28;
    while (this.nextNoteTime < this.ctx.currentTime + lookaheadSec) {
      this.scheduleStep(this.currentStep, this.nextNoteTime);
      this.nextNoteTime += STEP_DURATION_SEC;
      this.currentStep = (this.currentStep + 1) % SEQUENCE.length;
    }
  };

  public async start(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;

    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
    } catch {
      return false;
    }

    if (this.isPlaying) return true;
    this.isPlaying = true;
    this.nextNoteTime = ctx.currentTime + 0.06;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(0.75, now + 0.65);

    this.runScheduler();
    this.schedulerId = window.setInterval(this.runScheduler, 120);
    return true;
  }

  public stop(): void {
    if (!this.isPlaying) return;
    this.isPlaying = false;

    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      const ctxRef = this.ctx;
      window.setTimeout(() => {
        if (!this.isPlaying && ctxRef.state === 'running') {
          ctxRef.suspend().catch(() => {});
        }
      }, 280);
    }
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.dryBus = null;
      this.wetBus = null;
    }
  }
}
