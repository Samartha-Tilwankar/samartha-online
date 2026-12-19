"use client";

import React from "react";
import Link from "next/link";
import { Activity, ArrowLeft, ExternalLink, Printer } from "lucide-react";
import { PROFILE } from "@/data/profile";

function SectionRule({ title }: { title: string }) {
  return (
    <div className="mt-5 mb-2.5 flex items-center gap-3">
      <h2 className="shrink-0 text-[15px] font-bold tracking-tight text-black">{title}</h2>
      <div className="h-[1.5px] flex-1 bg-[#991b1b]" />
    </div>
  );
}

export function NitTrichyResume() {
  return (
    <div className="min-h-screen bg-[#0b101b] py-6 px-3 sm:px-6 print:bg-white print:p-0">
      {/* Top Action Bar (hidden when printing) */}
      <div className="no-print mx-auto mb-5 flex max-w-[860px] flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-3 text-slate-100 shadow-lg">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Portfolio
          </Link>
          <span className="text-xs text-slate-400">
            Official NIT Trichy T&amp;P Format · Updated with Live Terminal, GitHub &amp; 6 Certificates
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

      {/* Printable A4 Resume Sheet (NIT Trichy T&P Format) */}
      <article className="mx-auto max-w-[860px] rounded-lg bg-white px-8 py-8 text-[#111827] shadow-2xl sm:px-12 sm:py-10 print:max-w-none print:rounded-none print:px-8 print:py-6 print:shadow-none">
        {/* Header Block matching NIT Trichy T&P format */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b-[1.5px] border-black pb-4">
          <div className="flex items-center gap-5">
            {/* NIT Trichy Seal Emblem */}
            <div className="flex h-[76px] w-[76px] shrink-0 flex-col items-center justify-center rounded-full border-[3px] border-[#8b1d1d] bg-[#fdf8f6] text-center shadow-xs">
              <span className="text-[8px] font-extrabold uppercase tracking-wider text-[#8b1d1d]">
                NIT TRICHY
              </span>
              <span className="my-0.5 text-[15px] font-black leading-none text-[#8b1d1d]">
                NITT
              </span>
              <span className="text-[7px] font-bold tracking-widest text-[#8b1d1d]">
                EST. 1964
              </span>
            </div>

            <div>
              <h1 className="text-[24px] font-extrabold leading-tight tracking-tight text-black">
                {PROFILE.fullName}
              </h1>
              <p className="mt-0.5 text-[13px] font-medium text-neutral-800">
                B.Tech – Chemical Engineering · National Institute of Technology, Tiruchirappalli
              </p>
              <div className="mt-1 grid grid-cols-1 gap-x-6 gap-y-0.5 text-[12px] text-neutral-800 sm:grid-cols-2">
                <span>
                  <strong>Gender:</strong> {PROFILE.gender} &nbsp;·&nbsp; <strong>DOB:</strong>{" "}
                  {PROFILE.dob}
                </span>
                <span>
                  <strong>Contact:</strong> {PROFILE.phone}
                </span>
                <span>
                  <strong>E-mail:</strong> {PROFILE.email}
                </span>
                <span>
                  <strong>Web / GitHub:</strong>{" "}
                  <a
                    href="https://samartha.online"
                    className="text-[#991b1b] underline-offset-2 hover:underline"
                  >
                    samartha.online
                  </a>{" "}
                  ·{" "}
                  <a
                    href={PROFILE.links.github}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#991b1b] underline-offset-2 hover:underline"
                  >
                    Samartha-Tilwankar
                  </a>
                </span>
              </div>
            </div>
          </div>

          {/* Site 3D Volatility Surface Emblem */}
          <div className="hidden h-[76px] w-[76px] shrink-0 overflow-hidden rounded border border-neutral-400 bg-black p-0.5 sm:block">
            <img
              src="/logo.png"
              alt="Samartha Tilwankar Quant Emblem"
              className="h-full w-full object-cover"
            />
          </div>
        </header>

        {/* 1. Educational Qualification */}
        <SectionRule title="Educational Qualification" />
        <table className="w-full border-collapse text-center text-[12.5px]">
          <thead>
            <tr className="bg-neutral-50 font-bold text-black">
              <th className="border border-neutral-700 px-3 py-1.5">Year</th>
              <th className="border border-neutral-700 px-3 py-1.5">Degree/Examination</th>
              <th className="border border-neutral-700 px-3 py-1.5">Institution/Board</th>
              <th className="border border-neutral-700 px-3 py-1.5">CGPA/Percentage</th>
            </tr>
          </thead>
          <tbody>
            {PROFILE.education.records.map((r) => (
              <tr key={`${r.year}-${r.degree}`}>
                <td className="border border-neutral-700 px-3 py-1.5">{r.year}</td>
                <td className="border border-neutral-700 px-3 py-1.5 font-medium">{r.degree}</td>
                <td className="border border-neutral-700 px-3 py-1.5">{r.institution}</td>
                <td className="border border-neutral-700 px-3 py-1.5 font-semibold">{r.score}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* 2. Academic Achievements */}
        <SectionRule title="Academic Achievements" />
        <ul className="list-disc space-y-1 pl-5 text-[12.5px] leading-relaxed text-neutral-900">
          <li>
            Cleared <strong>Pre-Regional Mathematical Olympiad (PRMO)</strong> in 9th grade (8th–12th
            grade criteria); <strong>Qualified for RMO (Top 1 in 300 from Maharashtra State)</strong>.
          </li>
          <li>
            Published a research paper titled{" "}
            <strong>&ldquo;UNIFICATION OF UNIVERSAL HEAT TRANSFER MECHANISMS&rdquo;</strong> in{" "}
            <strong>IRJMETS</strong> at the age of 14 using Overleaf (LaTeX).
          </li>
        </ul>

        {/* 3. Projects & Quantitative Systems */}
        <SectionRule title="Projects & Quantitative Systems" />
        <ul className="list-disc space-y-2 pl-5 text-[12.5px] leading-snug text-neutral-900">
          <li>
            <strong>Unified 24/7 Multi-Market Quant Terminal (samartha.online/terminal):</strong>{" "}
            Engineered a live 24/7 quantitative research terminal covering Crypto (Binance WS +
            Deribit Net GEX), US Equities/Options (Alpaca + Yahoo), and India NSE/BSE (Kotak Neo
            v3). Implements 8 event-clock timeframes (30S-EQ to 1D-EQ), a 4-alpha matrix (CVD
            Divergence, EVWAP8+OFI, WPE/SOTD, 34-Bucket VBP DOM), Rough Volatility (Hurst H) +
            Causal HAR-RV-CJ, and a 7-layer anti-lookahead audit (0.000000000000 leak diff).
          </li>
          <li>
            <strong>C++20 Trading Infrastructure Suite (GitHub — 4 Repositories):</strong> Built
            zero-allocation <strong>NASDAQ ITCH 5.0 / MoldUDP64 Feed Handler</strong> (lock-free
            SPSC ring buffer), <strong>Cache-Aligned L3 Order Book Arena</strong> (64-bit hardware
            bitscan BBO &amp; intrusive FIFO queues), <strong>Sub-Microsecond Pre-Trade Risk &amp;
            FIX 4.2 Gateway</strong> (atomic kill switch, fat-finger collar, STP), and{" "}
            <strong>Nanosecond LOB Matching Engine</strong> (<strong>310 ns median / 1.8 µs p99 ·
            4.6M ops/sec</strong>).
          </li>
          <li>
            <strong>Kalman-Filtered Statistical Arbitrage Engine (Python · GitHub):</strong>{" "}
            Adaptive cointegration &amp; Ornstein-Uhlenbeck mean-reversion pipeline with online
            Kalman hedge ratios and realistic spread/borrow fills (<strong>1.92 Sharpe · 6.4% Max DD</strong>).
          </li>
          <li>
            <strong>SVI Volatility Surface Calibrator &amp; Greeks Engine (Python/JAX · GitHub):</strong>{" "}
            Arbitrage-free SVI volatility surface fitting enforcing Gatheral butterfly/calendar
            constraints with JAX autodiff Greeks in 14 ms (<strong>&lt; 0.4 bps RMSE</strong>).
          </li>
          <li>
            <strong>Event-Driven Market Microstructure Simulator (Python/Cython · GitHub):</strong>{" "}
            Agent-based LOB simulator implementing Avellaneda-Stoikov quoting under Hawkes toxic
            order flow, reducing inventory variance by 38%.
          </li>
          <li>
            <strong>ML Integrated with TradingView &amp; Forex Collaboration:</strong> Built a live
            ML Logistic Regression forecasting indicator in PineScript synced with Alpaca API;
            collaborated with active Forex traders on indicator engineering &amp; MT5 workflows.
          </li>
        </ul>

        {/* 4. Verified Certifications */}
        <SectionRule title="Verified Certifications (Coursera)" />
        <div className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-[12px] text-neutral-900 sm:grid-cols-2">
          {PROFILE.certificates.map((cert) => (
            <div key={cert.id} className="flex items-start justify-between gap-2 border-b border-neutral-200 pb-1">
              <div>
                <div className="font-semibold text-black">{cert.title}</div>
                <div className="text-[11px] text-neutral-600">
                  {cert.issuerShort} · {cert.date}
                </div>
              </div>
              <a
                href={cert.verifyUrl}
                target="_blank"
                rel="noreferrer"
                className="no-print mt-0.5 inline-flex shrink-0 items-center gap-0.5 font-mono text-[10px] font-semibold text-[#991b1b] hover:underline"
              >
                Verify
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
            </div>
          ))}
        </div>

        {/* 5. Technical Skills */}
        <SectionRule title="Technical Skills" />
        <div className="space-y-1 text-[12.5px] text-neutral-900">
          {PROFILE.skills.map((grp) => (
            <div key={grp.group} className="grid grid-cols-1 sm:grid-cols-[190px_1fr]">
              <span className="font-bold text-black">{grp.group}</span>
              <span>: {grp.items.join(", ")}</span>
            </div>
          ))}
        </div>

        {/* 6. Extracurricular & Sports Activities */}
        <SectionRule title="Extracurricular & Sports Activities" />
        <ul className="list-disc space-y-1 pl-5 text-[12.5px] leading-snug text-neutral-900">
          {PROFILE.sports.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        {/* Official NIT Trichy T&P Footer */}
        <footer className="mt-7 border-t border-neutral-300 pt-2.5 text-center text-[11px] text-neutral-500">
          <div>Department of Training and Placement, NIT Trichy 620015</div>
          <div>Telephone : +91-431-2501081 &nbsp;·&nbsp; e-mail: tp@nitt.edu, tnp.nitt@gmail.com</div>
        </footer>
      </article>
    </div>
  );
}
