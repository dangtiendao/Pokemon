/**
 * Hybrid 16-bit Audio Engine:
 * 1. SFX Synthesizer (click, step, encounter, hit, ballThrow, catchSuccess, heal, levelUp, shiny, error)
 * 2. Hybrid BGM Sequencer (streams external .ogg/.mp3 from Asset Pack if available, or falls back to
 *    multi-channel WebAudio Chiptune loops for title, town, route, battle_wild, battle_boss, victory)
 * 3. Procedural Pokémon Cries (distinct pitch/timbre derived from speciesId, primaryType & baseStats)
 */

export type BgmTrackId =
  | 'title'
  | 'town'
  | 'route'
  | 'battle_wild'
  | 'battle_boss'
  | 'victory';

interface ChiptunePattern {
  stepMs: number;
  lead: number[];
  bass: number[];
  leadWave: OscillatorType;
  bassWave: OscillatorType;
}

const BGM_PATTERNS: Record<BgmTrackId, ChiptunePattern> = {
  title: {
    stepMs: 240,
    lead: [523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 659.25, 523.25, 0, 783.99, 880, 783.99, 659.25, 587.33, 0],
    bass: [130.81, 196, 130.81, 196, 146.83, 220, 146.83, 196, 130.81, 196, 164.81, 246.94, 146.83, 196, 130.81, 196],
    leadWave: 'square',
    bassWave: 'triangle',
  },
  town: {
    stepMs: 280,
    lead: [392, 440, 493.88, 523.25, 0, 587.33, 523.25, 493.88, 440, 392, 440, 493.88, 392, 0, 329.63, 0],
    bass: [196, 0, 246.94, 0, 220, 0, 196, 0, 174.61, 0, 196, 0, 146.83, 0, 196, 0],
    leadWave: 'triangle',
    bassWave: 'sine',
  },
  route: {
    stepMs: 185,
    lead: [523.25, 587.33, 659.25, 523.25, 783.99, 0, 659.25, 587.33, 523.25, 659.25, 587.33, 493.88, 523.25, 0, 392, 0],
    bass: [130.81, 196, 164.81, 196, 174.61, 220, 146.83, 196, 130.81, 196, 146.83, 196, 130.81, 196, 130.81, 0],
    leadWave: 'square',
    bassWave: 'triangle',
  },
  battle_wild: {
    stepMs: 135,
    lead: [440, 493.88, 523.25, 659.25, 587.33, 523.25, 493.88, 440, 523.25, 587.33, 659.25, 783.99, 698.46, 659.25, 587.33, 523.25],
    bass: [110, 220, 110, 220, 130.81, 261.63, 123.47, 246.94, 110, 220, 146.83, 293.66, 130.81, 261.63, 123.47, 246.94],
    leadWave: 'sawtooth',
    bassWave: 'square',
  },
  battle_boss: {
    stepMs: 118,
    lead: [329.63, 392, 440, 523.25, 493.88, 440, 392, 329.63, 349.23, 440, 523.25, 659.25, 587.33, 523.25, 493.88, 440],
    bass: [82.41, 164.81, 82.41, 164.81, 98, 196, 98, 196, 87.31, 174.61, 87.31, 174.61, 110, 220, 98, 196],
    leadWave: 'square',
    bassWave: 'sawtooth',
  },
  victory: {
    stepMs: 170,
    lead: [523.25, 659.25, 783.99, 1046.5, 0, 783.99, 1046.5, 0, 880, 987.77, 1046.5, 0, 783.99, 659.25, 523.25, 0],
    bass: [130.81, 196, 261.63, 196, 174.61, 220, 261.63, 220, 196, 246.94, 261.63, 196, 130.81, 196, 130.81, 0],
    leadWave: 'square',
    bassWave: 'triangle',
  },
};

export class PixelSfx {
  private ctx: AudioContext | null = null;
  public muted = false;
  public bgmVolume = 0.45;
  public sfxVolume = 0.75;

  private activeTrack: BgmTrackId | null = null;
  private synthTimer: ReturnType<typeof setInterval> | null = null;
  private synthStep = 0;
  private externalAudio: HTMLAudioElement | null = null;
  private bgmUrlResolver: ((track: BgmTrackId) => string | null) | null = null;
  private cryUrlResolver: ((speciesId: number) => string | null) | null = null;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopBgmInternal(false);
    } else if (this.activeTrack) {
      const t = this.activeTrack;
      this.activeTrack = null;
      this.playBgm(t);
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public setBgmVolume(vol: number): void {
    this.bgmVolume = Math.max(0, Math.min(1, vol));
    if (this.externalAudio) {
      this.externalAudio.volume = this.muted ? 0 : this.bgmVolume * 0.65;
    }
  }

  public setSfxVolume(vol: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
  }

  public setAssetResolvers(resolvers: {
    getBgmUrl?: (track: BgmTrackId) => string | null;
    getCryUrl?: (speciesId: number) => string | null;
  }): void {
    this.bgmUrlResolver = resolvers.getBgmUrl ?? null;
    this.cryUrlResolver = resolvers.getCryUrl ?? null;
  }

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Autoplay blocked until next user gesture; silently ignore
      });
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    opts?: {
      type?: OscillatorType;
      volume?: number;
      delay?: number;
      endFreq?: number;
      channel?: 'sfx' | 'bgm';
    },
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const scale = opts?.channel === 'bgm' ? this.bgmVolume : this.sfxVolume;
    const vol = (opts?.volume ?? 0.08) * scale;
    if (vol <= 0.0005) return;

    const now = ctx.currentTime + (opts?.delay ?? 0);
    const type = opts?.type ?? 'square';

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (opts?.endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.endFreq), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio graph errors in headless environments
    }
  }

  private stopBgmInternal(clearTrack = true): void {
    if (this.synthTimer !== null) {
      clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
    if (this.externalAudio) {
      try {
        this.externalAudio.pause();
        this.externalAudio.src = '';
      } catch {
        // ignore cleanup
      }
      this.externalAudio = null;
    }
    if (clearTrack) {
      this.activeTrack = null;
    }
  }

  public stopBgm(): void {
    this.stopBgmInternal(true);
  }

  public playBgm(track: BgmTrackId): void {
    if (this.activeTrack === track && (this.synthTimer !== null || this.externalAudio !== null)) {
      return;
    }
    this.stopBgmInternal(false);
    this.activeTrack = track;

    if (this.muted || this.bgmVolume <= 0.01 || typeof window === 'undefined') {
      return;
    }

    const externalUrl = this.bgmUrlResolver?.(track);
    if (externalUrl && typeof Audio !== 'undefined') {
      try {
        const audio = new Audio(externalUrl);
        audio.loop = track !== 'victory';
        audio.volume = this.bgmVolume * 0.65;
        this.externalAudio = audio;
        audio.play().catch(() => {
          if (this.externalAudio === audio) {
            this.externalAudio = null;
            this.startChiptuneSequencer(track);
          }
        });
        audio.onerror = () => {
          if (this.externalAudio === audio) {
            this.externalAudio = null;
            this.startChiptuneSequencer(track);
          }
        };
        return;
      } catch {
        this.externalAudio = null;
      }
    }

    this.startChiptuneSequencer(track);
  }

  private startChiptuneSequencer(track: BgmTrackId): void {
    if (this.synthTimer !== null) {
      clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
    const pattern = BGM_PATTERNS[track];
    if (!pattern) return;
    this.synthStep = 0;

    const tick = () => {
      if (this.muted || this.bgmVolume <= 0.01 || this.activeTrack !== track) return;
      if (this.ctx && this.ctx.state === 'suspended') return;
      const idx = this.synthStep % pattern.lead.length;
      const leadFreq = pattern.lead[idx] ?? 0;
      const bassFreq = pattern.bass[idx] ?? 0;
      const durSec = (pattern.stepMs * 0.85) / 1000;

      if (leadFreq > 0) {
        this.tone(leadFreq, durSec, {
          type: pattern.leadWave,
          volume: 0.036,
          channel: 'bgm',
        });
      }
      if (bassFreq > 0) {
        this.tone(bassFreq, durSec * 1.05, {
          type: pattern.bassWave,
          volume: 0.042,
          channel: 'bgm',
        });
      }
      this.synthStep += 1;
    };

    this.synthTimer = setInterval(tick, pattern.stepMs);
  }

  public playPokemonCry(
    speciesId: number,
    primaryType = 'normal',
    baseSpeed = 65,
  ): void {
    if (this.muted || this.sfxVolume <= 0.01) return;

    const cryUrl = this.cryUrlResolver?.(speciesId);
    if (cryUrl && typeof Audio !== 'undefined') {
      try {
        const audio = new Audio(cryUrl);
        audio.volume = this.sfxVolume * 0.7;
        audio.play().catch(() => {
          this.synthesizeCry(speciesId, primaryType, baseSpeed);
        });
        return;
      } catch {
        // Fallback to procedural cry
      }
    }

    this.synthesizeCry(speciesId, primaryType, baseSpeed);
  }

  private synthesizeCry(speciesId: number, primaryType: string, baseSpeed: number): void {
    const hash = ((speciesId * 2654435761) >>> 0) % 100;
    const basePitch = 210 + Math.min(260, baseSpeed * 1.9) + (hash % 70);
    const wave: OscillatorType =
      primaryType === 'electric' || primaryType === 'steel'
        ? 'sawtooth'
        : primaryType === 'ghost' || primaryType === 'psychic'
          ? 'sine'
          : primaryType === 'dragon' || primaryType === 'rock'
            ? 'square'
            : 'triangle';

    const bend = hash % 2 === 0 ? 1.32 : 0.76;
    this.tone(basePitch, 0.11, { type: wave, volume: 0.075, endFreq: basePitch * bend });
    this.tone(basePitch * (1.1 + (hash % 3) * 0.12), 0.16, {
      type: wave,
      volume: 0.065,
      delay: 0.09,
      endFreq: basePitch * 0.88,
    });
  }

  public click(): void {
    this.tone(780, 0.045, { type: 'square', volume: 0.055, endFreq: 1040 });
  }

  public step(): void {
    this.tone(145, 0.04, { type: 'triangle', volume: 0.045, endFreq: 85 });
  }

  public encounter(): void {
    const notes = [330, 392, 494, 659, 587, 784, 988];
    notes.forEach((n, idx) => {
      this.tone(n, 0.075, {
        type: idx % 2 === 0 ? 'square' : 'sawtooth',
        volume: 0.07,
        delay: idx * 0.055,
      });
    });
  }

  public hit(effectiveness = 1): void {
    if (effectiveness === 0) {
      this.tone(130, 0.12, { type: 'triangle', volume: 0.06, endFreq: 70 });
      return;
    }
    if (effectiveness >= 2) {
      this.tone(240, 0.09, { type: 'sawtooth', volume: 0.1, endFreq: 90 });
      this.tone(520, 0.08, { type: 'square', volume: 0.08, delay: 0.04, endFreq: 160 });
      this.tone(880, 0.11, { type: 'square', volume: 0.07, delay: 0.09, endFreq: 660 });
      return;
    }
    if (effectiveness < 1) {
      this.tone(210, 0.07, { type: 'triangle', volume: 0.055, endFreq: 140 });
      return;
    }
    this.tone(280, 0.09, { type: 'sawtooth', volume: 0.08, endFreq: 110 });
    this.tone(180, 0.07, { type: 'square', volume: 0.06, delay: 0.03, endFreq: 95 });
  }

  public ballThrow(): void {
    this.tone(260, 0.18, { type: 'triangle', volume: 0.07, endFreq: 820 });
    this.tone(420, 0.12, { type: 'sine', volume: 0.05, delay: 0.16, endFreq: 240 });
  }

  public catchSuccess(): void {
    const melody = [
      { f: 523.25, d: 0.09, t: 0 },
      { f: 659.25, d: 0.09, t: 0.1 },
      { f: 783.99, d: 0.09, t: 0.2 },
      { f: 1046.5, d: 0.34, t: 0.3 },
    ];
    for (const m of melody) {
      this.tone(m.f, m.d, { type: 'square', volume: 0.075, delay: m.t });
    }
  }

  public heal(): void {
    const jingle = [
      { f: 493.88, d: 0.12, t: 0 },
      { f: 493.88, d: 0.12, t: 0.15 },
      { f: 493.88, d: 0.12, t: 0.3 },
      { f: 415.3, d: 0.14, t: 0.45 },
      { f: 659.25, d: 0.32, t: 0.6 },
    ];
    for (const n of jingle) {
      this.tone(n.f, n.d, { type: 'triangle', volume: 0.09, delay: n.t });
      this.tone(n.f * 2, n.d * 0.8, { type: 'sine', volume: 0.03, delay: n.t });
    }
  }

  public levelUp(): void {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((f, i) => {
      this.tone(f, i === notes.length - 1 ? 0.28 : 0.08, {
        type: 'square',
        volume: 0.07,
        delay: i * 0.075,
      });
    });
  }

  public shiny(): void {
    const sparkles = [1046.5, 1318.5, 1567.98, 2093, 1760, 2349.32];
    sparkles.forEach((f, i) => {
      this.tone(f, 0.14, { type: 'sine', volume: 0.065, delay: i * 0.055 });
      this.tone(f * 0.5, 0.09, { type: 'triangle', volume: 0.035, delay: i * 0.055 });
    });
  }

  public error(): void {
    this.tone(220, 0.11, { type: 'sawtooth', volume: 0.07, endFreq: 160 });
    this.tone(155, 0.16, { type: 'sawtooth', volume: 0.07, delay: 0.11, endFreq: 110 });
  }
}

export const pixelSfx = new PixelSfx();
