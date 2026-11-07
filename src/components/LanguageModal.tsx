import { useEffect, useMemo, useRef, useState } from "react";
import { LANGUAGE_LIST, type LanguageEntry } from "../wordlists.ts";

interface LanguageModalProps {
  isOpen: boolean;
  currentLanguage: string;
  onSelectLanguage: (langId: string) => void;
  onClose: () => void;
}

export function LanguageModal({
  isOpen,
  currentLanguage,
  onSelectLanguage,
  onClose,
}: LanguageModalProps) {
  const [search, setSearch] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Handle ESC key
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
    if (!q) return LANGUAGE_LIST;
    return LANGUAGE_LIST.filter((item) =>
      item.label.toLowerCase().includes(q),
    );
  }, [search]);

  if (!isOpen) return null;

  const handleClose = () => {
    setSearch("");
    onClose();
  };

  const handleSelect = (langId: string) => {
    setSearch("");
    onSelectLanguage(langId);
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
          <span className="text-[var(--accent)] text-lg">🌐</span>
          <input
            ref={inputRef}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Type to search languages..."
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
              No matching languages
            </div>
          ) : (
            filtered.map((lang: LanguageEntry) => {
              const isSelected = lang.id === currentLanguage;
              return (
                <button
                  key={lang.id}
                  type="button"
                  tabIndex={-1}
                  onClick={() => handleSelect(lang.id)}
                  className={`w-full text-left py-3.5 px-5 rounded-lg text-[1.05rem] font-mono flex items-center justify-between cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[var(--accent)]/15 text-[var(--accent)] font-semibold border-l-4 border-[var(--accent)]"
                      : "text-[var(--text)] hover:bg-white/5 hover:text-[var(--text-h)]"
                  }`}
                >
                  <span>{lang.label}</span>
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
