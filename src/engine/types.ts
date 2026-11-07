/** Shared types for the typing engine — zero React imports. */

/** Visual state of a single character. */
export type CharStatus = "idle" | "correct" | "incorrect" | "extra";

/** One character slot inside a word. */
export interface CharSlot {
  /** The expected character. */
  expected: string;
  /** Status after the user typed (or hasn't yet). */
  status: CharStatus;
  /** What the user actually typed (undefined = not yet typed). */
  typed: string | undefined;
  /**
   * Monkeytype hadMistake flag: set `true` the first time a wrong character
   * is pressed at this position. Stays `true` even if the user backspaces
   * and corrects it. Used for "corrected" letter rendering (dotted underline).
   */
  hadMistake: boolean;
}

/** Snapshot of Focus Mode failure info. */
export interface FocusModeFailure {
  /** Index of the word where the mistake happened. */
  wordIndex: number;
  /** Index of the character within that word. */
  charIndex: number;
  /** The character the user was supposed to type. */
  expected: string;
  /** The character the user actually typed. */
  typed: string;
}

/** Per-second history entry for the results chart & consistency calc. */
export interface HistoryEntry {
  /** Integer second (1-based). */
  second: number;
  /** Cumulative net WPM at this second. */
  wpm: number;
  /** Cumulative raw WPM through this second. */
  raw: number;
  /** Raw WPM burst for this one-second window. */
  burst: number;
  /** Number of incorrect keypresses during this second. */
  errors: number;
}

/** Monkeytype countChars result tuple. */
export interface CharCounts {
  /** Chars in fully-correct committed words. */
  correctWordChars: number;
  /** Individually correct chars (even in wrong words). */
  allCorrectChars: number;
  /** Typed char ≠ target char at same index. */
  incorrectChars: number;
  /** Typed chars beyond word length. */
  extraChars: number;
  /** Target chars not typed (skipped). */
  missedChars: number;
  /** Total committed spaces. */
  spaces: number;
  /** Spaces following correctly-typed whole words. */
  correctSpaces: number;
}

/** Full result payload from a completed test. */
export interface TestResult {
  /** Net WPM (only fully correct words). */
  wpm: number;
  /** Raw WPM (all keystrokes). */
  rawWpm: number;
  /** Keystroke-level accuracy 0–100. */
  accuracy: number;
  /** Kogasa consistency 0–100. */
  consistency: number;
  /** Elapsed time in seconds. */
  elapsedSeconds: number;
  /** Character counts tuple. */
  charCounts: CharCounts;
  /** Per-second history for chart. */
  history: HistoryEntry[];
  /** The full engine state (for input history rendering). */
  state: EngineState;
  /** Target words (original). */
  targetWords: string[];
  /** What the user typed per word (for input history). */
  inputWords: string[];
  /** Additional chart series and input-history telemetry. */
  chartData: {
    burst: number[];
  };
  wordSecondsMap: Record<number, number[]>;
  wordWpm: number[];
}

/** Full mutable engine state. */
export interface EngineState {
  /** Flat list of words (each word is an array of CharSlots). */
  words: CharSlot[][];

  /** Index of the current word the user is typing. */
  wordIndex: number;
  /** Index of the next character to type inside the current word. */
  charIndex: number;

  /** O(1) counters — updated on every keystroke. */
  correctChars: number;
  incorrectChars: number;
  /** Total characters attempted (correct + incorrect, including extras). */
  totalChars: number;
  /** Extra characters typed beyond word length. */
  extraChars: number;

  /**
   * Monkeytype keystroke-level counters — NEVER decremented by backspace.
   * Used for keystroke accuracy: correct / (correct + incorrect).
   */
  correctKeypresses: number;
  incorrectKeypresses: number;

  /** What the user typed for each word (index matches words[]). */
  inputWords: string[];

  /** Timestamp (ms) when the first key was pressed, or null. */
  startTime: number | null;

  /** If Focus Mode produced a failure, stored here. */
  focusFailure: FocusModeFailure | null;

  /** Whether the test is finished (all words completed or Focus fail). */
  finished: boolean;
}
