/**
 * Monkeytype-exact stats — pure functions, zero React imports.
 *
 * countChars, WPM, Raw WPM, keystroke accuracy, kogasa consistency,
 * and PB pace caret math.
 */

import type { CharCounts, CharSlot, HistoryEntry } from "./types.ts";

/* ─── countChars (Monkeytype exact) ─── */

/**
 * Monkeytype `countChars()`: produces the exact
 * correct / incorrect / extra / missed tuple.
 *
 * @param _words       The CharSlot[][] from engine state (reserved for future use).
 * @param inputWords   What the user typed per word.
 * @param targetWords  The original target word strings.
 * @param currentWordIndex  The wordIndex at test end.
 */
export function countChars(
  _words: CharSlot[][],
  inputWords: string[],
  targetWords: string[],
  currentWordIndex: number,
): CharCounts {
  let correctWordChars = 0;
  let allCorrectChars = 0;
  let incorrectChars = 0;
  let extraChars = 0;
  let missedChars = 0;
  let spaces = currentWordIndex; // all committed word boundaries
  let correctSpaces = 0;

  for (let w = 0; w <= currentWordIndex && w < targetWords.length; w++) {
    const target = targetWords[w];
    const input = inputWords[w] ?? "";

    if (input.length === 0 && w < currentWordIndex) {
      // Entire word skipped
      missedChars += target.length;
      continue;
    }

    if (w < currentWordIndex) {
      // Committed word
      if (input === target) {
        // Fully correct committed word
        correctWordChars += target.length;
        allCorrectChars += target.length;
        correctSpaces++;
      } else {
        // Committed word with errors — 0 correctWordChars, 0 correctSpaces
        // Count char-by-char
        const maxLen = Math.max(target.length, input.length);
        for (let i = 0; i < maxLen; i++) {
          if (i >= target.length) {
            extraChars++;
          } else if (i >= input.length) {
            missedChars++;
          } else if (input[i] === target[i]) {
            allCorrectChars++;
          } else {
            incorrectChars++;
          }
        }
      }
    } else {
      // Active word at timer end (w === currentWordIndex)
      if (input === target || (input.length > 0 && target.startsWith(input))) {
        // Partially or fully correct active word
        correctWordChars += input.length;
        allCorrectChars += input.length;
      } else {
        // Active word with errors — char-by-char
        const maxLen = Math.max(target.length, input.length);
        for (let i = 0; i < maxLen; i++) {
          if (i >= target.length) {
            extraChars++;
          } else if (i >= input.length) {
            // Don't count untyped chars on active word as missed
            // (timer ran out, not user's fault for remaining chars)
            break;
          } else if (input[i] === target[i]) {
            allCorrectChars++;
          } else {
            incorrectChars++;
          }
        }
      }
    }
  }

  return {
    correctWordChars,
    allCorrectChars,
    incorrectChars,
    extraChars,
    missedChars,
    spaces,
    correctSpaces,
  };
}

/* ─── WPM (Monkeytype exact) ─── */

/**
 * Net WPM: only correctly-completed words + their spaces.
 * scale = (60 / elapsedSeconds) / 5
 * wpm = Math.round((correctWordChars + correctSpaces) * scale)
 */
export function calcWpm(
  correctWordChars: number,
  correctSpaces: number,
  elapsedSeconds: number,
): number {
  if (elapsedSeconds <= 0) return 0;
  const scale = (60 / elapsedSeconds) / 5;
  return Math.round((correctWordChars + correctSpaces) * scale);
}

/**
 * Raw WPM: all keystrokes.
 * raw = Math.round((allCorrectChars + spaces + incorrectChars + extraChars) * scale)
 */
export function calcRaw(
  allCorrectChars: number,
  spaces: number,
  incorrectChars: number,
  extraChars: number,
  elapsedSeconds: number,
): number {
  if (elapsedSeconds <= 0) return 0;
  const scale = (60 / elapsedSeconds) / 5;
  return Math.round((allCorrectChars + spaces + incorrectChars + extraChars) * scale);
}

/* ─── Accuracy (keystroke-level, Monkeytype exact) ─── */

/**
 * Keystroke-level accuracy.
 * accuracy = Math.round((correctKeypresses / (correctKeypresses + incorrectKeypresses)) * 100)
 * Clamped 0–100. Returns 100 when nothing typed.
 */
export function keystrokeAccuracy(
  correctKeypresses: number,
  incorrectKeypresses: number,
): number {
  const total = correctKeypresses + incorrectKeypresses;
  if (total <= 0) return 100;
  return Math.max(0, Math.min(100, Math.round((correctKeypresses / total) * 100)));
}

/* ─── Kogasa Consistency (Monkeytype exact) ─── */

/** Arithmetic mean. */
export function mean(values: number[]): number {
  if (values.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < values.length; i++) sum += values[i];
  return sum / values.length;
}

/** Population standard deviation. */
export function stdDev(values: number[]): number {
  if (values.length === 0) return 0;
  const avg = mean(values);
  let sumSqDiff = 0;
  for (let i = 0; i < values.length; i++) {
    const diff = values[i] - avg;
    sumSqDiff += diff * diff;
  }
  return Math.sqrt(sumSqDiff / values.length);
}

/**
 * Monkeytype kogasa mapping: CoV → 0–100 consistency.
 * kogasa(x) = 100 * (1 - tanh(x + x³/3 + x⁵/5))
 */
export function kogasa(x: number): number {
  return 100 * (1 - Math.tanh(x + (x ** 3) / 3 + (x ** 5) / 5));
}

/**
 * Calculate consistency from per-second raw WPM values.
 * Uses Monkeytype's exact kogasa formula.
 */
export function calcConsistency(rawPerSecond: number[]): number {
  if (rawPerSecond.length < 2) return 100;
  const avg = mean(rawPerSecond);
  if (avg <= 0) return 0;
  const sd = stdDev(rawPerSecond);
  const cov = sd / avg;
  return Math.round(kogasa(cov));
}

/* ─── Per-Second History Builder ─── */

/**
 * Build per-second history entry. Called at each integer second.
 *
 * @param second         The integer second (1-based).
 * @param correctWordChars + correctSpaces for cumulative WPM.
 * @param cumulativeRawChars  Total raw chars typed through this second.
 * @param errorsThisSecond    Incorrect keypresses in this 1-second window.
 * @param burstCharsThisSecond Raw chars typed in this one-second window.
 */
export function buildHistoryEntry(
  second: number,
  correctWordChars: number,
  correctSpaces: number,
  cumulativeRawChars: number,
  errorsThisSecond: number,
  burstCharsThisSecond = 0,
): HistoryEntry {
  // Cumulative WPM up to this second
  const wpm = calcWpm(correctWordChars, correctSpaces, second);
  const raw = Math.round((cumulativeRawChars / 5) * (60 / second));
  const burst = Math.round((burstCharsThisSecond / 5) * 60);

  return { second, wpm, raw, burst, errors: errorsThisSecond };
}

/* ─── PB Pace Caret ─── */

/**
 * PB (personal best) Pace Caret step timing.
 * In Focus Mode the deadline-based caret advances one character
 * every `12000 / wpm` milliseconds.
 */
export function pbPaceStepMs(wpm: number): number {
  if (wpm <= 0) return Infinity;
  return 12_000 / wpm;
}
