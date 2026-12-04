import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import {
  cleanTextForTyping,
  countWords,
  editResetsProgress,
  ENTRY_MAX_WORDS,
  previewModes,
  TITLE_MAX_CHARS,
  validateEntryInput,
  WHOLE_MAX_WORDS,
  type CustomLessonEntry,
  type CustomLessonMode,
} from "../data/customCourse.ts";

export interface CustomLessonEditorProps {
  /** Present when editing an existing lesson; absent for a new one. */
  entry?: CustomLessonEntry;
  onCancel: () => void;
  onSave: (input: { title: string; text: string; mode: CustomLessonMode }) => void;
}

const MAX_FILE_BYTES = 512 * 1024;
const primaryButton = "custom-course-button mb-glass-amber-btn rounded-full font-semibold text-sm disabled:opacity-40";
const glassButton = "custom-course-button mb-glass-btn mb-glass-text rounded-full";

/**
 * Two-step editor. Step 1: title + text (paste or load a .txt/.md file).
 * Step 2: side-by-side preview of "split into short lessons" vs "one lesson",
 * with what the cleaning changed, then save.
 */
export function CustomLessonEditor({ entry, onCancel, onSave }: CustomLessonEditorProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [title, setTitle] = useState(entry?.title ?? "");
  const [rawText, setRawText] = useState(entry?.text ?? "");
  const [mode, setMode] = useState<CustomLessonMode>(entry?.mode ?? "split");
  const [fileError, setFileError] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  const rawWords = useMemo(() => countWords(rawText), [rawText]);
  const cleaned = useMemo(() => (step === 2 ? cleanTextForTyping(rawText) : null), [rawText, step]);
  const preview = useMemo(() => (cleaned ? previewModes(cleaned.text) : null), [cleaned]);

  const step1Error =
    !title.trim()
      ? "Give your lesson a title."
      : rawWords < 3
        ? "Add at least a sentence to type."
        : rawWords > ENTRY_MAX_WORDS
          ? `That's ${rawWords} words. The limit is ${ENTRY_MAX_WORDS}, so split it into two lessons.`
          : null;

  const goToPreview = () => {
    if (step1Error) return;
    const c = cleanTextForTyping(rawText);
    const p = previewModes(c.text);
    // Editing keeps the saved mode when still allowed; new lessons get the smart default.
    if (entry && (entry.mode === "split" || p.whole.allowed)) setMode(entry.mode);
    else setMode(p.defaultMode);
    setStep(2);
  };

  const finalText = cleaned?.text ?? "";
  const validation = step === 2 ? validateEntryInput(title, finalText, mode) : null;
  const resetsProgress = Boolean(entry && step === 2 && editResetsProgress(entry, { text: finalText, mode }));

  const handleSave = () => {
    if (!validation || !validation.ok) return;
    onSave({ title: title.trim(), text: finalText, mode });
  };

  const handleFile = (file: File | undefined) => {
    setFileError(null);
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setFileError("That file is over 512 KB. Paste a smaller part instead.");
      return;
    }
    file
      .text()
      .then((content) => {
        setRawText(content);
        const fileTitle = file.name
          .replace(/\.(txt|md|markdown)$/i, "")
          .replace(/[_-]+/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, TITLE_MAX_CHARS);
        setTitle((current) => current.trim() ? current : fileTitle);
      })
      .catch(() => setFileError("Couldn't read that file."));
  };

  const handleShortcut = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      if (step === 2) setStep(1);
      else onCancel();
    } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      e.stopPropagation();
      if (step === 1) goToPreview();
      else handleSave();
    }
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => handleShortcut(e);
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, []);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-stretch sm:items-center justify-center bg-[#1A120B]/35 backdrop-blur-[2px] sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="custom-editor-title"
        className="custom-editor relative w-full sm:max-w-3xl max-h-full sm:max-h-[92vh] flex flex-col sm:rounded-[24px] border border-white/80 shadow-[0_24px_60px_rgba(28,18,10,0.35)] text-[#1A120B] select-text overflow-hidden"
        style={{ background: "rgba(252, 247, 236, 0.97)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-7 pt-5 pb-3 border-b border-[#1A120B]/10">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.18em] font-mono text-[#9A6324]">
              Step {step} of 2 · {step === 1 ? "Write" : "Choose how to type it"}
            </p>
            <h2 id="custom-editor-title" className="font-editorial text-xl sm:text-2xl font-bold">
              {entry ? "Edit lesson" : "New lesson"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className={`${glassButton} custom-course-button-compact shrink-0 w-9 h-9 inline-flex items-center justify-center text-lg leading-none`}
            aria-label="Close editor"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5">
          {step === 1 ? (
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-mono font-semibold text-[#3B2A1E]">Lesson title</span>
                <input
                  ref={titleRef}
                  value={title}
                  maxLength={TITLE_MAX_CHARS}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Closures in JavaScript"
                  className="w-full rounded-xl border border-[#1A120B]/15 bg-white/80 px-3.5 py-2.5 text-base font-medium outline-none focus:border-[#9A6324] focus:ring-2 focus:ring-[#9A6324]/20"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="flex items-center justify-between gap-2 text-xs font-mono font-semibold text-[#3B2A1E]">
                  <span>The matter to type</span>
                  <span className={rawWords > ENTRY_MAX_WORDS ? "text-[#A33B20]" : "text-[#3B2A1E]/70"}>
                    {rawWords.toLocaleString()} {rawWords === 1 ? "word" : "words"}
                  </span>
                </span>
                <textarea
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="Paste your notes, a chapter summary, definitions, anything you want to learn…"
                  rows={11}
                  spellCheck={false}
                  className="w-full min-h-[38vh] sm:min-h-[260px] resize-y rounded-xl border border-[#1A120B]/15 bg-white/80 px-3.5 py-3 text-[15px] leading-relaxed outline-none focus:border-[#9A6324] focus:ring-2 focus:ring-[#9A6324]/20"
                />
              </label>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className={`${glassButton} px-3 py-1.5 font-mono font-medium`}
                >
                  Load .txt or .md file
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".txt,.md,.markdown,text/plain,text/markdown"
                  className="hidden"
                  onChange={(e) => {
                    handleFile(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
                <span className="text-[#3B2A1E]/70">
                  Formatting, emoji and curly quotes are cleaned up in the next step.
                </span>
              </div>
              {fileError && <p className="text-xs text-[#A33B20]">{fileError}</p>}
            </div>
          ) : (
            cleaned &&
            preview && (
              <div className="flex flex-col gap-4">
                <CleaningSummary
                  changed={cleaned.changedCount}
                  broken={cleaned.brokenWords}
                  hardChars={cleaned.hardChars}
                />

                <div role="radiogroup" aria-label="How to type this lesson" className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <ModeCard
                    selected={mode === "split"}
                    onSelect={() => setMode("split")}
                    heading={
                      preview.split.lessons === 1
                        ? "Split: fits in 1 short lesson"
                        : `Split into ${preview.split.lessons} short lessons`
                    }
                    detail="About 45 words each, cut at sentence ends. Best for learning a bit at a time."
                    sample={preview.split.passages[0] ?? ""}
                    footer={
                      preview.split.lessons > 1
                        ? `Lesson 1 of ${preview.split.lessons} shown`
                        : undefined
                    }
                  />
                  <ModeCard
                    selected={mode === "whole"}
                    onSelect={() => setMode("whole")}
                    disabled={!preview.whole.allowed}
                    heading={`Keep as one lesson (${preview.whole.words.toLocaleString()} words)`}
                    detail={
                      preview.whole.allowed
                        ? "Type the whole note in one go. Good for short notes or a full read-through."
                        : `Too long for one lesson. The limit is ${WHOLE_MAX_WORDS.toLocaleString()} words.`
                    }
                    sample={finalText}
                  />
                </div>

                {resetsProgress && (
                  <p className="rounded-xl border border-[#B87333]/40 bg-[#F5E3C8]/70 px-3.5 py-2.5 text-xs text-[#5A3A1E]">
                    You changed the text or how it's split, so this lesson's saved progress and best WPM will be reset.
                  </p>
                )}
                {validation && !validation.ok && (
                  <p className="text-xs text-[#A33B20]">{validation.error}</p>
                )}
              </div>
            )
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-7 py-4 border-t border-[#1A120B]/10 bg-white/40">
          {step === 1 ? (
            <>
              <p className="text-xs text-[#A33B20] min-h-[1em]">{rawText || title ? step1Error ?? "" : ""}</p>
              <button
                type="button"
                onClick={goToPreview}
                disabled={Boolean(step1Error)}
                className={`${primaryButton} shrink-0 px-5 py-2`}
              >
                Preview →
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setStep(1)}
                className={`${glassButton} px-4 py-2 font-mono text-xs font-medium`}
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={!validation || !validation.ok}
                className={`${primaryButton} px-5 py-2`}
              >
                {entry ? "Save changes" : "Add to my course"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function CleaningSummary({
  changed,
  broken,
  hardChars,
}: {
  changed: number;
  broken: number;
  hardChars: string[];
}) {
  const notes: string[] = [];
  if (changed > 0)
    notes.push(
      `${changed} ${changed === 1 ? "character was" : "characters were"} made typeable (curly quotes, long dashes, emoji, formatting)`,
    );
  if (broken > 0)
    notes.push(`${broken} very long ${broken === 1 ? "word was" : "words were"} broken into pieces so ${broken === 1 ? "it fits" : "they fit"} on the line`);
  if (notes.length === 0 && hardChars.length === 0) {
    return <p className="text-xs text-[#3B2A1E]/80">Your text is ready to type as it is.</p>;
  }
  return (
    <div className="text-xs text-[#3B2A1E] flex flex-col gap-1">
      {notes.map((n) => (
        <p key={n}>• {n}.</p>
      ))}
      {hardChars.length > 0 && (
        <p>
          • Some characters may be hard to type on your keyboard:{" "}
          <span className="font-mono font-semibold">{hardChars.join(" ")}</span>
        </p>
      )}
    </div>
  );
}

function ModeCard({
  selected,
  onSelect,
  disabled = false,
  heading,
  detail,
  sample,
  footer,
}: {
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
  heading: string;
  detail: string;
  sample: string;
  footer?: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onSelect}
      className="custom-course-button mb-glass-btn mb-glass-text text-left flex flex-col gap-2 rounded-2xl p-4 disabled:opacity-50"
    >
      <span className="flex items-start gap-2.5">
        <span
          className={`mt-0.5 w-4 h-4 shrink-0 rounded-full border-2 ${
            selected ? "border-[#9A6324] bg-[#9A6324] shadow-[inset_0_0_0_3px_#FBF4E4]" : "border-[#1A120B]/30"
          }`}
          aria-hidden="true"
        />
        <span className="flex flex-col gap-0.5">
          <span className="font-editorial text-base font-bold leading-snug">{heading}</span>
          <span className="text-xs text-[#3B2A1E]/85 leading-snug">{detail}</span>
        </span>
      </span>
      <span className="block rounded-lg bg-white/70 border border-[#1A120B]/10 px-3 py-2 font-mono text-[12px] leading-relaxed text-[#3B2A1E] break-words">
        <span className="line-clamp-6">{sample}</span>
      </span>
      {footer && <span className="text-[11px] font-mono text-[#3B2A1E]/70">{footer}</span>}
    </button>
  );
}
