/**
 * WPM math and PB pace caret — pure functions, zero React imports.
 *
 * Legacy API kept for ArenaController live display.
 * For final results, use stats.ts (Monkeytype-exact formulas).
 */

/**
 * Net WPM: only correctly-typed characters count.
 * Standard formula: (correctChars / 5) / (elapsedMs / 60_000).
 */
export function netWpm(correctChars: number, elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  return (correctChars / 5) / (elapsedMs / 60_000);
}

/**
 * Raw WPM: every keystroke counts (correct + incorrect + extra).
 * Standard formula: (totalChars / 5) / (elapsedMs / 60_000).
 */
export function rawWpm(totalChars: number, elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  return (totalChars / 5) / (elapsedMs / 60_000);
}

/**
 * Accuracy as a 0–100 number.
 * Returns 100 when nothing has been typed yet.
 */
export function accuracy(correctChars: number, totalChars: number): number {
  if (totalChars <= 0) return 100;
  return (correctChars / totalChars) * 100;
}

/**
 * PB (personal best) Pace Caret step timing.
 *
 * In Focus Mode the deadline-based caret advances one character
 * every `12000 / wpm` milliseconds.
 *
 * Returns milliseconds per character, or Infinity when wpm ≤ 0.
 */
export function pbPaceStepMs(wpm: number): number {
  if (wpm <= 0) return Infinity;
  return 12_000 / wpm;
}
