import { useEffect, useRef } from "react";
import { handleSpotlightMove } from "../utils/spotlight.ts";
import { BrandLogo } from "./BrandLogo.tsx";

const TAGLINES: readonly string[] = [
  "A quiet corner of the Internet for typing.",
  "The best typing corner on Earth. We haven't checked other planets.",
  "Type things worth knowing. Fable tells the story, you learn the moral.",
];

const TYPE_FORWARD_MS = 42;
const HOLD_MS = 2300;
const DELETE_BACKWARD_MS = 20;
const PAUSE_EMPTY_MS = 350;

export function HeroWelcomeTypewriter() {
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let lineIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let isPaused = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let nextDelay = TYPE_FORWARD_MS;

    const schedule = (delay: number) => {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      nextDelay = delay;
      if (!isPaused) {
        timer = setTimeout(tick, delay);
      }
    };

    const tick = () => {
      if (isPaused) return;
      const currentText = TAGLINES[lineIdx];

      if (!isDeleting) {
        charIdx++;
        if (textRef.current) {
          textRef.current.textContent = currentText.slice(0, charIdx);
        }

        if (charIdx >= currentText.length) {
          isDeleting = true;
          schedule(HOLD_MS);
        } else {
          schedule(TYPE_FORWARD_MS);
        }
      } else {
        charIdx--;
        if (textRef.current) {
          textRef.current.textContent = currentText.slice(0, Math.max(0, charIdx));
        }

        if (charIdx <= 0) {
          charIdx = 0;
          isDeleting = false;
          lineIdx = (lineIdx + 1) % TAGLINES.length;
          schedule(PAUSE_EMPTY_MS);
        } else {
          schedule(DELETE_BACKWARD_MS);
        }
      }
    };

    const appRoot = typeof document !== "undefined" ? document.getElementById("appRoot") : null;
    let observer: MutationObserver | null = null;
    if (appRoot && typeof MutationObserver !== "undefined") {
      observer = new MutationObserver(() => {
        const active = appRoot.classList.contains("typing-active");
        if (active && !isPaused) {
          isPaused = true;
          if (timer !== null) {
            clearTimeout(timer);
            timer = null;
          }
        } else if (!active && isPaused) {
          isPaused = false;
          schedule(nextDelay);
        }
      });
      observer.observe(appRoot, { attributes: true, attributeFilter: ["class"] });
      if (appRoot.classList.contains("typing-active")) {
        isPaused = true;
      }
    }

    schedule(TYPE_FORWARD_MS);

    return () => {
      if (timer !== null) {
        clearTimeout(timer);
      }
      if (observer) {
        observer.disconnect();
      }
    };
  }, []);

  return (
    <div
      className="hidden xl:block absolute left-2 top-[56px] w-[320px] 2xl:w-[360px] pointer-events-none select-none z-10 font-editorial text-[1.65rem] xl:text-[1.85rem] font-medium leading-[1.45] tracking-[-0.01em] [word-spacing:0.18em] text-[var(--text-h)] transition-colors duration-200 whitespace-normal break-words"
      style={{ wordSpacing: "0.18em" }}
      aria-label="fabletype studio welcome tagline"
    >
      <span ref={textRef} />
      <span
        className="inline-block w-[2.5px] h-[1.05em] align-middle ml-[3px] bg-current opacity-100"
        style={{ animation: "none", transform: "none" }}
        aria-hidden="true"
      />
    </div>
  );
}

export const BrandTagline = HeroWelcomeTypewriter;

interface TopBarProps {
  onOpenMagicBook?: () => void;
  hideMagicBookButton?: boolean;
  onLogoClick?: () => void;
  showWelcome?: boolean;
  showTagline?: boolean;
}

export function TopBar({
  onOpenMagicBook,
  hideMagicBookButton = false,
  onLogoClick,
  showWelcome,
  showTagline = true,
}: TopBarProps) {
  const isWelcomeVisible = showWelcome ?? showTagline;

  return (
    <>
      <header className="relative w-full flex items-center justify-between select-none gap-2 fade-on-typing z-20">
        {/* Left side: Brand Logo */}
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <BrandLogo onClick={onLogoClick} />
        </div>

        {/* Standalone Hero Welcome Typewriter in the open left space */}
        {isWelcomeVisible && <HeroWelcomeTypewriter />}

        {/* Far right: The Magic Book (fades on typing; hidden during active lessons) */}
        {!hideMagicBookButton && (
          <div className="flex items-center shrink-0 fade-on-typing relative z-20">
            <button
              type="button"
              tabIndex={-1}
              onPointerEnter={handleSpotlightMove}
              onPointerMove={handleSpotlightMove}
              onPointerDown={handleSpotlightMove}
              onMouseEnter={(e) => {
                handleSpotlightMove(e);
                void import("./MagicBook.tsx");
                void import("./MagicBookCinematic.tsx");
                void import("../utils/cinematicAssets.ts").then((m) => {
                  m.prewarmCinematicAssets();
                });
              }}
              onMouseMove={handleSpotlightMove}
              className="btn btn-rotate px-4 sm:px-5 py-2.5 text-xs sm:text-base font-medium cursor-pointer min-h-[40px] sm:min-h-[44px] touch-manipulation"
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
              onClick={onOpenMagicBook}
              title="The Magic Book (Multi-subject lessons)"
              aria-label="Open The Magic Book learning library"
            >
              <span>
                <span aria-hidden="true">📖</span>
                <span>The Magic Book</span>
              </span>
              <div className="inner" aria-hidden="true" />
            </button>
          </div>
        )}
      </header>

      {/* Pinned bottom-left Profile button — hidden everywhere until database/auth is implemented */}
    </>
  );
}
