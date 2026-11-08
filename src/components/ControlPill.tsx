import { TIME_MODES, type TimeMode } from "../constants/modes.ts";
import type { ThemeName } from "../constants/theme.ts";
import { handleSpotlightMove } from "../utils/spotlight.ts";
import { LANGUAGE_LIST } from "../wordlists.ts";

interface ControlPillProps {
  currentTheme: ThemeName;
  onOpenThemeModal: () => void;
  currentLanguage: string;
  onOpenLanguageModal: () => void;
  focusMode: boolean;
  onToggleFocusMode: () => void;
  punctuation: boolean;
  onTogglePunctuation: () => void;
  numbers: boolean;
  onToggleNumbers: () => void;
  timeDuration: TimeMode;
  onSelectTime: (time: TimeMode) => void;
  onOpenCustomTimeModal: () => void;
}

export function ControlPill({
  currentTheme,
  onOpenThemeModal,
  currentLanguage,
  onOpenLanguageModal,
  focusMode,
  onToggleFocusMode,
  punctuation,
  onTogglePunctuation,
  numbers,
  onToggleNumbers,
  timeDuration,
  onSelectTime,
  onOpenCustomTimeModal,
}: ControlPillProps) {
  const isCustomTime = !TIME_MODES.some((t) => t === timeDuration);
  const languageLabel =
    LANGUAGE_LIST.find((l) => l.id === currentLanguage)?.label || currentLanguage;

  return (
    <div className="flex flex-col items-stretch select-none fade-on-typing w-fit max-w-full mx-auto px-2">
      {/* Row 1: 3 separate pill buttons with margin and gap between them (Theme & Language: constant border, Focus: rotating border) */}
      <div className="flex flex-wrap sm:flex-nowrap justify-center sm:pl-16 items-center gap-2 sm:gap-4 w-full max-w-full px-2 mt-1 mb-3.5">
        {/* Theme button (constant border) */}
        <button
          type="button"
          tabIndex={-1}
          onClick={onOpenThemeModal}
          onPointerEnter={handleSpotlightMove}
          onPointerMove={handleSpotlightMove}
          onPointerDown={handleSpotlightMove}
          className="btn btn-constant w-full sm:w-auto sm:flex-1 px-4 sm:px-5 py-2 sm:py-2.5 text-sm sm:text-base font-medium min-h-[44px] touch-manipulation"
          title="Select theme"
          aria-label={`Select theme, current theme is ${currentTheme.replace(/-/g, " ")}`}
        >
          <span>
            <span aria-hidden="true">🎨</span>
            <span className="truncate">{currentTheme.replace(/-/g, " ")}</span>
          </span>
          <div className="inner" aria-hidden="true" />
        </button>

        {/* Language button (constant border) */}
        <button
          type="button"
          tabIndex={-1}
          onClick={onOpenLanguageModal}
          onPointerEnter={handleSpotlightMove}
          onPointerMove={handleSpotlightMove}
          onPointerDown={handleSpotlightMove}
          className="btn btn-constant flex-1 px-4 sm:px-5 py-2 sm:py-2.5 text-sm sm:text-base font-medium min-h-[44px] touch-manipulation"
          title="Change language / wordlist"
          aria-label={`Change language, current language is ${languageLabel}`}
        >
          <span>
            <span aria-hidden="true">🌐</span>
            <span className="truncate">{languageLabel}</span>
          </span>
          <div className="inner" aria-hidden="true" />
        </button>

        {/* Focus Mode button (rotating border) */}
        <button
          type="button"
          tabIndex={-1}
          onClick={onToggleFocusMode}
          onPointerEnter={handleSpotlightMove}
          onPointerMove={handleSpotlightMove}
          onPointerDown={handleSpotlightMove}
          className={`btn btn-rotate flex-1 px-4 sm:px-5 py-2 sm:py-2.5 text-sm sm:text-base font-medium min-h-[44px] touch-manipulation ${
            focusMode ? "active font-semibold" : ""
          }`}
          title="Focus Mode: 1 mistake instant fail"
          aria-label={`Focus Mode: 1 mistake instant fail. Currently ${focusMode ? "active" : "inactive"}`}
          aria-pressed={focusMode}
        >
          <span>
            <span aria-hidden="true">🎯</span>
            <span>focus</span>
          </span>
          <div className="inner" aria-hidden="true" />
        </button>
      </div>

      {/* Row 2: [ @ punctuation  # numbers ]  [ ⏱ time  15  30  60  120  🛠 ] (increased font size, same padding, same width as Row 1) */}
      <div
        onPointerEnter={handleSpotlightMove}
        onPointerMove={handleSpotlightMove}
        onPointerDown={handleSpotlightMove}
        onMouseMove={handleSpotlightMove}
        className="btn-constant relative flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4 px-3 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-base font-medium w-full select-none overflow-x-auto min-h-[44px] touch-manipulation"
      >
        <div className="inner" aria-hidden="true" />

        {/* Left items: punctuation and numbers */}
        <div className="relative z-5 flex items-center gap-1.5 sm:gap-3.5">
          {/* Punctuation toggle */}
          <button
            type="button"
            tabIndex={-1}
            onClick={onTogglePunctuation}
            onPointerDown={handleSpotlightMove}
            aria-pressed={punctuation}
            aria-label="Toggle punctuation in word pool"
            className={`px-2 py-1 rounded transition-colors duration-200 cursor-pointer tracking-[0.6px] sm:tracking-[0.8px] min-h-[36px] touch-manipulation ${
              punctuation
                ? "text-[hsl(var(--primary))] font-semibold"
                : "text-white hover:text-[hsl(var(--primary))]"
            }`}
          >
            @ punctuation
          </button>

          {/* Numbers toggle */}
          <button
            type="button"
            tabIndex={-1}
            onClick={onToggleNumbers}
            onPointerDown={handleSpotlightMove}
            aria-pressed={numbers}
            aria-label="Toggle numbers in word pool"
            className={`px-2 py-1 rounded transition-colors duration-200 cursor-pointer tracking-[0.6px] sm:tracking-[0.8px] min-h-[36px] touch-manipulation ${
              numbers
                ? "text-[hsl(var(--primary))] font-semibold"
                : "text-white hover:text-[hsl(var(--primary))]"
            }`}
          >
            # numbers
          </button>
        </div>

        {/* Subtle Divider */}
        <div className="relative z-5 h-4 w-px bg-white/20 mx-1 hidden sm:block" />

        {/* Right items: Time-only modes */}
        <div className="relative z-5 flex items-center gap-1 sm:gap-2">
          <span className="text-white flex items-center gap-1 sm:gap-1.5 mr-0.5 sm:mr-1 tracking-[0.6px] sm:tracking-[0.8px]">
            <span aria-hidden="true">⏱</span>
            <span>time</span>
          </span>
          {TIME_MODES.map((t) => (
            <button
              key={t}
              type="button"
              tabIndex={-1}
              onClick={() => onSelectTime(t)}
              onPointerDown={handleSpotlightMove}
              aria-label={`Select ${t} seconds duration`}
              className={`px-2 py-1 rounded transition-colors duration-200 cursor-pointer tracking-[0.6px] sm:tracking-[0.8px] min-h-[36px] touch-manipulation ${
                timeDuration === t
                  ? "text-[hsl(var(--primary))] font-semibold"
                  : "text-white hover:text-[hsl(var(--primary))]"
              }`}
            >
              {t}
            </button>
          ))}

          {/* Custom Time Tool Button 🛠 */}
          <button
            type="button"
            tabIndex={-1}
            onClick={onOpenCustomTimeModal}
            onPointerDown={handleSpotlightMove}
            className={`px-2 py-1 rounded transition-colors duration-200 cursor-pointer flex items-center gap-1 tracking-[0.6px] sm:tracking-[0.8px] min-h-[36px] touch-manipulation ${
              isCustomTime
                ? "text-[hsl(var(--primary))] font-semibold"
                : "text-white hover:text-[hsl(var(--primary))]"
            }`}
            title="Custom duration"
            aria-label="Set custom time duration"
          >
            <span aria-hidden="true">🛠</span>
            {isCustomTime && <span>{timeDuration}</span>}
          </button>
        </div>
      </div>
    </div>
  );
}
