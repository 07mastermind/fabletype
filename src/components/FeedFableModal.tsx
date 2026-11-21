import { useCallback, useEffect, useState } from "react";
import feedHero from "../assets/feed-hero.png";
import feedIndiaCard from "../assets/feed-india-card.png";
import feedGlobalCard from "../assets/feed-global-card.png";
import { SUPPORT_CONFIG } from "../constants/support.ts";

interface FeedFableModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FeedFableModal({ isOpen, onClose }: FeedFableModalProps) {
  const [isMounted, setIsMounted] = useState<boolean>(isOpen);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [prevIsOpen, setPrevIsOpen] = useState<boolean>(isOpen);

  // Sync open state during render (React-recommended pattern)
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

  // Staged entrance animation once mounted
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

  // Blur background element when modal mounts to prevent typing/virtual keyboard
  useEffect(() => {
    if (isMounted && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, [isMounted]);

  // Choreographed exit animation (200ms scale-down fade-out)
  const handleStartClose = useCallback(() => {
    if (isClosing) return;
    setIsClosing(true);
    setIsVisible(false);
    setTimeout(() => {
      setIsMounted(false);
      onClose();
    }, 200);
  }, [isClosing, onClose]);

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
      className={`fixed inset-0 z-50 flex items-center justify-center p-6 sm:p-8 bg-black/65 backdrop-blur-[5px] select-none ${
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
      aria-label="Support fabletype.studio"
    >
      <div
        id="feedFableModalCard"
        className={`relative w-full max-w-[660px] rounded-[26px] bg-black p-5 sm:p-6 border border-[#f2b84b]/80 ring-1 ring-amber-300/30 shadow-[0_0_14px_rgba(245,184,75,0.45),0_0_36px_rgba(235,160,50,0.32),0_0_72px_rgba(217,138,38,0.22),inset_0_0_16px_rgba(245,184,75,0.10)] overflow-hidden ${
          isClosing
            ? "opacity-0 scale-95 translate-y-2 transition-all duration-200 ease-in"
            : isVisible
              ? "opacity-100 scale-100 translate-y-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              : "opacity-0 scale-[0.92] translate-y-6"
        }`}
      >
        {/* Top decorative ambient glow line */}
        <div
          className="pointer-events-none absolute inset-x-12 top-0 h-[1px] bg-gradient-to-r from-transparent via-amber-300/90 to-transparent"
          aria-hidden="true"
        />

        {/* Top-Right Close Pill */}
        <button
          type="button"
          onClick={() => handleStartClose()}
          className="absolute top-3 right-3 z-20 flex items-center gap-1.5 rounded-full bg-black/75 border border-amber-300/45 px-3 py-1 text-xs font-mono text-amber-100/90 hover:text-white hover:border-amber-300/60 hover:shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-all cursor-pointer"
          title="Close (Esc)"
          aria-label="Close support modal"
        >
          <span>✕</span>
          <kbd className="hidden sm:inline-block text-[10px] text-amber-200/50 font-mono">Esc</kbd>
        </button>

        {/* Row 1 — Full Uncropped Hero Banner (staggered entrance delay-75) */}
        <div
          className={`relative w-full rounded-[16px] overflow-hidden bg-black mb-4 border border-amber-200/20 transition-all duration-500 ease-out ${
            isVisible && !isClosing
              ? "opacity-100 translate-y-0 delay-75"
              : "opacity-0 translate-y-3"
          }`}
        >
          <img
            src={feedHero}
            alt="Feed Fable — Your treat keeps fabletype.studio fast & ad-free"
            className="w-full h-auto block select-none"
          />
        </div>

        {/* Row 2 — Two Side-by-Side Clickable Card Links (staggered entrance delay-150) */}
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 gap-4 items-center transition-all duration-500 ease-out ${
            isVisible && !isClosing
              ? "opacity-100 translate-y-0 delay-150"
              : "opacity-0 translate-y-4"
          }`}
        >
          {/* Left Card — India / Razorpay */}
          <a
            href={SUPPORT_CONFIG.razorpayPageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative w-full bg-black rounded-[14px] overflow-hidden block border-0 outline-none ring-1 ring-transparent transition-all duration-300 hover:-translate-y-1 hover:ring-amber-400/40 hover:drop-shadow-[0_10px_24px_rgba(217,149,67,0.3)] active:scale-[0.99]"
            aria-label="Support via Razorpay (India — UPI, Card, Netbanking)"
          >
            <img
              src={feedIndiaCard}
              alt="Support via Razorpay — UPI, Card, Netbanking"
              className="w-full h-auto block select-none group-hover:brightness-110 transition-all duration-300"
            />
          </a>

          {/* Right Card — Global / Buy Me a Coffee */}
          <a
            href={SUPPORT_CONFIG.globalSupportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative w-full bg-black rounded-[14px] overflow-hidden block border-0 outline-none ring-1 ring-transparent transition-all duration-300 hover:-translate-y-1 hover:ring-amber-400/40 hover:drop-shadow-[0_10px_24px_rgba(217,149,67,0.3)] active:scale-[0.99]"
            aria-label="Support via Buy Me a Coffee (Global — Card, Apple Pay, PayPal)"
          >
            <img
              src={feedGlobalCard}
              alt="Support via Buy Me a Coffee — Card, Apple Pay, PayPal"
              className="w-full h-auto block select-none group-hover:brightness-110 transition-all duration-300"
            />
          </a>
        </div>

        {/* Footer Note (staggered entrance delay-200) */}
        <div
          className={`transition-all duration-500 ease-out ${
            isVisible && !isClosing
              ? "opacity-100 translate-y-0 delay-200"
              : "opacity-0 translate-y-3"
          }`}
        >
          <p className="text-[11px] font-mono text-[#8a6d4b] mt-4 text-center select-none">
            100% voluntary · Keeps fabletype.studio fast &amp; ad-free
          </p>
        </div>
      </div>
    </div>
  );
}
