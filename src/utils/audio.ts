// Synthesized Web Audio API SFX Engine (sample-accurate scheduling + compressor + zero external assets)

interface ToneOptions {
  freq: number;
  endFreq?: number;
  duration: number;
  type: OscillatorType;
  volume: number;
  delaySec?: number;
  filterFreq?: number;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private muted = false;
  private unlockBound = false;

  // Throttle timestamps to prevent audio spam during dense swarms
  private lastHitAt = 0;
  private lastXpPickupAt = 0;
  private lastShootAt = 0;
  private lastSlashAt = 0;
  private lastZapAt = 0;
  private lastMirrorAt = 0;
  private lastIceAt = 0;
  private xpPitchStep = 0;

  constructor() {
    this.bindGestureUnlock();
  }

  private bindGestureUnlock() {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;
    const unlock = () => {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.9, this.ctx.currentTime, 0.015);
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.12, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime);

      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private getCtx(): AudioContext | null {
    if (this.muted) return null;
    const ctx = this.ensureContext();
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  private scheduleTone(opts: ToneOptions) {
    const ctx = this.getCtx();
    if (!ctx || !this.compressor) return;

    const now = ctx.currentTime + (opts.delaySec ?? 0);
    const dur = Math.max(0.025, opts.duration);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = opts.type;
    osc.frequency.setValueAtTime(Math.max(24, opts.freq), now);
    if (opts.endFreq !== undefined && opts.endFreq !== opts.freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, opts.endFreq), now + dur);
    }

    // Soft 4ms attack ramp eliminates click/pop artifacts
    const attack = Math.min(0.005, dur * 0.25);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    if (opts.filterFreq) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(opts.filterFreq, now);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(this.compressor);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delaySec = 0,
    filterFreq?: number
  ) {
    this.scheduleTone({ freq, endFreq, duration, type, volume, delaySec, filterFreq });
  }

  playHit(isCrit = false) {
    const now = performance.now();
    if (now - this.lastHitAt < 48) return;
    this.lastHitAt = now;
    const jitter = 0.92 + Math.random() * 0.16;
    if (isCrit) {
      this.playTone(320 * jitter, 115, 0.075, 'triangle', 0.075);
      this.playTone(680 * jitter, 420, 0.045, 'sine', 0.04);
    } else {
      this.playTone(230 * jitter, 92, 0.055, 'triangle', 0.06);
    }
  }

  playShoot(style: 'bolt' | 'laser' | 'cryo' | 'rocket' = 'bolt') {
    const now = performance.now();
    if (now - this.lastShootAt < 95) return;
    this.lastShootAt = now;
    const jitter = 0.94 + Math.random() * 0.12;
    if (style === 'laser') {
      this.playTone(960 * jitter, 420, 0.06, 'sine', 0.038);
    } else if (style === 'cryo') {
      this.playTone(1120 * jitter, 760, 0.065, 'triangle', 0.036);
    } else if (style === 'rocket') {
      this.playTone(260 * jitter, 140, 0.085, 'sawtooth', 0.04, 0, 900);
    } else {
      this.playTone(620 * jitter, 320, 0.05, 'triangle', 0.032);
    }
  }

  playSwordSlash() {
    const now = performance.now();
    if (now - this.lastSlashAt < 85) return;
    this.lastSlashAt = now;
    this.playTone(540, 155, 0.11, 'triangle', 0.065);
    this.playTone(980, 420, 0.07, 'sine', 0.035, 0.015);
  }

  playZap() {
    const now = performance.now();
    if (now - this.lastZapAt < 110) return;
    this.lastZapAt = now;
    this.playTone(880, 390, 0.075, 'square', 0.032, 0, 1800);
  }

  playMirrorReflect() {
    const now = performance.now();
    if (now - this.lastMirrorAt < 65) return;
    this.lastMirrorAt = now;
    this.playTone(1046.5, 1567.98, 0.09, 'sine', 0.07);
    this.playTone(1567.98, 2093, 0.07, 'triangle', 0.045, 0.03);
  }

  playIceShatter() {
    const now = performance.now();
    if (now - this.lastIceAt < 75) return;
    this.lastIceAt = now;
    this.playTone(1380, 520, 0.085, 'triangle', 0.06);
    this.playTone(920, 290, 0.1, 'sine', 0.045, 0.02);
  }

  playCounterSlam() {
    this.playTone(240, 620, 0.09, 'triangle', 0.085);
    this.playTone(320, 90, 0.18, 'sawtooth', 0.08, 0.04, 850);
  }

  playShieldBlock() {
    this.playTone(460, 310, 0.09, 'triangle', 0.075);
    this.playTone(720, 540, 0.06, 'sine', 0.045, 0.015);
  }

  playShieldBreak() {
    this.playTone(760, 210, 0.16, 'sawtooth', 0.08, 0, 1400);
    this.playTone(540, 140, 0.18, 'triangle', 0.06, 0.04);
  }

  playPickup(kind: boolean | 'xp' | 'point' | 'heal' = false) {
    const resolved: 'xp' | 'point' | 'heal' =
      typeof kind === 'string' ? kind : kind ? 'point' : 'xp';

    if (resolved === 'xp') {
      const now = performance.now();
      if (now - this.lastXpPickupAt < 42) return;
      if (now - this.lastXpPickupAt < 380) {
        this.xpPitchStep = Math.min(8, this.xpPitchStep + 1);
      } else {
        this.xpPitchStep = 0;
      }
      this.lastXpPickupAt = now;
      const base = 540 + this.xpPitchStep * 32;
      this.playTone(base, base * 1.38, 0.065, 'sine', 0.052);
    } else if (resolved === 'point') {
      this.playTone(880, 1174.66, 0.075, 'triangle', 0.07);
      this.playTone(1174.66, 1567.98, 0.09, 'sine', 0.06, 0.045);
    } else {
      // Heal berry / Comfey blossom
      this.playTone(523.25, 587.33, 0.09, 'sine', 0.065, 0);
      this.playTone(659.25, 783.99, 0.11, 'sine', 0.065, 0.055);
      this.playTone(1046.5, 1174.66, 0.12, 'triangle', 0.05, 0.11);
    }
  }

  playMagnetSweep() {
    this.playTone(220, 980, 0.28, 'sine', 0.09);
    this.playTone(330, 1320, 0.24, 'triangle', 0.065, 0.05);
    this.playTone(1318.5, 1760, 0.16, 'sine', 0.06, 0.22);
  }

  playPlayerDamage() {
    this.playTone(165, 58, 0.16, 'sawtooth', 0.1, 0, 620);
    this.playTone(110, 48, 0.14, 'triangle', 0.07, 0.02);
  }

  playLevelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.02, 0.16, 'triangle', 0.095, idx * 0.06);
    });
  }

  playMegaEvo() {
    const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.04, 0.22, idx % 2 === 0 ? 'triangle' : 'sawtooth', 0.075, idx * 0.05, 2400);
    });
  }

  playBossWarning() {
    for (let i = 0; i < 3; i++) {
      this.playTone(290, 165, 0.22, 'sawtooth', 0.095, i * 0.26, 950);
    }
  }

  playBossShieldBreak() {
    this.playTone(260, 880, 0.18, 'triangle', 0.09, 0);
    this.playTone(880, 1318.5, 0.22, 'sine', 0.085, 0.08);
    this.playTone(140, 48, 0.24, 'sawtooth', 0.08, 0.02, 600);
  }

  playBossTelegraph() {
    this.playTone(340, 520, 0.13, 'sine', 0.06);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, n, 0.24, 'triangle', 0.1, idx * 0.085);
    });
  }

  playGameOver() {
    const notes = [330, 293.66, 246.94, 196];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 0.92, 0.26, 'sawtooth', 0.085, idx * 0.11, 900);
    });
  }

  playUiClick() {
    this.playTone(660, 860, 0.045, 'sine', 0.055);
  }

  playPokemonCry(dexNumber: number) {
    const baseFreq =
      dexNumber <= 5
        ? 640 - dexNumber * 35
        : dexNumber <= 15
          ? 420 - dexNumber * 10
          : 280 + (20 - dexNumber) * 18;
    const wave: OscillatorType = dexNumber <= 5 ? 'triangle' : dexNumber <= 15 ? 'sawtooth' : 'sine';
    const filt = wave === 'sawtooth' ? 1600 : undefined;
    this.playTone(baseFreq, baseFreq * 1.38, 0.11, wave, 0.065, 0, filt);
    this.playTone(baseFreq * 1.25, baseFreq * 0.92, 0.15, wave, 0.058, 0.085, filt);
  }

  playSpecialAttack() {
    const notes = [392, 523.25, 659.25, 987.77];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.15, 0.22, idx % 2 === 0 ? 'sawtooth' : 'triangle', 0.08, idx * 0.045, 2200);
    });
  }

  playBombExplosion() {
    this.playTone(145, 34, 0.2, 'sawtooth', 0.095, 0, 520);
    this.playTone(95, 28, 0.18, 'triangle', 0.075, 0.02);
  }

  playFlaskShatter() {
    this.playTone(1120, 360, 0.09, 'triangle', 0.06);
    this.playTone(210, 72, 0.15, 'sawtooth', 0.06, 0.025, 780);
  }

  playHordeWave() {
    const notes = [240, 320, 440, 360];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.15, 0.16, idx % 2 === 0 ? 'sawtooth' : 'triangle', 0.08, idx * 0.095, 1600);
    });
  }
}

export const soundEngine = new SoundEngine();
