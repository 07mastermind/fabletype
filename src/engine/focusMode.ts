/**
 * Focus Mode: "Accuracy Will Dominate" — 1-mistake instant test end.
 *
 * Pure function, zero React imports.
 */

import type { CharSlot, FocusModeFailure } from "./types.ts";

/**
 * Check whether a typed character triggers an immediate Focus Mode failure.
 *
 * Returns a `FocusModeFailure` if the key is wrong or is an early space
 * (space pressed before all characters of the word are typed).
 * Returns `null` when the keystroke is correct.
 *
 * @param word       The CharSlot array for the current word.
 * @param charIndex  Index within the word where the user is typing.
 * @param typed      The character the user pressed.
 * @param wordIndex  Index of the current word (for the failure record).
 * @param isSpace    True when the user pressed Space (attempting to advance).
 */
export function checkFocusMode(
  word: CharSlot[],
  charIndex: number,
  typed: string,
  wordIndex: number,
  isSpace: boolean,
): FocusModeFailure | null {
  // Early space: user hit space before finishing the word.
  if (isSpace && charIndex < word.length) {
    return {
      wordIndex,
      charIndex,
      expected: word[charIndex].expected,
      typed: " ",
    };
  }

  // Space pressed after the word is fully typed — valid word completion.
  if (isSpace && charIndex >= word.length) {
    return null;
  }

  // Typing beyond the word length is always a mistake in Focus Mode:
  // User should have pressed space to advance.
  if (charIndex >= word.length) {
    return {
      wordIndex,
      charIndex,
      expected: "space",
      typed,
    };
  }

  // Normal character: compare against expected.
  const slot = word[charIndex];
  if (typed !== slot.expected) {
    return {
      wordIndex,
      charIndex,
      expected: slot.expected,
      typed,
    };
  }

  return null;
}
