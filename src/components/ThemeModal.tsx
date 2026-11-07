import { useEffect, useMemo, useRef, useState } from "react";
import type { ThemeName } from "../constants/theme.ts";

interface ThemeEntry {
  id: ThemeName;
  label: string;
  badge: string;
}

const THEME_OPTIONS: readonly ThemeEntry[] = [
  { id: "dark-husqy-purple", label: "dark husqy purple", badge: "OLED electric purple" },
  { id: "dark-aesthetic-gold", label: "dark aesthetic gold", badge: "OLED solar gold" },
  { id: "light-husqy-purple", label: "light husqy purple", badge: "daylight violet" },
  { id: "light-aesthetic-gold", label: "light aesthetic gold", badge: "daylight gold" },
] as const;

interface ThemeModalProps {
  isOpen: boolean;
  currentTheme: ThemeName;
  onSelectTheme: (theme: ThemeName) => void;
  onClose: () => void;
}

export function ThemeModal({
  isOpen,
  currentTheme,
  onSelectTheme,
  onClose,
}: ThemeModalProps) {
  const [search, setSearch] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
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

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return THEME_OPTIONS;
    return THEME_OPTIONS.filter((item) =>
      item.label.toLowerCase().includes(q) || item.badge.toLowerCase().includes(q),
    );
  }, [search]);

  if (!isOpen) return null;

  const handleClose = () => {
    setSearch("");
    onClose();
  };

  const handleSelect = (themeId: ThemeName) => {
    setSearch("");
    onSelectTheme(themeId);
    onClose();
  };

  return (
    <div
      className="pure-black-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="pure-black-modal">
        {/* Header / Search */}
        <div className="p-4 border-b border-[var(--sub)]/30 flex items-center gap-3">
          <span className="text-[var(--accent)] text-lg">🎨</span>
          <input
            ref={inputRef}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Type to search themes..."
            className="w-full bg-transparent border-none text-[var(--text-h)] placeholder-[var(--sub)] text-[1.05rem] focus:outline-none"
          />
          <button
            type="button"
            tabIndex={-1}
            onClick={handleClose}
            className="text-[var(--sub)] hover:text-[var(--text-h)] text-xs px-2 py-1 rounded cursor-pointer"
          >
            esc
          </button>
        </div>

        {/* List */}
        <div className="overflow-y-auto max-h-80 p-3 space-y-1.5">
          {filtered.length === 0 ? (
            <div className="p-4 text-center text-sm text-[var(--sub)]">
              No matching themes
            </div>
          ) : (
            filtered.map((item) => {
              const isSelected = item.id === currentTheme;
              return (
                <button
                  key={item.id}
                  type="button"
                  tabIndex={-1}
                  onClick={() => handleSelect(item.id)}
                  className={`w-full text-left py-3.5 px-5 rounded-lg text-[1.05rem] font-mono flex items-center justify-between cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[var(--accent)]/15 text-[var(--accent)] font-semibold border-l-4 border-[var(--accent)]"
                      : "text-[var(--text)] hover:bg-white/5 hover:text-[var(--text-h)]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span>{item.label}</span>
                    <span className="text-xs text-[var(--sub)]">({item.badge})</span>
                  </div>
                  {isSelected && <span className="font-bold">✓</span>}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
