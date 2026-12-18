"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Command,
  Copy,
  FileText,
  Github,
  Linkedin,
  Mail,
  Moon,
  Printer,
  Sun,
  Terminal,
} from "lucide-react";
import { PROFILE, type ProjectItem, type ResearchNote } from "@/data/profile";
import { StochasticCanvas } from "./StochasticCanvas";
import { CommandPalette } from "./CommandPalette";
import { NoteModal } from "./NoteModal";

const NAV_ITEMS = [
  { id: "overview", num: "01", label: "Overview" },
  { id: "experience", num: "02", label: "Experience" },
  { id: "projects", num: "03", label: "Projects" },
  { id: "notes", num: "04", label: "Research Notes" },
  { id: "education", num: "05", label: "Education & Stack" },
  { id: "beyond", num: "06", label: "Beyond Quant" },
];

const PROJECT_CATEGORIES = [
  "All",
  "Quant / Alpha",
  "Low-Latency Systems",
  "ML / Math",
] as const;

export function PortfolioShell() {
  const [isDark, setIsDark] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof PROJECT_CATEGORIES)[number]>("All");
  const [expandedProject, setExpandedProject] = useState<string | null>(
    PROFILE.projects[0]?.id ?? null
  );
  const [activeNote, setActiveNote] = useState<ResearchNote | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [istTime, setIstTime] = useState<string>("");

  // Sync theme state on mount
  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  // Live IST clock (client-only to avoid hydration mismatch)
  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date());
        setIstTime(`${formatted} IST`);
      } catch {
        setIstTime("IST");
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  // Scroll spy for left navigation rail
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-15% 0px -65% 0px", threshold: 0.01 }
    );

    NAV_ITEMS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("samartha-theme", next ? "dark" : "light");
    } catch {}
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {}
  };

  const triggerPrint = () => {
    window.print();
  };

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Global keyboard shortcuts: Cmd/Ctrl+K, T (theme), P (print)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }

      if (inInput || paletteOpen || activeNote) return;

      if (e.key.toLowerCase() === "t" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        toggleTheme();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const filteredProjects: ProjectItem[] =
    selectedCategory === "All"
      ? PROFILE.projects
      : PROFILE.projects.filter((p) => p.category === selectedCategory);

  return (
    <>
      {/* ================================================================
          SCREEN EXPERIENCE (Hidden in Print Mode)
      ================================================================ */}
      <div className="no-print min-h-screen">
        {/* Top Utility Strip */}
        <header
          className="sticky top-0 z-30 border-b backdrop-blur-md"
          style={{
            borderColor: "var(--border)",
            backgroundColor: "color-mix(in srgb, var(--bg) 86%, transparent)",
          }}
        >
          <div className="mx-auto flex h-12 max-w-[1200px] items-center justify-between px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <a
                href="#overview"
                className="flex items-center gap-2 font-mono-tech text-xs font-medium tracking-tight"
                style={{ color: "var(--ink)" }}
              >
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: "var(--accent)" }}
                />
                {PROFILE.domain}
              </a>
              <span
                className="hidden sm:inline-block font-mono-tech text-[11px]"
                style={{ color: "var(--ink-muted)" }}
              >
                / {istTime || "IST"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/terminal"
                className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono-tech text-[11px] font-medium transition-colors hover:opacity-85"
                style={{
                  borderColor: "var(--accent)",
                  backgroundColor: "var(--accent-soft)",
                  color: "var(--accent)",
                }}
              >
                <Activity className="h-3 w-3" />
                <span>Live Terminal</span>
              </Link>

              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono-tech text-[11px] transition-colors hover:bg-[var(--surface-subtle)] cursor-pointer"
                style={{
                  borderColor: "var(--border)",
                  color: "var(--ink-secondary)",
                }}
              >
                <Command className="h-3 w-3" />
                <span>Jump</span>
                <kbd
                  className="ml-1 rounded border px-1 text-[10px]"
                  style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
                >
                  ⌘K
                </kbd>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono-tech text-[11px] transition-colors hover:bg-[var(--surface-subtle)] cursor-pointer"
                style={{
                  borderColor: "var(--border)",
                  color: "var(--ink-secondary)",
                }}
                title="Toggle Paper / Terminal theme (Press T)"
              >
                {isDark ? (
                  <>
                    <Sun className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Paper</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Terminal</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={triggerPrint}
                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono-tech text-[11px] font-medium transition-opacity hover:opacity-85 cursor-pointer"
                style={{
                  backgroundColor: "var(--ink)",
                  color: "var(--bg)",
                }}
              >
                <Printer className="h-3 w-3" />
                <span>Resume PDF</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main 2-Column Asymmetric Swiss Grid */}
        <div className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8 lg:py-14">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[290px_minmax(0,1fr)] xl:gap-16">
            {/* LEFT STICKY RAIL */}
            <aside className="lg:sticky lg:top-24 lg:self-start">
              {/* Availability Badge */}
              <div
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono-tech text-[10px] uppercase tracking-wider"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--surface)",
                  color: "var(--accent)",
                }}
              >
                <span className="relative flex h-2 w-2">
                  <span
                    className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
                    style={{ backgroundColor: "var(--accent)" }}
                  />
                  <span
                    className="relative inline-flex h-2 w-2 rounded-full"
                    style={{ backgroundColor: "var(--accent)" }}
                  />
                </span>
                {PROFILE.graduation} · Open to Internships
              </div>

              {/* Name & Identity */}
              <h1
                className="font-serif-display mt-5 text-5xl tracking-tight sm:text-[54px] leading-[0.98]"
                style={{ color: "var(--ink)" }}
              >
                {PROFILE.name}
              </h1>

              <p
                className="mt-3 text-sm font-medium leading-snug"
                style={{ color: "var(--ink-secondary)" }}
              >
                {PROFILE.headline}
              </p>

              {/* Compact Vitals Grid */}
              <div
                className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--border)",
                }}
              >
                {PROFILE.vitals.map((v) => (
                  <div
                    key={v.label}
                    className="px-3 py-2.5"
                    style={{ backgroundColor: "var(--surface)" }}
                  >
                    <div
                      className="font-mono-tech text-[9px] uppercase tracking-wider"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      {v.label}
                    </div>
                    <div
                      className="mt-0.5 text-xs font-medium leading-tight"
                      style={{ color: "var(--ink)" }}
                    >
                      {v.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Scroll-Spy Index Navigation */}
              <nav aria-label="Sections" className="mt-8 hidden lg:block">
                <ul className="space-y-1">
                  {NAV_ITEMS.map((item) => {
                    const active = activeSection === item.id;
                    return (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="group flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition-colors"
                          style={{
                            backgroundColor: active
                              ? "var(--surface-subtle)"
                              : "transparent",
                            color: active
                              ? "var(--ink)"
                              : "var(--ink-secondary)",
                            fontWeight: active ? 600 : 400,
                          }}
                        >
                          <span className="flex items-center gap-2.5">
                            <span
                              className="font-mono-tech text-[10px]"
                              style={{
                                color: active
                                  ? "var(--accent)"
                                  : "var(--ink-muted)",
                              }}
                            >
                              {item.num}
                            </span>
                            <span>{item.label}</span>
                          </span>
                          <span
                            className="h-px transition-all"
                            style={{
                              width: active ? "16px" : "0px",
                              backgroundColor: "var(--accent)",
                            }}
                          />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* Direct Contact & Links */}
              <div
                className="mt-7 border-t pt-5"
                style={{ borderColor: "var(--border)" }}
              >
                <button
                  type="button"
                  onClick={copyEmail}
                  className="flex w-full items-center justify-between rounded-lg border px-3 py-2 font-mono-tech text-xs transition-colors hover:bg-[var(--surface-subtle)] cursor-pointer"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface)",
                    color: "var(--ink)",
                  }}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Mail className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--accent)" }} />
                    <span className="truncate">{PROFILE.email}</span>
                  </span>
                  {copiedEmail ? (
                    <span className="flex items-center gap-1 text-[10px]" style={{ color: "var(--accent)" }}>
                      <Check className="h-3 w-3" /> Copied
                    </span>
                  ) : (
                    <Copy className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--ink-muted)" }} />
                  )}
                </button>

                <div className="mt-3 flex items-center gap-2">
                  <a
                    href={PROFILE.links.github}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-medium transition-colors hover:bg-[var(--surface-subtle)]"
                    style={{
                      borderColor: "var(--border)",
                      color: "var(--ink-secondary)",
                    }}
                  >
                    <Github className="h-3.5 w-3.5" />
                    GitHub
                  </a>
                  <a
                    href={PROFILE.links.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-medium transition-colors hover:bg-[var(--surface-subtle)]"
                    style={{
                      borderColor: "var(--border)",
                      color: "var(--ink-secondary)",
                    }}
                  >
                    <Linkedin className="h-3.5 w-3.5" />
                    LinkedIn
                  </a>
                </div>
              </div>
            </aside>

            {/* RIGHT MAIN CONTENT COLUMN */}
            <main className="space-y-16 sm:space-y-20">
              {/* 01 / OVERVIEW */}
              <section id="overview" className="scroll-mt-20">
                <SectionHeader num="01" title="Overview" meta={`AGE ${PROFILE.age} · QUANT & ENGINEERING`} />

                <div className="mt-5 space-y-4">
                  <p
                    className="font-serif-display text-2xl sm:text-3xl leading-[1.25] tracking-tight"
                    style={{ color: "var(--ink)" }}
                  >
                    Building fast systems and testing mathematical intuition against real market data.
                  </p>

                  <div className="space-y-3 text-[15px] leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                    {PROFILE.aboutParagraphs.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                </div>

                {/* Featured Live 24/7 Multi-Market Terminal Banner */}
                <Link
                  href="/terminal"
                  className="mt-6 group flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between transition-colors hover:border-[var(--accent)]"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                  }}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px] uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                      <span className="inline-block h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
                      <span>LIVE 24/7 MULTI-MARKET QUANT TERMINAL</span>
                    </div>
                    <p className="text-sm font-medium" style={{ color: "var(--ink)" }}>
                      Crypto 24/7 (Binance WS + Deribit GEX) · US Markets (SPY/QQQ) · India (NIFTY/SENSEX)
                    </p>
                    <p className="text-xs" style={{ color: "var(--ink-secondary)" }}>
                      8-TF event-clock 4-alpha engine, live 100ms L5 orderbook, 34-bucket VBP DOM, Rough Vol HAR-RV-CJ &amp; 7-layer zero-leakage audits.
                    </p>
                  </div>
                  <span
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 font-mono-tech text-xs font-medium transition-transform group-hover:translate-x-0.5"
                    style={{
                      backgroundColor: "var(--accent)",
                      color: "#06110d",
                    }}
                  >
                    Open Terminal
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </Link>

                {/* Interactive Quantitative Widget */}
                <div className="mt-5">
                  <StochasticCanvas />
                </div>
              </section>

              {/* 02 / EXPERIENCE */}
              <section id="experience" className="scroll-mt-20">
                <SectionHeader num="02" title="Experience" meta="WORK · RESEARCH · LEADERSHIP" />

                <div className="mt-6 space-y-6">
                  {PROFILE.experience.map((exp) => (
                    <article
                      key={exp.id}
                      className="rounded-xl border p-5 sm:p-6 transition-colors"
                      style={{
                        backgroundColor: "var(--surface)",
                        borderColor: "var(--border)",
                      }}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <h3 className="text-base font-semibold tracking-tight" style={{ color: "var(--ink)" }}>
                            {exp.role}
                          </h3>
                          <p className="mt-0.5 text-sm" style={{ color: "var(--ink-secondary)" }}>
                            {exp.organization} ·{" "}
                            <span style={{ color: "var(--ink-muted)" }}>{exp.location}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className="rounded-md px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-wider"
                            style={{
                              backgroundColor: "var(--accent-soft)",
                              color: "var(--accent)",
                            }}
                          >
                            {exp.type}
                          </span>
                          <span
                            className="font-mono-tech text-xs"
                            style={{ color: "var(--ink-muted)" }}
                          >
                            {exp.period}
                          </span>
                        </div>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                        {exp.summary}
                      </p>

                      <ul className="mt-4 space-y-2">
                        {exp.highlights.map((bullet, idx) => (
                          <li
                            key={idx}
                            className="flex gap-2.5 text-sm leading-relaxed"
                            style={{ color: "var(--ink-secondary)" }}
                          >
                            <span
                              className="mt-2 h-1 w-1 shrink-0 rounded-full"
                              style={{ backgroundColor: "var(--accent)" }}
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {exp.stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded border px-2 py-0.5 font-mono-tech text-[10px]"
                            style={{
                              borderColor: "var(--border)",
                              backgroundColor: "var(--surface-subtle)",
                              color: "var(--ink-secondary)",
                            }}
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              {/* 03 / SELECTED PROJECTS */}
              <section id="projects" className="scroll-mt-20">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <SectionHeader
                    num="03"
                    title="Projects"
                    meta={
                      selectedCategory === "All"
                        ? `${PROFILE.projects.length} SELECTED BUILDS`
                        : `${filteredProjects.length} OF ${PROFILE.projects.length} BUILDS`
                    }
                  />

                  {/* Filter Pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {PROJECT_CATEGORIES.map((cat) => {
                      const active = selectedCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedCategory(cat)}
                          className="rounded-md border px-2.5 py-1 font-mono-tech text-[11px] transition-colors cursor-pointer"
                          style={{
                            borderColor: active ? "var(--accent)" : "var(--border)",
                            backgroundColor: active ? "var(--accent-soft)" : "var(--surface)",
                            color: active ? "var(--accent)" : "var(--ink-secondary)",
                          }}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  {filteredProjects.map((project) => {
                    const isOpen = expandedProject === project.id;
                    return (
                      <article
                        key={project.id}
                        className="overflow-hidden rounded-xl border transition-colors"
                        style={{
                          backgroundColor: "var(--surface)",
                          borderColor: isOpen ? "var(--border-strong)" : "var(--border)",
                        }}
                      >
                        <div className="p-5 sm:p-6">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className="font-mono-tech text-[10px] uppercase tracking-wider"
                                  style={{ color: "var(--ink-muted)" }}
                                >
                                  {project.category} · {project.year}
                                </span>
                                <span
                                  className="rounded px-2 py-0.5 font-mono-tech text-[11px] font-medium"
                                  style={{
                                    backgroundColor: "var(--accent-soft)",
                                    color: "var(--accent)",
                                  }}
                                >
                                  {project.metric}
                                </span>
                              </div>
                              <h3 className="text-base sm:text-lg font-semibold tracking-tight" style={{ color: "var(--ink)" }}>
                                {project.title}
                              </h3>
                            </div>

                            {project.githubUrl && (
                              <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-mono-tech text-[11px] transition-colors hover:bg-[var(--surface-subtle)]"
                                style={{
                                  borderColor: "var(--border)",
                                  color: "var(--ink-secondary)",
                                }}
                              >
                                Code
                                <ArrowUpRight className="h-3 w-3" />
                              </a>
                            )}
                          </div>

                          <p className="mt-2.5 text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                            {project.tagline}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap gap-1.5">
                              {project.stack.map((tech) => (
                                <span
                                  key={tech}
                                  className="rounded border px-2 py-0.5 font-mono-tech text-[10px]"
                                  style={{
                                    borderColor: "var(--border)",
                                    backgroundColor: "var(--surface-subtle)",
                                    color: "var(--ink-secondary)",
                                  }}
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedProject(isOpen ? null : project.id)
                              }
                              className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-medium transition-opacity hover:opacity-75 cursor-pointer"
                              style={{ color: "var(--accent)" }}
                            >
                              {isOpen ? (
                                <>
                                  Hide Technical Spec <ChevronUp className="h-3.5 w-3.5" />
                                </>
                              ) : (
                                <>
                                  Technical Spec <ChevronDown className="h-3.5 w-3.5" />
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Expandable Technical Breakdown */}
                        {isOpen && (
                          <div
                            className="border-t px-5 py-4 sm:px-6"
                            style={{
                              borderColor: "var(--border)",
                              backgroundColor: "var(--surface-subtle)",
                            }}
                          >
                            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                              {project.description}
                            </p>

                            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                              <div>
                                <div
                                  className="font-mono-tech text-[10px] uppercase tracking-wider"
                                  style={{ color: "var(--ink-muted)" }}
                                >
                                  Architecture & Design
                                </div>
                                <ul className="mt-2 space-y-1.5">
                                  {project.architecture.map((item, idx) => (
                                    <li
                                      key={idx}
                                      className="flex gap-2 text-xs leading-relaxed"
                                      style={{ color: "var(--ink-secondary)" }}
                                    >
                                      <span style={{ color: "var(--accent)" }}>—</span>
                                      <span>{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              <div>
                                <div
                                  className="font-mono-tech text-[10px] uppercase tracking-wider"
                                  style={{ color: "var(--ink-muted)" }}
                                >
                                  Measured Results
                                </div>
                                <ul className="mt-2 space-y-1.5">
                                  {project.results.map((item, idx) => (
                                    <li
                                      key={idx}
                                      className="flex gap-2 text-xs leading-relaxed"
                                      style={{ color: "var(--ink-secondary)" }}
                                    >
                                      <span style={{ color: "var(--accent)" }}>✓</span>
                                      <span>{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>

              {/* 04 / RESEARCH NOTES & WRITING */}
              <section id="notes" className="scroll-mt-20">
                <SectionHeader num="04" title="Research Notes" meta="MICROSTRUCTURE · SYSTEMS · MATH" />

                <div
                  className="mt-6 divide-y overflow-hidden rounded-xl border"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface)",
                  }}
                >
                  {PROFILE.notes.map((note) => (
                    <button
                      key={note.id}
                      type="button"
                      onClick={() => setActiveNote(note)}
                      className="group flex w-full flex-col gap-2 p-5 text-left transition-colors hover:bg-[var(--surface-subtle)] sm:flex-row sm:items-center sm:justify-between cursor-pointer"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <div className="space-y-1 pr-4">
                        <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-wider">
                          <span style={{ color: "var(--accent)" }}>{note.topic}</span>
                          <span style={{ color: "var(--ink-muted)" }}>
                            · {note.date} · {note.readTime}
                          </span>
                        </div>
                        <h3 className="text-sm sm:text-base font-medium tracking-tight" style={{ color: "var(--ink)" }}>
                          {note.title}
                        </h3>
                        <p className="text-xs leading-relaxed line-clamp-2" style={{ color: "var(--ink-secondary)" }}>
                          {note.abstract}
                        </p>
                      </div>

                      <span
                        className="inline-flex shrink-0 items-center gap-1 font-mono-tech text-[11px] transition-transform group-hover:translate-x-0.5"
                        style={{ color: "var(--accent)" }}
                      >
                        Read <FileText className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              {/* 05 / EDUCATION & TECHNICAL STACK */}
              <section id="education" className="scroll-mt-20">
                <SectionHeader num="05" title="Education & Stack" meta="ACADEMICS · TOOLING" />

                <div
                  className="mt-6 rounded-xl border p-5 sm:p-6"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                  }}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold tracking-tight" style={{ color: "var(--ink)" }}>
                        {PROFILE.education.institution}
                      </h3>
                      <p className="mt-0.5 text-sm" style={{ color: "var(--ink-secondary)" }}>
                        {PROFILE.education.university}
                      </p>
                    </div>
                    <div className="font-mono-tech text-xs" style={{ color: "var(--ink-muted)" }}>
                      {PROFILE.education.period} · GPA {PROFILE.education.gpa}
                    </div>
                  </div>

                  {/* Honors */}
                  <div className="mt-4">
                    <div
                      className="font-mono-tech text-[10px] uppercase tracking-wider"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      Competitions & Honors
                    </div>
                    <ul className="mt-2 space-y-1.5">
                      {PROFILE.education.honors.map((h) => (
                        <li key={h} className="flex gap-2 text-sm" style={{ color: "var(--ink-secondary)" }}>
                          <span style={{ color: "var(--accent)" }}>•</span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Coursework */}
                  <div className="mt-5">
                    <div
                      className="font-mono-tech text-[10px] uppercase tracking-wider"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      Relevant Quantitative & CS Coursework
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {PROFILE.education.coursework.map((course) => (
                        <span
                          key={course}
                          className="rounded-md border px-2.5 py-1 text-xs"
                          style={{
                            borderColor: "var(--border)",
                            backgroundColor: "var(--surface-subtle)",
                            color: "var(--ink-secondary)",
                          }}
                        >
                          {course}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Technical Skills Matrix */}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {PROFILE.skills.map((group) => (
                    <div
                      key={group.group}
                      className="rounded-xl border p-4"
                      style={{
                        backgroundColor: "var(--surface)",
                        borderColor: "var(--border)",
                      }}
                    >
                      <div
                        className="font-mono-tech text-[10px] uppercase tracking-wider"
                        style={{ color: "var(--accent)" }}
                      >
                        {group.group}
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {group.items.map((item) => (
                          <span
                            key={item}
                            className="rounded border px-2 py-0.5 font-mono-tech text-[11px]"
                            style={{
                              borderColor: "var(--border)",
                              color: "var(--ink)",
                            }}
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 06 / BEYOND QUANT */}
              <section id="beyond" className="scroll-mt-20">
                <SectionHeader num="06" title="Beyond Quant" meta="BOOKS · INTERESTS · SIGNAL" />

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {PROFILE.beyondQuant.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border p-4"
                      style={{
                        backgroundColor: "var(--surface)",
                        borderColor: "var(--border)",
                      }}
                    >
                      <div
                        className="font-mono-tech text-[10px] uppercase tracking-wider"
                        style={{ color: "var(--accent)" }}
                      >
                        {item.label}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Reading List */}
                <div className="mt-5">
                  <div
                    className="mb-3 font-mono-tech text-[10px] uppercase tracking-wider"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    Bookshelf & Reading Notes
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {PROFILE.readingList.map((book) => (
                      <div
                        key={book.title}
                        className="rounded-xl border p-4"
                        style={{
                          backgroundColor: "var(--surface)",
                          borderColor: "var(--border)",
                        }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-medium leading-snug" style={{ color: "var(--ink)" }}>
                            {book.title}
                          </h4>
                          <span
                            className="shrink-0 rounded px-1.5 py-0.5 font-mono-tech text-[9px] uppercase"
                            style={{
                              backgroundColor:
                                book.status === "Reading"
                                  ? "var(--accent-soft)"
                                  : "var(--surface-subtle)",
                              color:
                                book.status === "Reading"
                                  ? "var(--accent)"
                                  : "var(--ink-muted)",
                            }}
                          >
                            {book.status}
                          </span>
                        </div>
                        <div className="mt-0.5 font-mono-tech text-[11px]" style={{ color: "var(--ink-muted)" }}>
                          {book.author}
                        </div>
                        <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                          {book.note}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* FOOTER */}
              <footer
                className="flex flex-wrap items-center justify-between gap-3 border-t pt-6 pb-10 font-mono-tech text-[11px]"
                style={{
                  borderColor: "var(--border)",
                  color: "var(--ink-muted)",
                }}
              >
                <div className="flex items-center gap-2">
                  <Terminal className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
                  <span>{PROFILE.domain} · Built with Next.js & TypeScript</span>
                </div>
                <div className="flex items-center gap-3">
                  <span>⌘K Command</span>
                  <span>·</span>
                  <span>T Theme</span>
                </div>
              </footer>
            </main>
          </div>
        </div>
      </div>

      {/* ================================================================
          DEDICATED ATS-CLEAN PRINT RESUME (Only visible on Print / Save PDF)
      ================================================================ */}
      <div className="hidden print-only text-black bg-white">
        <div className="border-b border-black pb-3">
          <h1 className="text-2xl font-bold tracking-tight">{PROFILE.fullName}</h1>
          <p className="text-xs mt-1">
            {PROFILE.headline} · {PROFILE.email} · {PROFILE.domain} · {PROFILE.links.github}
          </p>
        </div>

        <div className="mt-4">
          <h2 className="text-xs font-bold uppercase tracking-widest border-b border-neutral-300 pb-1">
            Education
          </h2>
          <div className="mt-2 flex justify-between text-xs">
            <div>
              <strong>{PROFILE.education.university}</strong> — {PROFILE.education.institution}
            </div>
            <div>
              {PROFILE.education.period} | GPA: {PROFILE.education.gpa}
            </div>
          </div>
          <p className="mt-1 text-xs text-neutral-700">
            <strong>Coursework:</strong> {PROFILE.education.coursework.join(", ")}
          </p>
        </div>

        <div className="mt-4">
          <h2 className="text-xs font-bold uppercase tracking-widest border-b border-neutral-300 pb-1">
            Experience
          </h2>
          <div className="mt-2 space-y-3">
            {PROFILE.experience.map((exp) => (
              <div key={exp.id} className="print-break-avoid">
                <div className="flex justify-between text-xs">
                  <strong>
                    {exp.role} — {exp.organization}
                  </strong>
                  <span>{exp.period}</span>
                </div>
                <ul className="mt-1 list-disc pl-4 text-xs space-y-0.5">
                  {exp.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <h2 className="text-xs font-bold uppercase tracking-widest border-b border-neutral-300 pb-1">
            Selected Quantitative & Engineering Projects
          </h2>
          <div className="mt-2 space-y-2.5">
            {PROFILE.projects.map((p) => (
              <div key={p.id} className="print-break-avoid">
                <div className="flex justify-between text-xs">
                  <strong>
                    {p.title} ({p.metric})
                  </strong>
                  <span>{p.stack.join(" · ")}</span>
                </div>
                <p className="text-xs mt-0.5">{p.tagline}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <h2 className="text-xs font-bold uppercase tracking-widest border-b border-neutral-300 pb-1">
            Technical Skills
          </h2>
          <div className="mt-1.5 space-y-1 text-xs">
            {PROFILE.skills.map((s) => (
              <div key={s.group}>
                <strong>{s.group}:</strong> {s.items.join(", ")}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modals */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onCopyEmail={copyEmail}
        onPrint={triggerPrint}
        onJump={jumpTo}
      />
      <NoteModal note={activeNote} onClose={() => setActiveNote(null)} />
    </>
  );
}

function SectionHeader({
  num,
  title,
  meta,
}: {
  num: string;
  title: string;
  meta: string;
}) {
  return (
    <div
      className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-3"
      style={{ borderColor: "var(--border)" }}
    >
      <div className="flex items-baseline gap-3">
        <span
          className="font-mono-tech text-xs font-medium"
          style={{ color: "var(--accent)" }}
        >
          {num}
        </span>
        <h2
          className="text-lg sm:text-xl font-semibold tracking-tight"
          style={{ color: "var(--ink)" }}
        >
          {title}
        </h2>
      </div>
      <span
        className="font-mono-tech text-[10px] uppercase tracking-widest"
        style={{ color: "var(--ink-muted)" }}
      >
        {meta}
      </span>
    </div>
  );
}
