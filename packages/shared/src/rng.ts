/**
 * Deterministic Pseudo-Random Number Generator (Mulberry32)
 * Used across server-authoritative battle resolution, catch rolls, and spawns
 * to guarantee 100% deterministic replayability.
 */
export class SeededRng {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  /** Returns a deterministic float uniformly distributed in [0, 1). */
  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Returns a deterministic integer uniformly distributed in [min, max] inclusive. */
  int(min: number, max: number): number {
    const lo = Math.ceil(Math.min(min, max));
    const hi = Math.floor(Math.max(min, max));
    if (lo >= hi) return lo;
    return lo + Math.floor(this.next() * (hi - lo + 1));
  }

  /** Returns true with probability p (clamped to [0, 1]). */
  chance(p: number): boolean {
    if (p <= 0) return false;
    if (p >= 1) return true;
    return this.next() < p;
  }

  /** Picks one random element from a non-empty readonly array. */
  pick<T>(arr: readonly T[]): T {
    if (arr.length === 0) {
      throw new Error('SeededRng.pick() cannot pick from an empty array');
    }
    const index = Math.floor(this.next() * arr.length);
    return arr[index]!;
  }

  /** Returns a copy of this RNG at the exact current internal state. */
  clone(): SeededRng {
    return new SeededRng(this.state);
  }

  /** Returns the current unsigned 32-bit internal state. */
  getState(): number {
    return this.state;
  }
}

/** FNV-1a 32-bit string hash helper for deriving numeric seeds from string IDs. */
export function hashSeed(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}
