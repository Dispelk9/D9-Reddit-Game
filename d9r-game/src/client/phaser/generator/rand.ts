/**
 * Seeded deterministic random number generator for procedural character generation.
 * Uses the mulberry32 algorithm for fast, high-quality pseudorandom output.
 */

/**
 * djb2 hash — converts an arbitrary string into a 32-bit unsigned integer seed.
 */
export function hashSeed(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) + h) ^ s.charCodeAt(i);
    h = h >>> 0; // keep it a 32-bit unsigned integer
  }
  return h >>> 0;
}

/**
 * Seeded deterministic PRNG backed by the mulberry32 algorithm.
 * Accepts either a numeric seed or a string seed (hashed via djb2).
 */
export class SeededRand {
  private state: number;

  constructor(seed: number | string) {
    this.state = typeof seed === "string" ? hashSeed(seed) : seed >>> 0;
  }

  /**
   * Advance the state and return the next float in [0, 1).
   */
  next(): number {
    // mulberry32
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  }

  /**
   * Return a random integer in the inclusive range [min, max].
   */
  int(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  /**
   * Pick a uniformly random element from a non-empty array.
   * Throws if the array is empty.
   */
  pick<T>(arr: T[]): T {
    if (arr.length === 0) {
      throw new RangeError("SeededRand.pick: array must not be empty");
    }
    return arr[this.int(0, arr.length - 1)];
  }

  /**
   * Return a new array that is a Fisher-Yates shuffle of the input.
   * The original array is not mutated.
   */
  shuffle<T>(arr: T[]): T[] {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = this.int(0, i);
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }
}
