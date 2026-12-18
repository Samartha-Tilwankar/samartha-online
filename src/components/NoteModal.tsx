"use client";

import React, { useEffect } from "react";
import { X, BookOpen } from "lucide-react";
import type { ResearchNote } from "@/data/profile";

interface NoteModalProps {
  note: ResearchNote | null;
  onClose: () => void;
}

export function NoteModal({ note, onClose }: NoteModalProps) {
  useEffect(() => {
    if (!note) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [note, onClose]);

  if (!note) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <article
        role="dialog"
        aria-modal="true"
        aria-label={note.title}
        className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl border p-6 sm:p-8 shadow-2xl"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border-strong)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider" style={{ color: "var(--accent)" }}>
            <BookOpen className="h-3.5 w-3.5" />
            <span>{note.topic}</span>
            <span style={{ color: "var(--ink-muted)" }}>· {note.date} · {note.readTime}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 transition-colors hover:bg-[var(--surface-subtle)] cursor-pointer"
            style={{ color: "var(--ink-muted)" }}
            aria-label="Close note"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h3 className="font-serif-display mt-3 text-3xl leading-tight" style={{ color: "var(--ink)" }}>
          {note.title}
        </h3>

        <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
          {note.abstract}
        </p>

        {/* Formula Callout */}
        <div
          className="mt-5 overflow-x-auto rounded-lg border px-4 py-3 font-mono-tech text-xs"
          style={{
            backgroundColor: "var(--surface-subtle)",
            borderColor: "var(--border)",
            color: "var(--ink)",
          }}
        >
          {note.keyFormula}
        </div>

        <div className="mt-6 space-y-5">
          {note.sections.map((sec) => (
            <div key={sec.heading}>
              <h4 className="text-sm font-semibold tracking-tight" style={{ color: "var(--ink)" }}>
                {sec.heading}
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                {sec.body}
              </p>
            </div>
          ))}
        </div>
      </article>
    </div>
  );
}
