import { describe, expect, it, beforeEach } from "vitest";
import {
  addEntry,
  buildCustomCourse,
  builtInBestWpm,
  chunkText,
  cleanTextForTyping,
  clearEntryProgress,
  countWords,
  CUSTOM_COURSE_DEFAULT_TITLE,
  CUSTOM_COURSE_ID,
  CUSTOM_COURSE_STORAGE_KEY,
  CUSTOM_SECTION_TITLE,
  defaultModeFor,
  deleteEntry,
  editResetsProgress,
  emptyCustomStore,
  exportCustomStore,
  importCustomStore,
  isCustomLessonId,
  loadCustomStore,
  MAX_WORD_CHARS,
  moveEntry,
  parseCustomStore,
  previewModes,
  renameCourse,
  saveCustomStore,
  SPLIT_MAX_WORDS,
  updateEntry,
  validateEntryInput,
  WHOLE_MAX_WORDS,
} from "./customCourse.ts";
import { getNextLesson, isLastLessonInCourse } from "./magicBookData.ts";

const mockStore: Record<string, string> = {};
const localStorageMock = {
  getItem: (key: string) => mockStore[key] ?? null,
  setItem: (key: string, value: string) => {
    mockStore[key] = value;
  },
  removeItem: (key: string) => {
    delete mockStore[key];
  },
  clear: () => {
    for (const k in mockStore) delete mockStore[k];
  },
};
Object.defineProperty(globalThis, "window", {
  value: { localStorage: localStorageMock },
  writable: true,
  configurable: true,
});

/** Builds text of `n` sentences, each `len` words long. */
function sentences(n: number, len: number): string {
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const words = Array.from({ length: len }, (_, j) => `w${i}x${j}`);
    out.push(words.join(" ") + ".");
  }
  return out.join(" ");
}

describe("cleanTextForTyping", () => {
  it("converts smart punctuation to keyboard characters", () => {
    const r = cleanTextForTyping("“Hello” — it’s fine…");
    expect(r.text).toBe('"Hello" - it\'s fine...');
    expect(r.changedCount).toBe(5);
  });

  it("collapses tabs, line breaks and non-breaking spaces", () => {
    const r = cleanTextForTyping("one\ttwo\n\nthree\u00A0four   five");
    expect(r.text).toBe("one two three four five");
    expect(r.changedCount).toBe(0);
  });

  it("removes emoji and invisible formatting characters", () => {
    const r = cleanTextForTyping("closures \u{1F680}rock\u200B\u202E ❤️ yes");
    expect(r.text).toBe("closures rock yes");
    expect(r.changedCount).toBe(5);
  });

  it("strips markdown headings, bullets, bold and links", () => {
    const r = cleanTextForTyping("# Closures\n- **A closure** keeps [scope](https://x.dev) alive\n1. first step");
    expect(r.text).toBe("Closures. A closure keeps scope alive 1. first step");
  });

  it("keeps code symbols, which are typeable", () => {
    const r = cleanTextForTyping("const add = (a, b) => { return a + b; };");
    expect(r.text).toBe("const add = (a, b) => { return a + b; };");
    expect(r.changedCount).toBe(0);
  });

  it("breaks words that would overflow the typing line", () => {
    const url = "https://example.com/" + "a".repeat(40);
    const r = cleanTextForTyping(`see ${url} now`);
    expect(r.brokenWords).toBe(1);
    for (const w of r.text.split(" ")) {
      expect(Array.from(w).length).toBeLessThanOrEqual(MAX_WORD_CHARS);
    }
    expect(r.text.replace(/ /g, "")).toBe(`see${url}now`);
  });

  it("reports non-ASCII characters left in the text", () => {
    const r = cleanTextForTyping("café naïve");
    expect(r.hardChars).toEqual(["é", "ï"]);
  });
});

describe("chunkText", () => {
  it("returns nothing for empty text", () => {
    expect(chunkText("   ")).toEqual([]);
  });

  it("keeps short text as one lesson", () => {
    const text = sentences(3, 10);
    expect(chunkText(text)).toEqual([text]);
  });

  it("splits long text into 20-70 word lessons without losing words", () => {
    const text = sentences(40, 13);
    const chunks = chunkText(text);
    expect(chunks.length).toBeGreaterThan(5);
    chunks.forEach((c) => {
      expect(countWords(c)).toBeGreaterThanOrEqual(20);
      expect(countWords(c)).toBeLessThanOrEqual(SPLIT_MAX_WORDS + 15);
    });
    expect(chunks.join(" ")).toBe(text);
  });

  it("prefers sentence boundaries", () => {
    const chunks = chunkText(sentences(12, 15));
    for (const c of chunks) expect(c.endsWith(".")).toBe(true);
  });

  it("keeps a 25-word sentence separate from the next 35-word sentence", () => {
    const first = sentences(1, 25);
    const second = `Next ${sentences(1, 34)}`;
    expect(chunkText(`${first} ${second}`)).toEqual([first, second]);
  });

  it("splits a single giant sentence with no punctuation", () => {
    const words = Array.from({ length: 300 }, (_, i) => `word${i}`).join(" ");
    const chunks = chunkText(words);
    chunks.forEach((c) => expect(countWords(c)).toBeLessThanOrEqual(SPLIT_MAX_WORDS + 15));
    expect(chunks.join(" ")).toBe(words);
  });

  it("folds a tiny tail into the previous lesson", () => {
    const text = sentences(1, 50) + " Short tail here.";
    const chunks = chunkText(text);
    expect(chunks).toHaveLength(1);
  });
});

describe("modes and validation", () => {
  it("defaults to one lesson for short text and split for long text", () => {
    expect(defaultModeFor(sentences(2, 10))).toBe("whole");
    expect(defaultModeFor(sentences(10, 10))).toBe("split");
  });

  it("previews both modes and blocks whole mode above the cap", () => {
    const big = sentences(110, 15); // 1650 words
    const p = previewModes(big);
    expect(p.whole.words).toBe(1650);
    expect(p.whole.allowed).toBe(false);
    expect(p.defaultMode).toBe("split");
    expect(p.split.lessons).toBe(p.split.passages.length);
  });

  it("validates title, length and mode limits", () => {
    expect(validateEntryInput("", "a b c d", "whole").ok).toBe(false);
    expect(validateEntryInput("T", "hi", "whole").ok).toBe(false);
    expect(validateEntryInput("T", sentences(110, 15), "whole").ok).toBe(false);
    expect(validateEntryInput("T", sentences(110, 15), "split").ok).toBe(true);
    expect(validateEntryInput("Closures", "A closure keeps scope.", "whole").ok).toBe(true);
    expect(WHOLE_MAX_WORDS).toBe(1500);
  });
});

describe("store operations and course building", () => {
  const base = () =>
    addEntry(
      addEntry(emptyCustomStore(), { title: "Short", text: sentences(2, 10), mode: "whole" }, 1, "aaa"),
      { title: "Long", text: sentences(20, 12), mode: "split" },
      2,
      "bbb",
    );

  it("builds a normal Course with sequential numbers and unique custom ids", () => {
    const course = buildCustomCourse(base());
    expect(course.id).toBe(CUSTOM_COURSE_ID);
    expect(course.title).toBe(CUSTOM_COURSE_DEFAULT_TITLE);
    expect(course.lessons[0]).toMatchObject({
      id: "custom-aaa-1", number: 1, title: "Short", sectionTitle: CUSTOM_SECTION_TITLE,
    });
    const ids = new Set(course.lessons.map((l) => l.id));
    expect(ids.size).toBe(course.lessons.length);
    course.lessons.forEach((l, i) => {
      expect(l.number).toBe(i + 1);
      expect(isCustomLessonId(l.id)).toBe(true);
    });
    const splitLessons = course.lessons.slice(1);
    expect(splitLessons.every((lesson) => lesson.sectionTitle === "Long")).toBe(true);
    expect(splitLessons[0].title).toBe("w0x0 w0x1 w0x2 w0x3…");
    expect(new Set(splitLessons.map((lesson) => lesson.title)).size).toBe(splitLessons.length);
  });

  it("uses part numbers for repeated openings and separates notes with the same title", () => {
    const sentence = sentences(1, 35);
    const store = addEntry(
      addEntry(emptyCustomStore(), { title: CUSTOM_SECTION_TITLE, text: sentence, mode: "split" }, 1, "aaa"),
      { title: CUSTOM_SECTION_TITLE, text: `${sentence} ${sentence}`, mode: "split" },
      2,
      "bbb",
    );
    const [single, firstPart, secondPart] = buildCustomCourse(store).lessons;
    expect(single.title).toBe(CUSTOM_SECTION_TITLE);
    expect(firstPart.sectionTitle).toBe(CUSTOM_SECTION_TITLE);
    expect(firstPart.sectionId).not.toBe(single.sectionId);
    expect(secondPart.sectionId).toBe(firstPart.sectionId);
    expect(secondPart.title).toBe("Part 2");
  });

  it("advances through custom lessons in course order and recognizes the end", () => {
    const course = buildCustomCourse(moveEntry(base(), "bbb", -1));
    expect(course.lessons.at(-1)?.id).toBe("custom-aaa-1");
    course.lessons.forEach((lesson, index) => {
      const next = course.lessons[index + 1] ?? null;
      expect(getNextLesson(course, lesson.id)).toBe(next);
      expect(isLastLessonInCourse(course, lesson.id)).toBe(next === null);
    });
  });

  it("updates, reorders, renames and deletes entries", () => {
    let s = base();
    s = updateEntry(s, "aaa", { title: "Renamed", text: "new text here now", mode: "whole" }, 5);
    expect(s.entries[0]).toMatchObject({ title: "Renamed", updatedAt: 5, createdAt: 1 });
    s = moveEntry(s, "bbb", -1);
    expect(s.entries.map((e) => e.id)).toEqual(["bbb", "aaa"]);
    expect(moveEntry(s, "bbb", -1)).toBe(s);
    s = renameCourse(s, "  JS Notes  ");
    expect(s.courseTitle).toBe("JS Notes");
    expect(renameCourse(s, "   ").courseTitle).toBe(CUSTOM_COURSE_DEFAULT_TITLE);
    s = deleteEntry(s, "aaa");
    expect(s.entries.map((e) => e.id)).toEqual(["bbb"]);
  });

  it("knows when an edit resets progress", () => {
    const e = base().entries[0];
    expect(editResetsProgress(e, { text: e.text, mode: e.mode })).toBe(false);
    expect(editResetsProgress(e, { text: e.text, mode: "split" })).toBe(true);
    expect(editResetsProgress(e, { text: e.text + " more", mode: e.mode })).toBe(true);
  });

  it("clears only one entry's progress", () => {
    const storage = {
      completedLessonIds: {
        "custom-aaa-1": { wpm: 50, accuracy: 90 },
        "custom-aaa-2": { wpm: 55, accuracy: 90 },
        "custom-aaab-1": { wpm: 60, accuracy: 90 },
        "js-1": { wpm: 70, accuracy: 99 },
      },
    };
    const next = clearEntryProgress(storage, "aaa");
    expect(Object.keys(next.completedLessonIds).sort()).toEqual(["custom-aaab-1", "js-1"]);
  });

  it("excludes custom lessons from the global best", () => {
    const storage = {
      completedLessonIds: {
        "custom-aaa-1": { wpm: 250, accuracy: 100 },
        "js-1": { wpm: 70, accuracy: 99 },
      },
    };
    expect(builtInBestWpm(storage)).toBe(70);
  });
});

describe("storage, parsing and backups", () => {
  beforeEach(() => localStorageMock.clear());

  it("loads an empty store when nothing is saved or data is corrupt", () => {
    expect(loadCustomStore()).toEqual(emptyCustomStore());
    localStorageMock.setItem(CUSTOM_COURSE_STORAGE_KEY, "{broken");
    expect(loadCustomStore()).toEqual(emptyCustomStore());
  });

  it("round-trips through localStorage", () => {
    const s = addEntry(emptyCustomStore(), { title: "T", text: "one two three", mode: "whole" }, 1, "abc");
    expect(saveCustomStore(s).ok).toBe(true);
    expect(loadCustomStore()).toEqual(s);
  });

  it("drops invalid entries and re-cleans text from untrusted JSON", () => {
    const parsed = parseCustomStore({
      version: 1,
      courseTitle: "Mine",
      entries: [
        { id: "ok1", title: "Good", text: "it’s\tfine", mode: "whole", createdAt: 1, updatedAt: 1 },
        { id: "BAD ID!", title: "x", text: "y", mode: "whole", createdAt: 1, updatedAt: 1 },
        { id: "ok2", title: "No mode", text: "y", createdAt: 1, updatedAt: 1 },
        { id: "ok1", title: "Duplicate", text: "z", mode: "whole", createdAt: 1, updatedAt: 1 },
      ],
    });
    expect(parsed?.entries).toHaveLength(1);
    expect(parsed?.entries[0].text).toBe("it's fine");
    expect(parseCustomStore({ version: 2, entries: [] })).toBeNull();
    expect(parseCustomStore("nope")).toBeNull();
  });

  it("merges an imported backup without duplicating entries", () => {
    const s = addEntry(emptyCustomStore(), { title: "A", text: "one two three", mode: "whole" }, 1, "aaa");
    const backup = exportCustomStore(
      addEntry(renameCourse(s, "Backup"), { title: "B", text: "four five six", mode: "whole" }, 2, "bbb"),
    );
    const r = importCustomStore(s, backup);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.added).toBe(1);
      expect(r.skipped).toBe(1);
      expect(r.store.entries.map((e) => e.id)).toEqual(["aaa", "bbb"]);
    }
    // An empty, unnamed course adopts the backup's title.
    const fresh = importCustomStore(emptyCustomStore(), backup);
    expect(fresh.ok && fresh.store.courseTitle).toBe("Backup");
  });

  it("rejects files that are not backups", () => {
    expect(importCustomStore(emptyCustomStore(), "hello").ok).toBe(false);
    expect(importCustomStore(emptyCustomStore(), '{"a":1}').ok).toBe(false);
  });
});
