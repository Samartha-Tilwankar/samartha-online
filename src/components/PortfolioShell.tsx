"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Command,
  Copy,
  Cpu,
  ExternalLink,
  FileText,
  Github,
  GraduationCap,
  Layers,
  Mail,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Terminal,
  Trophy,
} from "lucide-react";
import {
  PROFILE,
  type CertificateItem,
  type ProjectItem,
  type ResearchNote,
} from "@/data/profile";
import { StochasticCanvas } from "./StochasticCanvas";
import { OrderBookPlayground } from "./OrderBookPlayground";
import { CommandPalette } from "./CommandPalette";
import { NoteModal } from "./NoteModal";

const NAV_ITEMS = [
  { id: "overview", num: "01", label: "Overview" },
  { id: "terminal-showcase", num: "02", label: "Live Terminal" },
  { id: "projects", num: "03", label: "Projects & GitHub" },
  { id: "certificates", num: "04", label: "Certificates (6)" },
  { id: "resume-section", num: "05", label: "Resume & Academic" },
  { id: "notes", num: "06", label: "Research Notes" },
  { id: "beyond", num: "07", label: "Beyond Quant" },
];

const PROJECT_CATEGORIES = [
  "All",
  "Live Terminal",
  "Quant / Alpha",
  "Low-Latency Systems",
  "ML / Math",
] as const;

const CERT_CATEGORIES = [
  "All",
  "Quant & Trading",
  "Statistics & Math",
  "Deep Learning & LLMs",
] as const;

function issuerAccent(issuer: CertificateItem["issuerShort"]): {
  badge: string;
  dot: string;
} {
  if (issuer === "Google Cloud × NYIF") {
    return {
      badge: "border-emerald-500/35 bg-emerald-500/10 text-emerald-400",
      dot: "bg-emerald-400",
    };
  }
  if (issuer === "Johns Hopkins University") {
    return {
      badge: "border-sky-500/35 bg-sky-500/10 text-sky-400",
      dot: "bg-sky-400",
    };
  }
  return {
    badge: "border-violet-500/35 bg-violet-500/10 text-violet-400",
    dot: "bg-violet-400",
  };
}

export function PortfolioShell() {
  const [isDark, setIsDark] = useState(true);
  const [activeSection, setActiveSection] = useState("overview");
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof PROJECT_CATEGORIES)[number]>("All");
  const [selectedCertCat, setSelectedCertCat] =
    useState<(typeof CERT_CATEGORIES)[number]>("All");
  const [expandedProject, setExpandedProject] = useState<string | null>(
    PROFILE.projects[0]?.id ?? null
  );
  const [activeNote, setActiveNote] = useState<ResearchNote | null>(null);
  const [labTab, setLabTab] = useState<"lob" | "ou">("lob");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [istTime, setIstTime] = useState<string>("");

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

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

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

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

  const filteredCerts: CertificateItem[] =
    selectedCertCat === "All"
      ? PROFILE.certificates
      : PROFILE.certificates.filter((c) => c.category === selectedCertCat);

  return (
    <div className="min-h-screen">
      {/* Sticky Top Utility Bar */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          borderColor: "var(--border)",
          backgroundColor: "color-mix(in srgb, var(--bg) 84%, transparent)",
        }}
      >
        <div className="mx-auto flex h-14 max-w-[1220px] items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <a
              href="#overview"
              className="flex items-center gap-2.5 font-mono-tech text-xs font-semibold tracking-tight"
              style={{ color: "var(--ink)" }}
            >
              <img
                src="/logo.png"
                alt="samartha.online logo"
                width={28}
                height={28}
                className="h-7 w-7 rounded-lg border object-cover shadow-sm"
                style={{ borderColor: "var(--border-strong)" }}
              />
              <span>{PROFILE.domain}</span>
            </a>
            <span
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono-tech text-[10px]"
              style={{
                borderColor: "var(--border)",
                color: "var(--ink-muted)",
              }}
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              {istTime || "IST"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/terminal"
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono-tech text-[11px] font-semibold transition hover:opacity-90"
              style={{
                borderColor: "var(--accent)",
                backgroundColor: "var(--accent-soft)",
                color: "var(--accent)",
              }}
            >
              <Activity className="h-3.5 w-3.5" />
              <span>Live Terminal</span>
            </Link>

            <Link
              href="/resume"
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono-tech text-[11px] font-semibold transition hover:bg-[var(--surface-subtle)]"
              style={{
                borderColor: "var(--border-strong)",
                color: "var(--ink)",
              }}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Resume</span>
            </Link>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden md:inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono-tech text-[11px] transition hover:bg-[var(--surface-subtle)]"
              style={{
                borderColor: "var(--border)",
                color: "var(--ink-secondary)",
              }}
              aria-label="Open command palette"
            >
              <Command className="h-3 w-3" />
              <span>K</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition hover:bg-[var(--surface-subtle)]"
              style={{
                borderColor: "var(--border)",
                color: "var(--ink-secondary)",
              }}
              aria-label="Toggle color theme"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Two-Column Architectural Layout */}
      <div className="mx-auto grid max-w-[1220px] grid-cols-1 gap-10 px-4 py-8 sm:px-8 lg:grid-cols-[235px_minmax(0,1fr)] lg:gap-12 lg:py-12">
        {/* Left Sticky Navigation Rail */}
        <aside className="hidden lg:block">
          <div className="sticky top-22 space-y-6">
            <div>
              <div
                className="font-serif-display text-3xl leading-none tracking-tight"
                style={{ color: "var(--ink)" }}
              >
                {PROFILE.fullName}
              </div>
              <div
                className="mt-2 font-mono-tech text-[11px] leading-relaxed"
                style={{ color: "var(--ink-muted)" }}
              >
                NIT Trichy · B.Tech &apos;27
                <br />
                Quant Research &amp; Systems
              </div>
            </div>

            <nav aria-label="Section navigation" className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => jumpTo(item.id)}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-all"
                    style={{
                      backgroundColor: active ? "var(--accent-soft)" : "transparent",
                      color: active ? "var(--accent)" : "var(--ink-secondary)",
                      fontWeight: active ? 600 : 500,
                    }}
                  >
                    <span className="font-mono-tech text-[10px] opacity-70">{item.num}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Quick Links */}
            <div
              className="space-y-2 border-t pt-4 font-mono-tech text-[11px]"
              style={{ borderColor: "var(--border)" }}
            >
              <Link
                href="/terminal"
                className="flex items-center justify-between rounded-lg px-2 py-1.5 transition hover:bg-[var(--surface-subtle)]"
                style={{ color: "var(--accent)" }}
              >
                <span className="inline-flex items-center gap-2 font-semibold">
                  <Terminal className="h-3.5 w-3.5" />
                  24/7 Quant Terminal
                </span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/resume"
                className="flex items-center justify-between rounded-lg px-2 py-1.5 transition hover:bg-[var(--surface-subtle)]"
                style={{ color: "var(--ink-secondary)" }}
              >
                <span className="inline-flex items-center gap-2">
                  <FileText className="h-3.5 w-3.5" />
                  NIT Trichy Resume
                </span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href={PROFILE.links.github}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-lg px-2 py-1.5 transition hover:bg-[var(--surface-subtle)]"
                style={{ color: "var(--ink-secondary)" }}
              >
                <span className="inline-flex items-center gap-2">
                  <Github className="h-3.5 w-3.5" />
                  GitHub Repos
                </span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 transition hover:bg-[var(--surface-subtle)]"
                style={{ color: "var(--ink-secondary)" }}
              >
                <span className="inline-flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5" />
                  {copiedEmail ? `Copied ${PROFILE.email}` : PROFILE.email}
                </span>
                {copiedEmail ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </aside>

        {/* Right Primary Content Stream */}
        <main className="min-w-0 space-y-16">
          {/* ===================== 01. HERO / OVERVIEW ===================== */}
          <section id="overview" className="scroll-mt-20 space-y-8">
            <div className="space-y-5">
              <div
                className="inline-flex flex-wrap items-center gap-2 rounded-full border px-3 py-1 font-mono-tech text-[11px]"
                style={{
                  borderColor: "var(--accent)",
                  backgroundColor: "var(--accent-soft)",
                  color: "var(--accent)",
                }}
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                <span>NIT TRICHY &apos;27 · RMO QUALIFIER · 6 VERIFIED CERTS · LIVE TERMINAL</span>
              </div>

              <h1
                className="font-serif-display text-5xl leading-[1.03] tracking-tight sm:text-6xl"
                style={{ color: "var(--ink)" }}
              >
                {PROFILE.fullName}
              </h1>

              <p
                className="max-w-2xl text-base leading-relaxed sm:text-lg"
                style={{ color: "var(--ink-secondary)" }}
              >
                {PROFILE.subheadline}
              </p>

              {/* Primary Hero CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/terminal"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-400 px-5 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:opacity-95"
                >
                  <Activity className="h-4 w-4" />
                  Launch Live 24/7 Quant Terminal
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/resume"
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-5 py-3 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20"
                >
                  <FileText className="h-4 w-4" />
                  NIT Trichy Resume &amp; PDF
                </Link>

                <a
                  href={PROFILE.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition hover:bg-[var(--surface-subtle)]"
                  style={{
                    borderColor: "var(--border-strong)",
                    color: "var(--ink)",
                  }}
                >
                  <Github className="h-4 w-4" />
                  GitHub (7+ Repos)
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* 4 Key Vitals Strip */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {PROFILE.vitals.map((v) => (
                <div
                  key={v.label}
                  className="card-lift rounded-xl border p-4"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface)",
                  }}
                >
                  <div
                    className="font-mono-tech text-[10px] uppercase tracking-wider"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    {v.label}
                  </div>
                  <div
                    className="mt-1.5 text-sm font-bold tracking-tight"
                    style={{ color: "var(--ink)" }}
                  >
                    {v.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Interactive Quant Lab Switcher: Live C++20 L3 Order Book + OU Simulator */}
            <div
              className="overflow-hidden rounded-2xl border shadow-2xl"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--surface)",
              }}
            >
              <div
                className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--surface-subtle)",
                }}
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLabTab("lob")}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 font-mono-tech text-[11px] font-semibold transition ${
                      labTab === "lob"
                        ? "bg-cyan-400 text-slate-950 shadow-sm"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    01 · Live C++20 L3 Order Book Sandbox
                  </button>
                  <button
                    type="button"
                    onClick={() => setLabTab("ou")}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 font-mono-tech text-[11px] font-semibold transition ${
                      labTab === "ou"
                        ? "bg-indigo-400 text-slate-950 shadow-sm"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    02 · Ornstein-Uhlenbeck Spread Lab
                  </button>
                </div>
                <span className="font-mono-tech text-[10px]" style={{ color: "var(--ink-muted)" }}>
                  Interactive · Real-Time Client Engine
                </span>
              </div>
              {labTab === "lob" ? <OrderBookPlayground /> : <StochasticCanvas />}
            </div>
          </section>

          {/* ===================== 02. LIVE QUANT TERMINAL SHOWCASE ===================== */}
          <section id="terminal-showcase" className="scroll-mt-20">
            <div className="relative overflow-hidden rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-[#0b132b] via-[#0c1124] to-[#080b18] p-6 text-slate-100 shadow-2xl sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-2xl space-y-2.5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/10 px-3 py-1 font-mono-tech text-[11px] font-semibold text-cyan-300">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
                    FLAGSHIP LIVE SYSTEM · 24/7 PRODUCTION ENGINE
                  </div>
                  <h2 className="font-serif-display text-3xl text-white sm:text-4xl">
                    Unified Multi-Market Quant Terminal
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-300">
                    Built and deployed live on <span className="font-mono-tech text-cyan-300">samartha.online/terminal</span>.
                    Streams real-time <strong>Crypto 24/7</strong> (Binance 100ms L5 Order Book + Deribit Options Net GEX),
                    <strong> US Equities &amp; Options</strong> (Alpaca + yfinance), and <strong>India NSE/BSE</strong> (NIFTY / SENSEX / Kotak Neo v3)
                    through an 8-timeframe event-clock 4-alpha matrix with mathematical zero-lookahead verification.
                  </p>
                </div>

                <Link
                  href="/terminal"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-400 px-5 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:opacity-95"
                >
                  <Terminal className="h-4 w-4" />
                  Open Live Terminal
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              {/* Architecture Telemetry Strip */}
              <div className="mt-6 grid gap-3 sm:grid-cols-4">
                {[
                  {
                    label: "Markets Covered",
                    val: "Crypto · US · India",
                    sub: "Binance WS · Alpaca · Kotak Neo",
                  },
                  {
                    label: "Event-Clock Matrix",
                    val: "8 Timeframes",
                    sub: "30S-EQ → 1D-EQ causal volume bars",
                  },
                  {
                    label: "4 Orthogonal Alphas",
                    val: "CVD · OFI · WPE · DOM",
                    sub: "38% · 24% · 20% · 18% composite",
                  },
                  {
                    label: "7-Layer Causal Audit",
                    val: "0.000000000000",
                    sub: "3.5x corruption & t+1 open proof",
                  },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-slate-800/90 bg-slate-950/70 p-3.5"
                  >
                    <div className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                      {m.label}
                    </div>
                    <div className="mt-1 font-mono-tech text-sm font-bold text-emerald-300">
                      {m.val}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">{m.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ===================== 03. PROJECTS & GITHUB ===================== */}
          <section id="projects" className="scroll-mt-20 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div
                  className="font-mono-tech text-[11px] uppercase tracking-widest"
                  style={{ color: "var(--accent)" }}
                >
                  03 / Engineering &amp; GitHub Portfolio
                </div>
                <h2
                  className="mt-1 font-serif-display text-3xl sm:text-4xl"
                  style={{ color: "var(--ink)" }}
                >
                  Selected Quant &amp; Systems Projects
                </h2>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {PROJECT_CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className="cursor-pointer rounded-lg border px-3 py-1.5 font-mono-tech text-[11px] transition"
                      style={{
                        borderColor: active ? "var(--accent)" : "var(--border)",
                        backgroundColor: active ? "var(--accent-soft)" : "var(--surface)",
                        color: active ? "var(--accent)" : "var(--ink-secondary)",
                        fontWeight: active ? 600 : 500,
                      }}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              {filteredProjects.map((project) => {
                const expanded = expandedProject === project.id;
                return (
                  <article
                    key={project.id}
                    className="card-lift overflow-hidden rounded-2xl border"
                    style={{
                      borderColor: project.featured ? "color-mix(in srgb, var(--accent) 40%, var(--border))" : "var(--border)",
                      backgroundColor: "var(--surface)",
                    }}
                  >
                    <div className="p-5 sm:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px]">
                            <span
                              className="rounded-md px-2 py-0.5 font-semibold"
                              style={{
                                backgroundColor: "var(--accent-soft)",
                                color: "var(--accent)",
                              }}
                            >
                              {project.category}
                            </span>
                            <span style={{ color: "var(--ink-muted)" }}>{project.year}</span>
                            <span
                              className="rounded-md border px-2 py-0.5 font-semibold"
                              style={{
                                borderColor: "var(--border-strong)",
                                color: "var(--ink)",
                              }}
                            >
                              {project.metric}
                            </span>
                          </div>
                          <h3
                            className="text-lg font-bold tracking-tight sm:text-xl"
                            style={{ color: "var(--ink)" }}
                          >
                            {project.title}
                          </h3>
                          <p
                            className="max-w-2xl text-sm leading-relaxed"
                            style={{ color: "var(--ink-secondary)" }}
                          >
                            {project.tagline}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          {project.liveUrl && (
                            <Link
                              href={project.liveUrl}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 font-mono-tech text-[11px] font-bold text-slate-950 transition hover:bg-emerald-400"
                            >
                              <Activity className="h-3 w-3" />
                              Live
                            </Link>
                          )}
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 font-mono-tech text-[11px] font-semibold transition hover:bg-[var(--surface-subtle)]"
                              style={{
                                borderColor: "var(--border-strong)",
                                color: "var(--ink)",
                              }}
                            >
                              <Github className="h-3 w-3" />
                              Code
                              <ArrowUpRight className="h-3 w-3" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => setExpandedProject(expanded ? null : project.id)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition hover:bg-[var(--surface-subtle)]"
                            style={{
                              borderColor: "var(--border)",
                              color: "var(--ink-secondary)",
                            }}
                            aria-label="Toggle project details"
                          >
                            {expanded ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {project.stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border px-2 py-0.5 font-mono-tech text-[11px]"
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

                      {expanded && (
                        <div
                          className="mt-5 grid gap-5 border-t pt-5 text-sm sm:grid-cols-2"
                          style={{ borderColor: "var(--border)" }}
                        >
                          <div className="space-y-2">
                            <div
                              className="flex items-center gap-1.5 font-mono-tech text-[11px] font-bold uppercase tracking-wider"
                              style={{ color: "var(--ink)" }}
                            >
                              <Cpu className="h-3.5 w-3.5 text-emerald-400" />
                              Architecture
                            </div>
                            <ul
                              className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed"
                              style={{ color: "var(--ink-secondary)" }}
                            >
                              {project.architecture.map((line) => (
                                <li key={line}>{line}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="space-y-2">
                            <div
                              className="flex items-center gap-1.5 font-mono-tech text-[11px] font-bold uppercase tracking-wider"
                              style={{ color: "var(--ink)" }}
                            >
                              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                              Measured Results
                            </div>
                            <ul
                              className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed"
                              style={{ color: "var(--ink-secondary)" }}
                            >
                              {project.results.map((line) => (
                                <li key={line}>{line}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* ===================== 04. VERIFIED CERTIFICATES ===================== */}
          <section id="certificates" className="scroll-mt-20 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div
                  className="font-mono-tech text-[11px] uppercase tracking-widest"
                  style={{ color: "var(--accent)" }}
                >
                  04 / Verified Credentials (Coursera)
                </div>
                <h2
                  className="mt-1 font-serif-display text-3xl sm:text-4xl"
                  style={{ color: "var(--ink)" }}
                >
                  Certifications &amp; Specialized Training
                </h2>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {CERT_CATEGORIES.map((cat) => {
                  const active = selectedCertCat === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCertCat(cat)}
                      className="cursor-pointer rounded-lg border px-3 py-1.5 font-mono-tech text-[11px] transition"
                      style={{
                        borderColor: active ? "var(--accent)" : "var(--border)",
                        backgroundColor: active ? "var(--accent-soft)" : "var(--surface)",
                        color: active ? "var(--accent)" : "var(--ink-secondary)",
                        fontWeight: active ? 600 : 500,
                      }}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {filteredCerts.map((cert) => {
                const style = issuerAccent(cert.issuerShort);
                return (
                  <div
                    key={cert.id}
                    className="card-lift flex flex-col justify-between rounded-2xl border p-5"
                    style={{
                      borderColor: "var(--border)",
                      backgroundColor: "var(--surface)",
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-bold ${style.badge}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                          {cert.issuerShort}
                        </span>
                        <span
                          className="font-mono-tech text-[11px]"
                          style={{ color: "var(--ink-muted)" }}
                        >
                          {cert.date}
                        </span>
                      </div>

                      <h3
                        className="mt-3 text-base font-bold leading-snug tracking-tight"
                        style={{ color: "var(--ink)" }}
                      >
                        {cert.title}
                      </h3>
                      <p
                        className="mt-1 text-xs"
                        style={{ color: "var(--ink-secondary)" }}
                      >
                        {cert.instructor}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {cert.skills.map((sk) => (
                          <span
                            key={sk}
                            className="rounded-md border px-2 py-0.5 font-mono-tech text-[10px]"
                            style={{
                              borderColor: "var(--border)",
                              backgroundColor: "var(--surface-subtle)",
                              color: "var(--ink-secondary)",
                            }}
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div
                      className="mt-4 flex items-center justify-between border-t pt-3"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <span
                        className="inline-flex items-center gap-1 font-mono-tech text-[10px]"
                        style={{ color: "var(--ink-muted)" }}
                      >
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                        ID: {cert.verifyId}
                      </span>
                      <a
                        href={cert.verifyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-semibold transition hover:underline"
                        style={{ color: "var(--accent)" }}
                      >
                        Verify Credential
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ===================== 05. RESUME & ACADEMIC RECORD ===================== */}
          <section id="resume-section" className="scroll-mt-20 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div
                  className="font-mono-tech text-[11px] uppercase tracking-widest"
                  style={{ color: "var(--accent)" }}
                >
                  05 / Curriculum Vitae &amp; Academics
                </div>
                <h2
                  className="mt-1 font-serif-display text-3xl sm:text-4xl"
                  style={{ color: "var(--ink)" }}
                >
                  NIT Trichy Resume &amp; Background
                </h2>
              </div>

              <Link
                href="/resume"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
              >
                <FileText className="h-4 w-4" />
                Open Full NIT Trichy Resume / Save PDF
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Education Table Card */}
            <div
              className="overflow-hidden rounded-2xl border p-5 sm:p-6"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface)",
              }}
            >
              <div className="mb-4 flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-emerald-400" />
                <h3 className="text-sm font-bold" style={{ color: "var(--ink)" }}>
                  Educational Qualification
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr
                      className="border-b font-mono-tech text-[11px] uppercase"
                      style={{
                        borderColor: "var(--border)",
                        color: "var(--ink-muted)",
                      }}
                    >
                      <th className="py-2.5 pr-4">Year</th>
                      <th className="px-4 py-2.5">Degree / Examination</th>
                      <th className="px-4 py-2.5">Institution / Board</th>
                      <th className="py-2.5 pl-4 text-right">Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PROFILE.education.records.map((rec) => (
                      <tr
                        key={`${rec.year}-${rec.degree}`}
                        className="border-b last:border-0"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <td
                          className="py-3 pr-4 font-mono-tech"
                          style={{ color: "var(--ink-muted)" }}
                        >
                          {rec.year}
                        </td>
                        <td
                          className="px-4 py-3 font-semibold"
                          style={{ color: "var(--ink)" }}
                        >
                          {rec.degree}
                        </td>
                        <td
                          className="px-4 py-3"
                          style={{ color: "var(--ink-secondary)" }}
                        >
                          {rec.institution}
                        </td>
                        <td
                          className="py-3 pl-4 text-right font-mono-tech font-bold"
                          style={{ color: "var(--accent)" }}
                        >
                          {rec.score}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Experience & Achievements Timeline */}
            <div className="grid gap-4 sm:grid-cols-2">
              {PROFILE.experience.map((exp) => (
                <div
                  key={exp.id}
                  className="card-lift rounded-2xl border p-5"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2 font-mono-tech text-[10px]">
                    <span
                      className="rounded px-2 py-0.5 font-bold uppercase"
                      style={{
                        backgroundColor: "var(--accent-soft)",
                        color: "var(--accent)",
                      }}
                    >
                      {exp.type}
                    </span>
                    <span style={{ color: "var(--ink-muted)" }}>{exp.period}</span>
                  </div>
                  <h3
                    className="mt-2.5 text-base font-bold leading-snug"
                    style={{ color: "var(--ink)" }}
                  >
                    {exp.role}
                  </h3>
                  <div
                    className="mt-0.5 text-xs font-medium"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    {exp.organization}
                  </div>
                  <p
                    className="mt-2.5 text-xs leading-relaxed"
                    style={{ color: "var(--ink-secondary)" }}
                  >
                    {exp.summary}
                  </p>
                  <ul
                    className="mt-3 list-disc space-y-1 pl-4 text-xs leading-relaxed"
                    style={{ color: "var(--ink-secondary)" }}
                  >
                    {exp.highlights.slice(0, 2).map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Technical Stack */}
            <div className="grid gap-4 sm:grid-cols-2">
              {PROFILE.skills.map((grp) => (
                <div
                  key={grp.group}
                  className="rounded-2xl border p-5"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface)",
                  }}
                >
                  <div className="mb-3 flex items-center gap-2">
                    <Layers className="h-3.5 w-3.5 text-emerald-400" />
                    <h3
                      className="font-mono-tech text-xs font-bold uppercase tracking-wider"
                      style={{ color: "var(--ink)" }}
                    >
                      {grp.group}
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {grp.items.map((item) => (
                      <span
                        key={item}
                        className="rounded-md border px-2.5 py-1 font-mono-tech text-[11px]"
                        style={{
                          borderColor: "var(--border)",
                          backgroundColor: "var(--surface-subtle)",
                          color: "var(--ink-secondary)",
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

          {/* ===================== 06. RESEARCH NOTES ===================== */}
          <section id="notes" className="scroll-mt-20 space-y-6">
            <div>
              <div
                className="font-mono-tech text-[11px] uppercase tracking-widest"
                style={{ color: "var(--accent)" }}
              >
                06 / Quantitative Writing
              </div>
              <h2
                className="mt-1 font-serif-display text-3xl sm:text-4xl"
                style={{ color: "var(--ink)" }}
              >
                Research Notes
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {PROFILE.notes.map((note) => (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => setActiveNote(note)}
                  className="card-lift flex cursor-pointer flex-col justify-between rounded-2xl border p-5 text-left"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface)",
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between font-mono-tech text-[10px]">
                      <span style={{ color: "var(--accent)" }}>{note.topic}</span>
                      <span style={{ color: "var(--ink-muted)" }}>{note.readTime}</span>
                    </div>
                    <h3
                      className="mt-2 text-sm font-bold leading-snug"
                      style={{ color: "var(--ink)" }}
                    >
                      {note.title}
                    </h3>
                    <p
                      className="mt-2 text-xs leading-relaxed"
                      style={{ color: "var(--ink-secondary)" }}
                    >
                      {note.abstract}
                    </p>
                  </div>
                  <div
                    className="mt-4 truncate rounded-lg border px-2.5 py-1.5 font-mono-tech text-[10px]"
                    style={{
                      borderColor: "var(--border)",
                      backgroundColor: "var(--surface-subtle)",
                      color: "var(--ink-secondary)",
                    }}
                  >
                    {note.keyFormula}
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* ===================== 07. BEYOND QUANT & SPORTS ===================== */}
          <section id="beyond" className="scroll-mt-20 space-y-6 pb-12">
            <div>
              <div
                className="font-mono-tech text-[11px] uppercase tracking-widest"
                style={{ color: "var(--accent)" }}
              >
                07 / Athletics, Chess &amp; Reading
              </div>
              <h2
                className="mt-1 font-serif-display text-3xl sm:text-4xl"
                style={{ color: "var(--ink)" }}
              >
                Beyond the Terminal
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div
                className="rounded-2xl border p-5"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--surface)",
                }}
              >
                <div className="mb-3 flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-amber-400" />
                  <h3 className="text-sm font-bold" style={{ color: "var(--ink)" }}>
                    Sports &amp; Competitive Discipline
                  </h3>
                </div>
                <ul
                  className="list-disc space-y-2 pl-4 text-xs leading-relaxed"
                  style={{ color: "var(--ink-secondary)" }}
                >
                  {PROFILE.sports.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>

              <div
                className="rounded-2xl border p-5"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--surface)",
                }}
              >
                <div className="mb-3 flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-sky-400" />
                  <h3 className="text-sm font-bold" style={{ color: "var(--ink)" }}>
                    Core Quant &amp; Systems Reading
                  </h3>
                </div>
                <div className="space-y-2.5">
                  {PROFILE.readingList.map((b) => (
                    <div key={b.title} className="text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold" style={{ color: "var(--ink)" }}>
                          {b.title}
                        </span>
                        <span
                          className="shrink-0 font-mono-tech text-[10px]"
                          style={{ color: "var(--accent)" }}
                        >
                          {b.status}
                        </span>
                      </div>
                      <div style={{ color: "var(--ink-muted)" }}>{b.author}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <footer
              className="flex flex-wrap items-center justify-between gap-3 border-t pt-6 font-mono-tech text-[11px]"
              style={{
                borderColor: "var(--border)",
                color: "var(--ink-muted)",
              }}
            >
              <div className="flex items-center gap-2">
                <Award className="h-3.5 w-3.5 text-emerald-400" />
                <span>
                  {PROFILE.fullName} · NIT Trichy · {PROFILE.domain}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <Link href="/terminal" className="hover:underline" style={{ color: "var(--accent)" }}>
                  /terminal
                </Link>
                <Link href="/resume" className="hover:underline" style={{ color: "var(--ink-secondary)" }}>
                  /resume
                </Link>
                <a
                  href={PROFILE.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline"
                  style={{ color: "var(--ink-secondary)" }}
                >
                  github
                </a>
              </div>
            </footer>
          </section>
        </main>
      </div>

      {/* Interactive Modals */}
      <CommandPalette
        open={paletteOpen}
        isDark={isDark}
        onClose={() => setPaletteOpen(false)}
        onJump={(id) => {
          setPaletteOpen(false);
          jumpTo(id);
        }}
        onToggleTheme={() => {
          toggleTheme();
          setPaletteOpen(false);
        }}
        onPrint={() => {
          setPaletteOpen(false);
          window.location.href = "/resume";
        }}
        onCopyEmail={() => {
          void copyEmail();
          setPaletteOpen(false);
        }}
      />
      <NoteModal note={activeNote} onClose={() => setActiveNote(null)} />
    </div>
  );
}
