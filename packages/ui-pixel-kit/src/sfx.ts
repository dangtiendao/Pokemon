/**
 * Pure WebAudio 16-bit Chiptune SFX synthesizer.
 * SSR/Node-safe and resilient to browser autoplay restrictions.
 */
export class PixelSfx {
  private ctx: AudioContext | null = null;
  public muted = false;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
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
    },
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + (opts?.delay ?? 0);
    const vol = opts?.volume ?? 0.08;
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
      // Immune dull thud
      this.tone(130, 0.12, { type: 'triangle', volume: 0.06, endFreq: 70 });
      return;
    }
    if (effectiveness >= 2) {
      // Super effective crunch + bright impact
      this.tone(240, 0.09, { type: 'sawtooth', volume: 0.1, endFreq: 90 });
      this.tone(520, 0.08, { type: 'square', volume: 0.08, delay: 0.04, endFreq: 160 });
      this.tone(880, 0.11, { type: 'square', volume: 0.07, delay: 0.09, endFreq: 660 });
      return;
    }
    if (effectiveness < 1) {
      // Resisted light tap
      this.tone(210, 0.07, { type: 'triangle', volume: 0.055, endFreq: 140 });
      return;
    }
    // Neutral crisp impact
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
    // Classic 5-note Pokemon Center jingle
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
