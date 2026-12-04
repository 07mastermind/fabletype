// ─────────────────────────────────────────────────────────────────────────────
// Custom Course ("My Course") — the student's own lessons in The Magic Book.
//
// Pure TypeScript, no React. The student pastes a title and some text; we clean
// it for typing, then either split it into ~45-word lessons or keep it whole.
// Stored locally (localStorage) and turned into a normal `Course` object, so the
// typing arena, progress and next-lesson flow work unchanged.
// ─────────────────────────────────────────────────────────────────────────────

import { MAGIC_BOOK_STORAGE_KEY } from "./magicBookData.ts";
import type { Course, Lesson, LessonIconType, MagicBookStorageData } from "./magicBookData.ts";

export const CUSTOM_COURSE_ID = "custom-course";
export const CUSTOM_LESSON_PREFIX = "custom-";
export const CUSTOM_COURSE_STORAGE_KEY = "fabletype_custom_course_v1";
export const CUSTOM_COURSE_DEFAULT_TITLE = "My Course";
export const CUSTOM_SECTION_TITLE = "My Lessons";

/** Split-mode passages aim for this many words, like the built-in lessons. */
export const SPLIT_TARGET_WORDS = 45;
export const SPLIT_MIN_WORDS = 35;
export const SPLIT_MAX_WORDS = 55;
/** "One lesson" mode is capped so the arena stays smooth. */
export const WHOLE_MAX_WORDS = 1500;
/** Hard caps that keep localStorage small and safe. */
export const ENTRY_MAX_WORDS = 6000;
export const MAX_ENTRIES = 100;
export const TITLE_MAX_CHARS = 80;
export const COURSE_TITLE_MAX_CHARS = 60;
export const LOCAL_STORAGE_NOTE =
  "Saved in this browser only. Use Export backup to keep a copy or move to another device.";
/** Words longer than this overflow the typing line, so they are broken up. */
export const MAX_WORD_CHARS = 28;

export type CustomLessonMode = "split" | "whole";

export interface CustomLessonEntry {
  id: string;
  title: string;
  /** Cleaned, typeable text (single spaces, no line breaks). */
  text: string;
  mode: CustomLessonMode;
  createdAt: number;
  updatedAt: number;
}

export interface CustomCourseStore {
  version: 1;
  courseTitle: string;
  entries: CustomLessonEntry[];
}

export function emptyCustomStore(): CustomCourseStore {
  return { version: 1, courseTitle: CUSTOM_COURSE_DEFAULT_TITLE, entries: [] };
}

export function isCustomLessonId(id: string): boolean {
  return id.startsWith(CUSTOM_LESSON_PREFIX);
}

export function countWords(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

// ─────────────────────────────────────────────────────────────────────────────
// Cleaning: make pasted notes typeable
// ─────────────────────────────────────────────────────────────────────────────

export interface CleanResult {
  text: string;
  /** Characters converted or removed (whitespace collapsing is not counted). */
  changedCount: number;
  /** Long words/URLs that were broken into pieces. */
  brokenWords: number;
  /** Distinct non-ASCII characters left in (may be hard on some keyboards). */
  hardChars: string[];
}

const CHAR_MAP: Record<string, string> = {
  "‘": "'", "’": "'", "‚": "'", "‛": "'", "′": "'",
  "“": '"', "”": '"', "„": '"', "‟": '"', "″": '"',
  "«": '"', "»": '"',
  "‐": "-", "‑": "-", "‒": "-", "–": "-", "—": "-",
  "―": "-", "−": "-",
  "…": "...",
  "•": "-", "·": "-", "●": "-", "▪": "-",
  "×": "x",
  "→": "->", "←": "<-", "⇒": "=>",
  "≤": "<=", "≥": ">=", "≠": "!=",
};

// Zero-width and other invisible formatting characters.
const INVISIBLE_RE = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF\u00AD]/g;
// Emoji and pictographs (plus skin tones, flags, keycaps and variation selectors).
const EMOJI_RE = /\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}|\uFE0E|\uFE0F|\u20E3/gu;

/** C0/C1 control characters other than whitespace. */
function isControlChar(code: number): boolean {
  return (code < 0x20 && code !== 0x09 && code !== 0x0a && code !== 0x0b && code !== 0x0c && code !== 0x0d) ||
    (code >= 0x7f && code <= 0x9f);
}

function countMatches(text: string, re: RegExp): number {
  const m = text.match(re);
  return m ? m.length : 0;
}

/** Strip common markdown that nobody wants to type (headings, bullets, bold). */
function stripMarkdownLine(line: string): { line: string; removed: number } {
  let out = line;
  const before = out.length;
  const isHeading = /^\s{0,3}#{1,6}\s+\S/.test(out);
  out = out.replace(/^\s{0,3}#{1,6}\s+/, ""); // # Heading
  out = out.replace(/^\s{0,3}>\s?/, ""); // > quote
  out = out.replace(/^\s*(?:[-*+]|\d{1,3}[.)])\s+(?=\S)/, (m) =>
    /\d/.test(m) ? m : "",
  ); // - bullet (keep "1." numbering, it is meaningful)
  out = out.replace(/\*\*(.+?)\*\*/g, "$1").replace(/__(.+?)__/g, "$1"); // **bold**
  out = out.replace(/!?\[([^\]]+)\]\(([^)\s]+)\)/g, "$1"); // [text](url)
  const removed = Math.max(0, before - out.length);
  // A heading would otherwise run straight into the next sentence once lines
  // are joined, so end it like a sentence.
  if (isHeading && !/[.!?:]\s*$/.test(out)) out = out.trimEnd() + ".";
  return { line: out, removed };
}

export function cleanTextForTyping(raw: string): CleanResult {
  let changed = 0;
  let text = raw.replace(/\r\n?/g, "\n");

  // Markdown, line by line (before newlines are collapsed).
  text = text
    .split("\n")
    .map((l) => {
      const r = stripMarkdownLine(l);
      changed += r.removed;
      return r.line;
    })
    .join("\n");

  changed += countMatches(text, INVISIBLE_RE);
  text = text.replace(INVISIBLE_RE, "");
  changed += countMatches(text, EMOJI_RE);
  text = text.replace(EMOJI_RE, "");
  let withoutControls = "";
  for (const ch of text) {
    if (isControlChar(ch.charCodeAt(0))) changed++;
    else withoutControls += ch;
  }
  text = withoutControls;

  // Non-breaking and exotic spaces count as plain whitespace.
  text = text.replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, " ");

  let mapped = "";
  for (const ch of text) {
    const rep = CHAR_MAP[ch];
    if (rep !== undefined) {
      mapped += rep;
      changed++;
    } else {
      mapped += ch;
    }
  }
  text = mapped;

  // Collapse all whitespace (tabs, newlines) to single spaces.
  const words = text.split(/\s+/).filter(Boolean);

  // Break overly long words (URLs, hashes) so they cannot overflow the line.
  let brokenWords = 0;
  const safeWords: string[] = [];
  for (const w of words) {
    const chars = Array.from(w);
    if (chars.length <= MAX_WORD_CHARS) {
      safeWords.push(w);
      continue;
    }
    brokenWords++;
    for (let i = 0; i < chars.length; i += MAX_WORD_CHARS) {
      safeWords.push(chars.slice(i, i + MAX_WORD_CHARS).join(""));
    }
  }
  text = safeWords.join(" ");

  const hard = new Set<string>();
  for (const ch of text) {
    if (ch.charCodeAt(0) > 0x7e) hard.add(ch);
  }

  return { text, changedCount: changed, brokenWords, hardChars: [...hard].slice(0, 12) };
}

// ─────────────────────────────────────────────────────────────────────────────
// Chunking: split long text into ~45-word lessons at sentence boundaries
// ─────────────────────────────────────────────────────────────────────────────

/** Splits cleaned text into sentences, each kept as an array of words. */
function toSentences(text: string): string[][] {
  const words = text.split(" ").filter(Boolean);
  const sentences: string[][] = [];
  let current: string[] = [];
  for (const w of words) {
    current.push(w);
    // Sentence ends with . ! ? (optionally followed by quotes/brackets).
    if (/[.!?]["')\]]*$/.test(w) && !/^(?:e\.g\.|i\.e\.|etc\.|vs\.|Mr\.|Dr\.|Ms\.|Mrs\.)$/i.test(w)) {
      sentences.push(current);
      current = [];
    }
  }
  if (current.length) sentences.push(current);
  return sentences;
}

/** Splits a long word run into near-equal pieces of at most `max` words. */
function splitEvenly(words: string[], max: number): string[][] {
  const parts = Math.ceil(words.length / max);
  const size = Math.ceil(words.length / parts);
  const out: string[][] = [];
  for (let i = 0; i < words.length; i += size) out.push(words.slice(i, i + size));
  return out;
}

export function chunkText(text: string): string[] {
  const total = countWords(text);
  if (total === 0) return [];
  if (total <= SPLIT_MAX_WORDS) return [text.trim()];

  // Over-long sentences are pre-split so no single unit exceeds the max.
  const units: string[][] = [];
  for (const s of toSentences(text)) {
    if (s.length > SPLIT_MAX_WORDS) units.push(...splitEvenly(s, SPLIT_TARGET_WORDS));
    else units.push(s);
  }

  const chunks: string[][] = [];
  let current: string[] = [];
  for (const unit of units) {
    const next = current.length + unit.length;
    if (current.length >= 20 && next > SPLIT_MAX_WORDS) {
      chunks.push(current);
      current = [...unit];
    } else if (current.length > 0 && next > SPLIT_MAX_WORDS) {
      // Current is still short but the sentence would overflow: split the
      // sentence so this chunk reaches the target and the rest carries over.
      const take = Math.max(0, SPLIT_TARGET_WORDS - current.length);
      chunks.push([...current, ...unit.slice(0, take)]);
      current = unit.slice(take);
    } else {
      current.push(...unit);
    }
    if (current.length >= SPLIT_TARGET_WORDS && current.length <= SPLIT_MAX_WORDS) {
      chunks.push(current);
      current = [];
    }
  }

  if (current.length) {
    const last = chunks[chunks.length - 1];
    if (last && current.length < SPLIT_MIN_WORDS / 2 && last.length + current.length <= SPLIT_MAX_WORDS + 15) {
      // A tiny tail reads badly on its own; fold it into the previous lesson.
      last.push(...current);
    } else {
      chunks.push(current);
    }
  }

  return chunks.map((c) => c.join(" "));
}

/** The passages one entry becomes, honoring its mode. */
export function entryPassages(entry: Pick<CustomLessonEntry, "text" | "mode">): string[] {
  if (entry.mode === "whole") return entry.text.trim() ? [entry.text.trim()] : [];
  return chunkText(entry.text);
}

/** Below this, a note defaults to "one lesson"; above it, to "split". */
export function defaultModeFor(text: string): CustomLessonMode {
  return countWords(text) <= SPLIT_MAX_WORDS ? "whole" : "split";
}

export interface ModePreview {
  split: { lessons: number; passages: string[] };
  whole: { words: number; allowed: boolean };
  defaultMode: CustomLessonMode;
}

export function previewModes(text: string): ModePreview {
  const passages = chunkText(text);
  const words = countWords(text);
  return {
    split: { lessons: passages.length, passages },
    whole: { words, allowed: words > 0 && words <= WHOLE_MAX_WORDS },
    defaultMode: words <= WHOLE_MAX_WORDS ? defaultModeFor(text) : "split",
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Validation
// ─────────────────────────────────────────────────────────────────────────────

export type EntryValidation = { ok: true } | { ok: false; error: string };

export function validateEntryInput(
  title: string,
  text: string,
  mode: CustomLessonMode,
): EntryValidation {
  if (!title.trim()) return { ok: false, error: "Give your lesson a title." };
  if (title.trim().length > TITLE_MAX_CHARS)
    return { ok: false, error: `Keep the title under ${TITLE_MAX_CHARS} characters.` };
  const words = countWords(text);
  if (words < 3) return { ok: false, error: "Add at least a sentence to type." };
  if (words > ENTRY_MAX_WORDS)
    return { ok: false, error: `That's ${words} words. The limit is ${ENTRY_MAX_WORDS} per lesson, so split it into two.` };
  if (mode === "whole" && words > WHOLE_MAX_WORDS)
    return { ok: false, error: `"One lesson" is limited to ${WHOLE_MAX_WORDS} words. Choose "Split" instead.` };
  return { ok: true };
}

function isEntry(v: unknown): v is CustomLessonEntry {
  if (!v || typeof v !== "object") return false;
  const e = v as Record<string, unknown>;
  return (
    typeof e.id === "string" && /^[a-z0-9]{1,24}$/.test(e.id) &&
    typeof e.title === "string" && e.title.trim().length > 0 &&
    typeof e.text === "string" &&
    (e.mode === "split" || e.mode === "whole") &&
    typeof e.createdAt === "number" &&
    typeof e.updatedAt === "number"
  );
}

/**
 * Parses unknown JSON (from storage or an imported backup) into a store.
 * Invalid entries are dropped, and every field is re-cleaned and re-capped,
 * so a hand-edited backup can't put untypeable text into the arena.
 */
export function parseCustomStore(raw: unknown): CustomCourseStore | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (r.version !== 1 || !Array.isArray(r.entries)) return null;
  const seen = new Set<string>();
  const entries: CustomLessonEntry[] = [];
  for (const e of r.entries) {
    if (!isEntry(e) || seen.has(e.id) || entries.length >= MAX_ENTRIES) continue;
    const text = cleanTextForTyping(e.text).text;
    if (countWords(text) < 1 || countWords(text) > ENTRY_MAX_WORDS) continue;
    const mode: CustomLessonMode = e.mode === "whole" && countWords(text) <= WHOLE_MAX_WORDS ? "whole" : "split";
    seen.add(e.id);
    entries.push({ ...e, title: e.title.trim().slice(0, TITLE_MAX_CHARS), text, mode });
  }
  const courseTitle =
    typeof r.courseTitle === "string" && r.courseTitle.trim()
      ? r.courseTitle.trim().slice(0, COURSE_TITLE_MAX_CHARS)
      : CUSTOM_COURSE_DEFAULT_TITLE;
  return { version: 1, courseTitle, entries };
}

// ─────────────────────────────────────────────────────────────────────────────
// Store operations (pure: they return a new store)
// ─────────────────────────────────────────────────────────────────────────────

export function newEntryId(now: number = Date.now()): string {
  return now.toString(36) + Math.random().toString(36).slice(2, 7);
}

export function addEntry(
  store: CustomCourseStore,
  input: { title: string; text: string; mode: CustomLessonMode },
  now: number = Date.now(),
  id: string = newEntryId(now),
): CustomCourseStore {
  const entry: CustomLessonEntry = {
    id,
    title: input.title.trim().slice(0, TITLE_MAX_CHARS),
    text: input.text,
    mode: input.mode,
    createdAt: now,
    updatedAt: now,
  };
  return { ...store, entries: [...store.entries, entry] };
}

export function updateEntry(
  store: CustomCourseStore,
  id: string,
  input: { title: string; text: string; mode: CustomLessonMode },
  now: number = Date.now(),
): CustomCourseStore {
  return {
    ...store,
    entries: store.entries.map((e) =>
      e.id === id
        ? { ...e, title: input.title.trim().slice(0, TITLE_MAX_CHARS), text: input.text, mode: input.mode, updatedAt: now }
        : e,
    ),
  };
}

export function deleteEntry(store: CustomCourseStore, id: string): CustomCourseStore {
  return { ...store, entries: store.entries.filter((e) => e.id !== id) };
}

export function moveEntry(store: CustomCourseStore, id: string, delta: -1 | 1): CustomCourseStore {
  const idx = store.entries.findIndex((e) => e.id === id);
  const to = idx + delta;
  if (idx < 0 || to < 0 || to >= store.entries.length) return store;
  const entries = [...store.entries];
  [entries[idx], entries[to]] = [entries[to], entries[idx]];
  return { ...store, entries };
}

export function renameCourse(store: CustomCourseStore, title: string): CustomCourseStore {
  const t = title.trim().slice(0, COURSE_TITLE_MAX_CHARS);
  return { ...store, courseTitle: t || CUSTOM_COURSE_DEFAULT_TITLE };
}

/** True when an edit changes what gets typed, so old progress no longer fits. */
export function editResetsProgress(
  entry: CustomLessonEntry,
  next: { text: string; mode: CustomLessonMode },
): boolean {
  return entry.text !== next.text || entry.mode !== next.mode;
}

// ─────────────────────────────────────────────────────────────────────────────
// Course building
// ─────────────────────────────────────────────────────────────────────────────

/** Lesson ids for an entry look like `custom-<entryId>-<part>`. */
export function entryLessonPrefix(entryId: string): string {
  return `${CUSTOM_LESSON_PREFIX}${entryId}-`;
}

const CODE_SYMBOLS_RE = /[{}();=<>[\]]/g;

function iconFor(passage: string, mode: CustomLessonMode): LessonIconType {
  const symbols = countMatches(passage, CODE_SYMBOLS_RE);
  if (symbols >= 6 || symbols / Math.max(1, passage.length) > 0.04) return "code";
  return mode === "whole" ? "tree" : "concept";
}

interface CustomLesson extends Lesson {
  sectionId: string;
}

export function buildCustomCourse(store: CustomCourseStore): Course & { lessons: CustomLesson[] } {
  const lessons: CustomLesson[] = [];
  for (const entry of store.entries) {
    const passages = entryPassages(entry);
    const isSplit = passages.length > 1;
    const prefix = entryLessonPrefix(entry.id);
    const sectionId = isSplit ? prefix : CUSTOM_SECTION_TITLE;
    const sectionTitle = isSplit ? entry.title : CUSTOM_SECTION_TITLE;
    const usedTitles = new Set<string>();
    passages.forEach((passage, i) => {
      let title = entry.title;
      if (isSplit) {
        const words = passage.split(" ", 5);
        const opening = words.slice(0, 4).join(" ") + (words.length > 4 ? "…" : "");
        title = opening && !usedTitles.has(opening) ? opening : `Part ${i + 1}`;
        usedTitles.add(title);
      }
      lessons.push({
        id: `${prefix}${i + 1}`,
        number: lessons.length + 1,
        title,
        sectionId,
        sectionTitle,
        iconType: iconFor(passage, entry.mode),
        passage,
      });
    });
  }
  return {
    id: CUSTOM_COURSE_ID,
    title: store.courseTitle,
    subtitle:
      lessons.length > 0
        ? "Your own notes, turned into typing lessons. Learn what you choose."
        : "Add your own notes and type them to learn. They stay in this browser.",
    coverType: "folio",
    lessons,
  };
}

/** Removes saved progress for an entry's lessons (after an edit or delete). */
export function clearEntryProgress(
  storage: MagicBookStorageData,
  entryId: string,
): MagicBookStorageData {
  const prefix = entryLessonPrefix(entryId);
  const completedLessonIds: MagicBookStorageData["completedLessonIds"] = {};
  for (const [id, rec] of Object.entries(storage.completedLessonIds)) {
    if (!id.startsWith(prefix)) completedLessonIds[id] = rec;
  }
  return { completedLessonIds };
}

// ─────────────────────────────────────────────────────────────────────────────
// localStorage I/O (safe fallbacks; never throws)
// ─────────────────────────────────────────────────────────────────────────────

function getStorage(): Storage | null {
  try {
    return typeof window !== "undefined" && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function loadCustomStore(): CustomCourseStore {
  const ls = getStorage();
  if (!ls) return emptyCustomStore();
  try {
    const raw = ls.getItem(CUSTOM_COURSE_STORAGE_KEY);
    if (!raw) return emptyCustomStore();
    return parseCustomStore(JSON.parse(raw)) ?? emptyCustomStore();
  } catch {
    return emptyCustomStore();
  }
}

export type SaveResult = { ok: true } | { ok: false; error: string };

export function saveCustomStore(store: CustomCourseStore): SaveResult {
  const ls = getStorage();
  if (!ls) return { ok: false, error: "This browser is blocking local storage, so lessons can't be saved." };
  try {
    ls.setItem(CUSTOM_COURSE_STORAGE_KEY, JSON.stringify(store));
    return { ok: true };
  } catch {
    return { ok: false, error: "Browser storage is full. Export a backup, then delete a few lessons." };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Backup export / import
// ─────────────────────────────────────────────────────────────────────────────

export function exportCustomStore(store: CustomCourseStore): string {
  return JSON.stringify({ app: "fabletype", ...store }, null, 2);
}

export type ImportResult =
  | { ok: true; store: CustomCourseStore; added: number; skipped: number }
  | { ok: false; error: string };

/**
 * Merges a backup into the current store. Entries whose id already exists are
 * skipped, so importing the same backup twice does not duplicate lessons.
 */
export function importCustomStore(current: CustomCourseStore, json: string): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { ok: false, error: "That file isn't a Fabletype backup (invalid JSON)." };
  }
  const incoming = parseCustomStore(parsed);
  if (!incoming) return { ok: false, error: "That file isn't a Fabletype backup." };
  const existing = new Set(current.entries.map((e) => e.id));
  const fresh = incoming.entries.filter((e) => !existing.has(e.id));
  const room = Math.max(0, MAX_ENTRIES - current.entries.length);
  const added = fresh.slice(0, room);
  const courseTitle =
    current.entries.length === 0 && current.courseTitle === CUSTOM_COURSE_DEFAULT_TITLE
      ? incoming.courseTitle
      : current.courseTitle;
  return {
    ok: true,
    store: { ...current, courseTitle, entries: [...current.entries, ...added] },
    added: added.length,
    skipped: incoming.entries.length - added.length,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Personal bests
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Best WPM across built-in lessons only. Custom lessons are excluded from the
 * global Magic Book PB, since anyone can paste "a a a a" and set a fake record.
 */
export function builtInBestWpm(storage: MagicBookStorageData): number {
  let best = 0;
  for (const [id, rec] of Object.entries(storage.completedLessonIds)) {
    if (!isCustomLessonId(id) && rec.wpm > best) best = rec.wpm;
  }
  return best;
}

/** Writes Magic Book progress back (used after an edit/delete clears progress). */
export function saveProgressStorage(data: MagicBookStorageData): void {
  const ls = getStorage();
  if (!ls) return;
  try {
    ls.setItem(MAGIC_BOOK_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // storage full or blocked; progress simply stays as it was
  }
}
