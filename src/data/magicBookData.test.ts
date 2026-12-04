import { describe, expect, it, beforeEach } from "vitest";
import {
  COURSES,
  getCourseProgress,
  loadMagicBookStorage,
  saveMagicBookLesson,
  getNextLesson,
  isLastLessonInCourse,
  MAGIC_BOOK_STORAGE_KEY,
  MAGIC_BOOK_GLOBAL_PB_KEY,
} from "./magicBookData.ts";

// Node environment localStorage mock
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

Object.defineProperty(globalThis, "localStorage", {
  value: localStorageMock,
  writable: true,
  configurable: true,
});
Object.defineProperty(globalThis, "window", {
  value: { localStorage: localStorageMock },
  writable: true,
  configurable: true,
});

describe("magicBookData curriculum registry", () => {
  it("contains exactly 3 built-in courses (the 4th card is the student's own course)", () => {
    expect(COURSES).toHaveLength(3);
    expect(COURSES.map((c) => c.id)).toEqual([
      "javascript-under-the-hood",
      "system-design-software-that-lasts",
      "art-of-data-structures-and-algorithms",
    ]);
  });

  it("each course has at least 12 lessons with valid sequential numbering and unique IDs", () => {
    let totalLessons = 0;
    const allLessonIds = new Set<string>();

    for (const course of COURSES) {
      expect(course.lessons.length).toBeGreaterThanOrEqual(12);
      totalLessons += course.lessons.length;

      course.lessons.forEach((lesson, index) => {
        expect(lesson.number).toBe(index + 1);
        expect(lesson.sectionTitle).toBeTruthy();
        expect(allLessonIds.has(lesson.id)).toBe(false);
        allLessonIds.add(lesson.id);
        expect(lesson.title.trim().length).toBeGreaterThan(0);
        expect(lesson.iconType).toBeDefined();
      });
    }

    expect(totalLessons).toBeGreaterThanOrEqual(36);
    expect(allLessonIds.size).toBe(totalLessons);
  });

  it("every lesson passage has a high-signal length strictly between 35 and 55 words", () => {
    for (const course of COURSES) {
      for (const lesson of course.lessons) {
        const words = lesson.passage.trim().split(/\s+/);
        const count = words.length;
        if (count < 35 || count > 55) {
          throw new Error(
            `Lesson "${lesson.id}" (${lesson.title}) in course "${course.title}" has ${count} words. Expected 35–55 words. Passage: "${lesson.passage}"`,
          );
        }
        expect(count).toBeGreaterThanOrEqual(35);
        expect(count).toBeLessThanOrEqual(55);
      }
    }
  });

  describe("localStorage and course progress tracking", () => {
    beforeEach(() => {
      localStorageMock.clear();
    });

    it("returns honest 0% defaults when localStorage is empty", () => {
      const storage = loadMagicBookStorage();
      expect(storage.completedLessonIds).toEqual({});

      const course1 = COURSES.find((c) => c.lessons.length === 12)!;
      const stats = getCourseProgress(course1, storage);
      expect(stats.completedCount).toBe(0);
      expect(stats.totalCount).toBe(12);
      expect(stats.percent).toBe(0);
      expect(stats.avgWpm).toBe(0);
    });

    it("saves completed lesson and updates course stats accurately", () => {
      const course1 = COURSES.find((c) => c.lessons.length === 12)!;
      const lesson1Id = course1.lessons[0].id;
      const lesson2Id = course1.lessons[1].id;

      // Complete lesson 1 with 60 wpm and 98% accuracy
      saveMagicBookLesson(lesson1Id, 60, 98);
      let storage = loadMagicBookStorage();
      expect(storage.completedLessonIds[lesson1Id]).toEqual({
        wpm: 60,
        accuracy: 98,
      });

      let stats = getCourseProgress(course1, storage);
      expect(stats.completedCount).toBe(1);
      expect(stats.percent).toBe(8); // 1 / 12 * 100 = 8.33 -> 8
      expect(stats.avgWpm).toBe(60);

      // Complete lesson 2 with 80 wpm
      saveMagicBookLesson(lesson2Id, 80, 100);
      storage = loadMagicBookStorage();
      stats = getCourseProgress(course1, storage);
      expect(stats.completedCount).toBe(2);
      expect(stats.percent).toBe(17); // 2 / 12 * 100 = 16.66 -> 17
      expect(stats.avgWpm).toBe(70); // (60 + 80) / 2 = 70
    });

    it("retains the best WPM when an existing lesson is re-taken with lower WPM", () => {
      saveMagicBookLesson("js-1", 75, 95);
      saveMagicBookLesson("js-1", 60, 99); // lower wpm, higher acc
      const storage = loadMagicBookStorage();
      expect(storage.completedLessonIds["js-1"]).toEqual({
        wpm: 75,
        accuracy: 99,
      });
    });

    it("handles corrupted or invalid JSON in localStorage safely", () => {
      localStorageMock.setItem(MAGIC_BOOK_STORAGE_KEY, "invalid-json{");
      const storage = loadMagicBookStorage();
      expect(storage.completedLessonIds).toEqual({});
    });

    it("defines the unified magic book global PB key", () => {
      expect(MAGIC_BOOK_GLOBAL_PB_KEY).toBe("fabletype_magicbook_global_pb");
    });
  });

  describe("lesson progression helpers", () => {
    it("correctly identifies the next lesson and last lesson status", () => {
      const course = COURSES[0];
      const firstLesson = course.lessons[0];
      const secondLesson = course.lessons[1];
      const lastLesson = course.lessons[course.lessons.length - 1];

      expect(getNextLesson(course, firstLesson.id)?.id).toBe(secondLesson.id);
      expect(isLastLessonInCourse(course, firstLesson.id)).toBe(false);

      expect(getNextLesson(course, lastLesson.id)).toBeNull();
      expect(isLastLessonInCourse(course, lastLesson.id)).toBe(true);

      // Non-existent lesson id
      expect(getNextLesson(course, "non-existent-id")).toBeNull();
      expect(isLastLessonInCourse(course, "non-existent-id")).toBe(false);
    });
  });
});
