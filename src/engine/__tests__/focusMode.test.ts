import { describe, expect, it } from "vitest";
import { createEngine, feedKey, feedSpace } from "../engine.ts";

describe("Focus Mode", () => {
  it("fails instantly on a wrong character", () => {
    const s = createEngine(["hello"]);
    feedKey(s, "x", 100, true);
    expect(s.finished).toBe(true);
    expect(s.focusFailure).toEqual({
      wordIndex: 0,
      charIndex: 0,
      expected: "h",
      typed: "x",
    });
  });

  it("fails on an early space (word not fully typed)", () => {
    const s = createEngine(["hello", "world"]);
    feedKey(s, "h", 100, true);
    feedKey(s, "e", 200, true);
    // Only 2 of 5 chars typed — space should fail.
    feedSpace(s, 300, true);
    expect(s.finished).toBe(true);
    expect(s.focusFailure).toEqual({
      wordIndex: 0,
      charIndex: 2,
      expected: "l",
      typed: " ",
    });
  });

  it("does not fail when the correct character is typed", () => {
    const s = createEngine(["hi"]);
    feedKey(s, "h", 100, true);
    expect(s.finished).toBe(false);
    expect(s.focusFailure).toBeNull();
    feedKey(s, "i", 200, true);
    expect(s.finished).toBe(false);
    expect(s.focusFailure).toBeNull();
  });

  it("does not fail when space is pressed after a complete word", () => {
    const s = createEngine(["hi", "ok"]);
    feedKey(s, "h", 100, true);
    feedKey(s, "i", 200, true);
    feedSpace(s, 300, true);
    expect(s.finished).toBe(false);
    expect(s.focusFailure).toBeNull();
    expect(s.wordIndex).toBe(1);
  });

  it("fails on extra characters beyond word length", () => {
    const s = createEngine(["a"]);
    feedKey(s, "a", 100, true);
    // Word "a" is complete but user types more instead of space.
    feedKey(s, "b", 200, true);
    expect(s.finished).toBe(true);
    expect(s.focusFailure).toEqual({
      wordIndex: 0,
      charIndex: 1,
      expected: "space",
      typed: "b",
    });
  });

  it("does not mutate state before recording the failure", () => {
    const s = createEngine(["abc"]);
    feedKey(s, "a", 100, true);
    feedKey(s, "b", 200, true);
    // Correct so far: 2 correct, 0 incorrect.
    expect(s.correctChars).toBe(2);
    // Wrong key.
    feedKey(s, "x", 300, true);
    // Counters should NOT have been bumped for the failed key.
    expect(s.correctChars).toBe(2);
    expect(s.incorrectChars).toBe(0);
    expect(s.totalChars).toBe(2);
    expect(s.finished).toBe(true);
  });
});
