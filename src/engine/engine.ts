/**
 * Core typing engine — pure TypeScript, zero React imports.
 *
 * Manages word/char state, O(1) accuracy counters, backspace,
 * hadMistake tracking, and delegates Focus Mode checks.
 */

import { checkFocusMode } from "./focusMode.ts";
import type { CharSlot, EngineState } from "./types.ts";

/* ─── Construction ─── */

/** Build a CharSlot[] from a plain word string. */
function wordToSlots(word: string): CharSlot[] {
  return [...word].map((ch) => ({
    expected: ch,
    status: "idle" as const,
    typed: undefined,
    hadMistake: false,
  }));
}

/** Create a fresh engine state from an array of word strings. */
export function createEngine(words: string[]): EngineState {
  return {
    words: words.map(wordToSlots),
    wordIndex: 0,
    charIndex: 0,
    correctChars: 0,
    incorrectChars: 0,
    totalChars: 0,
    extraChars: 0,
    correctKeypresses: 0,
    incorrectKeypresses: 0,
    inputWords: words.map(() => ""),
    startTime: null,
    focusFailure: null,
    finished: false,
  };
}

/* ─── Keystroke Handling ─── */

/**
 * Feed a character into the engine. Mutates `state` in place for speed.
 *
 * @param state      The mutable engine state.
 * @param typed      The character the user pressed.
 * @param now        Current timestamp in ms (for startTime).
 * @param focusMode  Whether Focus Mode is active.
 */
export function feedKey(
  state: EngineState,
  typed: string,
  now: number,
  focusMode: boolean,
): void {
  if (state.finished) return;
  if (state.startTime === null) state.startTime = now;

  const word = state.words[state.wordIndex];

  // Focus Mode check (before mutating anything).
  if (focusMode) {
    const failure = checkFocusMode(
      word,
      state.charIndex,
      typed,
      state.wordIndex,
      false,
    );
    if (failure) {
      state.focusFailure = failure;
      state.finished = true;
      return;
    }
  }

  if (state.charIndex < word.length) {
    // Typing within the word.
    const slot = word[state.charIndex];
    if (typed === slot.expected) {
      slot.status = "correct";
      slot.typed = typed;
      state.correctChars++;
      state.correctKeypresses++;
    } else {
      slot.status = "incorrect";
      slot.typed = typed;
      state.incorrectChars++;
      state.incorrectKeypresses++;
      // Monkeytype: mark hadMistake permanently
      slot.hadMistake = true;
    }
    state.totalChars++;
    state.charIndex++;
  } else {
    // Extra characters beyond the word length.
    word.push({
      expected: "",
      status: "extra",
      typed,
      hadMistake: false,
    });
    state.extraChars++;
    state.totalChars++;
    state.incorrectKeypresses++;
    state.charIndex++;
  }

  // Update inputWords for this word
  state.inputWords[state.wordIndex] = buildInputWord(word, state.charIndex);
}

/**
 * Check if a word is complete and 100% correct:
 * Every character is typed correctly, no missing characters, no extra characters.
 */
export function isWordCompleteAndCorrect(word: CharSlot[]): boolean {
  if (word.length === 0) return false;
  return word.every((slot) => slot.status === "correct");
}

/**
 * Handle space: advance to the next word.
 *
 * @returns `true` if the test just finished (last word completed).
 */
export function feedSpace(
  state: EngineState,
  now: number,
  focusMode: boolean,
): boolean {
  if (state.finished) return false;
  if (state.startTime === null) state.startTime = now;

  const word = state.words[state.wordIndex];

  // Focus Mode: space before all chars typed = mistake.
  if (focusMode) {
    const failure = checkFocusMode(
      word,
      state.charIndex,
      " ",
      state.wordIndex,
      true,
    );
    if (failure) {
      state.focusFailure = failure;
      state.finished = true;
      return false;
    }
  }

  // Finalize inputWords for this word before advancing
  state.inputWords[state.wordIndex] = buildInputWord(word, state.charIndex);

  if (state.charIndex < word.length) {
    // Early space after typing within a word:
    // Deduct any correct letters typed so far in this word so it does not count in WPM,
    // while preserving the original status and color of all letters in the word:
    for (let i = 0; i < state.charIndex; i++) {
      if (word[i].status === "correct") {
        state.correctChars--;
      }
    }
    // Count remaining un-typed characters as incorrect and total for accuracy:
    const skippedCount = word.length - state.charIndex;
    state.incorrectChars += skippedCount;
    state.totalChars += skippedCount;

    // Mark remaining un-typed characters as missed errors
    for (let i = state.charIndex; i < word.length; i++) {
      word[i].status = "incorrect";
    }
  } else {
    // Word was fully typed. If it had any errors or extra letters, it is not counted in WPM.
    const isCorrect = isWordCompleteAndCorrect(word);
    if (!isCorrect) {
      for (let i = 0; i < word.length; i++) {
        if (word[i].status === "correct") {
          state.correctChars--;
        }
      }
    }
  }

  state.correctChars = Math.max(0, state.correctChars);

  // Advance to the next word.
  state.wordIndex++;
  state.charIndex = 0;

  // Last word completed.
  if (state.wordIndex >= state.words.length) {
    state.finished = true;
    return true;
  }

  return false;
}

/**
 * Backspace: undo the last character *within the current word only*.
 * Per AGENTS.md: backspace does not cross word boundaries.
 *
 * IMPORTANT: correctKeypresses / incorrectKeypresses are NEVER decremented
 * by backspace (Monkeytype historical tracking).
 */
export function backspace(state: EngineState): void {
  if (state.finished) return;
  if (state.charIndex === 0) return; // nothing to undo in this word

  state.charIndex--;
  const word = state.words[state.wordIndex];
  const slot = word[state.charIndex];

  if (slot.status === "extra") {
    // Remove the extra slot entirely.
    word.pop();
    state.extraChars--;
    state.totalChars--;
  } else {
    // Undo the correct/incorrect status.
    if (slot.status === "correct") {
      state.correctChars--;
    } else if (slot.status === "incorrect") {
      state.incorrectChars--;
    }
    state.totalChars--;
    // hadMistake stays true — never cleared
    slot.status = "idle";
    slot.typed = undefined;
  }

  // Update inputWords
  state.inputWords[state.wordIndex] = buildInputWord(word, state.charIndex);
}

/**
 * Backspace word: delete the entire current word (if charIndex > 0)
 * or jump to and clear the previous word (if charIndex === 0 && wordIndex > 0).
 */
export function backspaceWord(state: EngineState): void {
  if (state.finished) return;

  if (state.charIndex > 0) {
    while (state.charIndex > 0) {
      backspace(state);
    }
    return;
  }

  if (state.charIndex === 0 && state.wordIndex > 0) {
    const prevWordIndex = state.wordIndex - 1;
    const prevWord = state.words[prevWordIndex];
    const prevTyped = state.inputWords[prevWordIndex] ?? "";
    const prevCharIndex = prevTyped.length;

    // Undo feedSpace adjustments for the previous word
    if (prevCharIndex < prevWord.length) {
      const skippedCount = prevWord.length - prevCharIndex;
      state.incorrectChars = Math.max(0, state.incorrectChars - skippedCount);
      state.totalChars = Math.max(0, state.totalChars - skippedCount);
      for (let i = 0; i < prevCharIndex; i++) {
        if (prevWord[i].status === "correct") {
          state.correctChars++;
        }
      }
      for (let i = prevCharIndex; i < prevWord.length; i++) {
        prevWord[i].status = "idle";
      }
    } else {
      const isCorrect = isWordCompleteAndCorrect(prevWord);
      if (!isCorrect) {
        for (let i = 0; i < prevWord.length; i++) {
          if (prevWord[i].status === "correct") {
            state.correctChars++;
          }
        }
      }
    }

    state.wordIndex = prevWordIndex;
    state.charIndex = prevCharIndex;

    while (state.charIndex > 0) {
      backspace(state);
    }

    state.correctChars = Math.max(0, state.correctChars);
    state.incorrectChars = Math.max(0, state.incorrectChars);
    state.totalChars = Math.max(0, state.totalChars);
    state.extraChars = Math.max(0, state.extraChars);
  }
}

/**
 * Check if the entire passage has been typed:
 * Either all words have been committed (wordIndex >= words.length),
 * or the user is on the last word and has typed all of its characters.
 */
export function isPassageComplete(state: EngineState): boolean {
  if (state.finished) return true;
  if (state.wordIndex >= state.words.length) return true;
  if (state.wordIndex === state.words.length - 1) {
    const lastWord = state.words[state.wordIndex];
    return state.charIndex >= lastWord.length;
  }
  return false;
}

/** Build the typed string for a word up to charIndex. */
function buildInputWord(word: CharSlot[], charIndex: number): string {
  let s = "";
  for (let i = 0; i < charIndex; i++) {
    s += word[i].typed ?? "";
  }
  return s;
}
