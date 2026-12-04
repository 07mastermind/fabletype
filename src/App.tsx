import { useCallback, useEffect, useMemo, useState, lazy, Suspense } from "react";
import { Analytics } from "@vercel/analytics/react";
import { ControlPill } from "./components/ControlPill.tsx";
import { CustomTimeModal } from "./components/CustomTimeModal.tsx";
import { FeedbackModal } from "./components/FeedbackModal.tsx";
import { FeedFableModal } from "./components/FeedFableModal.tsx";
import { SupporterThankYouModal } from "./components/SupporterThankYouModal.tsx";
import { FocusFailOverlay } from "./components/FocusFailOverlay.tsx";
import { LanguageModal } from "./components/LanguageModal.tsx";
import { ThemeModal } from "./components/ThemeModal.tsx";
import { TopBar } from "./components/TopBar.tsx";
import { TypingArena } from "./components/TypingArena.tsx";
import { WelcomeModal, HIDE_WELCOME_KEY } from "./components/WelcomeModal.tsx";
import type { TimeMode } from "./constants/modes.ts";
import { THEMES, type ThemeName } from "./constants/theme.ts";
import type { FocusModeFailure, TestResult } from "./engine/types.ts";
import { generateWords, WORDLISTS } from "./wordlists.ts";
import {
  type Course,
  type Lesson,
  loadMagicBookStorage,
  MAGIC_BOOK_GLOBAL_PB_KEY,
  saveMagicBookLesson,
  getNextLesson,
  isLastLessonInCourse,
} from "./data/magicBookData.ts";
import { builtInBestWpm, isCustomLessonId } from "./data/customCourse.ts";
import magicWallpaper from "./assets/magicwallpaper.jpg";
import { MagicBook } from "./components/MagicBook.tsx";

// Lazy-load non-critical components
const ResultScreen = lazy(() =>
  import("./components/ResultScreen.tsx").then((m) => ({ default: m.ResultScreen })),
);
const MagicBookCinematic = lazy(() =>
  import("./components/MagicBookCinematic.tsx").then((m) => ({ default: m.MagicBookCinematic })),
);

export type MagicBookState = "closed" | "cinematic" | "library";

export default function App() {
  // Theme state
  const [theme, setTheme] = useState<ThemeName>(() => {
    const saved = localStorage.getItem("ft_theme");
    return THEMES.includes(saved as ThemeName)
      ? (saved as ThemeName)
      : "dark-husqy-purple";
  });

  // Focus Mode state (defaults to OFF; sticky toggle persisted in localStorage)
  const [focusMode, setFocusMode] = useState<boolean>(() => {
    try {
      const saved =
        localStorage.getItem("ft_focus_mode_v2") ?? localStorage.getItem("ft_focus_mode");
      if (saved !== null) {
        return saved === "true";
      }
    } catch {
      // fallback to default OFF
    }
    return false;
  });

  // Test configuration: initial defaults english and 30s
  const [timeDuration, setTimeDuration] = useState<TimeMode>(30);
  const [punctuation, setPunctuation] = useState<boolean>(false);
  const [numbers, setNumbers] = useState<boolean>(false);
  const [language, setLanguage] = useState<string>("english");

  // Test session key (increments on restart/config change to remount cleanly)
  const [testKey, setTestKey] = useState<number>(1);

  // Magic Book & Lesson navigation states
  const [magicBookState, setMagicBookState] = useState<MagicBookState>("closed");
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);

  // Modal & Failure states
  const [isThemeModalOpen, setIsThemeModalOpen] = useState<boolean>(false);
  const [isCustomTimeModalOpen, setIsCustomTimeModalOpen] = useState<boolean>(false);
  const [isLangModalOpen, setIsLangModalOpen] = useState<boolean>(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState<boolean>(false);
  const [isFeedFableModalOpen, setIsFeedFableModalOpen] = useState<boolean>(false);
  const [isSupporterThankYouOpen, setIsSupporterThankYouOpen] = useState<boolean>(false);
  const [isSupporter, setIsSupporter] = useState<boolean>(() => {
    try { return localStorage.getItem("fabletype_supporter") === "true"; } catch { return false; }
  });
  const [isWelcomeModalOpen, setIsWelcomeModalOpen] = useState<boolean>(false);

  // Post-payment redirect celebration: /?supported=true or /?supporter=true
  const [supportRedirectHandled] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("supported") === "true" || params.get("supporter") === "true") {
        window.history.replaceState({}, "", window.location.pathname);
        localStorage.setItem("fabletype_supporter", "true");
        if (!localStorage.getItem("fabletype_supporter_since")) {
          localStorage.setItem("fabletype_supporter_since", new Date().toISOString());
        }
        return true;
      }
    } catch { /* ignore */ }
    return false;
  });
  const [focusFailure, setFocusFailure] = useState<FocusModeFailure | null>(null);
  const [finishedResult, setFinishedResult] = useState<TestResult | null>(null);
  const [resultPreviousPb, setResultPreviousPb] = useState(0);
  const [resultIsNewPb, setResultIsNewPb] = useState(false);

  // Generated word pool for this session
  const words = useMemo(() => {
    void testKey;
    if (activeLesson) {
      return activeLesson.passage.trim().split(/\s+/);
    }
    const list = WORDLISTS[language] ?? WORDLISTS.english_10k ?? WORDLISTS.english;
    return generateWords(list, 150, punctuation, numbers);
  }, [language, punctuation, numbers, testKey, activeLesson]);

  // Apply theme to document element
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("ft_theme", theme);
  }, [theme]);

  // Save Focus Mode
  useEffect(() => {
    try {
      localStorage.setItem("ft_focus_mode_v2", String(focusMode));
      localStorage.setItem("ft_focus_mode", String(focusMode));
    } catch {
      // ignore
    }
  }, [focusMode]);

  // PB computation for current config or active lesson
  const pbKey = useMemo(() => {
    if (activeLesson) {
      return MAGIC_BOOK_GLOBAL_PB_KEY;
    }
    return `ft_pb_${timeDuration}_${language}_${punctuation}_${numbers}_${focusMode}`;
  }, [activeLesson, timeDuration, language, punctuation, numbers, focusMode]);

  const [pbVersion, setPbVersion] = useState<number>(0);

  const currentPb = useMemo(() => {
    void pbVersion;
    if (activeLesson && isCustomLessonId(activeLesson.id)) {
      // Custom lessons compare against their own best, never the global PB.
      const record = loadMagicBookStorage().completedLessonIds[activeLesson.id];
      return record && record.wpm >= 1 ? record.wpm : null;
    }
    if (activeLesson) {
      const val = localStorage.getItem(MAGIC_BOOK_GLOBAL_PB_KEY);
      if (val) {
        const num = Number(val);
        if (num >= 1) return num;
      }
      // Fallback/seed from completed lessons in storage if present
      const maxWpm = builtInBestWpm(loadMagicBookStorage());
      if (maxWpm >= 1) {
        localStorage.setItem(MAGIC_BOOK_GLOBAL_PB_KEY, String(maxWpm));
        return maxWpm;
      }
      return null;
    }
    const val = localStorage.getItem(pbKey);
    const num = val ? Number(val) : 0;
    if (num >= 1) return num;
    return null;
  }, [activeLesson, pbKey, pbVersion]);

  // Instant Tab Quick Restart handler
  const handleRestart = useCallback(() => {
    document.getElementById("appRoot")?.classList.remove("typing-active");
    setFocusFailure(null);
    setFinishedResult(null);
    setResultIsNewPb(false);
    setTestKey((k) => k + 1);
  }, []);

  // Navigate cleanly back to the main typing studio
  const handleNavigateHome = useCallback(() => {
    setMagicBookState("closed");
    setActiveCourse(null);
    setActiveLesson(null);
    handleRestart();
  }, [handleRestart]);

  // Advance to next lesson in current course, or back to course map if last lesson
  const handleNextLesson = useCallback(() => {
    if (!activeCourse || !activeLesson) return;
    const nextLesson = getNextLesson(activeCourse, activeLesson.id);
    if (nextLesson) {
      setActiveLesson(nextLesson);
      handleRestart();
    } else {
      setFinishedResult(null);
      setMagicBookState("library");
    }
  }, [activeCourse, activeLesson, handleRestart]);

  // Welcome Modal handlers
  const handleOpenWelcomeModal = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setIsWelcomeModalOpen(true);
  }, []);

  const handleCloseWelcomeModal = useCallback(() => {
    setIsWelcomeModalOpen(false);
    requestAnimationFrame(() => {
      document.getElementById("wordsInput")?.focus({ preventScroll: true });
    });
  }, []);

  const handleWelcomeActivateFocus = useCallback(() => {
    setFocusMode(true);
    setIsWelcomeModalOpen(false);
    requestAnimationFrame(() => {
      document.getElementById("wordsInput")?.focus({ preventScroll: true });
    });
  }, []);

  const handleWelcomeOpenMagicBook = useCallback(() => {
    setIsWelcomeModalOpen(false);
    setMagicBookState("cinematic");
  }, []);

  // Staged launch delay (300ms) for WelcomeModal on initial page load / refresh
  // Suppress if the user just returned from a support payment redirect
  useEffect(() => {
    if (supportRedirectHandled) {
      // Open the supporter thank-you modal instead
      const timer = setTimeout(() => {
        setIsSupporter(true);
        setIsSupporterThankYouOpen(true);
      }, 300);
      return () => clearTimeout(timer);
    }

    let shouldOpen = false;
    try {
      shouldOpen = localStorage.getItem(HIDE_WELCOME_KEY) !== "true";
    } catch {
      shouldOpen = true;
    }

    if (!shouldOpen) return;

    const timer = setTimeout(() => {
      setIsWelcomeModalOpen(true);
    }, 300);

    return () => clearTimeout(timer);
  }, [supportRedirectHandled]);

  // Global Tab Quick Restart Interception
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (magicBookState !== "closed") return;
      if (isFeedbackModalOpen || isWelcomeModalOpen || isFeedFableModalOpen || isSupporterThankYouOpen) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (activeLesson && e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setMagicBookState("library");
        return;
      }
      if (
        e.key === "Tab" &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.metaKey &&
        !e.shiftKey &&
        !e.repeat &&
        !document.hidden
      ) {
        e.preventDefault();
        e.stopPropagation();
        handleRestart();
      }
    };
    window.addEventListener("keydown", handleGlobalKeyDown, true);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown, true);
  }, [handleRestart, magicBookState, activeLesson, isFeedbackModalOpen, isWelcomeModalOpen, isFeedFableModalOpen, isSupporterThankYouOpen]);

  // Auto-focus on mount and testKey change
  useEffect(() => {
    if (magicBookState !== "closed" || isWelcomeModalOpen || isSupporterThankYouOpen) return;
    requestAnimationFrame(() => {
      document.getElementById("wordsInput")?.focus({ preventScroll: true });
    });
  }, [testKey, magicBookState, isWelcomeModalOpen, isSupporterThankYouOpen]);

  // Page click: auto-focus input when no modal is open and target is not an interactive button
  useEffect(() => {
    const handlePageClick = (e: MouseEvent) => {
      if (
        isThemeModalOpen ||
        isCustomTimeModalOpen ||
        isLangModalOpen ||
        isFeedbackModalOpen ||
        isFeedFableModalOpen ||
        isSupporterThankYouOpen ||
        isWelcomeModalOpen ||
        focusFailure ||
        magicBookState !== "closed"
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (
        target?.closest("button") ||
        target?.closest("input") ||
        target?.closest("textarea") ||
        target?.closest(".pure-black-modal") ||
        target?.closest("#feedbackModalCard") ||
        target?.closest("#welcomeModalCard") ||
        target?.closest("#feedFableModalCard") ||
        target?.closest("#supporterThankYouModalCard")
      ) {
        return;
      }
      document.getElementById("wordsInput")?.focus({ preventScroll: true });
    };

    document.addEventListener("click", handlePageClick);
    return () => document.removeEventListener("click", handlePageClick);
  }, [isThemeModalOpen, isCustomTimeModalOpen, isLangModalOpen, isFeedbackModalOpen, isFeedFableModalOpen, isSupporterThankYouOpen, isWelcomeModalOpen, focusFailure, magicBookState]);

  // Any printable keydown: auto-focus input when no modal is open
  useEffect(() => {
    const handleGlobalPrintableKey = (e: KeyboardEvent) => {
      if (
        isThemeModalOpen ||
        isCustomTimeModalOpen ||
        isLangModalOpen ||
        isFeedbackModalOpen ||
        isFeedFableModalOpen ||
        isSupporterThankYouOpen ||
        isWelcomeModalOpen ||
        focusFailure ||
        magicBookState !== "closed"
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }
      if (
        (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) ||
        e.key === "Backspace" ||
        e.key === " "
      ) {
        const inputEl = document.getElementById("wordsInput") as HTMLTextAreaElement | null;
        if (inputEl) {
          inputEl.focus({ preventScroll: true });
        }
      }
    };

    window.addEventListener("keydown", handleGlobalPrintableKey);
    return () => window.removeEventListener("keydown", handleGlobalPrintableKey);
  }, [isThemeModalOpen, isCustomTimeModalOpen, isLangModalOpen, isFeedbackModalOpen, isFeedFableModalOpen, isSupporterThankYouOpen, isWelcomeModalOpen, focusFailure, magicBookState]);

  // Mouse move reveals faded UI in place without disturbing test
  useEffect(() => {
    const handleMouseMove = () => {
      document.getElementById("appRoot")?.classList.remove("typing-active");
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Test finish handler
  const handleFinish = useCallback(
    (result: TestResult) => {
      document.getElementById("appRoot")?.classList.remove("typing-active");
      let prevNum = 0;
      if (activeLesson && isCustomLessonId(activeLesson.id)) {
        // Per-lesson best only; custom lessons never touch the global PB.
        const prevRecord = loadMagicBookStorage().completedLessonIds[activeLesson.id];
        prevNum = prevRecord ? prevRecord.wpm : 0;
        setResultPreviousPb(prevNum);
        saveMagicBookLesson(activeLesson.id, result.wpm, result.accuracy);
        setPbVersion((v) => v + 1);
      } else if (activeLesson) {
        const lessonId = (activeLesson as { id?: string; lesson?: { id: string } }).lesson?.id ?? activeLesson.id;
        const prev = localStorage.getItem(MAGIC_BOOK_GLOBAL_PB_KEY);
        prevNum = prev ? Number(prev) : 0;
        if (!prev) {
          prevNum = builtInBestWpm(loadMagicBookStorage());
        }
        setResultPreviousPb(prevNum);
        saveMagicBookLesson(lessonId, result.wpm, result.accuracy);
        if (result.wpm >= 1 && (prevNum === 0 || result.wpm > prevNum)) {
          localStorage.setItem(MAGIC_BOOK_GLOBAL_PB_KEY, String(result.wpm));
          setPbVersion((v) => v + 1);
        }
      } else {
        const prev = localStorage.getItem(pbKey);
        prevNum = prev ? Number(prev) : 0;
        setResultPreviousPb(prevNum);
        if (result.wpm >= 1 && (prevNum === 0 || result.wpm > prevNum)) {
          localStorage.setItem(pbKey, String(result.wpm));
          setPbVersion((v) => v + 1);
        }
      }
      const isNew = result.wpm >= 1 && (prevNum === 0 || result.wpm > prevNum);
      setResultIsNewPb(isNew);
      setFinishedResult(result);
    },
    [pbKey, activeLesson],
  );

  if (magicBookState !== "closed") {
    return (
      <div className="relative w-full min-h-screen">
        <MagicBook
          onClose={() => {
            setMagicBookState("closed");
            setActiveCourse(null);
            setActiveLesson(null);
          }}
          onSelectLesson={(course, lesson) => {
            setActiveCourse(course);
            setActiveLesson(lesson);
            setMagicBookState("closed");
            handleRestart();
          }}
          initialCourse={activeCourse}
          isSuspended={magicBookState === "cinematic"}
        />

        {magicBookState === "cinematic" && (
          <Suspense
            fallback={
              <div
                className="fixed inset-0 w-screen h-screen z-50 bg-[#0A0604]"
                aria-hidden="true"
              />
            }
          >
            <MagicBookCinematic
              onComplete={() => setMagicBookState("library")}
            />
          </Suspense>
        )}
      </div>
    );
  }

  return (
    <div
      id="appRoot"
      className={`w-full min-h-screen mx-auto px-4 md:px-8 py-5 flex flex-col justify-between select-none transition-colors duration-150 ${
        activeLesson && !finishedResult
          ? "magic-lesson-viewport text-[var(--text)]"
          : "text-[var(--text)] bg-[var(--bg)]"
      }`}
      style={
        activeLesson && !finishedResult
          ? {
              backgroundImage: `url(${magicWallpaper})`,
              backgroundSize: "100% auto",
              backgroundPosition: "center bottom",
              backgroundRepeat: "no-repeat",
              backgroundAttachment: "fixed",
            }
          : undefined
      }
    >
      {/* Top Section: TopBar + ControlPill pulled close to the header */}
      <header className="w-full flex flex-col items-center gap-2 mb-1">
        <TopBar
          onOpenMagicBook={() => setMagicBookState("cinematic")}
          hideMagicBookButton={Boolean(activeLesson)}
          onLogoClick={handleNavigateHome}
          showWelcome={!finishedResult && !activeLesson}
        />
        {activeLesson && activeCourse && !finishedResult && (
          <div className="fade-on-typing mb-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 w-full max-w-[1520px] px-3 sm:px-4 py-2 rounded-2xl bg-black/45 backdrop-blur-md border border-white/10 shadow-lg">
            <div className="inline-flex items-center gap-2 text-xs font-mono flex-wrap">
              <span className="text-white/60">Lesson {activeLesson.number}:</span>
              <span className="text-[var(--accent)] font-semibold tracking-wide">{activeLesson.title}</span>
              <span className="text-white/40 hidden sm:inline">({activeCourse.title})</span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={() => setFocusMode((prev) => !prev)}
                className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-mono font-medium transition-all cursor-pointer ${
                  focusMode
                    ? "text-[var(--accent)] bg-[var(--accent)]/20 border border-[var(--accent)] font-semibold shadow-[0_0_10px_var(--accent-glow)]"
                    : "text-white/70 bg-white/5 border border-white/15 hover:text-white hover:bg-white/10"
                }`}
                title="Focus Mode: 1 mistake instant fail"
                aria-pressed={focusMode}
              >
                <span>🎯 focus</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMagicBookState("library");
                }}
                className="px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-mono font-medium text-[var(--accent)] bg-white/5 border border-[var(--accent)]/40 hover:border-[var(--accent)] hover:bg-[var(--accent)]/15 transition-all cursor-pointer"
                title="Return to Course Map"
              >
                ← Course Map
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveCourse(null);
                  setActiveLesson(null);
                  handleRestart();
                }}
                className="text-[11px] sm:text-xs font-mono text-white/60 hover:text-white transition-colors cursor-pointer ml-1 px-2 py-1 rounded hover:bg-white/5"
                title="Exit Lesson mode"
              >
                Exit Lesson
              </button>
            </div>
          </div>
        )}
        {!activeLesson && !finishedResult && (
          <ControlPill
            currentTheme={theme}
            onOpenThemeModal={() => setIsThemeModalOpen(true)}
            currentLanguage={language}
            onOpenLanguageModal={() => setIsLangModalOpen(true)}
            focusMode={focusMode}
            onToggleFocusMode={() => setFocusMode((prev) => !prev)}
            punctuation={punctuation}
            onTogglePunctuation={() => {
              setPunctuation((prev) => !prev);
              handleRestart();
            }}
            numbers={numbers}
            onToggleNumbers={() => {
              setNumbers((prev) => !prev);
              handleRestart();
            }}
            timeDuration={timeDuration}
            onSelectTime={(t) => {
              setTimeDuration(t);
              handleRestart();
            }}
            onOpenCustomTimeModal={() => setIsCustomTimeModalOpen(true)}
          />
        )}
      </header>

      {/* Main Viewport Container: lifted higher up closer to control pills */}
      <main className="flex-1 flex flex-col items-center justify-start pt-2 md:pt-4 w-full select-none">
        {finishedResult ? (
          <Suspense
            fallback={
              <div className="text-[var(--sub)] text-sm font-mono py-8">
                loading results…
              </div>
            }
          >
            <ResultScreen
              result={finishedResult}
              focusMode={focusMode}
              language={language}
              timeDuration={timeDuration}
              previousPb={resultPreviousPb}
              isNewPb={resultIsNewPb}
              onNextTest={handleRestart}
              isLessonMode={Boolean(activeLesson)}
              isLastLesson={Boolean(activeCourse && activeLesson && isLastLessonInCourse(activeCourse, activeLesson.id))}
              onNextLesson={handleNextLesson}
              lessonTitle={activeLesson ? `lesson ${activeLesson.number}: ${activeLesson.title}` : undefined}
              courseTitle={activeCourse?.title}
              onOpenFeedFable={() => setIsFeedFableModalOpen(true)}
            />
            {activeLesson && activeCourse && !isLastLessonInCourse(activeCourse, activeLesson.id) && (
              <div className="mt-4 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => setMagicBookState("library")}
                  className="px-5 py-2.5 rounded-full text-xs font-mono font-medium text-[var(--accent)] bg-[var(--bg-surface)] border border-[var(--accent)]/40 hover:border-[var(--accent)] hover:bg-[var(--accent)]/10 hover:scale-105 active:scale-95 transition-all shadow-md cursor-pointer"
                >
                  ← Return to Course Map ({activeCourse.title})
                </button>
              </div>
            )}
          </Suspense>
        ) : (
          <TypingArena
            key={testKey}
            words={words}
            focusMode={focusMode}
            pbWpm={currentPb}
            timeDuration={timeDuration}
            isUntimed={Boolean(activeLesson)}
            onRestart={handleRestart}
            onFocusFailure={(failure) => {
              document.getElementById("appRoot")?.classList.remove("typing-active");
              setFocusFailure(failure);
            }}
            onFinish={handleFinish}
            onToggleFocusMode={() => setFocusMode((prev) => !prev)}
          />
        )}
      </main>

      {/* Grid Row 3: Bottom spacing (zero ads/links) */}
      <footer className="h-8" />

      {/* Theme Picker Modal */}
      <ThemeModal
        isOpen={isThemeModalOpen}
        currentTheme={theme}
        onSelectTheme={(t) => setTheme(t)}
        onClose={() => setIsThemeModalOpen(false)}
      />

      {/* Custom Time Modal */}
      {isCustomTimeModalOpen && (
        <CustomTimeModal
          isOpen={isCustomTimeModalOpen}
          currentTime={timeDuration}
          onSelectCustomTime={(customSeconds) => {
            setTimeDuration(customSeconds);
            handleRestart();
          }}
          onClose={() => setIsCustomTimeModalOpen(false)}
        />
      )}

      {/* Language Picker Modal */}
      <LanguageModal
        isOpen={isLangModalOpen}
        currentLanguage={language}
        onSelectLanguage={(langId) => {
          setLanguage(langId);
          handleRestart();
        }}
        onClose={() => setIsLangModalOpen(false)}
      />

      {/* Focus Mode 400ms Center-Break Letter Transition */}
      {focusFailure && (
        <FocusFailOverlay
          failure={focusFailure}
          onRestart={handleRestart}
        />
      )}

      {/* Subtle Bottom-Left Triggers (front typing page only) */}
      {!activeLesson && !finishedResult && (
        <div className="fixed bottom-3 left-3 sm:bottom-5 sm:left-6 z-30 fade-on-typing flex items-center gap-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              setIsFeedbackModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-['JetBrains_Mono',monospace] font-medium text-[var(--sub)] hover:text-white bg-[var(--bg-surface,#0e0a1c)]/80 hover:bg-[var(--bg-surface,#0e0a1c)] border border-[var(--sub)]/30 hover:border-[var(--accent)] hover:shadow-[0_0_12px_var(--accent-glow)] backdrop-blur-md transition-all cursor-pointer select-none"
            title="Send feedback"
            aria-label="Send feedback"
          >
            <span aria-hidden="true">💬</span>
            <span>feedback</span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              setIsFeedFableModalOpen(true);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-['JetBrains_Mono',monospace] font-medium ${
              isSupporter
                ? "text-amber-200 border-[#f2b84b]/60 shadow-[0_0_12px_rgba(245,184,75,0.22)] hover:text-amber-100 hover:border-amber-400"
                : "text-[var(--sub)] hover:text-amber-200 border-[var(--sub)]/30 hover:border-amber-400/40 hover:shadow-[0_0_12px_rgba(217,149,67,0.2)]"
            } bg-[var(--bg-surface,#0e0a1c)]/80 hover:bg-[var(--bg-surface,#0e0a1c)] border backdrop-blur-md transition-all cursor-pointer select-none`}
            title={isSupporter ? "Thank you for feeding Fable!" : "Support fabletype.studio"}
            aria-label={isSupporter ? "Supporter status" : "Support fabletype.studio"}
          >
            <span aria-hidden="true">{isSupporter ? "✨" : "🪶"}</span>
            <span>{isSupporter ? "supporter" : "support"}</span>
          </button>
        </div>
      )}

      {/* Subtle Guide Trigger (bottom-right, front typing page only) */}
      {!activeLesson && !finishedResult && (
        <button
          type="button"
          onClick={handleOpenWelcomeModal}
          className="fixed bottom-3 right-3 sm:bottom-5 sm:right-6 z-30 fade-on-typing flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono font-medium border border-white/10 bg-white/[0.03] text-zinc-400 hover:text-amber-200 hover:border-amber-400/40 hover:shadow-[0_0_15px_rgba(245,158,11,0.2)] transition-all duration-200 cursor-pointer select-none backdrop-blur-md"
          title="Open Guide"
          aria-label="Open Guide"
        >
          <span aria-hidden="true">✨</span>
          <span>guide</span>
        </button>
      )}

      {/* Feedback Modal */}
      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
      />

      {/* Feed Fable Support Modal */}
      <FeedFableModal
        isOpen={isFeedFableModalOpen}
        onClose={() => setIsFeedFableModalOpen(false)}
      />

      {/* Supporter Thank You Celebration Modal */}
      <SupporterThankYouModal
        isOpen={isSupporterThankYouOpen}
        onClose={() => {
          setIsSupporterThankYouOpen(false);
          requestAnimationFrame(() => {
            document.getElementById("wordsInput")?.focus({ preventScroll: true });
          });
        }}
      />

      {/* Welcome Modal */}
      <WelcomeModal
        isOpen={isWelcomeModalOpen}
        onClose={handleCloseWelcomeModal}
        onActivateFocusMode={handleWelcomeActivateFocus}
        onOpenMagicBook={handleWelcomeOpenMagicBook}
      />

      {/* Vercel Web Analytics */}
      <Analytics />
    </div>
  );
}
