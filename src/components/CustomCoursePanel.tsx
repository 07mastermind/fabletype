import { useState } from "react";
import {
  entryPassages,
  MAX_ENTRIES,
  type CustomCourseStore,
  type CustomLessonEntry,
} from "../data/customCourse.ts";

export interface CustomCoursePanelProps {
  store: CustomCourseStore;
  isManaging: boolean;
  onToggleManage: () => void;
  onAdd: () => void;
  onEdit: (entry: CustomLessonEntry) => void;
  onDelete: (entryId: string) => void;
  onMove: (entryId: string, delta: -1 | 1) => void;
  /** Feedback from the last change, shown under the toolbar. */
  notice: { kind: "ok" | "error"; text: string } | null;
}

const primaryButton = "custom-course-button mb-glass-amber-btn rounded-full font-semibold text-sm disabled:opacity-40";
const glassButton = "custom-course-button mb-glass-btn mb-glass-text rounded-full font-mono";
const compactButton = "custom-course-button custom-course-button-compact h-8 shrink-0 rounded-full inline-flex items-center justify-center leading-none";
const compactGlassButton = `${compactButton} mb-glass-btn mb-glass-text font-mono`;

/** Toolbar and lesson manager for the student's own course. */
export function CustomCoursePanel({
  store,
  isManaging,
  onToggleManage,
  onAdd,
  onEdit,
  onDelete,
  onMove,
  notice,
}: CustomCoursePanelProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const isFull = store.entries.length >= MAX_ENTRIES;
  const hasEntries = store.entries.length > 0;

  return (
    <div className="custom-course-panel w-full flex flex-col gap-4 mb-8 select-text">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onAdd}
          disabled={isFull}
          title={isFull ? `You've reached ${MAX_ENTRIES} lessons` : "Add a new lesson"}
          className={`${primaryButton} px-4 py-2`}
        >
          + New lesson
        </button>
        {hasEntries && (
          <button
            type="button"
            onClick={() => {
              setConfirmDeleteId(null);
              onToggleManage();
            }}
            aria-expanded={isManaging}
            className={`${glassButton} px-3.5 py-2 text-xs font-medium`}
          >
            {isManaging ? "Done managing" : "Manage lessons"}
          </button>
        )}
      </div>

      {notice && (
        <p
          role="status"
          className={`text-xs font-medium px-3.5 py-2 rounded-xl w-fit ${
            notice.kind === "error" ? "bg-[#F6D9CF]/90 text-[#7A2A14]" : "bg-white/70 text-[#3B2A1E]"
          }`}
        >
          {notice.text}
        </p>
      )}

      {/* Lesson manager */}
      {isManaging && hasEntries && (
        <ul className="w-full mb-glass mb-glass-text rounded-[20px] divide-y divide-[#1A120B]/10 overflow-hidden">
          {store.entries.map((entry, idx) => {
            const parts = entryPassages(entry).length;
            const isConfirming = confirmDeleteId === entry.id;
            return (
              <li key={entry.id} className="flex flex-wrap items-center gap-2 px-4 py-3">
                <div className="flex-1 min-w-[160px]">
                  <p className="font-semibold text-sm text-[#1A120B] truncate">{entry.title}</p>
                  <p className="text-[11px] font-mono text-[#3B2A1E]/80">
                    {entry.mode === "whole" ? "One lesson" : `Split into ${parts}`} · {entry.text.split(" ").length} words
                  </p>
                </div>
                {isConfirming ? (
                  <div className="flex max-w-full items-center gap-2">
                    <span className="min-w-0 text-xs text-[#7A2A14] font-medium">Delete this lesson and its progress?</span>
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(entry.id);
                        setConfirmDeleteId(null);
                      }}
                      className={`${compactButton} custom-course-delete mb-glass-amber-btn px-3 text-xs font-semibold`}
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className={`${compactGlassButton} px-3 text-xs`}
                    >
                      Keep
                    </button>
                  </div>
                ) : (
                  <div className="flex max-w-full flex-wrap items-center gap-1.5">
                    <IconButton label="Move up" disabled={idx === 0} onClick={() => onMove(entry.id, -1)}>
                      ↑
                    </IconButton>
                    <IconButton
                      label="Move down"
                      disabled={idx === store.entries.length - 1}
                      onClick={() => onMove(entry.id, 1)}
                    >
                      ↓
                    </IconButton>
                    <button
                      type="button"
                      onClick={() => onEdit(entry)}
                      className={`${compactGlassButton} px-3 text-xs font-medium`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(entry.id)}
                      className={`${compactGlassButton} px-3 text-xs font-medium`}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {!hasEntries && (
        <div className="w-full mb-glass mb-glass-text rounded-[24px] px-6 py-10 flex flex-col items-center text-center gap-3">
          <p className="font-editorial text-2xl font-bold text-[#1A120B]">Your course is empty</p>
          <p className="text-sm text-[#3B2A1E] max-w-md leading-relaxed">
            Paste notes you want to learn, give them a title, and type them like any other lesson.
            Long notes can be split into short lessons automatically.
          </p>
          <button
            type="button"
            onClick={onAdd}
            className={`${primaryButton} mt-1 px-5 py-2.5`}
          >
            + Add your first lesson
          </button>
          <p className="text-[11px] font-mono text-[#3B2A1E]/70">Saved locally in this browser.</p>
        </div>
      )}
    </div>
  );
}

function IconButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`${compactGlassButton} w-8 text-sm disabled:opacity-30`}
    >
      {children}
    </button>
  );
}
