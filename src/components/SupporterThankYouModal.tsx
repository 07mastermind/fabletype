import { useCallback, useEffect, useRef, useState } from "react";
import supporterThanksImg from "../assets/supporter-thanks.png";

interface SupporterThankYouModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  isStar: boolean;
  rotation: number;
  dRotation: number;
}

function EmberCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth * window.devicePixelRatio);
    let height = (canvas.height = window.innerHeight * window.devicePixelRatio);

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth * window.devicePixelRatio;
      height = canvas.height = window.innerHeight * window.devicePixelRatio;
    };
    window.addEventListener("resize", onResize);

    const colors = ["#fde68a", "#f5b84b", "#d98a26", "#fff7ed"];
    const particles: Particle[] = [];

    const spawnBurst = (count: number) => {
      const dpr = window.devicePixelRatio || 1;
      const originX = width / 2;
      const originY = height * 0.38;

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (1.5 + Math.random() * 5.5) * dpr;
        const vx = Math.cos(angle) * speed;
        // Upward/outward drift bias
        const vy = Math.sin(angle) * speed - (1.8 + Math.random() * 2.2) * dpr;

        particles.push({
          x: originX + (Math.random() - 0.5) * 80 * dpr,
          y: originY + (Math.random() - 0.5) * 50 * dpr,
          vx,
          vy,
          size: (1.5 + Math.random() * 3.5) * dpr,
          color: colors[Math.floor(Math.random() * colors.length)] ?? "#f5b84b",
          alpha: 0.9 + Math.random() * 0.1,
          decay: 0.005 + Math.random() * 0.008,
          gravity: (0.04 + Math.random() * 0.04) * dpr,
          drag: 0.985,
          isStar: Math.random() > 0.42,
          rotation: Math.random() * Math.PI * 2,
          dRotation: (Math.random() - 0.5) * 0.09,
        });
      }
    };

    // Burst 1: immediate burst from center-top (55 particles)
    spawnBurst(55);

    // Burst 2: secondary shimmer burst at 280ms (35 particles)
    const timeoutId = window.setTimeout(() => {
      spawnBurst(35);
    }, 280);

    const startTime = performance.now();
    const maxDuration = 3600; // max 3.6s active time

    const render = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, width, height);

      let aliveCount = 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.alpha <= 0) continue;

        aliveCount++;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.dRotation;
        p.alpha -= p.decay;

        if (p.alpha <= 0) continue;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);

        if (p.isStar) {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          const r = p.size * 1.4;
          ctx.moveTo(0, -r);
          ctx.quadraticCurveTo(0, 0, r * 0.35, 0);
          ctx.quadraticCurveTo(0, 0, 0, r);
          ctx.quadraticCurveTo(0, 0, -r * 0.35, 0);
          ctx.quadraticCurveTo(0, 0, 0, -r);
          ctx.fill();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      if (aliveCount > 0 && elapsed < maxDuration) {
        animId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    animId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", onResize);
      clearTimeout(timeoutId);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[60] w-full h-full"
    />
  );
}

export function SupporterThankYouModal({ isOpen, onClose }: SupporterThankYouModalProps) {
  const [isMounted, setIsMounted] = useState<boolean>(isOpen);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [prevIsOpen, setPrevIsOpen] = useState<boolean>(isOpen);

  // Sync open state during render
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

  // Staged entrance animation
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

  // Blur background element on mount
  useEffect(() => {
    if (isMounted && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, [isMounted]);

  // 200ms choreographed exit animation
  const handleStartClose = useCallback(() => {
    if (isClosing) return;
    setIsClosing(true);
    setIsVisible(false);
    setTimeout(() => {
      setIsMounted(false);
      onClose();
    }, 200);
  }, [isClosing, onClose]);

  // Capture-phase keyboard isolation: Escape or Enter closes
  useEffect(() => {
    if (!isMounted) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") {
        e.preventDefault();
        e.stopPropagation();
        handleStartClose();
        return;
      }
      e.stopPropagation();
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [isMounted, handleStartClose]);

  if (!isMounted) return null;

  return (
    <>
      {/* 60fps Golden Ember & Sparkle Canvas Burst */}
      <EmberCanvas />

      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center p-6 sm:p-8 bg-black/75 backdrop-blur-[6px] select-none ${
          isClosing
            ? "opacity-0 transition-opacity duration-200 ease-in pointer-events-none"
            : isVisible
              ? "opacity-100 transition-opacity duration-350 ease-out"
              : "opacity-0 pointer-events-none"
        }`}
        onClick={(e) => {
          if (e.target === e.currentTarget) handleStartClose();
        }}
        onKeyDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Thank you for supporting fabletype.studio"
      >
        <div
          id="supporterThankYouModalCard"
          className={`relative w-full max-w-[560px] rounded-[26px] bg-black p-5 sm:p-6 border border-[#f2b84b]/80 ring-1 ring-amber-300/30 shadow-[0_0_14px_rgba(245,184,75,0.45),0_0_36px_rgba(235,160,50,0.32),0_0_72px_rgba(217,138,38,0.22),inset_0_0_16px_rgba(245,184,75,0.10)] overflow-hidden ${
            isClosing
              ? "opacity-0 scale-95 translate-y-2 transition-all duration-200 ease-in"
              : isVisible
                ? "opacity-100 scale-100 translate-y-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                : "opacity-0 scale-[0.92] translate-y-6"
          }`}
        >
          {/* Subtle slow diagonal golden sheen sweep passing once on entrance */}
          <style>{`
            @keyframes sheenSweep {
              0% { transform: translateX(-150%) rotate(35deg); opacity: 0; }
              20% { opacity: 1; }
              100% { transform: translateX(250%) rotate(35deg); opacity: 0; }
            }
          `}</style>
          <div
            className="pointer-events-none absolute -inset-full bg-gradient-to-r from-transparent via-amber-300/[0.09] to-transparent"
            style={{ animation: "sheenSweep 1.6s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards" }}
            aria-hidden="true"
          />

          {/* Top ambient highlight line */}
          <div
            className="pointer-events-none absolute inset-x-12 top-0 h-[1px] bg-gradient-to-r from-transparent via-amber-300/90 to-transparent"
            aria-hidden="true"
          />

          {/* Close pill */}
          <button
            type="button"
            onClick={() => handleStartClose()}
            className="absolute top-3 right-3 z-20 flex items-center gap-1.5 rounded-full bg-black/75 border border-amber-300/45 px-3 py-1 text-xs font-mono text-amber-100/90 hover:text-white hover:border-amber-300/70 hover:shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-all cursor-pointer"
            title="Close (Esc)"
            aria-label="Close"
          >
            <span>✕</span>
            <kbd className="hidden sm:inline-block text-[10px] text-amber-200/50 font-mono">Esc</kbd>
          </button>

          {/* Row 1 — Uncropped Storybook Banner */}
          <div className="relative w-full rounded-[16px] overflow-hidden bg-black border border-amber-200/20 mb-5">
            <img
              src={supporterThanksImg}
              alt="Fable storybook banner"
              className="w-full h-auto block select-none"
            />
            {/* Subtle bottom gradient vignette */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 via-transparent to-transparent"
              aria-hidden="true"
            />
          </div>

          {/* Row 2 — Thank-You Copy & CTA (Centered, Tight, Zero Scrollbars) */}
          <div
            className={`flex flex-col items-center text-center transition-all duration-500 ease-out ${
              isVisible && !isClosing
                ? "opacity-100 translate-y-0 delay-75"
                : "opacity-0 translate-y-4"
            }`}
          >
            {/* Badge pill */}
            <div className="text-[10px] tracking-[0.2em] font-mono text-amber-300 bg-amber-500/10 border border-amber-400/35 px-3 py-1 rounded-full inline-block mb-3">
              ✦ STUDIO PATRON UNLOCKED ✦
            </div>

            {/* Heading */}
            <h2 className="text-2xl font-serif font-semibold text-[#fdf3e3] mb-2">
              Fable is fed. Thank you.
            </h2>

            {/* Subtext */}
            <p className="text-sm text-[#c7b093] max-w-[420px] mx-auto leading-relaxed mb-5">
              You just helped keep fabletype.studio blazing fast, independent, and 100% ad-free.
            </p>

            {/* Primary Gold Button */}
            <button
              type="button"
              onClick={() => handleStartClose()}
              className="w-full py-3 rounded-xl text-sm font-mono font-semibold text-black bg-gradient-to-r from-[#e59a28] via-[#f4b94c] to-[#e59a28] shadow-[0_0_24px_rgba(245,184,75,0.35)] hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer"
            >
              Back to typing →
            </button>

            {/* Tiny footer hint */}
            <p className="text-[11px] font-mono text-amber-200/70 mt-3.5">
              ✨ Your supporter badge is now active on this browser
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
