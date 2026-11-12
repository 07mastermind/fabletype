import { useCallback, useEffect, useState } from "react";
import welcomeHero from "../assets/welcome-hero.png";
import welcomeMagicBook from "../assets/welcome-magic-book.png";
import welcomeFocusMode from "../assets/welcome-focus-mode.png";

export const HIDE_WELCOME_KEY = "fabletype_hide_welcome_on_launch";

interface WelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onActivateFocusMode: () => void;
  onOpenMagicBook: () => void;
}

export function WelcomeModal({
  isOpen,
  onClose,
  onActivateFocusMode,
  onOpenMagicBook,
}: WelcomeModalProps) {
  const [isMounted, setIsMounted] = useState<boolean>(isOpen);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [prevIsOpen, setPrevIsOpen] = useState<boolean>(isOpen);

  const [dontShowOnLaunch, setDontShowOnLaunch] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem(HIDE_WELCOME_KEY) === "true";
    } catch {
      return false;
    }
  });

  // Sync open state during render (React-recommended pattern avoiding effect cascade)
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setIsMounted(true);
      setIsClosing(false);
    } else {
      setIsMounted(false);
      setIsVisible(false);
      setIsClosing(false);
    }
  }

  // Handle staged entrance animation once mounted
  useEffect(() => {
    if (isMounted && !isClosing && !isVisible) {
      const frame1 = requestAnimationFrame(() => {
        const frame2 = requestAnimationFrame(() => {
          setIsVisible(true);
        });
        return () => cancelAnimationFrame(frame2);
      });
      return () => cancelAnimationFrame(frame1);
    }
  }, [isMounted, isClosing, isVisible]);

  // Blur background element when modal mounts to prevent typing/virtual keyboard activation
  useEffect(() => {
    if (isMounted && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, [isMounted]);

  const handleToggleDontShow = () => {
    setDontShowOnLaunch((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(HIDE_WELCOME_KEY, String(next));
      } catch {
        // Ignore storage exceptions
      }
      return next;
    });
  };

  // Choreographed exit animation (200ms scale-down fade-out)
  const handleStartClose = useCallback(
    (callback?: () => void) => {
      if (isClosing) return;
      setIsClosing(true);
      setIsVisible(false);
      setTimeout(() => {
        setIsMounted(false);
        if (callback) {
          callback();
        } else {
          onClose();
        }
      }, 200);
    },
    [isClosing, onClose],
  );

  // Global Capture-Phase Keyboard Isolation
  useEffect(() => {
    if (!isMounted) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        handleStartClose();
        return;
      }
      // Halt all other keystrokes in capture phase so typing arena is never triggered
      e.stopPropagation();
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [isMounted, handleStartClose]);

  if (!isMounted) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-[5px] select-none ${
        isClosing
          ? "opacity-0 transition-opacity duration-200 ease-in pointer-events-none"
          : isVisible
            ? "opacity-100 transition-opacity duration-350 ease-out"
            : "opacity-0 pointer-events-none"
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleStartClose();
        }
      }}
      onKeyDown={(e) => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Fabletype"
    >
      <div
        id="welcomeModalCard"
        className={`relative w-full max-w-[680px] rounded-[26px] bg-black p-5 sm:p-6 border border-[#5c4028]/80 ring-1 ring-amber-500/15 shadow-[0_30px_90px_rgba(0,0,0,0.98),0_0_50px_rgba(217,149,67,0.14)] overflow-hidden ${
          isClosing
            ? "opacity-0 scale-95 translate-y-2 transition-all duration-200 ease-in"
            : isVisible
              ? "opacity-100 scale-100 translate-y-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              : "opacity-0 scale-[0.92] translate-y-6"
        }`}
      >
        {/* Top decorative ambient glow line */}
        <div
          className="pointer-events-none absolute inset-x-12 top-0 h-[1px] bg-gradient-to-r from-transparent via-amber-400/50 to-transparent"
          aria-hidden="true"
        />

        {/* Top-Right Close Pill */}
        <button
          type="button"
          onClick={() => handleStartClose()}
          className="absolute top-3 right-3 z-20 flex items-center gap-1.5 rounded-full bg-black/75 border border-amber-300/25 px-3 py-1 text-xs font-mono text-amber-100/80 hover:text-white hover:border-amber-300/60 hover:shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-all cursor-pointer"
          title="Close (Esc)"
          aria-label="Close welcome modal"
        >
          <span>✕</span>
          <kbd className="hidden sm:inline-block text-[10px] text-amber-200/50 font-mono">Esc</kbd>
        </button>

        {/* Row 1 — Top Hero Banner (Staggered Entrance delay-75) */}
        <div
          className={`relative w-full rounded-[16px] overflow-hidden bg-black mb-4 transition-all duration-500 ease-out ${
            isVisible && !isClosing
              ? "opacity-100 translate-y-0 delay-75"
              : "opacity-0 translate-y-3"
          }`}
        >
          <img
            src={welcomeHero}
            alt="Fabletype — Don't just type. Understand."
            className="w-full h-auto block select-none"
          />
        </div>

        {/* Row 2 — Perfect Flush Alignment (Staggered Entrance delay-150) */}
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch transition-all duration-500 ease-out ${
            isVisible && !isClosing
              ? "opacity-100 translate-y-0 delay-150"
              : "opacity-0 translate-y-4"
          }`}
        >
          {/* Left Column: The Magic Book Card Button */}
          <button
            type="button"
            onClick={() => handleStartClose(onOpenMagicBook)}
            className="group relative w-full bg-black rounded-[14px] overflow-hidden cursor-pointer p-0 border-0 outline-none transition-all duration-300 hover:-translate-y-1 hover:drop-shadow-[0_10px_24px_rgba(217,149,67,0.28)] active:scale-[0.99] flex items-start justify-center"
            aria-label="The Magic Book — Explore the lessons"
          >
            <img
              src={welcomeMagicBook}
              alt="The Magic Book — Explore the lessons"
              className="w-full h-auto block select-none group-hover:brightness-110 transition-all duration-300"
            />
          </button>

          {/* Right Column: Focus Mode Card Button on top, Don't show on launch bar below */}
          <div className="flex flex-col justify-between h-full gap-3">
            {/* Top of Right Column: Focus Mode Card Button */}
            <button
              type="button"
              onClick={() => handleStartClose(onActivateFocusMode)}
              className="group relative w-full bg-black rounded-[14px] overflow-hidden cursor-pointer p-0 border-0 outline-none transition-all duration-300 hover:-translate-y-1 hover:drop-shadow-[0_10px_24px_rgba(217,149,67,0.28)] active:scale-[0.99] flex items-start justify-center"
              aria-label="Focus Mode — Start typing"
            >
              <img
                src={welcomeFocusMode}
                alt="Focus Mode — Start typing"
                className="w-full h-auto block select-none group-hover:brightness-110 transition-all duration-300"
              />
            </button>

            {/* Bottom of Right Column: Don't show on launch bar */}
            <div className="flex items-center justify-between rounded-[12px] bg-[#120c08] border border-[#3d2b1f]/80 px-4 py-2.5 shadow-inner">
              <span className="text-[11px] font-mono text-[#8a6d4b] select-none">
                Esc to skip
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={dontShowOnLaunch}
                onClick={handleToggleDontShow}
                className="flex items-center gap-2.5 cursor-pointer select-none group bg-transparent border-0 p-0 focus:outline-none"
                aria-label="Don't show on launch"
              >
                <span className="text-xs font-mono text-[#d4b48c] group-hover:text-amber-200 transition-colors cursor-pointer select-none">
                  Don't show on launch
                </span>
                <div
                  className={`relative inline-flex w-9 h-5 shrink-0 rounded-full transition-colors duration-200 ease-in-out border items-center ${
                    dontShowOnLaunch
                      ? "bg-[#d4943a] border-[#e8ab55] shadow-[0_0_12px_rgba(212,148,58,0.5)]"
                      : "bg-[#2a1d15] border-[#4a3424] group-hover:border-[#6b4c34]"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block w-3.5 h-3.5 rounded-full bg-[#fff8ee] shadow-sm transition-transform duration-200 ease-in-out transform ${
                      dontShowOnLaunch ? "translate-x-[18px]" : "translate-x-[3px]"
                    }`}
                  />
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
