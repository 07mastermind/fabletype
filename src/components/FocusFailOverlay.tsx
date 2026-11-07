import { useEffect, useState } from "react";
import type { FocusModeFailure } from "../engine/types.ts";

interface FocusFailOverlayProps {
  failure: FocusModeFailure;
  onRestart: () => void;
}

export function FocusFailOverlay({ failure, onRestart }: FocusFailOverlayProps) {
  const [phase, setPhase] = useState<"transition" | "result">(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return "result";
    }
    return "transition";
  });

  const displayExpected =
    failure.expected === " " || failure.expected === "space"
      ? "space"
      : failure.expected || "space";
  const displayTyped =
    failure.typed === " " || failure.typed === "space"
      ? "space"
      : failure.typed || "none";

  useEffect(() => {
    // 400ms transition time before settling into result placeholder
    const timer = setTimeout(() => {
      setPhase("result");
    }, 400);

    return () => clearTimeout(timer);
  }, []);

  // Listen for Tab to restart immediately
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        e.preventDefault();
        onRestart();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onRestart]);

  if (phase === "transition") {
    return (
      <div className="focus-fail-overlay">
        <div className="focus-fail-container">
          {/* Zoom character */}
          <div className="focus-fail-char">{displayExpected}</div>

          {/* Fractured halves */}
          <div className="focus-fail-top">{displayExpected}</div>
          <div className="focus-fail-bottom">{displayExpected}</div>

          {/* Glowing diagonal fracture line */}
          <div className="focus-fail-fracture" />
        </div>

        {/* Caption */}
        <div className="focus-fail-caption">
          expected &apos;{displayExpected}&apos; • typed &apos;{displayTyped}&apos;
        </div>
      </div>
    );
  }

  // Phase: Result view placeholder with Tab to restart
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 backdrop-blur-sm select-none animate-fadeIn">
      <div className="text-center space-y-4 max-w-md p-6">
        <div className="text-4xl text-[var(--error)] font-bold mb-2">
          Test Failed
        </div>
        <div className="text-sm text-[var(--sub)] font-mono">
          Focus Mode: Accuracy Will Dominate
        </div>

        <div className="bg-[var(--bg-surface)] p-4 rounded-xl border border-[var(--sub)]/30 font-mono text-sm space-y-2">
          <div className="flex justify-between text-xs text-[var(--sub)]">
            <span>Mistake Details</span>
            <span>Word #{failure.wordIndex + 1}</span>
          </div>
          <div className="flex items-center justify-center gap-6 py-2">
            <div>
              <span className="text-xs text-[var(--sub)] block">Expected</span>
              <span className="text-xl font-bold text-[var(--accent)]">
                {displayExpected}
              </span>
            </div>
            <div className="text-[var(--sub)] text-lg">≠</div>
            <div>
              <span className="text-xs text-[var(--sub)] block">Typed</span>
              <span className="text-xl font-bold text-[var(--error)]">
                {displayTyped}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-4">
          <button
            type="button"
            tabIndex={-1}
            onClick={onRestart}
            className="glow-border px-5 py-2 text-sm font-medium text-[var(--text-h)] bg-[var(--bg-surface)] cursor-pointer"
          >
            restart test <span className="text-[var(--sub)] ml-2 text-xs">[ tab ]</span>
          </button>
        </div>
      </div>
    </div>
  );
}
