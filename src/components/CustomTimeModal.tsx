import { useEffect, useRef, useState } from "react";

interface CustomTimeModalProps {
  isOpen: boolean;
  currentTime: number;
  onSelectCustomTime: (seconds: number) => void;
  onClose: () => void;
}

const PRESET_TIMES = [10, 20, 45, 90, 180, 300] as const;

export function CustomTimeModal({
  isOpen,
  currentTime,
  onSelectCustomTime,
  onClose,
}: CustomTimeModalProps) {
  const [value, setValue] = useState<string>(String(currentTime));
  const [error, setError] = useState<string>("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const parsed = parseInt(value.trim(), 10);
    if (isNaN(parsed) || parsed <= 0) {
      setError("Please enter a positive number of seconds (1–3600)");
      return;
    }
    if (parsed > 3600) {
      setError("Max custom test duration is 3600 seconds (1 hour)");
      return;
    }
    onSelectCustomTime(parsed);
    onClose();
  };

  const handlePreset = (preset: number) => {
    onSelectCustomTime(preset);
    onClose();
  };

  return (
    <div
      className="pure-black-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="pure-black-modal max-w-[440px]">
        {/* Header */}
        <div className="p-4 border-b border-[var(--sub)]/30 flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-sm text-[var(--text-h)]">
            <span className="text-[var(--accent)]">🛠</span>
            <span className="font-semibold">custom test duration</span>
          </div>
          <button
            type="button"
            tabIndex={-1}
            onClick={onClose}
            className="text-[var(--sub)] hover:text-[var(--text-h)] text-xs px-2 py-1 rounded cursor-pointer"
          >
            esc
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label
              htmlFor="customTimeInput"
              className="block text-xs font-mono text-[var(--sub)] mb-2"
            >
              Test duration in seconds:
            </label>
            <div className="flex items-center gap-2 bg-white/5 border border-[var(--sub)]/40 focus-within:border-[var(--accent)] rounded-lg px-3 py-2">
              <input
                id="customTimeInput"
                ref={inputRef}
                type="number"
                min="1"
                max="3600"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  setError("");
                }}
                className="w-full bg-transparent text-[var(--text-h)] font-mono text-lg focus:outline-none"
                placeholder="e.g. 45"
              />
              <span className="text-xs font-mono text-[var(--sub)]">sec</span>
            </div>
            {error && (
              <p className="text-xs font-mono text-[var(--error)] mt-1.5">{error}</p>
            )}
          </div>

          {/* Quick presets */}
          <div>
            <div className="text-[11px] font-mono text-[var(--sub)] mb-2">
              Quick presets:
            </div>
            <div className="grid grid-cols-3 gap-2">
              {PRESET_TIMES.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  tabIndex={-1}
                  onClick={() => handlePreset(sec)}
                  className={`py-1.5 px-2 rounded font-mono text-xs cursor-pointer transition-colors border ${
                    currentTime === sec
                      ? "border-[var(--accent)] text-[var(--accent)] bg-[var(--accent)]/10 font-bold"
                      : "border-[var(--sub)]/30 text-[var(--text)] hover:text-[var(--text-h)] hover:border-[var(--sub)]"
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--sub)]/20">
            <button
              type="button"
              tabIndex={-1}
              onClick={onClose}
              className="px-4 py-2 text-xs font-mono rounded text-[var(--sub)] hover:text-[var(--text)] cursor-pointer"
            >
              cancel
            </button>
            <button
              type="submit"
              tabIndex={-1}
              className="glow-border px-5 py-2 text-xs font-mono font-semibold rounded bg-[var(--accent)] text-black hover:bg-[var(--accent-h)] cursor-pointer"
            >
              ok
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
