import { useEffect, useRef } from "react";
import { ArenaController } from "../arena/controller.ts";
import type { TimeMode } from "../constants/modes.ts";
import type { FocusModeFailure, TestResult } from "../engine/types.ts";
import { onCapsLockChange } from "../utils/capsLock.ts";

interface TypingArenaProps {
  words: string[];
  focusMode: boolean;
  pbWpm: number | null;
  timeDuration: TimeMode;
  isUntimed?: boolean;
  onRestart: () => void;
  onStart?: () => void;
  onFocusFailure: (failure: FocusModeFailure) => void;
  onFinish: (result: TestResult) => void;
  onToggleFocusMode?: () => void;
}

export function TypingArena({
  words,
  focusMode,
  pbWpm,
  timeDuration,
  isUntimed = false,
  onRestart,
  onStart,
  onFocusFailure,
  onFinish,
  onToggleFocusMode,
}: TypingArenaProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const wordsRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLDivElement>(null);
  const paceCaretRef = useRef<HTMLDivElement>(null);
  const latencyRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<HTMLDivElement>(null);
  const capsWarningRef = useRef<HTMLDivElement>(null);

  // Monkeytype Caps Lock Warning subscription (imperative DOM toggle, zero React re-renders)
  useEffect(() => {
    return onCapsLockChange((isOn) => {
      if (capsWarningRef.current) {
        if (isOn) {
          capsWarningRef.current.classList.remove("hidden");
        } else {
          capsWarningRef.current.classList.add("hidden");
        }
      }
    });
  }, []);

  // Re-run caret position and layout measurement when web fonts (Fira Code) finish loading
  useEffect(() => {
    let active = true;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!active) return;
        requestAnimationFrame(() => {
          if (!active) return;
          window.dispatchEvent(new Event("resize"));
        });
      });
    }
    return () => {
      active = false;
    };
  }, [words]);

  // Preserve callbacks across re-renders without triggering controller recreation
  const callbacksRef = useRef({
    onStart,
    onRestart,
    onFocusFailure,
    onFinish,
  });

  useEffect(() => {
    callbacksRef.current = {
      onStart,
      onRestart,
      onFocusFailure,
      onFinish,
    };
  });

  useEffect(() => {
    if (
      !wrapperRef.current ||
      !inputRef.current ||
      !wordsRef.current ||
      !caretRef.current ||
      !paceCaretRef.current
    ) {
      return;
    }

    const controller = new ArenaController(
      wrapperRef.current,
      inputRef.current,
      wordsRef.current,
      caretRef.current,
      paceCaretRef.current,
      latencyRef.current,
      {
        words,
        focusMode,
        pbWpm,
        timeDuration,
        isUntimed,
        timerEl: timerRef.current,
        onStart: () => callbacksRef.current.onStart?.(),
        onRestart: () => callbacksRef.current.onRestart?.(),
        onFocusFailure: (failure) => callbacksRef.current.onFocusFailure(failure),
        onFinish: (result) => callbacksRef.current.onFinish(result),
      },
    );

    return () => {
      controller.destroy();
    };
  }, [words, focusMode, pbWpm, timeDuration, isUntimed]);

  return (
    <div className="pl-5 w-[96vw] max-w-[1520px] flex flex-col items-center select-none">
      {/* Header row above words: Centered Sub-Header before test, Left-Aligned 2rem Timer during test */}
      <div className="w-full h-11 relative flex items-end mb-3 px-0.5 select-none">
        {/* Minimal Active Mode: Left-aligned large countdown/stopwatch seconds (2rem) directly above first word */}
        <div
          ref={timerRef}
          id="liveTimer"
          className="active-timer absolute left-0 bottom-0 text-[2rem] font-bold text-[var(--accent)] font-mono leading-none tracking-tight select-none"
        >
          {isUntimed ? 0 : timeDuration}
        </div>

        {/* Pre-Test: Sub-header with fixed-place PB Pace (always visible) and Focus badge */}
        <div
          id="subHeader"
          className={`${focusMode ? "" : "fade-on-typing"} w-full flex items-center justify-center text-sm font-mono text-[var(--sub)]`}
        >
          <div className="relative flex items-center justify-center">
            {/* Focus status badge: positioned to the left without shifting PB pace */}
            <button
              type="button"
              tabIndex={-1}
              onClick={onToggleFocusMode}
              className={`absolute right-full mr-6 flex items-center gap-1.5 text-[var(--accent)] font-semibold whitespace-nowrap transition-opacity duration-150 cursor-pointer ${
                focusMode ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
              title="Focus Mode: 1 mistake instant fail"
              aria-pressed={focusMode}
            >
              <span aria-hidden="true">🎯</span>
              <span>focus</span>
            </button>

            {/* PB Pace badge: always displayed in a fixed central position whether Focus is on or off */}
            <span className="text-[var(--accent)] flex items-center gap-1.5 font-semibold whitespace-nowrap px-3.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/5 shadow-sm">
              <span aria-hidden="true">⏱</span>
              <span>
                pb pace{" "}
                {pbWpm && pbWpm >= 1
                  ? `${pbWpm} wpm`
                  : isUntimed
                  ? "-- wpm"
                  : "0 wpm"}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Monkeytype Caps Lock Warning Banner (zero layout shift, outside overflow:hidden) */}
      <div className="w-full flex justify-center h-0 relative pointer-events-none z-[999]">
        <div
          id="capsWarning"
          ref={capsWarningRef}
          className="hidden pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[999] flex items-center gap-2.5 rounded-lg bg-[var(--accent)] px-8 py-3 text-base font-semibold text-[var(--bg)] shadow-lg transition-all duration-200 select-none"
        >
          <svg
            className="w-4 h-4 fill-current shrink-0"
            viewBox="0 0 448 512"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path d="M400 224h-24v-72C376 68.2 307.8 0 224 0S72 68.2 72 152v72H48c-26.5 0-48 21.5-48 48v192c0 26.5 21.5 48 48 48h352c26.5 0 48-21.5 48-48V272c0-26.5-21.5-48-48-48zm-104 0H152v-72c0-39.7 32.3-72 72-72s72 32.3 72 72v72z" />
          </svg>
          <span>Caps Lock</span>
        </div>
      </div>

      {/* Monkeytype DOM #wordsWrapper (100% container width, 3-line locked height, native vertical scroll) */}
      <div
        id="wordsWrapper"
        ref={wrapperRef}
        className="w-full relative touch-manipulation overscroll-contain overflow-y-auto pr-1"
        tabIndex={-1}
      >
        <input
          type="text"
          id="wordsInput"
          ref={inputRef}
          inputMode="text"
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          tabIndex={0}
        />
        <div id="paceCaret" ref={paceCaretRef} style={{ display: "none" }} />
        <div id="caret" ref={caretRef} className="typing-caret">
          <div className="caret-indicator" />
        </div>
        <div id="words" ref={wordsRef} />
      </div>

      {/* Bottom hint: fades on typing without layout shift */}
      <div className="fade-on-typing mt-8 text-sm font-mono text-[var(--sub)] flex items-center justify-center">
        <button
          type="button"
          tabIndex={-1}
          onClick={onRestart}
          className="hover:text-[var(--text)] transition-colors cursor-pointer px-3.5 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/5 shadow-sm"
        >
          <span className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--sub)]/30 mr-1.5 text-xs font-mono">
            tab
          </span>
          - restart test
        </button>
      </div>

      {/* Dev-only frame latency counter */}
      <div ref={latencyRef} className="latency-counter" />
    </div>
  );
}
