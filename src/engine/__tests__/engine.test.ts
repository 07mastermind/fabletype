import { describe, expect, it } from "vitest";
import { backspace, backspaceWord, createEngine, feedKey, feedSpace, isPassageComplete, isWordCompleteAndCorrect } from "../engine.ts";
import { accuracy, netWpm, pbPaceStepMs, rawWpm } from "../wpm.ts";

/* ─── WPM Calculation ─── */

describe("netWpm", () => {
  it("returns 0 when elapsed is 0", () => {
    expect(netWpm(25, 0)).toBe(0);
  });

  it("calculates correctly for 60 s", () => {
    // 250 correct chars / 5 = 50 words, in 60 000 ms → 50 WPM.
    expect(netWpm(250, 60_000)).toBeCloseTo(50);
  });

  it("handles partial minutes", () => {
    // 100 correct / 5 = 20 words in 30 000 ms (0.5 min) → 40 WPM.
    expect(netWpm(100, 30_000)).toBeCloseTo(40);
  });
});

describe("rawWpm", () => {
  it("counts all keystrokes", () => {
    // 300 total / 5 = 60 words in 60 000 ms → 60 WPM.
    expect(rawWpm(300, 60_000)).toBeCloseTo(60);
  });
});

describe("accuracy", () => {
  it("returns 100 when nothing typed", () => {
    expect(accuracy(0, 0)).toBe(100);
  });

  it("calculates percentage", () => {
    expect(accuracy(90, 100)).toBeCloseTo(90);
  });
});

describe("pbPaceStepMs", () => {
  it("returns Infinity for 0 WPM", () => {
    expect(pbPaceStepMs(0)).toBe(Infinity);
  });

  it("computes 12000 / wpm", () => {
    expect(pbPaceStepMs(60)).toBeCloseTo(200);
    expect(pbPaceStepMs(120)).toBeCloseTo(100);
  });
});

/* ─── Engine: Typing Flow ─── */

describe("createEngine", () => {
  it("initialises words and indices at zero", () => {
    const s = createEngine(["hello", "world"]);
    expect(s.words).toHaveLength(2);
    expect(s.wordIndex).toBe(0);
    expect(s.charIndex).toBe(0);
    expect(s.correctChars).toBe(0);
    expect(s.correctKeypresses).toBe(0);
    expect(s.incorrectKeypresses).toBe(0);
    expect(s.inputWords).toEqual(["", ""]);
    expect(s.finished).toBe(false);
  });
});

describe("feedKey", () => {
  it("marks correct characters", () => {
    const s = createEngine(["ab"]);
    feedKey(s, "a", 100, false);
    expect(s.words[0][0].status).toBe("correct");
    expect(s.correctChars).toBe(1);
    expect(s.correctKeypresses).toBe(1);
    expect(s.charIndex).toBe(1);
  });

  it("marks incorrect characters and sets hadMistake", () => {
    const s = createEngine(["ab"]);
    feedKey(s, "x", 100, false);
    expect(s.words[0][0].status).toBe("incorrect");
    expect(s.incorrectChars).toBe(1);
    expect(s.incorrectKeypresses).toBe(1);
    expect(s.words[0][0].hadMistake).toBe(true);
  });

  it("adds extra characters beyond word length", () => {
    const s = createEngine(["a"]);
    feedKey(s, "a", 100, false);
    feedKey(s, "z", 200, false);
    expect(s.words[0]).toHaveLength(2);
    expect(s.words[0][1].status).toBe("extra");
    expect(s.extraChars).toBe(1);
    expect(s.incorrectKeypresses).toBe(1); // extra counts as incorrect keypress
  });

  it("records startTime on first key", () => {
    const s = createEngine(["hi"]);
    expect(s.startTime).toBeNull();
    feedKey(s, "h", 42, false);
    expect(s.startTime).toBe(42);
  });

  it("updates inputWords on each key", () => {
    const s = createEngine(["abc"]);
    feedKey(s, "a", 100, false);
    expect(s.inputWords[0]).toBe("a");
    feedKey(s, "b", 200, false);
    expect(s.inputWords[0]).toBe("ab");
  });

  it("hadMistake persists after backspace and correct re-type", () => {
    const s = createEngine(["ab"]);
    feedKey(s, "x", 100, false); // incorrect
    expect(s.words[0][0].hadMistake).toBe(true);
    backspace(s);
    feedKey(s, "a", 200, false); // correct this time
    expect(s.words[0][0].status).toBe("correct");
    expect(s.words[0][0].hadMistake).toBe(true); // still true!
  });
});

/* ─── Engine: feedSpace ─── */

describe("feedSpace", () => {
  it("advances to the next word", () => {
    const s = createEngine(["ab", "cd"]);
    feedKey(s, "a", 100, false);
    feedKey(s, "b", 200, false);
    feedSpace(s, 300, false);
    expect(s.wordIndex).toBe(1);
    expect(s.charIndex).toBe(0);
  });

  it("marks whole word incorrect and deducts correctChars on early space with skipped chars marked incorrect", () => {
    const s = createEngine(["abc", "d"]);
    feedKey(s, "a", 100, false);
    // Early space after typing 'a'
    feedSpace(s, 200, false);
    // Entire word "abc" is disqualified from WPM: 0 correct, 2 skipped incorrect, 3 total
    expect(s.correctChars).toBe(0);
    expect(s.incorrectChars).toBe(2);
    expect(s.totalChars).toBe(3);
    // Letter colors: 'a' remains correct, skipped letters 'b' and 'c' are marked incorrect
    expect(s.words[0][0].status).toBe("correct");
    expect(s.words[0][1].status).toBe("incorrect");
    expect(s.words[0][2].status).toBe("incorrect");
    // But the word as a whole is not complete and correct
    expect(isWordCompleteAndCorrect(s.words[0])).toBe(false);
  });

  it("disqualifies mistyped completed words from correctChars", () => {
    const s = createEngine(["cat", "dog"]);
    feedKey(s, "c", 100, false); // correct
    feedKey(s, "x", 150, false); // incorrect
    feedKey(s, "t", 200, false); // correct
    expect(s.correctChars).toBe(2);
    // Complete word with space
    feedSpace(s, 250, false);
    // Because "cat" had an error, none of its letters count towards WPM
    expect(s.correctChars).toBe(0);
    expect(isWordCompleteAndCorrect(s.words[0])).toBe(false);
  });

  it("keeps all correctChars for completely correct words", () => {
    const s = createEngine(["cat", "dog"]);
    feedKey(s, "c", 100, false);
    feedKey(s, "a", 150, false);
    feedKey(s, "t", 200, false);
    expect(s.correctChars).toBe(3);
    feedSpace(s, 250, false);
    // 100% correct word keeps all 3 characters
    expect(s.correctChars).toBe(3);
    expect(isWordCompleteAndCorrect(s.words[0])).toBe(true);
  });

  it("finishes when the last word is completed", () => {
    const s = createEngine(["a"]);
    feedKey(s, "a", 100, false);
    const done = feedSpace(s, 200, false);
    expect(done).toBe(true);
    expect(s.finished).toBe(true);
  });

  it("detects passage completion when the last character of the final word is typed", () => {
    const s = createEngine(["hi", "there"]);
    feedKey(s, "h", 10, false);
    feedKey(s, "i", 20, false);
    feedSpace(s, 30, false);
    expect(isPassageComplete(s)).toBe(false);

    feedKey(s, "t", 40, false);
    feedKey(s, "h", 50, false);
    feedKey(s, "e", 60, false);
    feedKey(s, "r", 70, false);
    expect(isPassageComplete(s)).toBe(false);

    feedKey(s, "e", 80, false);
    expect(isPassageComplete(s)).toBe(true);
  });

  it("records inputWords for committed words", () => {
    const s = createEngine(["ab", "cd"]);
    feedKey(s, "a", 100, false);
    feedKey(s, "b", 200, false);
    feedSpace(s, 300, false);
    expect(s.inputWords[0]).toBe("ab");
  });

  it("advances cleanly to next word when current word has extra letters", () => {
    const s = createEngine(["study", "learn"]);
    // Type "studyss"
    for (const ch of "studyss") {
      feedKey(s, ch, 100, false);
    }
    expect(s.wordIndex).toBe(0);
    expect(s.charIndex).toBe(7);
    expect(s.extraChars).toBe(2);

    // Press space — advances immediately to word 1 (learn)
    const finished = feedSpace(s, 200, false);
    expect(finished).toBe(false);
    expect(s.wordIndex).toBe(1);
    expect(s.charIndex).toBe(0);
    expect(s.inputWords[0]).toBe("studyss");
    expect(isWordCompleteAndCorrect(s.words[0])).toBe(false);
  });

  it("advances cleanly to next word when current word has uncompleted letters", () => {
    const s = createEngine(["study", "learn"]);
    // Type only "st"
    feedKey(s, "s", 100, false);
    feedKey(s, "t", 150, false);
    expect(s.wordIndex).toBe(0);
    expect(s.charIndex).toBe(2);

    // Press space — marks remaining letters (u, d, y) as incorrect and advances to word 1
    const finished = feedSpace(s, 200, false);
    expect(finished).toBe(false);
    expect(s.wordIndex).toBe(1);
    expect(s.charIndex).toBe(0);
    expect(s.words[0][0].status).toBe("correct");
    expect(s.words[0][1].status).toBe("correct");
    expect(s.words[0][2].status).toBe("incorrect");
    expect(s.words[0][3].status).toBe("incorrect");
    expect(s.words[0][4].status).toBe("incorrect");
  });
});

/* ─── Engine: Backspace ─── */

describe("backspace", () => {
  it("undoes a correct character", () => {
    const s = createEngine(["ab"]);
    feedKey(s, "a", 100, false);
    expect(s.correctChars).toBe(1);
    backspace(s);
    expect(s.correctChars).toBe(0);
    expect(s.charIndex).toBe(0);
    expect(s.words[0][0].status).toBe("idle");
  });

  it("undoes an incorrect character", () => {
    const s = createEngine(["ab"]);
    feedKey(s, "x", 100, false);
    expect(s.incorrectChars).toBe(1);
    backspace(s);
    expect(s.incorrectChars).toBe(0);
    expect(s.words[0][0].status).toBe("idle");
  });

  it("does NOT undo incorrectKeypresses (Monkeytype historical)", () => {
    const s = createEngine(["ab"]);
    feedKey(s, "x", 100, false);
    expect(s.incorrectKeypresses).toBe(1);
    backspace(s);
    // incorrectKeypresses stays at 1 — never decremented
    expect(s.incorrectKeypresses).toBe(1);
  });

  it("removes extra characters", () => {
    const s = createEngine(["a"]);
    feedKey(s, "a", 100, false);
    feedKey(s, "z", 200, false);
    expect(s.words[0]).toHaveLength(2);
    backspace(s);
    expect(s.words[0]).toHaveLength(1);
    expect(s.extraChars).toBe(0);
  });

  it("does nothing at the start of a word", () => {
    const s = createEngine(["ab", "cd"]);
    feedKey(s, "a", 100, false);
    feedKey(s, "b", 200, false);
    feedSpace(s, 300, false);
    // Now at word 1, char 0 — backspace should do nothing.
    backspace(s);
    expect(s.wordIndex).toBe(1);
    expect(s.charIndex).toBe(0);
  });

  it("does nothing when finished", () => {
    const s = createEngine(["a"]);
    feedKey(s, "a", 100, false);
    feedSpace(s, 200, false);
    expect(s.finished).toBe(true);
    backspace(s);
    // State unchanged.
    expect(s.correctChars).toBe(1);
  });

  it("updates inputWords after backspace", () => {
    const s = createEngine(["abc"]);
    feedKey(s, "a", 100, false);
    feedKey(s, "b", 200, false);
    expect(s.inputWords[0]).toBe("ab");
    backspace(s);
    expect(s.inputWords[0]).toBe("a");
  });
});

/* ─── Engine: Backspace Word (Ctrl + Backspace) ─── */

describe("backspaceWord", () => {
  it("clears all typed characters within the active word back to charIndex 0", () => {
    const s = createEngine(["hello", "world"]);
    feedKey(s, "h", 100, false);
    feedKey(s, "e", 150, false);
    feedKey(s, "l", 200, false);
    expect(s.charIndex).toBe(3);
    expect(s.correctChars).toBe(3);

    backspaceWord(s);

    expect(s.wordIndex).toBe(0);
    expect(s.charIndex).toBe(0);
    expect(s.correctChars).toBe(0);
    expect(s.totalChars).toBe(0);
    expect(s.inputWords[0]).toBe("");
    expect(s.words[0][0].status).toBe("idle");
    expect(s.words[0][1].status).toBe("idle");
    expect(s.words[0][2].status).toBe("idle");
  });

  it("clears extra characters within the active word", () => {
    const s = createEngine(["cat", "dog"]);
    feedKey(s, "c", 100, false);
    feedKey(s, "a", 150, false);
    feedKey(s, "t", 200, false);
    feedKey(s, "s", 250, false); // extra
    feedKey(s, "z", 300, false); // extra
    expect(s.charIndex).toBe(5);
    expect(s.extraChars).toBe(2);

    backspaceWord(s);

    expect(s.charIndex).toBe(0);
    expect(s.extraChars).toBe(0);
    expect(s.words[0]).toHaveLength(3);
    expect(s.totalChars).toBe(0);
    expect(s.correctChars).toBe(0);
  });

  it("jumps back to previous word and clears it when charIndex is 0 (correct previous word)", () => {
    const s = createEngine(["cat", "dog"]);
    feedKey(s, "c", 100, false);
    feedKey(s, "a", 150, false);
    feedKey(s, "t", 200, false);
    feedSpace(s, 250, false);

    expect(s.wordIndex).toBe(1);
    expect(s.charIndex).toBe(0);
    expect(s.correctChars).toBe(3);

    backspaceWord(s);

    expect(s.wordIndex).toBe(0);
    expect(s.charIndex).toBe(0);
    expect(s.correctChars).toBe(0);
    expect(s.totalChars).toBe(0);
    expect(s.inputWords[0]).toBe("");
    expect(s.words[0].every((slot) => slot.status === "idle")).toBe(true);
  });

  it("jumps back to previous word and clears it when previous word had mistakes", () => {
    const s = createEngine(["cat", "dog"]);
    feedKey(s, "c", 100, false);
    feedKey(s, "x", 150, false);
    feedKey(s, "t", 200, false);
    feedSpace(s, 250, false);

    expect(s.wordIndex).toBe(1);
    expect(s.charIndex).toBe(0);
    // Disqualified from correctChars on space
    expect(s.correctChars).toBe(0);
    expect(s.incorrectChars).toBe(1);

    backspaceWord(s);

    expect(s.wordIndex).toBe(0);
    expect(s.charIndex).toBe(0);
    expect(s.correctChars).toBe(0);
    expect(s.incorrectChars).toBe(0);
    expect(s.totalChars).toBe(0);
    expect(s.words[0].every((slot) => slot.status === "idle")).toBe(true);
    // hadMistake stays true permanently per Monkeytype rules
    expect(s.words[0][1].hadMistake).toBe(true);
  });

  it("jumps back to previous word and clears it when previous word had early space (skipped letters)", () => {
    const s = createEngine(["cat", "dog"]);
    feedKey(s, "c", 100, false);
    feedSpace(s, 150, false); // skipped "at"

    expect(s.wordIndex).toBe(1);
    expect(s.charIndex).toBe(0);
    expect(s.correctChars).toBe(0);
    expect(s.incorrectChars).toBe(2);

    backspaceWord(s);

    expect(s.wordIndex).toBe(0);
    expect(s.charIndex).toBe(0);
    expect(s.correctChars).toBe(0);
    expect(s.incorrectChars).toBe(0);
    expect(s.totalChars).toBe(0);
    expect(s.words[0].every((slot) => slot.status === "idle")).toBe(true);
  });

  it("does nothing at start of test (wordIndex 0, charIndex 0)", () => {
    const s = createEngine(["cat", "dog"]);
    backspaceWord(s);
    expect(s.wordIndex).toBe(0);
    expect(s.charIndex).toBe(0);
  });

  it("does nothing when finished", () => {
    const s = createEngine(["a"]);
    feedKey(s, "a", 100, false);
    feedSpace(s, 200, false);
    expect(s.finished).toBe(true);
    backspaceWord(s);
    expect(s.wordIndex).toBe(1);
  });
});
