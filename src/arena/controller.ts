/**
 * ArenaController — Imperative Monkeytype-grade typing engine controller.
 *
 * ZERO React re-renders on keystrokes.
 * - Handles DOM event listeners (hidden textarea, keydown / beforeinput / input)
 * - Updates character classes in active word via requestAnimationFrame
 * - Caret translate3d with 85ms glide + expand blink
 * - Deadline-based PB pace caret (12000 / pbWpm ms per char, linear easing)
 * - 3-line locked height with 125ms zero-flicker lineJump scroll
 * - Focus Mode 1-mistake instant failure detection
 * - Per-second history tracking for Monkeytype result chart
 * - Dev-only frame latency counter
 */

import { backspace, backspaceWord, createEngine, feedKey, feedSpace, isPassageComplete, isWordCompleteAndCorrect } from "../engine/engine.ts";
import type { EngineState, FocusModeFailure, HistoryEntry, TestResult } from "../engine/types.ts";
import { calcConsistency, calcRaw, calcWpm, countChars, keystrokeAccuracy } from "../engine/stats.ts";
import { syncCapsLock } from "../utils/capsLock.ts";
import { moveCaretMedium, stopCaret } from "./caret.ts";

export interface ArenaControllerOptions {
  words: string[];
  focusMode: boolean;
  pbWpm: number | null;
  timeDuration: number; // in seconds: 15, 30, 60, 120
  isUntimed?: boolean;
  timerEl?: HTMLElement | null;
  onStart?: () => void;
  onRestart?: () => void;
  onFocusFailure: (failure: FocusModeFailure) => void;
  onFinish: (result: TestResult) => void;
  onTick?: (timeLeft: number, currentWpm: number) => void;
}

interface PaceSettings {
  wpm: number;
  spcMs: number;
  correction: number;
  currentWordIndex: number;
  currentLetterIndex: number;
  wordsStatus: Record<number, boolean>;
  stepCount: number;
  startTimestamp: number;
}

export class ArenaController {
  private wrapperEl: HTMLElement;
  private inputEl: HTMLInputElement;
  private wordsEl: HTMLElement;
  private caretEl: HTMLElement;
  private paceCaretEl: HTMLElement;
  private latencyEl: HTMLElement | null;

  private options: ArenaControllerOptions;
  public state: EngineState;

  private wordEls: HTMLElement[] = [];
  // Monkeytype pace caret settings & timer
  private paceSettings: PaceSettings | null = null;
  private paceTimeoutId: number | null = null;

  // Caret layout cache state
  private isTyping = false;
  private charPosCache: Array<Array<{ x: number; y: number }>> = [];

  // 1-second live ticker
  private tickerIntervalId: number | null = null;
  private timeLeft: number;

  // Per-second history tracking
  private history: HistoryEntry[] = [];
  private burstHistory: number[] = [];
  private wordSecondsMap: Record<number, number[]> = {};
  private wordStartTimes: Record<number, number> = {};
  private wordWpm: number[] = [];
  private lastSecondTotalChars = 0;
  private lastSecondErrors = 0;
  private currentSecond = 0;

  // Line scrolling (3-line locked height with native smooth scrolling)
  private currentTargetScroll = 0;
  private lineHeight = 40; // calibrated on init
  private userHasManuallyScrolled = false;
  private isProgrammaticScrolling = false;
  private scrollEndTimeoutId: number | null = null;

  // Latency measurement
  private keydownTime = 0;

  // Mobile virtual keyboard & desktop zero-lag input coordination
  private lastKeyDownHandled = false;

  // Event handler bound references
  private handleKeyDownBound: (e: KeyboardEvent) => void;
  private handleBeforeInputBound: (e: InputEvent) => void;
  private handleInputBound: (e: Event) => void;
  private handleWindowResizeBound: () => void;
  private handleWrapperClickBound: () => void;
  private handleWindowFocusBound: () => void;
  private handleVisibilityChangeBound: () => void;
  private handleUserWheelOrTouchBound: () => void;
  private handleScrollBound: () => void;

  private destroyed = false;

  constructor(
    wrapperEl: HTMLElement,
    inputEl: HTMLInputElement,
    wordsEl: HTMLElement,
    caretEl: HTMLElement,
    paceCaretEl: HTMLElement,
    latencyEl: HTMLElement | null,
    options: ArenaControllerOptions,
  ) {
    this.wrapperEl = wrapperEl;
    this.inputEl = inputEl;
    this.wordsEl = wordsEl;
    this.caretEl = caretEl;
    this.paceCaretEl = paceCaretEl;
    this.latencyEl = latencyEl;
    this.options = options;

    this.timeLeft = options.isUntimed ? 0 : options.timeDuration;
    this.state = createEngine(options.words);

    this.handleKeyDownBound = this.handleKeyDown.bind(this);
    this.handleBeforeInputBound = this.handleBeforeInput.bind(this);
    this.handleInputBound = this.handleInput.bind(this);
    this.handleWindowResizeBound = this.handleWindowResize.bind(this);
    this.handleWrapperClickBound = () => this.focusInput();
    this.handleWindowFocusBound = () => this.focusInput();
    this.handleVisibilityChangeBound = () => {
      if (document.visibilityState === "visible") {
        this.focusInput();
      }
    };
    this.handleUserWheelOrTouchBound = () => {
      this.isProgrammaticScrolling = false;
      this.userHasManuallyScrolled = true;
      if (this.scrollEndTimeoutId !== null) {
        window.clearTimeout(this.scrollEndTimeoutId);
        this.scrollEndTimeoutId = null;
      }
    };
    this.handleScrollBound = () => {
      if (!this.isProgrammaticScrolling) {
        this.userHasManuallyScrolled = true;
      }
    };

    this.initDOM();
    this.bindEvents();
    this.isTyping = false;
    this.caretEl.classList.remove("is-typing");
  }

  public focusInput(): void {
    if (!this.destroyed && this.inputEl) {
      this.inputEl.focus({ preventScroll: true });
    }
  }

  /* ───────────────────────── DOM Initialisation ───────────────────────── */

  private initDOM(): void {
    // Build word and letter spans once
    const fragment = document.createDocumentFragment();
    this.wordEls = [];

    for (let w = 0; w < this.state.words.length; w++) {
      const wordSlot = this.state.words[w];
      const wordDiv = document.createElement("div");
      wordDiv.className = "word";
      wordDiv.dataset.wordindex = String(w);

      for (let c = 0; c < wordSlot.length; c++) {
        const letterEl = document.createElement("letter");
        letterEl.textContent = wordSlot[c].expected;
        wordDiv.appendChild(letterEl);
      }

      fragment.appendChild(wordDiv);
      if (w < this.state.words.length - 1) {
        fragment.appendChild(document.createTextNode(" "));
      }
      this.wordEls.push(wordDiv);
    }

    this.wordsEl.innerHTML = "";
    this.wordsEl.appendChild(fragment);

    // Measure line height from first word
    requestAnimationFrame(() => {
      if (this.destroyed) return;
      if (this.wordEls.length > 0) {
        const firstWordTop = this.wordEls[0].offsetTop;
        const secondLineWord = this.wordEls.find((w) => w.offsetTop > firstWordTop);
        if (secondLineWord) {
          this.lineHeight = secondLineWord.offsetTop - firstWordTop;
        } else {
          const computed = window.getComputedStyle(this.wordsEl);
          const parsed = parseFloat(computed.lineHeight);
          this.lineHeight = !isNaN(parsed) && parsed > 0 ? parsed : this.wordEls[0].offsetHeight || 40;
        }
      }

      // Lock wrapper to strictly 3 lines
      this.wrapperEl.style.height = `${this.lineHeight * 3}px`;
      this.wrapperEl.style.scrollBehavior = "auto";
      this.wrapperEl.scrollTop = 0;
      this.wordsEl.style.transform = "";
      this.currentTargetScroll = 0;
      this.userHasManuallyScrolled = false;
      this.isProgrammaticScrolling = false;
      requestAnimationFrame(() => {
        if (this.wrapperEl) this.wrapperEl.style.scrollBehavior = "";
      });

      // Set initial timer text if element provided
      if (this.options.timerEl) {
        this.options.timerEl.textContent = String(this.timeLeft);
      }

      this.cacheCharPositions();
      this.updateCaretPosition(false);
      this.resetPaceCaret();
      this.focusInput();
    });
  }

  private cacheCharPositions(): void {
    this.charPosCache = [];
    const caretHeight = 36;

    for (let w = 0; w < this.wordEls.length; w++) {
      const wordEl = this.wordEls[w];
      const wordLeft = wordEl.offsetLeft;
      const wordTop = wordEl.offsetTop;
      const letterEls = wordEl.querySelectorAll("letter");
      const wordPositions: Array<{ x: number; y: number }> = [];

      for (let c = 0; c < letterEls.length; c++) {
        const letter = letterEls[c] as HTMLElement;
        wordPositions.push({
          x: Math.round((wordLeft + letter.offsetLeft) * 100) / 100,
          y: Math.round((wordTop + letter.offsetTop + (letter.offsetHeight - caretHeight) / 2) * 100) / 100,
        });
      }

      // Pre-cache end-of-word coordinate (after the last letter) so space glide interpolates smoothly
      if (letterEls.length > 0) {
        const lastLetter = letterEls[letterEls.length - 1] as HTMLElement;
        wordPositions.push({
          x: Math.round((wordLeft + lastLetter.offsetLeft + lastLetter.offsetWidth) * 100) / 100,
          y: Math.round((wordTop + lastLetter.offsetTop + (lastLetter.offsetHeight - caretHeight) / 2) * 100) / 100,
        });
      } else {
        wordPositions.push({
          x: Math.round(wordLeft * 100) / 100,
          y: Math.round((wordTop + (wordEl.offsetHeight - caretHeight) / 2) * 100) / 100,
        });
      }

      this.charPosCache.push(wordPositions);
    }
  }

  private bindEvents(): void {
    this.inputEl.addEventListener("keydown", this.handleKeyDownBound);
    this.inputEl.addEventListener("beforeinput", this.handleBeforeInputBound as EventListener);
    this.inputEl.addEventListener("input", this.handleInputBound);
    this.wrapperEl.addEventListener("pointerdown", this.handleWrapperClickBound);
    this.wrapperEl.addEventListener("click", this.handleWrapperClickBound);
    this.wrapperEl.addEventListener("wheel", this.handleUserWheelOrTouchBound, { passive: true });
    this.wrapperEl.addEventListener("touchmove", this.handleUserWheelOrTouchBound, { passive: true });
    this.wrapperEl.addEventListener("scroll", this.handleScrollBound, { passive: true });
    window.addEventListener("resize", this.handleWindowResizeBound);
    window.addEventListener("focus", this.handleWindowFocusBound);
    document.addEventListener("visibilitychange", this.handleVisibilityChangeBound);
  }

  /* ───────────────────────── Event Handlers ───────────────────────── */

  private handleKeyDown(e: KeyboardEvent): void {
    if (this.destroyed || this.state.finished) return;

    syncCapsLock(e);

    // Restart shortcut: Tab is intercepted globally or triggers onRestart
    if (e.key === "Tab") {
      e.preventDefault();
      this.options.onRestart?.();
      return;
    }

    // Ignore standalone modifier keys
    if (["Shift", "Control", "Alt", "Meta", "CapsLock", "Escape"].includes(e.key)) {
      return;
    }

    this.keydownTime = performance.now();

    // Start test and timer on first keystroke
    this.ensureTestStarted();

    const now = performance.now();

    if (e.key === "Backspace") {
      e.preventDefault();
      this.lastKeyDownHandled = true;
      const prevWordIndex = this.state.wordIndex;
      if (e.ctrlKey || e.altKey || e.metaKey) {
        backspaceWord(this.state);
      } else {
        backspace(this.state);
      }
      this.updateWordDOM(prevWordIndex);
      if (this.state.wordIndex !== prevWordIndex) {
        this.updateWordDOM(this.state.wordIndex);
      }
      this.scheduleDOMUpdate();
      return;
    }

    if (e.key === " " || e.key === "Spacebar" || e.code === "Space") {
      e.preventDefault();
      this.lastKeyDownHandled = true;
      this.processSpace(now);
      return;
    }

    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      this.lastKeyDownHandled = true;
      this.processChar(e.key, now);
      return;
    }

    // Mobile soft keyboard (Android/Gboard) sends "Unidentified" or keyCode 229:
    // Allow beforeinput / input to capture the character
    this.lastKeyDownHandled = false;
  }

  private ensureTestStarted(): void {
    if (this.state.startTime === null) {
      this.handleTypingActivity();
      this.options.onStart?.();
      this.startTicker();
      this.startPaceCaret();
    } else {
      this.handleTypingActivity();
    }
    // Toggle typing-active class on root container to fade UI in place
    document.getElementById("appRoot")?.classList.add("typing-active");
  }

  private processSpace(now: number): void {
    if (this.destroyed || this.state.finished) return;

    // In Focus Mode: space on empty word (charIndex === 0) triggers immediate failure
    if (this.options.focusMode && this.state.charIndex === 0) {
      feedSpace(this.state, now, true);
      if (this.state.focusFailure) {
        this.triggerFocusFailure(this.state.focusFailure);
        return;
      }
    }

    // In normal mode: ignore space if no characters typed yet in this word
    if (!this.options.focusMode && this.state.charIndex === 0) {
      return;
    }

    const activeWordIdx = this.state.wordIndex;
    this.recordWordActivity(activeWordIdx, now);
    const wordSlots = this.state.words[activeWordIdx];
    const isCorrectBefore = isWordCompleteAndCorrect(wordSlots);
    const wordLength = wordSlots.length;

    const finished = feedSpace(this.state, now, this.options.focusMode);

    if (this.state.focusFailure) {
      this.triggerFocusFailure(this.state.focusFailure);
      return;
    }

    // Monkeytype PB Pace Caret: notify handlePaceSpace!
    this.handlePaceSpace(activeWordIdx, isCorrectBefore, wordLength);
    const started = this.wordStartTimes[activeWordIdx] ?? now;
    const durationSeconds = Math.max((now - started) / 1000, 0.001);
    this.wordWpm[activeWordIdx] = Math.round(((wordLength + 1) * 60) / 5 / durationSeconds);

    this.scheduleDOMUpdate();

    if (finished) {
      this.finishTest();
    }
  }

  private processChar(typed: string, now: number): void {
    if (this.destroyed || this.state.finished) return;

    // Track pre-key error count for per-second history
    const prevIncorrect = this.state.incorrectKeypresses;

    feedKey(this.state, typed, now, this.options.focusMode);
    this.recordWordActivity(this.state.wordIndex, now);

    // Track errors for this second
    if (this.state.incorrectKeypresses > prevIncorrect) {
      this.lastSecondErrors++;
    }

    if (this.state.focusFailure) {
      this.triggerFocusFailure(this.state.focusFailure);
      return;
    }

    this.scheduleDOMUpdate();

    // In untimed / lesson mode: complete when the very last character of the passage is typed
    if (this.options.isUntimed && isPassageComplete(this.state)) {
      const activeWordIdx = this.state.wordIndex;
      const wordSlots = this.state.words[activeWordIdx];
      const isCorrect = isWordCompleteAndCorrect(wordSlots);
      const wordLength = wordSlots.length;
      this.handlePaceSpace(activeWordIdx, isCorrect, wordLength);
      const started = this.wordStartTimes[activeWordIdx] ?? now;
      const durationSeconds = Math.max((now - started) / 1000, 0.001);
      this.wordWpm[activeWordIdx] = Math.round(((wordLength + 1) * 60) / 5 / durationSeconds);

      this.finishTest();
    }
  }

  private handleBeforeInput(e: InputEvent): void {
    if (this.destroyed || this.state.finished) return;

    if (this.lastKeyDownHandled) {
      this.lastKeyDownHandled = false;
      return;
    }

    const now = performance.now();
    this.ensureTestStarted();

    if (e.inputType === "deleteContentBackward") {
      e.preventDefault();
      const prevWordIndex = this.state.wordIndex;
      backspace(this.state);
      this.updateWordDOM(prevWordIndex);
      if (this.state.wordIndex !== prevWordIndex) {
        this.updateWordDOM(this.state.wordIndex);
      }
      this.scheduleDOMUpdate();
      return;
    }

    if (e.inputType === "deleteWordBackward") {
      e.preventDefault();
      const prevWordIndex = this.state.wordIndex;
      backspaceWord(this.state);
      this.updateWordDOM(prevWordIndex);
      if (this.state.wordIndex !== prevWordIndex) {
        this.updateWordDOM(this.state.wordIndex);
      }
      this.scheduleDOMUpdate();
      return;
    }

    if (e.data) {
      e.preventDefault();
      for (const char of e.data) {
        if (char === " ") {
          this.processSpace(now);
        } else if (char.length === 1) {
          this.processChar(char, now);
        }
      }
    }
  }

  private handleInput(e: Event): void {
    if (this.destroyed || this.state.finished) {
      this.inputEl.value = "";
      return;
    }

    if (this.lastKeyDownHandled) {
      this.lastKeyDownHandled = false;
      this.inputEl.value = "";
      e.stopPropagation();
      return;
    }

    // Fallback if beforeinput was not supported or not cancelled
    const val = this.inputEl.value;
    this.inputEl.value = "";
    e.stopPropagation();

    if (val.length > 0) {
      const now = performance.now();
      this.ensureTestStarted();

      for (const char of val) {
        if (char === " ") {
          this.processSpace(now);
        } else if (char.length === 1) {
          this.processChar(char, now);
        }
      }
    }
  }

  private handleWindowResize(): void {
    if (this.wordEls.length > 0) {
      const firstWordTop = this.wordEls[0].offsetTop;
      const secondLineWord = this.wordEls.find((w) => w.offsetTop > firstWordTop);
      if (secondLineWord) {
        this.lineHeight = secondLineWord.offsetTop - firstWordTop;
        this.wrapperEl.style.height = `${this.lineHeight * 3}px`;
      }
    }
    this.cacheCharPositions();
    this.currentTargetScroll = -1;
    this.checkLineScroll(false);
    this.updatePaceCaretPosition(false);
    this.updateCaretPosition(false);
  }

  /* ───────────────────────── Keystroke DOM & Caret Update ───────────────────────── */

  private scheduleDOMUpdate(): void {
    if (this.destroyed) return;

    this.updateWordDOM(this.state.wordIndex);
    if (this.state.wordIndex > 0) {
      this.updateWordDOM(this.state.wordIndex - 1);
    }
    // Re-cache layout positions whenever words have extra letters so line-shift is accounted for
    if (this.state.extraChars > 0) {
      this.cacheCharPositions();
    }
    this.updateCaretPosition(true);
    this.checkLineScroll();

    // Dev-only frame latency counter measured to the next rendered frame
    if (this.latencyEl && this.keydownTime > 0) {
      requestAnimationFrame(() => {
        if (this.destroyed || !this.latencyEl) return;
        const latency = performance.now() - this.keydownTime;
        this.latencyEl.textContent = `${latency.toFixed(1)} ms`;
      });
    }
  }

  /** Mutates a specific word's DOM: letter classes, extra characters, and word-level error underline */
  private updateWordDOM(wIdx: number): void {
    if (wIdx < 0 || wIdx >= this.wordEls.length) return;

    const wordEl = this.wordEls[wIdx];
    const slots = this.state.words[wIdx];
    const letterEls = wordEl.querySelectorAll("letter");

    // Update existing slots
    for (let c = 0; c < slots.length; c++) {
      const slot = slots[c];
      if (c < letterEls.length) {
        const letEl = letterEls[c] as HTMLElement;
        const currentClass = letEl.className;
        let newClass = "";
        if (slot.status === "correct") newClass = "correct";
        else if (slot.status === "incorrect") newClass = "incorrect";
        else if (slot.status === "extra") newClass = "extra";

        if (currentClass !== newClass) {
          letEl.className = newClass;
        }
      } else {
        // Extra characters appended
        const extraEl = document.createElement("letter");
        extraEl.className = "extra";
        extraEl.textContent = slot.typed || "";
        wordEl.appendChild(extraEl);
      }
    }

    // Remove any extra DOM nodes that were backspaced out
    while (wordEl.children.length > slots.length) {
      wordEl.removeChild(wordEl.lastChild!);
    }

    // Word-level error underline:
    // Applied ONLY after the word is completed (wIdx < this.state.wordIndex or test finished)
    const isCompleted = wIdx < this.state.wordIndex || this.state.finished;
    if (isCompleted) {
      const hasError = !isWordCompleteAndCorrect(slots);
      if (hasError) {
        wordEl.classList.add("error");
      } else {
        wordEl.classList.remove("error");
      }
    } else {
      // While typing the active word, the word is not completed yet -> no word underline
      wordEl.classList.remove("error");
    }
  }

  /* ───────────────────────── Caret Physics ───────────────────────── */

  private updateCaretPosition(smooth: boolean): void {
    const wIdx = this.state.wordIndex;
    if (wIdx >= this.wordEls.length) return;

    const wordEl = this.wordEls[wIdx];
    const letterEls = wordEl.querySelectorAll("letter");
    const cIdx = this.state.charIndex;

    // Detect if layout shifted (e.g. from extra letters in previous words) and resync cache
    if (
      this.charPosCache[wIdx] &&
      this.charPosCache[wIdx][0] &&
      Math.abs(wordEl.offsetLeft - this.charPosCache[wIdx][0].x) > 1
    ) {
      this.cacheCharPositions();
    }

    let targetCharacter: HTMLElement;
    let isEndOfChar = false;
    let cached: { x: number; y: number } | undefined;

    if (cIdx < letterEls.length) {
      targetCharacter = letterEls[cIdx] as HTMLElement;
      isEndOfChar = false;
      if (this.charPosCache[wIdx] && this.charPosCache[wIdx][cIdx]) {
        cached = this.charPosCache[wIdx][cIdx];
      }
    } else if (letterEls.length > 0) {
      targetCharacter = letterEls[letterEls.length - 1] as HTMLElement;
      isEndOfChar = true;
    } else {
      targetCharacter = wordEl;
      isEndOfChar = false;
    }

    moveCaretMedium(
      this.caretEl,
      this.wrapperEl,
      targetCharacter,
      isEndOfChar,
      smooth,
      0,
      false,
      cached,
    );

    if (smooth) {
      this.handleTypingActivity();
    }
  }

  private handleTypingActivity(): void {
    if (!this.isTyping) {
      this.isTyping = true;
      this.caretEl.classList.add("is-typing");
    }
  }

  /* ───────────────────── 3-Line Smooth Scroll ───────────────────── */

  private checkLineScroll(smooth: boolean = true): void {
    if (this.state.wordIndex >= this.wordEls.length) return;

    const currentWordEl = this.wordEls[this.state.wordIndex];
    if (!currentWordEl) return;

    // Word top offset relative to #words container
    const wordTop = currentWordEl.offsetTop;
    const currentScroll = this.wrapperEl.scrollTop;

    // Lock typing on middle line (Line 2):
    // Line 1: 0..lineHeight -> targetScroll = 0
    // Line 2: lineHeight..2*lineHeight -> targetScroll = 0
    // Line 3: 2*lineHeight..3*lineHeight -> targetScroll = lineHeight
    // Line N: (N-1)*lineHeight..N*lineHeight -> targetScroll = (N-2)*lineHeight
    const targetScroll = Math.max(0, wordTop - this.lineHeight);

    const viewportHeight = this.wrapperEl.clientHeight || (this.lineHeight * 3);
    const isOutOfView =
      wordTop < currentScroll || wordTop + this.lineHeight > currentScroll + viewportHeight;

    const isTargetDifferent = targetScroll !== this.currentTargetScroll;
    const isUserScrolledAway =
      (this.userHasManuallyScrolled || isOutOfView) &&
      Math.abs(currentScroll - targetScroll) >= 4;

    if (isTargetDifferent || isUserScrolledAway) {
      this.userHasManuallyScrolled = false;
      this.currentTargetScroll = targetScroll;
      this.scrollToTarget(targetScroll, smooth);
    }
  }

  private scrollToTarget(targetScroll: number, smooth: boolean = true): void {
    if (!this.wrapperEl) return;
    if (smooth) {
      this.isProgrammaticScrolling = true;
      if (this.scrollEndTimeoutId !== null) {
        window.clearTimeout(this.scrollEndTimeoutId);
      }
      this.scrollEndTimeoutId = window.setTimeout(() => {
        this.isProgrammaticScrolling = false;
      }, 350);

      this.wrapperEl.scrollTo({ top: targetScroll, behavior: "smooth" });
    } else {
      this.isProgrammaticScrolling = true;
      const prevBehavior = this.wrapperEl.style.scrollBehavior;
      this.wrapperEl.style.scrollBehavior = "auto";
      this.wrapperEl.scrollTop = targetScroll;
      requestAnimationFrame(() => {
        if (this.wrapperEl) this.wrapperEl.style.scrollBehavior = prevBehavior;
        this.isProgrammaticScrolling = false;
      });
    }
  }

  /* ─────────────────────── PB Pace Caret (Monkeytype Engine) ─────────────────────── */

  private resetPaceCaret(): void {
    this.stopPaceCaret();

    const pbWpm = this.options.pbWpm;
    if (pbWpm && pbWpm >= 1) {
      const spcMs = 12000 / pbWpm;
      this.paceSettings = {
        wpm: pbWpm,
        spcMs,
        correction: 0,
        currentWordIndex: 0,
        currentLetterIndex: 0,
        wordsStatus: {},
        stepCount: 0,
        startTimestamp: 0,
      };
      this.paceCaretEl.style.display = "block";
      this.updatePaceCaretPosition(false);
    } else {
      this.paceSettings = null;
      this.paceCaretEl.style.display = "none";
    }
  }

  private startPaceCaret(): void {
    if (!this.paceSettings || this.destroyed || this.state.finished) return;

    this.paceSettings.startTimestamp = performance.now();
    this.paceSettings.stepCount = 0;
    this.schedulePaceStep();
  }

  private schedulePaceStep(): void {
    if (this.destroyed || this.state.finished || !this.paceSettings) return;

    const { spcMs, startTimestamp } = this.paceSettings;
    const nextStep = this.paceSettings.stepCount + 1;
    const expectedStepEnd = nextStep * spcMs;
    const absoluteStepEnd = startTimestamp + expectedStepEnd;
    const now = performance.now();
    const duration = Math.max(0, absoluteStepEnd - now);

    this.paceTimeoutId = window.setTimeout(() => {
      if (this.destroyed || this.state.finished || !this.paceSettings) return;

      this.paceSettings.stepCount++;
      this.incrementPaceLetterIndex();
      this.updatePaceCaretPosition(true, duration);
      this.schedulePaceStep();
    }, duration);
  }

  private stopPaceCaret(): void {
    if (this.paceTimeoutId !== null) {
      window.clearTimeout(this.paceTimeoutId);
      this.paceTimeoutId = null;
    }
  }

  private incrementPaceLetterIndex(): void {
    if (!this.paceSettings) return;
    if (this.paceSettings.currentWordIndex >= this.wordEls.length) return;

    const currentWordSlots = this.state.words[this.paceSettings.currentWordIndex];
    const currentWordLen = currentWordSlots ? currentWordSlots.length : 0;

    if (this.paceSettings.currentLetterIndex >= currentWordLen) {
      this.paceSettings.currentLetterIndex = -1;
      this.paceSettings.currentWordIndex++;
    }
    this.paceSettings.currentLetterIndex++;

    // Monkeytype correction flow
    if (this.paceSettings.correction > 0) {
      while (this.paceSettings.correction > 0) {
        if (this.paceSettings.currentWordIndex >= this.wordEls.length) break;
        const slots = this.state.words[this.paceSettings.currentWordIndex];
        const wordLen = slots ? slots.length : 0;
        this.paceSettings.currentLetterIndex++;
        if (this.paceSettings.currentLetterIndex >= wordLen + 1) {
          this.paceSettings.currentLetterIndex = 0;
          this.paceSettings.currentWordIndex++;
        }
        this.paceSettings.correction--;
      }
    } else if (this.paceSettings.correction < 0) {
      while (this.paceSettings.correction < 0) {
        this.paceSettings.currentLetterIndex--;
        if (this.paceSettings.currentLetterIndex < 0) {
          if (this.paceSettings.currentWordIndex > 0) {
            this.paceSettings.currentWordIndex--;
            const slots = this.state.words[this.paceSettings.currentWordIndex];
            const prevWordLen = slots ? slots.length : 0;
            this.paceSettings.currentLetterIndex = prevWordLen;
          } else {
            this.paceSettings.currentLetterIndex = 0;
            break;
          }
        }
        this.paceSettings.correction++;
      }
    }
  }

  public handlePaceSpace(wordIndex: number, correct: boolean, wordLength: number): void {
    if (!this.paceSettings) return;

    if (correct) {
      if (this.paceSettings.wordsStatus[wordIndex]) {
        this.paceSettings.wordsStatus[wordIndex] = false;
        this.paceSettings.correction -= wordLength;
        this.applyPaceCorrection();
      }
    } else {
      if (!this.paceSettings.wordsStatus[wordIndex]) {
        this.paceSettings.wordsStatus[wordIndex] = true;
        this.paceSettings.correction += wordLength;
        this.applyPaceCorrection();
      }
    }
  }

  private applyPaceCorrection(): void {
    if (!this.paceSettings) return;

    if (this.paceSettings.correction > 0) {
      while (this.paceSettings.correction > 0) {
        if (this.paceSettings.currentWordIndex >= this.wordEls.length) break;
        const slots = this.state.words[this.paceSettings.currentWordIndex];
        const wordLen = slots ? slots.length : 0;
        this.paceSettings.currentLetterIndex++;
        if (this.paceSettings.currentLetterIndex >= wordLen + 1) {
          this.paceSettings.currentLetterIndex = 0;
          this.paceSettings.currentWordIndex++;
        }
        this.paceSettings.correction--;
      }
      this.updatePaceCaretPosition(true, 85);
    } else if (this.paceSettings.correction < 0) {
      while (this.paceSettings.correction < 0) {
        this.paceSettings.currentLetterIndex--;
        if (this.paceSettings.currentLetterIndex < 0) {
          if (this.paceSettings.currentWordIndex > 0) {
            this.paceSettings.currentWordIndex--;
            const slots = this.state.words[this.paceSettings.currentWordIndex];
            const prevWordLen = slots ? slots.length : 0;
            this.paceSettings.currentLetterIndex = prevWordLen;
          } else {
            this.paceSettings.currentLetterIndex = 0;
            break;
          }
        }
        this.paceSettings.correction++;
      }
      this.updatePaceCaretPosition(true, 85);
    }
  }

  private getPaceCaretPosition(
    wordIndex: number,
    letterIndex: number,
  ): { x: number; y: number } | null {
    if (this.wordEls.length === 0) return null;

    const caretHeight = this.paceCaretEl.offsetHeight || 36;

    if (wordIndex >= this.wordEls.length) {
      const lastWord = this.wordEls[this.wordEls.length - 1];
      const letterEls = lastWord.querySelectorAll("letter");
      const targetChar = letterEls.length > 0 ? (letterEls[letterEls.length - 1] as HTMLElement) : lastWord;
      return {
        x: Math.round((lastWord.offsetLeft + targetChar.offsetLeft + targetChar.offsetWidth) * 100) / 100,
        y: Math.round((lastWord.offsetTop + targetChar.offsetTop + (targetChar.offsetHeight - caretHeight) / 2) * 100) / 100,
      };
    }

    const wordEl = this.wordEls[wordIndex];
    if (!wordEl) return null;

    const letterEls = wordEl.querySelectorAll("letter");
    const wordLeft = wordEl.offsetLeft;
    const wordTop = wordEl.offsetTop;

    let x: number;
    let y: number;

    if (letterIndex < letterEls.length) {
      const targetChar = letterEls[letterIndex] as HTMLElement;
      x = wordLeft + targetChar.offsetLeft;
      y = wordTop + targetChar.offsetTop + (targetChar.offsetHeight - caretHeight) / 2;
    } else if (letterEls.length > 0) {
      const lastChar = letterEls[letterEls.length - 1] as HTMLElement;
      x = wordLeft + lastChar.offsetLeft + lastChar.offsetWidth;
      y = wordTop + lastChar.offsetTop + (lastChar.offsetHeight - caretHeight) / 2;
    } else {
      x = wordLeft;
      y = wordTop + (wordEl.offsetHeight - caretHeight) / 2;
    }

    return {
      x: Math.round(x * 100) / 100,
      y: Math.round(y * 100) / 100,
    };
  }

  private updatePaceCaretPosition(animate: boolean = true, duration?: number): void {
    if (!this.paceSettings || this.destroyed) return;
    if (this.paceSettings.currentWordIndex >= this.wordEls.length) {
      this.paceCaretEl.style.display = "none";
      return;
    }

    const pos = this.getPaceCaretPosition(
      this.paceSettings.currentWordIndex,
      this.paceSettings.currentLetterIndex,
    );
    if (!pos) return;

    if (!animate || duration === 0) {
      this.paceCaretEl.style.transition = "none";
      this.paceCaretEl.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      void this.paceCaretEl.offsetHeight; // flush layout
      this.paceCaretEl.dataset.prevY = String(pos.y);
      requestAnimationFrame(() => {
        if (this.paceCaretEl) this.paceCaretEl.style.transition = "";
      });
    } else {
      const prevPaceYStr = this.paceCaretEl.dataset.prevY;
      const prevPaceY = prevPaceYStr !== undefined && prevPaceYStr !== "" ? parseFloat(prevPaceYStr) : pos.y;
      const isWrap = Math.abs(pos.y - prevPaceY) >= 8;
      this.paceCaretEl.dataset.prevY = String(pos.y);

      if (isWrap) {
        this.paceCaretEl.style.transition = "transform 50ms linear";
      } else {
        const dur = duration ?? (this.paceSettings.spcMs || 160);
        this.paceCaretEl.style.transition = `transform ${dur}ms linear`;
      }
      this.paceCaretEl.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
    }
  }

  /* ──────────────────────── Live 1s Ticker ──────────────────────── */

  private startTicker(): void {
    if (this.tickerIntervalId !== null) return;

    this.lastSecondTotalChars = this.state.totalChars;
    this.lastSecondErrors = 0;
    this.currentSecond = 0;

    this.tickerIntervalId = window.setInterval(() => {
      if (this.destroyed || this.state.finished) {
        this.stopTicker();
        return;
      }

      this.currentSecond++;
      if (this.options.isUntimed) {
        if (this.options.timerEl) {
          this.options.timerEl.textContent = String(this.currentSecond);
        }
      } else {
        this.timeLeft = Math.max(0, this.timeLeft - 1);
        if (this.options.timerEl) {
          this.options.timerEl.textContent = String(this.timeLeft);
        }
      }

      // Record per-second history snapshot
      const liveWpm = Math.round(((this.state.correctChars + this.state.wordIndex) / 5) * (60 / this.currentSecond));

      // Raw history is cumulative; burst remains a separate chart series.
      const rawCharsThisSecond = this.state.totalChars - this.lastSecondTotalChars;
      const rawBurst = Math.round((rawCharsThisSecond / 5) * 60);
      const cumulativeRawChars = this.state.totalChars + this.state.wordIndex;
      this.history.push({
        second: this.currentSecond,
        wpm: liveWpm,
        raw: Math.round((cumulativeRawChars / 5) * (60 / this.currentSecond)),
        burst: rawBurst,
        errors: this.lastSecondErrors,
      });
      this.burstHistory.push(rawBurst);

      // Reset per-second counters
      this.lastSecondTotalChars = this.state.totalChars;
      this.lastSecondErrors = 0;

      this.options.onTick?.(this.options.isUntimed ? this.currentSecond : this.timeLeft, liveWpm);

      if (!this.options.isUntimed && this.timeLeft <= 0) {
        this.finishTest();
      }
    }, 1000);
  }

  private stopTicker(): void {
    if (this.tickerIntervalId !== null) {
      window.clearInterval(this.tickerIntervalId);
      this.tickerIntervalId = null;
    }
  }

  /* ───────────────────── Test End / Failure ───────────────────── */

  private triggerFocusFailure(failure: FocusModeFailure): void {
    this.stopTicker();
    this.stopPaceCaret();
    this.state.finished = true;
    this.isTyping = false;
    this.caretEl.classList.remove("is-typing");
    document.getElementById("appRoot")?.classList.remove("typing-active");
    this.options.onFocusFailure(failure);
  }

  private finishTest(): void {
    this.stopTicker();
    this.stopPaceCaret();
    this.state.finished = true;
    this.isTyping = false;
    this.caretEl.classList.remove("is-typing");
    document.getElementById("appRoot")?.classList.remove("typing-active");

    // If final word when test ended was partially typed or had errors, finalize it
    if (this.state.wordIndex < this.state.words.length) {
      if (this.state.charIndex > 0) {
        // Finalize inputWords for the active word
        this.state.inputWords[this.state.wordIndex] = this.buildInputWordFromSlots(this.state.wordIndex);
      }
      // Update the DOM for the final word
      this.updateWordDOM(this.state.wordIndex);
    }

    const elapsed = this.state.startTime ? performance.now() - this.state.startTime : 1000;
    const elapsedSeconds = elapsed / 1000;

    // Monkeytype countChars
    const cc = countChars(
      this.state.words,
      this.state.inputWords,
      this.options.words,
      this.state.wordIndex,
    );

    // Monkeytype WPM & Raw
    const finalWpm = calcWpm(cc.correctWordChars, cc.correctSpaces, elapsedSeconds);
    const finalRaw = calcRaw(cc.allCorrectChars, cc.spaces, cc.incorrectChars, cc.extraChars, elapsedSeconds);

    // Monkeytype keystroke accuracy
    const finalAccuracy = keystrokeAccuracy(
      this.state.correctKeypresses,
      this.state.incorrectKeypresses,
    );

    // Monkeytype consistency from per-second raw values
    const rawPerSecond = this.history.map((h) => h.raw);
    const finalConsistency = calcConsistency(rawPerSecond);

    const result: TestResult = {
      wpm: finalWpm,
      rawWpm: finalRaw,
      accuracy: finalAccuracy,
      consistency: finalConsistency,
      elapsedSeconds: Math.round(elapsedSeconds),
      charCounts: cc,
      history: this.history,
      state: this.state,
      targetWords: this.options.words,
      inputWords: this.state.inputWords,
      chartData: { burst: this.burstHistory },
      wordSecondsMap: this.wordSecondsMap,
      wordWpm: this.wordWpm,
    };

    this.options.onFinish(result);
  }

  private recordWordActivity(wordIndex: number, now: number): void {
    if (this.wordStartTimes[wordIndex] === undefined) {
      this.wordStartTimes[wordIndex] = now;
    }
    const second = Math.max(
      1,
      Math.ceil((now - (this.state.startTime ?? now)) / 1000),
    );
    const words = this.wordSecondsMap[second] ?? [];
    if (!words.includes(wordIndex)) words.push(wordIndex);
    this.wordSecondsMap[second] = words;
  }

  /** Build typed string for a word index from current slots. */
  private buildInputWordFromSlots(wIdx: number): string {
    const word = this.state.words[wIdx];
    let s = "";
    for (let i = 0; i < this.state.charIndex; i++) {
      if (i < word.length && word[i].typed) {
        s += word[i].typed;
      }
    }
    return s;
  }

  /* ───────────────────────── Teardown ───────────────────────── */

  public destroy(): void {
    this.destroyed = true;
    this.stopTicker();
    this.stopPaceCaret();
    stopCaret(this.caretEl);
    this.isTyping = false;
    if (this.caretEl) {
      this.caretEl.classList.remove("is-typing");
    }
    document.getElementById("appRoot")?.classList.remove("typing-active");
    this.inputEl.removeEventListener("keydown", this.handleKeyDownBound);
    this.inputEl.removeEventListener("beforeinput", this.handleBeforeInputBound as EventListener);
    this.inputEl.removeEventListener("input", this.handleInputBound);
    this.wrapperEl.removeEventListener("pointerdown", this.handleWrapperClickBound);
    this.wrapperEl.removeEventListener("click", this.handleWrapperClickBound);
    this.wrapperEl.removeEventListener("wheel", this.handleUserWheelOrTouchBound);
    this.wrapperEl.removeEventListener("touchmove", this.handleUserWheelOrTouchBound);
    this.wrapperEl.removeEventListener("scroll", this.handleScrollBound);
    if (this.scrollEndTimeoutId !== null) {
      window.clearTimeout(this.scrollEndTimeoutId);
      this.scrollEndTimeoutId = null;
    }
    window.removeEventListener("resize", this.handleWindowResizeBound);
    window.removeEventListener("focus", this.handleWindowFocusBound);
    document.removeEventListener("visibilitychange", this.handleVisibilityChangeBound);
  }
}
