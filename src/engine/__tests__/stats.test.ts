import { describe, expect, it } from "vitest";
import {
  calcConsistency,
  calcRaw,
  calcWpm,
  buildHistoryEntry,
  countChars,
  keystrokeAccuracy,
  kogasa,
  mean,
  pbPaceStepMs,
  stdDev,
} from "../stats.ts";

/* ─── countChars (Monkeytype exact) ─── */

describe("countChars", () => {
  it("counts fully correct committed words", () => {
    // "the" typed correctly, "cat" typed correctly, stopped at word 2
    const words = [
      [
        { expected: "t", status: "correct" as const, typed: "t", hadMistake: false },
        { expected: "h", status: "correct" as const, typed: "h", hadMistake: false },
        { expected: "e", status: "correct" as const, typed: "e", hadMistake: false },
      ],
      [
        { expected: "c", status: "correct" as const, typed: "c", hadMistake: false },
        { expected: "a", status: "correct" as const, typed: "a", hadMistake: false },
        { expected: "t", status: "correct" as const, typed: "t", hadMistake: false },
      ],
    ];
    const result = countChars(words, ["the", "cat"], ["the", "cat"], 2);
    expect(result.correctWordChars).toBe(6);
    expect(result.allCorrectChars).toBe(6);
    expect(result.correctSpaces).toBe(2);
    expect(result.spaces).toBe(2);
    expect(result.incorrectChars).toBe(0);
    expect(result.extraChars).toBe(0);
    expect(result.missedChars).toBe(0);
  });

  it("gives 0 correctWordChars for committed words with errors", () => {
    // "cat" typed as "cxt" — committed
    const words = [
      [
        { expected: "c", status: "correct" as const, typed: "c", hadMistake: false },
        { expected: "a", status: "incorrect" as const, typed: "x", hadMistake: true },
        { expected: "t", status: "correct" as const, typed: "t", hadMistake: false },
      ],
    ];
    const result = countChars(words, ["cxt"], ["cat"], 1);
    expect(result.correctWordChars).toBe(0);
    expect(result.allCorrectChars).toBe(2); // 'c' and 't' correct individually
    expect(result.incorrectChars).toBe(1);
    expect(result.correctSpaces).toBe(0);
  });

  it("handles extra chars beyond word length", () => {
    // "ab" typed as "abcd" — 2 extra
    const words = [
      [
        { expected: "a", status: "correct" as const, typed: "a", hadMistake: false },
        { expected: "b", status: "correct" as const, typed: "b", hadMistake: false },
        { expected: "", status: "extra" as const, typed: "c", hadMistake: false },
        { expected: "", status: "extra" as const, typed: "d", hadMistake: false },
      ],
    ];
    const result = countChars(words, ["abcd"], ["ab"], 1);
    expect(result.correctWordChars).toBe(0); // word has extras, not fully correct
    expect(result.allCorrectChars).toBe(2);
    expect(result.extraChars).toBe(2);
    expect(result.correctSpaces).toBe(0);
  });

  it("handles missed chars (early space)", () => {
    // "hello" typed as "hel" then space — 2 missed
    const words = [
      [
        { expected: "h", status: "correct" as const, typed: "h", hadMistake: false },
        { expected: "e", status: "correct" as const, typed: "e", hadMistake: false },
        { expected: "l", status: "correct" as const, typed: "l", hadMistake: false },
        { expected: "l", status: "idle" as const, typed: undefined, hadMistake: false },
        { expected: "o", status: "idle" as const, typed: undefined, hadMistake: false },
      ],
    ];
    const result = countChars(words, ["hel"], ["hello"], 1);
    expect(result.correctWordChars).toBe(0);
    expect(result.allCorrectChars).toBe(3);
    expect(result.missedChars).toBe(2);
    expect(result.correctSpaces).toBe(0);
  });

  it("handles active word (partially typed, prefix match)", () => {
    // Active word "world", typed "wor" (timer ended)
    const words = [
      [
        { expected: "w", status: "correct" as const, typed: "w", hadMistake: false },
        { expected: "o", status: "correct" as const, typed: "o", hadMistake: false },
        { expected: "r", status: "correct" as const, typed: "r", hadMistake: false },
        { expected: "l", status: "idle" as const, typed: undefined, hadMistake: false },
        { expected: "d", status: "idle" as const, typed: undefined, hadMistake: false },
      ],
    ];
    const result = countChars(words, ["wor"], ["world"], 0);
    // Prefix match → counts toward correctWordChars
    expect(result.correctWordChars).toBe(3);
    expect(result.allCorrectChars).toBe(3);
    expect(result.spaces).toBe(0); // no committed words
  });

  it("handles active word with errors at timer end", () => {
    // Active word "cat", typed "cxz"
    const words = [
      [
        { expected: "c", status: "correct" as const, typed: "c", hadMistake: false },
        { expected: "a", status: "incorrect" as const, typed: "x", hadMistake: true },
        { expected: "t", status: "incorrect" as const, typed: "z", hadMistake: true },
      ],
    ];
    const result = countChars(words, ["cxz"], ["cat"], 0);
    expect(result.correctWordChars).toBe(0);
    expect(result.allCorrectChars).toBe(1); // only 'c'
    expect(result.incorrectChars).toBe(2);
  });

  it("example: 140 (correctWordChars+correctSpaces) in 30s = 56 wpm", () => {
    // Construct scenario: 7 words of 19 chars each + 7 spaces = 140
    // Simpler: just verify the math
    const wpm = calcWpm(133, 7, 30);
    expect(wpm).toBe(56);
  });
});

/* ─── calcWpm (Monkeytype exact) ─── */

describe("calcWpm", () => {
  it("returns 0 when elapsed is 0", () => {
    expect(calcWpm(25, 5, 0)).toBe(0);
  });

  it("calculates 56 wpm for 140 chars in 30s", () => {
    // (133 + 7) * (60/30) / 5 = 140 * 2 / 5 = 56
    expect(calcWpm(133, 7, 30)).toBe(56);
  });

  it("calculates correctly for 60s", () => {
    // 245 correctWordChars + 5 spaces = 250, 60s → 250/5 * 1 = 50
    expect(calcWpm(245, 5, 60)).toBe(50);
  });
});

/* ─── calcRaw (Monkeytype exact) ─── */

describe("calcRaw", () => {
  it("returns 0 when elapsed is 0", () => {
    expect(calcRaw(100, 10, 5, 2, 0)).toBe(0);
  });

  describe("buildHistoryEntry", () => {
    it("uses cumulative raw WPM and keeps burst separate", () => {
      const entry = buildHistoryEntry(2, 20, 2, 44, 0, 10);
      expect(entry.raw).toBe(264);
      expect(entry.burst).toBe(120);
    });

    it("keeps cumulative net and raw equal for perfect typing", () => {
      const entry = buildHistoryEntry(3, 45, 3, 48, 0, 16);
      expect(entry.wpm).toBe(entry.raw);
    });
  });

  it("counts all keystrokes", () => {
    // (280 + 10 + 5 + 5) * (60/60) / 5 = 300/5 = 60
    expect(calcRaw(280, 10, 5, 5, 60)).toBe(60);
  });
});

/* ─── keystrokeAccuracy ─── */

describe("keystrokeAccuracy", () => {
  it("returns 100 when nothing typed", () => {
    expect(keystrokeAccuracy(0, 0)).toBe(100);
  });

  it("calculates percentage correctly", () => {
    // 90 correct, 10 incorrect → 90%
    expect(keystrokeAccuracy(90, 10)).toBe(90);
  });

  it("backspace does NOT undo incorrectKeypresses", () => {
    // User typed 50 correct, 5 incorrect (then backspaced and fixed 3),
    // but incorrectKeypresses stays at 5
    expect(keystrokeAccuracy(50, 5)).toBe(91);
  });

  it("clamps to 0–100", () => {
    expect(keystrokeAccuracy(0, 100)).toBe(0);
    expect(keystrokeAccuracy(100, 0)).toBe(100);
  });
});

/* ─── kogasa & consistency ─── */

describe("kogasa", () => {
  it("returns ~100 for cov ≈ 0", () => {
    expect(kogasa(0)).toBeCloseTo(100, 0);
  });

  it("decreases with higher cov", () => {
    const a = kogasa(0.1);
    const b = kogasa(0.5);
    const c = kogasa(1.0);
    expect(a).toBeGreaterThan(b);
    expect(b).toBeGreaterThan(c);
  });

  it("approaches 0 for very high cov", () => {
    expect(kogasa(2)).toBeLessThan(1);
  });
});

describe("mean", () => {
  it("returns 0 for empty array", () => {
    expect(mean([])).toBe(0);
  });

  it("computes arithmetic mean", () => {
    expect(mean([10, 20, 30])).toBeCloseTo(20);
  });
});

describe("stdDev", () => {
  it("returns 0 for empty array", () => {
    expect(stdDev([])).toBe(0);
  });

  it("returns 0 for identical values", () => {
    expect(stdDev([5, 5, 5])).toBe(0);
  });

  it("computes population std dev", () => {
    // [2, 4, 4, 4, 5, 5, 7, 9] → mean=5, variance=4, stddev=2
    expect(stdDev([2, 4, 4, 4, 5, 5, 7, 9])).toBeCloseTo(2);
  });
});

describe("calcConsistency", () => {
  it("returns 100 for fewer than 2 data points", () => {
    expect(calcConsistency([50])).toBe(100);
    expect(calcConsistency([])).toBe(100);
  });

  it("returns ~100 for perfectly consistent typing", () => {
    expect(calcConsistency([60, 60, 60, 60])).toBe(100);
  });

  it("decreases with inconsistent typing", () => {
    const consistent = calcConsistency([60, 60, 60, 60]);
    const inconsistent = calcConsistency([20, 80, 30, 70]);
    expect(consistent).toBeGreaterThan(inconsistent);
  });
});

/* ─── pbPaceStepMs ─── */

describe("pbPaceStepMs", () => {
  it("returns Infinity for 0 WPM", () => {
    expect(pbPaceStepMs(0)).toBe(Infinity);
  });

  it("computes 12000 / wpm", () => {
    expect(pbPaceStepMs(60)).toBeCloseTo(200);
    expect(pbPaceStepMs(120)).toBeCloseTo(100);
  });
});
