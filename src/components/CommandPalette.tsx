"use client";

import React, { useEffect, useState } from "react";
import { Search, ArrowRight, Sun, Moon, Printer, Copy, X } from "lucide-react";

interface CommandItem {
  id: string;
  label: string;
  group: string;
  shortcut?: string;
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onCopyEmail: () => void;
  onPrint: () => void;
  onJump: (sectionId: string) => void;
}

export function CommandPalette({
  open,
  onClose,
  isDark,
  onToggleTheme,
  onCopyEmail,
  onPrint,
  onJump,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const commands: CommandItem[] = [
    { id: "overview", label: "01 / Overview & Stochastic Sim", group: "Navigate", action: () => onJump("overview") },
    { id: "experience", label: "02 / Experience & Research", group: "Navigate", action: () => onJump("experience") },
    { id: "projects", label: "03 / Selected Projects", group: "Navigate", action: () => onJump("projects") },
    { id: "notes", label: "04 / Research Notes", group: "Navigate", action: () => onJump("notes") },
    { id: "education", label: "05 / Education & Stack", group: "Navigate", action: () => onJump("education") },
    { id: "beyond", label: "06 / Beyond Quant", group: "Navigate", action: () => onJump("beyond") },
    {
      id: "theme",
      label: isDark ? "Switch to Paper Light Mode" : "Switch to Terminal Dark Mode",
      group: "Actions",
      shortcut: "T",
      action: onToggleTheme,
    },
    {
      id: "email",
      label: "Copy Email Address",
      group: "Actions",
      action: onCopyEmail,
    },
    {
      id: "print",
      label: "Print / Save ATS Resume PDF",
      group: "Actions",
      shortcut: "P",
      action: onPrint,
    },
  ];

  const filtered = commands.filter((c) =>
    `${c.label} ${c.group}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-24 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-xl border shadow-2xl"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border-strong)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center gap-2.5 border-b px-4 py-3"
          style={{ borderColor: "var(--border)" }}
        >
          <Search className="h-4 w-4" style={{ color: "var(--ink-muted)" }} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to section or run command..."
            className="w-full bg-transparent text-sm outline-none"
            style={{ color: "var(--ink)" }}
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 hover:opacity-75 cursor-pointer"
            style={{ color: "var(--ink-muted)" }}
            aria-label="Close command palette"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-3 py-6 text-center font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
              No matching commands.
            </div>
          ) : (
            filtered.map((cmd) => (
              <button
                key={cmd.id}
                type="button"
                onClick={() => {
                  cmd.action();
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-[var(--surface-subtle)] cursor-pointer"
                style={{ color: "var(--ink)" }}
              >
                <span className="flex items-center gap-2.5">
                  {cmd.id === "theme" ? (
                    isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />
                  ) : cmd.id === "print" ? (
                    <Printer className="h-3.5 w-3.5" />
                  ) : cmd.id === "email" ? (
                    <Copy className="h-3.5 w-3.5" />
                  ) : (
                    <ArrowRight className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
                  )}
                  <span>{cmd.label}</span>
                </span>
                <span
                  className="font-mono-tech text-[10px] uppercase tracking-wider"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {cmd.shortcut ?? cmd.group}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
