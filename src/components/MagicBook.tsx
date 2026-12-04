import { useEffect, useMemo, useState } from "react";
import wallpaper from "../assets/wallpaper.png";
import magicBookLogo from "../assets/LogoMagicBook.png";
import javascriptCover from "../assets/javascript.png";
import systemdesignCover from "../assets/systemdesign.png";
import dsaCover from "../assets/dsa.png";
import {
  COURSES,
  getCourseProgress,
  loadMagicBookStorage,
  type Course,
  type Lesson,
  type LessonIconType,
  type MagicBookStorageData,
} from "../data/magicBookData.ts";
import {
  addEntry,
  buildCustomCourse,
  clearEntryProgress,
  CUSTOM_COURSE_ID,
  deleteEntry,
  editResetsProgress,
  loadCustomStore,
  moveEntry,
  saveCustomStore,
  saveProgressStorage,
  updateEntry,
  type CustomCourseStore,
  type CustomLessonEntry,
  type CustomLessonMode,
} from "../data/customCourse.ts";
import { CustomCourseCover } from "./CustomCourseCover.tsx";
import { CustomCoursePanel } from "./CustomCoursePanel.tsx";
import { CustomLessonEditor } from "./CustomLessonEditor.tsx";

export interface MagicBookProps {
  onClose: () => void;
  onSelectLesson?: (course: Course, lesson: Lesson) => void;
  initialCourse?: Course | null;
  isSuspended?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Course Cover Image Registry
// ─────────────────────────────────────────────────────────────────────────────

const COURSE_COVERS: Record<string, string> = {
  "javascript-under-the-hood": javascriptCover,
  "system-design-software-that-lasts": systemdesignCover,
  "art-of-data-structures-and-algorithms": dsaCover,
  astrolabe: javascriptCover,
  blueprint: systemdesignCover,
  lattice: dsaCover,
};

// ─────────────────────────────────────────────────────────────────────────────
// Monochrome Sepia Tile Icons (Matching TypingClub Tile Aesthetics)
// ─────────────────────────────────────────────────────────────────────────────

function CategoryIcon({
  iconType,
  className = "w-7 h-7",
}: {
  iconType: LessonIconType;
  className?: string;
}) {
  switch (iconType) {
    case "code":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
          <line x1="14" y1="4" x2="10" y2="20" strokeWidth="1.5" opacity="0.6" />
        </svg>
      );
    case "concept":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.04Z" />
          <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.04Z" />
        </svg>
      );
    case "terminal":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <rect x="2" y="4" width="20" height="16" rx="3" />
          <polyline points="7 10 10 13 7 16" />
          <line x1="13" y1="16" x2="17" y2="16" strokeWidth="2" />
        </svg>
      );
    case "network":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="12" cy="5" r="3" />
          <circle cx="5" cy="18" r="3" />
          <circle cx="19" cy="18" r="3" />
          <line x1="12" y1="8" x2="5" y2="15" />
          <line x1="12" y1="8" x2="19" y2="15" />
        </svg>
      );
    case "cpu":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <rect x="9" y="9" width="6" height="6" />
          <line x1="9" y1="1" x2="9" y2="4" />
          <line x1="15" y1="1" x2="15" y2="4" />
          <line x1="9" y1="20" x2="9" y2="23" />
          <line x1="15" y1="20" x2="15" y2="23" />
          <line x1="20" y1="9" x2="23" y2="9" />
          <line x1="20" y1="15" x2="23" y2="15" />
          <line x1="1" y1="9" x2="4" y2="9" />
          <line x1="1" y1="15" x2="4" y2="15" />
        </svg>
      );
    case "tree":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="12" cy="4" r="2.5" />
          <circle cx="6" cy="18" r="2.5" />
          <circle cx="18" cy="18" r="2.5" />
          <path d="M12 6.5 V 12 M 12 12 L 6 15.5 M 12 12 L 18 15.5" />
        </svg>
      );
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Offscreen Canvas Transparent Logo Processor
// Keeps 100% of interior artwork pixels (falcon, pine trees, gold ring, book)
// fully opaque (alpha = 255) while de-fringing only the outer boundary and
// rendering "fabletype" in solid deep espresso ink (#1E140C).
// Cached at module level so it runs at most once per session.
// ─────────────────────────────────────────────────────────────────────────────

let cachedTransparentLogoUrl: string | null = null;

function processLogoImage(img: HTMLImageElement): string {
  if (cachedTransparentLogoUrl) {
    return cachedTransparentLogoUrl;
  }
  const canvas = document.createElement("canvas");
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  if (!width || !height) return img.src;

  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return img.src;

  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;
  const cutoffY = Math.floor(height * 0.73);

  for (let y = 0; y < height; y++) {
    const isWordmark = y >= cutoffY;
    const rowOffset = y * width * 4;

    for (let x = 0; x < width; x++) {
      const idx = rowOffset + x * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      if (a === 0) continue;

      if (!isWordmark) {
        // Upper emblem region (falcon, pine trees inside gold ring, open book):
        // Keep 100% of interior artwork pixels at full opacity (alpha = 255).
        // Only clean up semi-transparent dark matte/halo pixels on the outer boundary (0 < alpha < 230).
        if (a < 230 && r < 45 && g < 45 && b < 45) {
          if (a < 90) {
            // Snap low-alpha dark fringe pixels to 0 so there is no black/gray outline halo
            data[idx + 3] = 0;
          } else {
            // Un-multiply dark matte for edge transition pixels
            const factor = 255 / a;
            data[idx] = Math.min(255, Math.floor(r * factor));
            data[idx + 1] = Math.min(255, Math.floor(g * factor));
            data[idx + 2] = Math.min(255, Math.floor(b * factor));
          }
        } else {
          // Keep all interior artwork pixels at 100% full opacity (alpha = 255)
          data[idx + 3] = 255;
        }
      } else {
        // Bottom "fabletype" wordmark region (y >= height * 0.73):
        // Clean out dark matte fringe and render crisp deep espresso ink (#1E140C)
        if (a < 90 && r < 45 && g < 45 && b < 45) {
          // Snap low-alpha dark fringe to 0
          data[idx + 3] = 0;
        } else {
          // Clean, high-contrast deep espresso ink (#1E140C -> rgb(30, 20, 12))
          data[idx] = 30;
          data[idx + 1] = 20;
          data[idx + 2] = 12;
          if (a >= 160) {
            // Solid letter cores at alpha = 255
            data[idx + 3] = 255;
          }
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  cachedTransparentLogoUrl = canvas.toDataURL("image/png");
  return cachedTransparentLogoUrl;
}

// ─────────────────────────────────────────────────────────────────────────────
// MagicBook Root Component
// ─────────────────────────────────────────────────────────────────────────────

export function MagicBook({
  onClose,
  onSelectLesson,
  initialCourse = null,
  isSuspended = false,
}: MagicBookProps) {
  const [selectedCourseState, setSelectedCourse] = useState<Course | null>(initialCourse);
  const [customStore, setCustomStore] = useState<CustomCourseStore>(() => loadCustomStore());
  const [isManagingCustom, setIsManagingCustom] = useState(false);
  const [editor, setEditor] = useState<{ entry?: CustomLessonEntry } | null>(null);
  const [customNotice, setCustomNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  // The student's own course is rebuilt from storage, so edits show up at once.
  const customCourse = useMemo(() => buildCustomCourse(customStore), [customStore]);
  const libraryCourses = useMemo(() => [...COURSES, customCourse], [customCourse]);
  const selectedCourse =
    selectedCourseState?.id === CUSTOM_COURSE_ID ? customCourse : selectedCourseState;
  const isCustomSelected = selectedCourse?.id === CUSTOM_COURSE_ID;
  const [storageData, setStorageData] = useState<MagicBookStorageData>(() =>
    loadMagicBookStorage(),
  );
  const [processedLogo, setProcessedLogo] = useState<string>(
    () => cachedTransparentLogoUrl || magicBookLogo,
  );

  useEffect(() => {
    if (cachedTransparentLogoUrl) {
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = magicBookLogo;
    img.onload = () => {
      try {
        const url = processLogoImage(img);
        setProcessedLogo(url);
      } catch {
        // Fallback to source logo if canvas operations are restricted
      }
    };
  }, []);

  const commitCustomStore = (next: CustomCourseStore, okText: string): boolean => {
    const result = saveCustomStore(next);
    if (!result.ok) {
      setCustomNotice({ kind: "error", text: result.error });
      return false;
    }
    setCustomStore(next);
    if (next.entries.length === 0) setIsManagingCustom(false);
    setCustomNotice({ kind: "ok", text: okText });
    return true;
  };

  const clearProgressFor = (entryId: string) => {
    const next = clearEntryProgress(loadMagicBookStorage(), entryId);
    saveProgressStorage(next);
    setStorageData(next);
  };

  const handleSaveLesson = (input: { title: string; text: string; mode: CustomLessonMode }) => {
    const existing = editor?.entry;
    if (existing) {
      const resets = editResetsProgress(existing, input);
      if (commitCustomStore(updateEntry(customStore, existing.id, input), `Saved "${input.title}".`) && resets) {
        clearProgressFor(existing.id);
      }
    } else {
      commitCustomStore(addEntry(customStore, input), `Added "${input.title}" to your course.`);
    }
    setEditor(null);
  };

  const handleDeleteLesson = (entryId: string) => {
    const entry = customStore.entries.find((e) => e.id === entryId);
    if (commitCustomStore(deleteEntry(customStore, entryId), `Deleted "${entry?.title ?? "lesson"}".`)) {
      clearProgressFor(entryId);
    }
  };

  const handleSelectCourse = (course: Course) => {
    setStorageData(loadMagicBookStorage());
    setIsManagingCustom(false);
    setSelectedCourse(course);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleBackToCatalog = () => {
    setStorageData(loadMagicBookStorage());
    setIsManagingCustom(false);
    setSelectedCourse(null);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  // Global keydown: Escape returns to Screen 1 if in Screen 2, or closes MagicBook if in Screen 1.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // The lesson editor owns its shortcuts while open.
      if (isSuspended || editor) return;
      const target = e.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        if (selectedCourse) {
          handleBackToCatalog();
        } else {
          onClose();
        }
      }
      if (e.key === "Tab") {
        e.stopPropagation();
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [selectedCourse, onClose, isSuspended, editor]);

  // Synchronize if storage changes in another window/tab
  useEffect(() => {
    const handleStorage = () => {
      setStorageData(loadMagicBookStorage());
      const next = loadCustomStore();
      setCustomStore(next);
      if (next.entries.length === 0) setIsManagingCustom(false);
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  return (
    <div
      className="magic-book-sepia min-h-screen w-full flex flex-col font-sans select-none relative bg-no-repeat bg-fixed"
      style={{
        backgroundImage: `url(${wallpaper})`,
        backgroundAttachment: "fixed",
        backgroundSize: "100% 100%",
        backgroundPosition: "center center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* ═════════════════════════════════════════════════════════════════
         SHARED TOP NAVIGATION WRAPPER (Screen 1 & Screen 2)
         Fixed at top-3 sm:top-5 left-3 sm:left-6 right-3 sm:right-6 with zero layout shift
         ═════════════════════════════════════════════════════════════════ */}
      <header className="fixed top-3 sm:top-5 left-3 sm:left-6 right-3 sm:right-6 z-40 flex items-center justify-between pointer-events-none">
        {/* Left Slot (pointer-events-auto) */}
        {!selectedCourse ? (
          /* Screen 1: Clean Transparent Logo (100% opaque interior, subtle scale on hover, no gray/translucent shifts) */
          <div
            className="cursor-pointer select-none shrink-0 pointer-events-auto ml-1 sm:ml-6 md:ml-10 -mt-1 sm:-mt-3 transition-transform duration-200 hover:scale-[1.02] opacity-100"
            title="fabletype — type with purpose."
            aria-label="fabletype magic book logo"
            onClick={onClose}
          >
            <img
              src={processedLogo}
              alt="fabletype"
              draggable={false}
              loading="eager"
              decoding="async"
              className="h-12 sm:h-20 md:h-24 w-auto object-contain select-none opacity-100 block"
            />
          </div>
        ) : (
          /* Screen 2: Clean Transparent Logo + Glassy Progress Pill */
          <div className="flex items-center gap-2 sm:gap-4 md:gap-6 pointer-events-auto ml-1 sm:ml-4 -mt-1 sm:-mt-1.5">
            <div
              className="cursor-pointer select-none shrink-0 transition-transform duration-200 hover:scale-[1.02] opacity-100"
              title="Return to typing studio"
              aria-label="Return to typing studio"
              onClick={onClose}
            >
              <img
                src={processedLogo}
                alt="fabletype"
                draggable={false}
                loading="eager"
                decoding="async"
                className="h-9 sm:h-12 md:h-14 w-auto object-contain select-none opacity-100 block"
              />
            </div>
            {(() => {
              const progress = getCourseProgress(selectedCourse, storageData);
              return (
                <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1 sm:py-2 h-8 sm:h-10 rounded-full mb-glass-btn mb-glass-text text-[10px] sm:text-xs font-mono text-[#1A120B]">
                  <span className="font-semibold text-[#1A120B]">
                    {progress.percent}%<span className="hidden sm:inline"> progress</span>
                  </span>
                  <span className="text-[#1A120B]/40">|</span>
                  <span className="text-[#3B2A1E] font-medium">{progress.completedCount} / {selectedCourse.lessons.length}</span>
                  <span className="text-[#1A120B]/40">|</span>
                  <span className="text-[#3B2A1E] font-medium">{progress.avgWpm} wpm</span>
                </div>
              );
            })()}
          </div>
        )}

        {/* Center Slot: Screen 1 Static "The Library" Heading Block */}
        {!selectedCourse && (
          <div className="absolute left-1/2 -translate-x-1/2 top-0 pointer-events-auto text-center select-none hidden md:block">
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[#1E140C] drop-shadow-sm [text-shadow:0_1px_2px_rgba(255,255,255,0.7)]">
              The Library
            </h1>
            <p className="mt-0.5 text-sm sm:text-base font-editorial italic text-[#3B2A1E] tracking-wide">
              Type with purpose. Learn as you go.
            </p>
            {/* Delicate scholarly ornamental divider */}
            <div
              className="flex items-center justify-center gap-3 w-44 sm:w-52 mx-auto mt-2 text-[#8C6D46]/60"
              aria-hidden="true"
            >
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[#8C6D46]/60" />
              <span className="text-[10px] leading-none select-none">◆</span>
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[#8C6D46]/60" />
            </div>
          </div>
        )}

        {/* Right Slot (pointer-events-auto): Locked Top-Right Button with exact shared dimensions */}
        {!selectedCourse ? (
          <button
            type="button"
            onClick={onClose}
            className="pointer-events-auto px-3 sm:px-4 py-1.5 sm:py-2 h-8 sm:h-10 inline-flex items-center gap-1.5 sm:gap-2.5 rounded-full text-[11px] sm:text-xs font-mono font-medium text-[#1A120B] hover:text-black mb-glass-btn mb-glass-text hover:-translate-x-1 hover:scale-[1.03] hover:shadow-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40"
            aria-label="Return to typing studio"
          >
            <span>← Typing Studio</span>
            <kbd className="hidden sm:inline-block text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-white/50 text-[#1A120B] border border-white/80">
              Esc
            </kbd>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleBackToCatalog}
            className="pointer-events-auto px-3 sm:px-4 py-1.5 sm:py-2 h-8 sm:h-10 inline-flex items-center gap-1.5 sm:gap-2.5 rounded-full text-[11px] sm:text-xs font-mono font-medium text-[#1A120B] hover:text-black mb-glass-btn mb-glass-text hover:-translate-x-1 hover:scale-[1.03] hover:shadow-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40"
            aria-label="Back to library"
          >
            <span>← The Library</span>
            <kbd className="hidden sm:inline-block text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-white/50 text-[#1A120B] border border-white/80">
              Esc
            </kbd>
          </button>
        )}
      </header>

      {!selectedCourse ? (
        /* ═════════════════════════════════════════════════════════════════
           SCREEN 1: "THE LIBRARY" (Course Catalog)
           ═════════════════════════════════════════════════════════════════ */
        <>
          {/* Main Canvas: Centered Course Grid (Stacked grid-cols-1 on small screens, smooth vertical touch scroll) */}
          <main className="min-h-screen w-full overflow-y-auto flex flex-col items-center justify-start pt-20 sm:pt-28 pb-16 px-4 sm:px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 max-w-[780px] w-full mx-auto gap-5 sm:gap-7 my-auto">
              {libraryCourses.map((course) => {
                const progress = getCourseProgress(course, storageData);
                const isCustomCourse = course.id === CUSTOM_COURSE_ID;
                const drawerClass = isCustomCourse ? "mb-glass-drawer mb-glass-drawer-dark-art" : "mb-glass-drawer";
                return (
                  <div
                    key={course.id}
                    onClick={() => handleSelectCourse(course)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSelectCourse(course);
                      }
                    }}
                    className={`group w-full aspect-[16/9] rounded-[22px] overflow-hidden relative cursor-pointer border border-white/75 shadow-[0_12px_32px_rgba(28,18,10,0.16)] bg-transparent hover:-translate-y-1 hover:border-white/92 hover:shadow-[0_16px_38px_rgba(28,18,10,0.22)] active:scale-[0.99] touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 transition-all duration-300 select-none${isCustomCourse ? " mb-heirloom-card" : ""}`}
                  >
                    {/* Full-bleed course cover art filling 100% of card */}
                    <div className="w-full h-full overflow-hidden relative">
                      {isCustomCourse ? (
                        <>
                          <CustomCourseCover />
                          <div aria-hidden="true" className="absolute inset-0 z-10 pointer-events-none">
                            <div className="mb-heirloom-sheen absolute inset-0" />
                            <div className="absolute inset-2.5 rounded-[14px] border border-[#F5D68E]/35 transition-opacity duration-200 group-hover:opacity-30 group-focus-within:opacity-30">
                              <span className="absolute -top-px -left-px size-3 rounded-tl-md border-t border-l border-[#F7DC98]/70" />
                              <span className="absolute -top-px -right-px size-3 rounded-tr-md border-t border-r border-[#F7DC98]/70" />
                              <span className="absolute -bottom-px -left-px size-3 rounded-bl-md border-b border-l border-[#F7DC98]/70" />
                              <span className="absolute -bottom-px -right-px size-3 rounded-br-md border-b border-r border-[#F7DC98]/70" />
                            </div>
                            <span className="absolute top-3.5 right-3.5 z-10 hidden md:inline-flex items-center rounded-full border border-[#E6BA63]/55 bg-[#1A0F07]/[0.72] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FCE6B0] backdrop-blur-md shadow-[inset_0_1px_5px_rgba(255,220,139,0.24)] opacity-100 md:group-hover:opacity-0 md:group-focus-within:opacity-0 transition-opacity duration-200">
                              ✦ STUDIO PRO
                            </span>
                          </div>
                        </>
                      ) : (
                      <img
                        src={COURSE_COVERS[course.id] ?? COURSE_COVERS[course.coverType]}
                        alt={`${course.title} course cover`}
                        draggable={false}
                        loading="eager"
                        decoding="async"
                        className="w-full h-full object-cover [image-rendering:-webkit-optimize-contrast] select-none block"
                      />
                      )}
                    </div>

                    {/* Top Slide Drawer: Course Title and Subtitle - visible on touch/mobile, slides on desktop hover */}
                    <div className={`absolute top-0 left-0 right-0 z-20 ${drawerClass} mb-glass-text p-3 sm:p-3.5 border-b border-white/60 translate-y-0 opacity-100 pointer-events-none md:-translate-y-full md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 transition-all duration-300 ease-out shadow-sm`}>
                      <h2 className="font-editorial text-sm sm:text-base md:text-lg font-bold text-[#1A120B] leading-tight">
                        {course.title}
                      </h2>
                      <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-[#3B2A1E] font-medium line-clamp-2 leading-snug">
                        {course.subtitle}
                      </p>
                    </div>

                    {/* Bottom Slide Drawer: Progress and Explore Course Button - visible on touch/mobile, slides on desktop hover */}
                    <div className={`absolute bottom-0 left-0 right-0 z-20 ${drawerClass} mb-glass-text px-3 sm:px-3.5 py-2 sm:py-2.5 border-t border-white/60 flex items-center justify-between translate-y-0 opacity-100 pointer-events-auto md:translate-y-full md:opacity-0 md:pointer-events-none md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-hover:pointer-events-auto md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 md:group-focus-within:pointer-events-auto transition-all duration-300 ease-out shadow-sm`}>
                      <span className="text-[11px] sm:text-xs font-mono font-medium text-[#3B2A1E]">
                        {isCustomCourse && course.lessons.length === 0
                          ? "Your own lessons"
                          : `${progress.completedCount} of ${course.lessons.length} completed`}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectCourse(course);
                        }}
                        className="mb-glass-amber-btn px-3 sm:px-4 py-1 sm:py-1.5 rounded-full font-semibold text-[11px] sm:text-xs text-[#1A120B] hover:text-black hover:bg-white/40 transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40"
                      >
                        {isCustomCourse && course.lessons.length === 0
                          ? "Create course"
                          : "Explore course"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </main>
        </>
      ) : (
        /* ═════════════════════════════════════════════════════════════════
           SCREEN 2: UNLOCKED NUMBERED LESSON MAP (6-Column Tile Grid)
           ═════════════════════════════════════════════════════════════════ */
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 pt-20 sm:pt-24 pb-12 flex flex-col overflow-y-auto">
          {/* Course Title & Subtitle Header Block: Warm Frosted Glass Container */}
          <div className={`w-full mb-glass mb-glass-text rounded-[24px] px-6 py-5 mb-8${isCustomSelected ? " mb-heirloom-banner" : ""}`}>
            {isCustomSelected && (
              <p className="mb-1 text-[10px] font-mono font-semibold uppercase tracking-[0.22em] text-[#8C4D10]">
                ✦ STUDIO PRO
              </p>
            )}
            <h1 className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1A120B]">
              {selectedCourse.title}
            </h1>
            <p className="mt-1 text-sm text-[#3B2A1E] font-medium max-w-3xl leading-relaxed">
              {selectedCourse.subtitle}
            </p>
          </div>

          {isCustomSelected && (
            <CustomCoursePanel
              store={customStore}
              isManaging={isManagingCustom}
              onToggleManage={() => setIsManagingCustom((isManaging) => !isManaging)}
              notice={customNotice}
              onAdd={() => {
                setCustomNotice(null);
                setEditor({});
              }}
              onEdit={(entry) => {
                setCustomNotice(null);
                setEditor({ entry });
              }}
              onDelete={handleDeleteLesson}
              onMove={(id, delta) => commitCustomStore(moveEntry(customStore, id, delta), "Order updated.")}
            />
          )}

          {/* Sections Rendering */}
          {!(isCustomSelected && isManagingCustom) && (() => {
            interface DynamicSection {
              key: string;
              title: string;
              lessons: Lesson[];
            }

            const sections: DynamicSection[] = [];
            for (const lesson of selectedCourse.lessons) {
              const title = lesson.sectionTitle?.trim() || "Course Lessons";
              const key = "sectionId" in lesson && typeof lesson.sectionId === "string" ? lesson.sectionId : title;
              const lastSection = sections[sections.length - 1];
              if (lastSection?.key === key) {
                lastSection.lessons.push(lesson);
              } else {
                sections.push({ key, title, lessons: [lesson] });
              }
            }

            // Find the first uncompleted lesson in the course for the Callout Pointer
            const firstUncompleted = selectedCourse.lessons.find(
              (l) => !storageData.completedLessonIds[l.id],
            );
            const firstUncompletedId = firstUncompleted?.id;

            // Map each lesson to its absolute 1-based index in the course
            const lessonIndexMap = new Map<string, number>();
            selectedCourse.lessons.forEach((l, idx) => {
              lessonIndexMap.set(l.id, l.number || idx + 1);
            });

            const renderTiles = (lessons: Lesson[]) => (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                {lessons.map((lesson, tileIndex) => {
                  const record = storageData.completedLessonIds[lesson.id];
                  const isCompleted = Boolean(record);
                  const isFirstUncompleted = lesson.id === firstUncompletedId;
                  const displayIndex = lessonIndexMap.get(lesson.id) ?? lesson.number;
                  const isRightEdge = (tileIndex + 1) % 6 === 0;

                  return (
                    <div
                      key={lesson.id}
                      onClick={() => onSelectLesson?.(selectedCourse, lesson)}
                      className="relative aspect-square p-3.5 rounded-[20px] mb-glass mb-glass-text hover:border-white/92 hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer flex flex-col justify-between group overflow-hidden"
                      title={`Lesson ${displayIndex}: ${lesson.title} (Click to open)`}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelectLesson?.(selectedCourse, lesson);
                        }
                      }}
                    >
                      {/* Top Row: Lesson Number (Left) + Completed Star/WPM (Right) */}
                      <div className="w-full flex items-center justify-between">
                        <span className="font-mono font-bold text-base sm:text-lg text-[#1A120B] leading-none">
                          {displayIndex}
                        </span>

                        {isCompleted ? (
                          <div className="flex items-center gap-0.5 text-[10px] sm:text-[11px] font-mono font-semibold text-[#9A6324]">
                            <span aria-hidden="true">★</span>
                            <span>{record.wpm}</span>
                          </div>
                        ) : (
                          <span className="w-3" />
                        )}
                      </div>

                      {/* Center: Category Icon */}
                      <div className="flex-1 flex items-center justify-center py-1 text-[#1A120B] group-hover:text-[#9A6324] transition-colors drop-shadow-sm">
                        <CategoryIcon
                          iconType={lesson.iconType}
                          className="w-7 h-7 sm:w-8 sm:h-8"
                        />
                      </div>

                      {/* Bottom Strip: Concise Title with divider line */}
                      <div className="w-full border-t border-[#1A120B]/10 pt-1.5 mt-0.5">
                        <p className="text-[11px] sm:text-xs font-medium text-[#3B2A1E] text-center truncate">
                          {lesson.title}
                        </p>
                      </div>

                      {/* ───────────────────────────────────────────────
                          Active Callout Pointer on First Uncompleted Tile
                          (TypingClub Callout aesthetic)
                          ─────────────────────────────────────────────── */}
                      {isFirstUncompleted && (
                        <>
                          {/* Desktop: Pointer Banner beside the tile */}
                          {isRightEdge ? (
                            <div
                              className="absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 z-30 hidden md:flex items-center drop-shadow-md pointer-events-none"
                            >
                              <div className="mb-glass-amber-btn text-[#1A120B] text-xs font-semibold px-3 py-1.5 rounded-xl whitespace-nowrap shadow-sm tracking-wide">
                                Click the lesson to begin
                              </div>
                              <div
                                className="w-0 h-0 border-y-[7px] border-y-transparent border-l-[9px] border-l-white/80 -ml-[1px]"
                                aria-hidden="true"
                              />
                            </div>
                          ) : (
                            <div
                              className="absolute left-[calc(100%+12px)] top-1/2 -translate-y-1/2 z-30 hidden md:flex items-center drop-shadow-md pointer-events-none"
                            >
                              <div
                                className="w-0 h-0 border-y-[7px] border-y-transparent border-r-[9px] border-r-white/80 -mr-[1px]"
                                aria-hidden="true"
                              />
                              <div className="mb-glass-amber-btn text-[#1A120B] text-xs font-semibold px-3 py-1.5 rounded-xl whitespace-nowrap shadow-sm tracking-wide">
                                Click the lesson to begin
                              </div>
                            </div>
                          )}

                          {/* Mobile / Narrow: Floating Pointer below the tile */}
                          <div className="absolute top-[calc(100%+8px)] left-1/2 -translate-x-1/2 z-30 flex md:hidden flex-col items-center drop-shadow-md pointer-events-none">
                            <div
                              className="w-0 h-0 border-x-[6px] border-x-transparent border-b-[8px] border-b-white/80 -mb-[1px]"
                              aria-hidden="true"
                            />
                            <div className="mb-glass-amber-btn text-[#1A120B] text-[10px] font-semibold px-2.5 py-1 rounded-lg whitespace-nowrap shadow-sm">
                              Click the lesson to begin
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            );

            return (
              <div className="w-full flex flex-col gap-8">
                {sections.map((section, sIndex) => (
                  <div key={section.key + sIndex} className="w-full">
                    <div className="inline-flex items-center gap-2 px-5 py-2.5 mb-glass mb-glass-text rounded-[24px] mb-4">
                      <span className="text-xs uppercase tracking-wider font-mono font-semibold text-[#3B2A1E]">
                        Section {sIndex + 1}:
                      </span>
                      <h2 className="font-editorial text-lg sm:text-xl font-bold text-[#1A120B]">
                        {section.title}
                      </h2>
                    </div>
                    {renderTiles(section.lessons)}
                  </div>
                ))}
              </div>
            );
          })()}
        </main>
      )}

      {editor && (
        <CustomLessonEditor
          key={editor.entry?.id ?? "new"}
          entry={editor.entry}
          onCancel={() => setEditor(null)}
          onSave={handleSaveLesson}
        />
      )}
    </div>
  );
}
