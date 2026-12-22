"use client";

import React from "react";
import Link from "next/link";
import { Activity, ArrowLeft, ExternalLink, Printer } from "lucide-react";
import { PROFILE } from "@/data/profile";

function SectionRule({ title }: { title: string }) {
  return (
    <div className="mt-3 mb-1.5 border-b border-[#94a3b8] pb-0.5 print:mt-2.5 print:mb-1">
      <h2 className="text-[13.5px] font-bold tracking-tight text-[#1e3a5f] print:text-[12px]">
        {title}
      </h2>
    </div>
  );
}

export function NitTrichyResume() {
  return (
    <div className="min-h-screen bg-[#0b101b] py-5 px-2.5 sm:px-6 print:min-h-0 print:bg-white print:p-0">
      {/* Top Action Bar (hidden when printing) */}
      <div className="no-print mx-auto mb-4 flex max-w-[840px] flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-3 text-slate-100 shadow-lg">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Portfolio
          </Link>
          <span className="text-xs text-slate-400">
            1-Page ATS Single-Column Format · Clickable Links · Print-Ready A4
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/terminal"
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
          >
            <Activity className="h-3.5 w-3.5" />
            Live Terminal
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-slate-200"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* 1-Page ATS-Friendly Single-Column Resume */}
      <article className="mx-auto max-w-[840px] rounded-lg bg-white px-5 py-6 text-[#111827] shadow-2xl sm:px-10 sm:py-8 print:max-w-none print:rounded-none print:px-4 print:py-2 print:shadow-none">
        {/* ATS Header (Single-Column, No Graphics/Logos, No Gender/DOB) */}
        <header className="pb-1">
          <h1 className="text-[26px] font-bold leading-tight tracking-tight text-[#1e3a5f] print:text-[22px]">
            {PROFILE.fullName}
          </h1>
          <p className="mt-0.5 text-[12.5px] font-medium text-neutral-800 print:text-[11px]">
            B.Tech – Chemical Engineering (Final Year) · Pursuing CQF · NIT Tiruchirappalli
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-neutral-800 print:text-[10px]">
            <span>
              <strong>Contact:</strong> {PROFILE.phone}
            </span>
            <span className="text-neutral-400">|</span>
            <span>
              <strong>E-mail:</strong>{" "}
              <a
                href={`mailto:${PROFILE.email}`}
                className="text-[#1e3a5f] hover:underline"
              >
                {PROFILE.email}
              </a>
            </span>
            <span className="text-neutral-400">|</span>
            <span>
              <strong>Portfolio / GitHub:</strong>{" "}
              <a
                href="https://samartha.online"
                target="_blank"
                rel="noreferrer"
                className="text-[#1e3a5f] hover:underline"
              >
                samartha.online
              </a>{" "}
              ·{" "}
              <a
                href={PROFILE.links.github}
                target="_blank"
                rel="noreferrer"
                className="text-[#1e3a5f] hover:underline"
              >
                Samartha-Tilwankar
              </a>
            </span>
          </div>
        </header>

        {/* 1. Professional Summary */}
        <SectionRule title="Professional Summary" />
        <p className="text-[11.5px] leading-snug text-neutral-900 print:text-[10px] print:leading-[1.35]">
          Final-year B.Tech Chemical Engineering student at NIT Tiruchirappalli, currently pursuing the
          CQF and seeking Quantitative Research, Quantitative Trading, or Low-Latency Quant Developer
          roles. Built projects in statistical arbitrage, volatility surface calibration, market
          microstructure simulation, and C++20 trading infrastructure, backed by a live 24/7
          multi-market quant terminal and coursework from Johns Hopkins University and IBM.
          Qualified for RMO via PRMO in 9th grade.
        </p>

        {/* 2. Educational Qualification (Single-Column ATS Lines) */}
        <SectionRule title="Educational Qualification" />
        <div className="space-y-0.5 text-[11.5px] text-neutral-900 print:text-[10px] print:leading-[1.3]">
          {PROFILE.education.records.map((r) => (
            <div
              key={`${r.year}-${r.degree}`}
              className="flex flex-wrap items-baseline justify-between gap-x-4"
            >
              <span>
                <strong>{r.degree}</strong> | {r.institution} | CGPA/Percentage:{" "}
                <strong>{r.score}</strong>
              </span>
              <span className="shrink-0 text-neutral-700">{r.year}</span>
            </div>
          ))}
        </div>

        {/* 3. Technical Skills (Near Top for ATS) */}
        <SectionRule title="Technical Skills" />
        <div className="space-y-0.5 text-[11.5px] leading-snug text-neutral-900 print:text-[10px] print:leading-[1.3]">
          {PROFILE.skills.map((grp) => (
            <div key={grp.group}>
              <strong>{grp.group}:</strong> {grp.items.join(", ")}
            </div>
          ))}
        </div>

        {/* 4. Projects & Quantitative Systems (Title on own line + bullet below) */}
        <SectionRule title="Projects & Quantitative Systems" />
        <div className="space-y-1.5 text-[11.5px] leading-snug text-neutral-900 print:space-y-1 print:text-[9.8px] print:leading-[1.28]">
          <div>
            <div className="font-bold text-black">
              Live 24/7 Multi-Market Quant Terminal (
              <a
                href="https://samartha.online/terminal"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#1e3a5f] hover:underline"
              >
                samartha.online/terminal
              </a>
              )
            </div>
            <ul className="list-disc pl-4">
              <li>
                Built and deployed a live trading &amp; research terminal across Crypto (Binance live
                WebSocket + Deribit options GEX), US equities/options, and Indian NSE/BSE markets,
                running proprietary multi-horizon models with 7-layer walk-forward anti-lookahead
                validation (exact prefix-replay invariance and causal t+1 open execution).
              </li>
            </ul>
          </div>

          <div>
            <div className="font-bold text-black">
              C++20 Low-Latency Trading Infrastructure (
              <a
                href={PROFILE.links.github}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#1e3a5f] hover:underline"
              >
                GitHub — 4 Repos
              </a>
              )
            </div>
            <ul className="list-disc pl-4">
              <li>
                Wrote a zero-allocation NASDAQ ITCH 5.0 / MoldUDP64 feed handler (lock-free SPSC
                ring buffer), cache-aligned L3 order book arena (hardware bitscan BBO &amp; intrusive
                FIFO queues), sub-microsecond pre-trade risk &amp; FIX 4.2 gateway (kill switch,
                collars, STP), and matching engine benchmarked at 310 ns median / 1.8 µs p99 (4.6M
                ops/sec).
              </li>
            </ul>
          </div>

          <div>
            <div className="font-bold text-black">
              Kalman-Filtered Statistical Arbitrage (Python · GitHub)
            </div>
            <ul className="list-disc pl-4">
              <li>
                Built an adaptive cointegration and Ornstein-Uhlenbeck mean-reversion model using
                online Kalman hedge ratios with spread and borrow cost modeling, backtested over a
                2-year out-of-sample window (1.92 Sharpe, 6.4% Max DD).
              </li>
            </ul>
          </div>

          <div>
            <div className="font-bold text-black">
              SVI Volatility Surface &amp; Greeks Engine (Python/JAX · GitHub)
            </div>
            <ul className="list-disc pl-4">
              <li>
                Implemented arbitrage-free SVI surface calibration enforcing Gatheral butterfly and
                calendar constraints, computing Greeks via JAX autodiff in 14 ms (&lt; 0.4 bps RMSE).
              </li>
            </ul>
          </div>

          <div>
            <div className="font-bold text-black">
              Market Microstructure &amp; Execution Simulator (Python/Cython · GitHub)
            </div>
            <ul className="list-disc pl-4">
              <li>
                Built an event-driven LOB simulator testing Avellaneda-Stoikov market making under
                Hawkes toxic order flow, reducing simulated inventory variance by 38%.
              </li>
            </ul>
          </div>

          <div>
            <div className="font-bold text-black">
              ML Indicators &amp; Forex Trading Collaboration
            </div>
            <ul className="list-disc pl-4">
              <li>
                Developed a live Machine Learning (Logistic Regression) indicator in PineScript
                connected to Alpaca API, and collaborated with active Forex traders on signal testing
                and MT5 workflows.
              </li>
            </ul>
          </div>
        </div>

        {/* 5. Academic Achievements */}
        <SectionRule title="Academic Achievements" />
        <ul className="list-disc space-y-0.5 pl-4 text-[11.5px] leading-snug text-neutral-900 print:text-[9.8px] print:leading-[1.28]">
          <li>
            Cleared <strong>Pre-Regional Mathematical Olympiad (PRMO)</strong> in 9th grade (8th–12th
            grade criteria); <strong>Qualified for RMO</strong> (top ~0.3%, 1 in 300 qualifiers from
            Maharashtra State).
          </li>
          <li>
            Published a research paper titled{" "}
            <strong>&ldquo;UNIFICATION OF UNIVERSAL HEAT TRANSFER MECHANISMS&rdquo;</strong> in{" "}
            <strong>IRJMETS</strong> at age 14 using Overleaf (LaTeX).
          </li>
        </ul>

        {/* 6. Verified Certifications (Coursera) */}
        <SectionRule title="Verified Certifications (Coursera)" />
        <div className="space-y-0.5 text-[11.5px] text-neutral-900 print:text-[9.8px] print:leading-[1.28]">
          {PROFILE.certificates.map((cert) => (
            <div
              key={cert.id}
              className="flex flex-wrap items-baseline justify-between gap-x-3"
            >
              <span>
                <strong>{cert.title}</strong> | {cert.issuerShort}{" "}
                <a
                  href={cert.verifyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ml-1 inline-flex items-center gap-0.5 text-[10px] font-medium text-[#1e3a5f] hover:underline"
                >
                  [Verify]
                  <ExternalLink className="no-print h-2.5 w-2.5" />
                </a>
              </span>
              <span className="shrink-0 text-neutral-700">{cert.date}</span>
            </div>
          ))}
        </div>

        {/* 7. Extracurricular & Sports Activities */}
        <SectionRule title="Extracurricular & Sports Activities" />
        <ul className="list-disc space-y-0.5 pl-4 text-[11.5px] leading-snug text-neutral-900 print:text-[9.8px] print:leading-[1.28]">
          {PROFILE.sports.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </article>
    </div>
  );
}
