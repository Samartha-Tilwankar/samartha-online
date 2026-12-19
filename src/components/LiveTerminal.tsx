"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  Cpu,
  Globe,
  Layers,
  Radio,
  RefreshCw,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Zap,
} from "lucide-react";
import { DESK_META, type DeskAsset, type DeskId } from "@/lib/marketCatalog";
import type { EngineMode, HorizonResult, RoughVolResult, VbpBucket } from "@/lib/quantEngine";

interface OptionsLabData {
  underlying: string;
  spot: number;
  contractsCount: number;
  iv30Pct: number;
  netGexM: number;
  regime: string;
  callWall: number;
  putWall: number;
  gexByStrike: { strike: number; gexM: number }[];
  ivSmile: { strike: number; ivPct: number }[];
}

interface NewsData {
  score: number;
  items: {
    time: string;
    headline: string;
    sentiment: "BULLISH" | "BEARISH" | "NEUTRAL";
    tag: string;
  }[];
}

interface TerminalPayload {
  ok: boolean;
  timestamp: number;
  desk: DeskId;
  engine?: EngineMode;
  asset: DeskAsset;
  spot: number;
  confluence: { buy: number; sell: number; hold: number };
  auditBadge: string;
  allPass: boolean;
  horizons: HorizonResult[];
  vbpDom: VbpBucket[];
  roughVol: RoughVolResult | null;
  optionsLab: OptionsLabData | null;
  news: NewsData;
}

interface LiveWhalePrint {
  ts: string;
  side: "TAKER BUY" | "TAKER SELL";
  price: number;
  qty: number;
  usdK: number;
}

interface LiveDepthState {
  status: string;
  msgs: number;
  ltp: number | null;
  spreadBps: number | null;
  pushPct: number;
  bids: [number, number][];
  asks: [number, number][];
  whales: LiveWhalePrint[];
}

const INITIAL_DEPTH: LiveDepthState = {
  status: "CONNECTING",
  msgs: 0,
  ltp: null,
  spreadBps: null,
  pushPct: 0,
  bids: [],
  asks: [],
  whales: [],
};

function fmtPx(px: number, currency: "$" | "₹"): string {
  if (!Number.isFinite(px) || px <= 0) return "—";
  if (px < 10) return `${currency}${px.toFixed(4)}`;
  return `${currency}${px.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function LiveTerminal() {
  const [desk, setDesk] = useState<DeskId>("crypto");
  const [symbol, setSymbol] = useState<string>(DESK_META.crypto.defaultAsset);
  const [engineMode, setEngineMode] = useState<EngineMode>("of_entropy");
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<TerminalPayload | null>(null);
  const [depth, setDepth] = useState<LiveDepthState>(INITIAL_DEPTH);
  const [clocks, setClocks] = useState({ utc: "", ist: "", et: "" });

  const wsRef = useRef<WebSocket | null>(null);

  // Live UTC / IST / ET clocks
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      try {
        setClocks({
          utc: new Intl.DateTimeFormat("en-GB", {
            timeZone: "UTC",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
          }).format(now),
          ist: new Intl.DateTimeFormat("en-GB", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
          }).format(now),
          et: new Intl.DateTimeFormat("en-GB", {
            timeZone: "America/New_York",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
          }).format(now),
        });
      } catch {}
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const fetchSnapshot = useCallback(async (targetDesk: DeskId, targetSym: string, targetEngine: EngineMode) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/terminal?desk=${encodeURIComponent(targetDesk)}&symbol=${encodeURIComponent(targetSym)}&engine=${encodeURIComponent(targetEngine)}`,
        { cache: "no-store" }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as TerminalPayload;
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load market snapshot");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSnapshot(desk, symbol, engineMode);
  }, [desk, symbol, engineMode, fetchSnapshot]);

  // 60s auto-refresh loop
  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => {
      fetchSnapshot(desk, symbol, engineMode);
    }, 60000);
    return () => clearInterval(id);
  }, [autoRefresh, desk, symbol, engineMode, fetchSnapshot]);

  // Live 24/7 Binance Multiplexed WebSocket (aggTrade + depth5@100ms) on Crypto Desk
  useEffect(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    if (desk !== "crypto") {
      setDepth({ ...INITIAL_DEPTH, status: "SNAPSHOT (60s)" });
      return;
    }

    const asset = DESK_META.crypto.assets.find((a) => a.id === symbol);
    const streamName = asset?.binanceStream;
    if (!streamName) return;

    setDepth({ ...INITIAL_DEPTH, status: "CONNECTING" });

    let cancelled = false;
    const hosts = [
      `wss://data-stream.binance.vision/stream?streams=${streamName}@aggTrade/${streamName}@depth5@100ms`,
      `wss://stream.binance.com:9443/stream?streams=${streamName}@aggTrade/${streamName}@depth5@100ms`,
    ];

    const whaleMinUsd = symbol === "BTCUSDT" || symbol === "ETHUSDT" ? 25000 : 10000;

    const connectHost = (hostIdx: number) => {
      if (cancelled || hostIdx >= hosts.length) return;
      try {
        const ws = new WebSocket(hosts[hostIdx]);
        wsRef.current = ws;

        ws.onopen = () => {
          if (!cancelled) {
            setDepth((prev) => ({
              ...prev,
              status: hostIdx === 0 ? "LIVE · BINANCE VISION WS" : "LIVE · BINANCE GLOBAL WS",
            }));
          }
        };

        ws.onmessage = (evt) => {
          if (cancelled) return;
          try {
            const msg = JSON.parse(String(evt.data));
            const st = String(msg?.stream ?? "");
            const d = msg?.data;
            if (!d) return;

            if (st.includes("@depth5")) {
              const bids: [number, number][] = (d.bids ?? []).slice(0, 5).map((x: string[]) => [Number(x[0]), Number(x[1])]);
              const asks: [number, number][] = (d.asks ?? []).slice(0, 5).map((x: string[]) => [Number(x[0]), Number(x[1])]);
              const bn = bids.reduce((acc, [p, q]) => acc + p * q, 0);
              const an = asks.reduce((acc, [p, q]) => acc + p * q, 0);
              const pushPct = bn + an > 0 ? ((bn - an) / (bn + an)) * 100 : 0;
              const bestB = bids[0]?.[0] ?? 0;
              const bestA = asks[0]?.[0] ?? 0;
              const spr = bestB > 0 && bestA >= bestB ? ((bestA - bestB) / (0.5 * (bestA + bestB))) * 10000 : null;

              setDepth((prev) => ({
                ...prev,
                msgs: prev.msgs + 1,
                bids,
                asks,
                pushPct,
                spreadBps: spr,
                ltp: prev.ltp ?? (bestB > 0 && bestA > 0 ? 0.5 * (bestB + bestA) : null),
              }));
            } else if (st.includes("@aggTrade")) {
              const px = Number(d.p);
              const qty = Number(d.q);
              const isBuyerMaker = Boolean(d.m);
              const usd = px * qty;
              setDepth((prev) => {
                const nextWhales =
                  usd >= whaleMinUsd
                    ? [
                        {
                          ts: new Date().toISOString().slice(11, 19),
                          side: (isBuyerMaker ? "TAKER SELL" : "TAKER BUY") as "TAKER BUY" | "TAKER SELL",
                          price: px,
                          qty,
                          usdK: usd / 1000,
                        },
                        ...prev.whales,
                      ].slice(0, 14)
                    : prev.whales;
                return {
                  ...prev,
                  msgs: prev.msgs + 1,
                  ltp: Number.isFinite(px) && px > 0 ? px : prev.ltp,
                  whales: nextWhales,
                };
              });
            }
          } catch {}
        };

        ws.onerror = () => {
          if (!cancelled && hostIdx + 1 < hosts.length) {
            ws.close();
            connectHost(hostIdx + 1);
          }
        };

        ws.onclose = () => {
          if (!cancelled) {
            setDepth((prev) =>
              prev.status.startsWith("LIVE") ? { ...prev, status: "RECONNECTING" } : prev
            );
          }
        };
      } catch {
        if (hostIdx + 1 < hosts.length) connectHost(hostIdx + 1);
      }
    };

    connectHost(0);
    return () => {
      cancelled = true;
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [desk, symbol]);

  const handleDeskChange = (nextDesk: DeskId) => {
    setDesk(nextDesk);
    setSymbol(DESK_META[nextDesk].defaultAsset);
  };

  const deskCfg = DESK_META[desk];
  const activeAsset = deskCfg.assets.find((a) => a.id === symbol) ?? deskCfg.assets[0];
  const liveSpot = desk === "crypto" && depth.ltp ? depth.ltp : data?.spot ?? 0;

  return (
    <div className="min-h-screen bg-[#080b10] text-[#e2e8f0] font-sans">
      {/* Top Sticky Control Bar */}
      <header className="sticky top-0 z-40 border-b border-[#1b2230] bg-[#080b10]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-md border border-[#1f2937] bg-[#0f141d] px-2.5 py-1 font-mono-tech text-[11px] text-[#94a3b8] transition-colors hover:border-[#34d399]/50 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <img
                src="/logo.png"
                alt="samartha.online logo"
                width={18}
                height={18}
                className="h-[18px] w-[18px] rounded object-cover"
              />
              samartha.online
            </Link>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span className="font-mono-tech text-xs font-semibold tracking-tight text-white">
                UNIFIED QUANT TERMINAL
              </span>
            </div>
          </div>

          {/* 3-Desk Switcher */}
          <div className="flex items-center gap-1 rounded-lg border border-[#1e2636] bg-[#0d1118] p-1">
            {(["crypto", "us", "india"] as DeskId[]).map((dId) => {
              const active = desk === dId;
              return (
                <button
                  key={dId}
                  type="button"
                  onClick={() => handleDeskChange(dId)}
                  className={`rounded-md px-3 py-1 font-mono-tech text-[11px] font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/35"
                      : "text-[#8b96a8] hover:text-white border border-transparent"
                  }`}
                >
                  {dId === "crypto"
                    ? "₿ Crypto 24/7"
                    : dId === "us"
                    ? "US Markets"
                    : "India NSE/BSE"}
                </button>
              );
            })}
          </div>

          {/* Dual-Engine Switcher: Pure Orderflow+Entropy (Zero EMA) vs Trend+ER (v2.2) */}
          <div className="flex items-center gap-1 rounded-lg border border-[#1e2636] bg-[#0d1118] p-1">
            {(
              [
                { id: "of_entropy" as EngineMode, label: "Orderflow + Entropy (Zero EMA)" },
                { id: "trend_er" as EngineMode, label: "Trend + ER (v2.2)" },
              ] as const
            ).map((m) => {
              const active = engineMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setEngineMode(m.id)}
                  className={`rounded-md px-2.5 py-1 font-mono-tech text-[10px] font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-sky-500/15 text-sky-300 border border-sky-500/35"
                      : "text-[#8b96a8] hover:text-white border border-transparent"
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          {/* Asset Selector & Refresh Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              aria-label="Select instrument"
              className="rounded-md border border-[#243044] bg-[#0f1520] px-2.5 py-1.5 font-mono-tech text-xs text-white outline-none focus:border-emerald-400"
            >
              {deskCfg.assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>

            <label className="inline-flex items-center gap-1.5 rounded-md border border-[#1f2937] bg-[#0f141d] px-2.5 py-1.5 font-mono-tech text-[11px] text-[#94a3b8] cursor-pointer">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="accent-emerald-400"
              />
              Auto 60s
            </label>

            <button
              type="button"
              onClick={() => fetchSnapshot(desk, symbol, engineMode)}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-3 py-1.5 font-mono-tech text-[11px] font-semibold text-[#06110d] transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-5 sm:px-6">
        {/* Telemetry Banner */}
        <section className="rounded-xl border border-[#1e2636] bg-[#0d121b] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-sky-400">
                <Zap className="h-3.5 w-3.5" />
                <span>{deskCfg.name}</span>
                <span className="text-[#475569]">·</span>
                <span className="text-[#94a3b8]">{deskCfg.sessionDesc}</span>
              </div>
              <h1 className="mt-1 text-xl sm:text-2xl font-semibold tracking-tight text-white">
                {activeAsset.label}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono-tech text-[11px] font-medium ${
                  data?.allPass !== false
                    ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                    : "border-amber-500/35 bg-amber-500/10 text-amber-300"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {data?.auditBadge ?? "7-LAYER AUDIT: VERIFYING..."}
              </span>

              {desk === "crypto" && (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 font-mono-tech text-[11px] text-sky-300">
                  <Radio className="h-3.5 w-3.5" />
                  {depth.status} ({depth.msgs.toLocaleString()} msgs)
                </span>
              )}
            </div>
          </div>

          {/* Key Live Metrics Grid */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            <MetricTile
              label="Live Price (LTP)"
              value={fmtPx(liveSpot, activeAsset.currency)}
              sub={
                desk === "crypto" && depth.spreadBps !== null
                  ? `Spread ${depth.spreadBps.toFixed(2)} bps`
                  : deskCfg.feedSummary.split("+")[0].trim()
              }
              accent="text-white"
            />
            <MetricTile
              label="8-TF Confluence"
              value={
                data
                  ? `${data.confluence.buy}B / ${data.confluence.sell}S / ${data.confluence.hold}H`
                  : "—"
              }
              sub={
                engineMode === "of_entropy"
                  ? "Pure CVD + Dual-WPE · Zero EMA"
                  : "EMA8/21 Trend · Edge/Cost + ER Gate"
              }
              accent={
                data && data.confluence.buy > data.confluence.sell
                  ? "text-emerald-400"
                  : data && data.confluence.sell > data.confluence.buy
                  ? "text-rose-400"
                  : "text-slate-300"
              }
            />
            <MetricTile
              label={desk === "crypto" ? "Live L5 OB Push" : "Rough Vol Hurst H"}
              value={
                desk === "crypto"
                  ? `${depth.pushPct >= 0 ? "+" : ""}${depth.pushPct.toFixed(1)}%`
                  : data?.roughVol
                  ? `H = ${data.roughVol.hurstH.toFixed(3)}`
                  : "—"
              }
              sub={
                desk === "crypto"
                  ? "Binance 100ms 5-Level Book"
                  : data?.roughVol?.regime ?? "Daily Variogram"
              }
              accent={
                desk === "crypto"
                  ? depth.pushPct >= 10
                    ? "text-emerald-400"
                    : depth.pushPct <= -10
                    ? "text-rose-400"
                    : "text-slate-200"
                  : "text-violet-300"
              }
            />
            <MetricTile
              label="HAR-RV-CJ 5d Vol"
              value={data?.roughVol ? `${data.roughVol.harForecastPct.toFixed(1)}%` : "—"}
              sub={
                data?.roughVol
                  ? `OOS R² ${data.roughVol.oosR2.toFixed(2)} · 3.5x Leak: ${data.roughVol.leakDiff}`
                  : "Causal Vol Forecast"
              }
              accent="text-amber-300"
            />
            <MetricTile
              label={desk === "crypto" ? "Deribit Net GEX" : "News Sentiment"}
              value={
                desk === "crypto" && data?.optionsLab
                  ? `${data.optionsLab.netGexM >= 0 ? "+" : ""}${data.optionsLab.netGexM.toFixed(1)}$M`
                  : data?.news
                  ? `${data.news.score >= 0 ? "+" : ""}${data.news.score.toFixed(1)}`
                  : "—"
              }
              sub={
                desk === "crypto" && data?.optionsLab
                  ? `${data.optionsLab.underlying} 30d IV ${data.optionsLab.iv30Pct}%`
                  : `${data?.news.items.length ?? 0} live headlines`
              }
              accent="text-sky-300"
            />
            <MetricTile
              label="World Clocks"
              value={
                desk === "india"
                  ? `${clocks.ist || "--:--"} IST`
                  : desk === "us"
                  ? `${clocks.et || "--:--"} ET`
                  : `${clocks.utc || "--:--"} UTC`
              }
              sub={`IST ${clocks.ist || "--:--"} · UTC ${clocks.utc || "--:--"}`}
              accent="text-slate-200"
            />
          </div>

          {desk === "india" && (
            <div className="mt-3 rounded-lg border border-amber-500/25 bg-amber-500/5 px-3 py-2 font-mono-tech text-[11px] text-amber-200/90">
              India Desk runs publicly 24/7 on live NSE/BSE feeds (`375m` session clock). Private Kotak Neo v3 `SFeed` 5-level depth &amp; 0.5s NIFTY/SENSEX option tape remain isolated in your authenticated Colab session so your MPIN/TOTP credentials are never exposed on the web.
            </div>
          )}

          {error && (
            <div className="mt-3 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 font-mono-tech text-xs text-rose-300">
              Feed error: {error} — click Refresh to retry.
            </div>
          )}
        </section>

        {/* 8-Timeframe 4-Alpha Matrix Table */}
        <section className="rounded-xl border border-[#1e2636] bg-[#0d121b] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold text-sky-400">
              <Layers className="h-4 w-4" />
              <span>8-TIMEFRAME EVENT-CLOCK 4-ALPHA MATRIX ({activeAsset.symbol})</span>
            </div>
            <span className="font-mono-tech text-[10px] text-[#64748b]">
              {engineMode === "of_entropy"
                ? "Pure Orderflow + Entropy (Zero EMA): α1 CVD/Div (38%) · α2 EVWAP8+OFI (24%) · α3 Dual-WPE/SOTD (22%) · α4 VBP DOM (16%)"
                : "Trend + ER (v2.2): α1 Impulse/CVD (35%) · α2 EVWAP5+OFI (22%) · α3 WPE-6 (18%) · α4 VBP (10%) · EMA8/21 Trend (15%)"}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse font-mono-tech text-xs">
              <thead>
                <tr className="border-b border-[#1f2937] bg-[#111827] text-[#93c5fd]">
                  <th className="px-2.5 py-2 text-left">Horizon</th>
                  <th className="px-2.5 py-2 text-right">Tier</th>
                  <th className="px-2.5 py-2 text-right">Bars</th>
                  <th className="px-2.5 py-2 text-right">Bias</th>
                  <th className="px-2.5 py-2 text-center">Signal</th>
                  <th className="px-2.5 py-2 text-right">α1(40%)</th>
                  <th className="px-2.5 py-2 text-right">Regime</th>
                  <th className="px-2.5 py-2 text-right">α2(25%)</th>
                  <th className="px-2.5 py-2 text-right">α3(20%)</th>
                  <th className="px-2.5 py-2 text-right">WPE</th>
                  <th className="px-2.5 py-2 text-right">α4(15%)</th>
                  <th className="px-2.5 py-2 text-right">BT Ret%</th>
                  <th className="px-2.5 py-2 text-right">MaxDD%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a2232]">
                {(data?.horizons ?? []).map((h) => (
                  <tr key={h.horizon} className="hover:bg-[#131d31]/70">
                    <td className="px-2.5 py-2 font-semibold text-white">{h.horizon}</td>
                    <td className="px-2.5 py-2 text-right text-[#94a3b8]">{h.tier}</td>
                    <td className="px-2.5 py-2 text-right text-[#94a3b8]">{h.barsCount}</td>
                    <td
                      className={`px-2.5 py-2 text-right font-semibold ${
                        h.bias >= 17
                          ? "text-emerald-400"
                          : h.bias <= -17
                          ? "text-rose-400"
                          : "text-slate-300"
                      }`}
                    >
                      {h.bias >= 0 ? "+" : ""}
                      {h.bias.toFixed(1)}
                    </td>
                    <td className="px-2.5 py-2 text-center">
                      <span
                        className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          h.signal === "BUY"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : h.signal === "SELL"
                            ? "bg-rose-500/15 text-rose-300"
                            : "bg-slate-700/40 text-slate-300"
                        }`}
                      >
                        {h.signal}
                      </span>
                    </td>
                    <td className="px-2.5 py-2 text-right">{h.a1.toFixed(2)}</td>
                    <td className="px-2.5 py-2 text-right text-[11px] text-[#cbd5e1]">{h.regime}</td>
                    <td className="px-2.5 py-2 text-right">{h.a2.toFixed(2)}</td>
                    <td className="px-2.5 py-2 text-right">{h.a3.toFixed(2)}</td>
                    <td className="px-2.5 py-2 text-right text-[#94a3b8]">{h.wpe.toFixed(3)}</td>
                    <td className="px-2.5 py-2 text-right">{h.a4.toFixed(2)}</td>
                    <td
                      className={`px-2.5 py-2 text-right ${
                        h.retPct >= 0 ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {h.retPct >= 0 ? "+" : ""}
                      {h.retPct.toFixed(2)}%
                    </td>
                    <td className="px-2.5 py-2 text-right text-rose-300/90">
                      {h.ddPct.toFixed(2)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* All 8 Event-Clock Candlestick + EVWAP8 Charts */}
        <section className="rounded-xl border border-[#1e2636] bg-[#0d121b] p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold text-sky-400">
              <Activity className="h-4 w-4" />
              <span>ALL 8 EVENT-CLOCK CANDLESTICK &amp; EVWAP5 CHARTS ({activeAsset.symbol})</span>
            </div>
            <span className="font-mono-tech text-[10px] text-[#64748b]">
              Amber = EVWAP5 · ▲/▼ Exact t+1 Open Fills · ● Exit/Stop
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {(data?.horizons ?? []).map((h) => (
              <MiniCandleChart key={h.horizon} h={h} currency={activeAsset.currency} />
            ))}
          </div>
        </section>

        {/* Live Liquidity, Binance L5 Depth, 34-Bucket VBP DOM & Whale Tape */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Panel 1: 8-TF Bias Confluence Bar Chart */}
          <div className="rounded-xl border border-[#1e2636] bg-[#0d121b] p-4">
            <div className="mb-3 font-mono-tech text-xs font-semibold text-sky-400">
              ALL-8-TF COMPOSITE BIAS (±17 GATES)
            </div>
            <div className="space-y-2">
              {(data?.horizons ?? []).map((h) => {
                const pct = Math.min(100, Math.abs(h.bias));
                const isPos = h.bias >= 0;
                return (
                  <div key={h.horizon} className="grid grid-cols-[58px_1fr_48px] items-center gap-2 font-mono-tech text-[11px]">
                    <span className="text-[#94a3b8]">{h.horizon}</span>
                    <div className="relative h-3.5 rounded bg-[#141c2b] overflow-hidden">
                      <div className="absolute left-1/2 top-0 bottom-0 w-px bg-[#334155]" />
                      <div
                        className={`absolute top-0 bottom-0 ${
                          h.bias >= 17
                            ? "bg-emerald-500"
                            : h.bias <= -17
                            ? "bg-rose-500"
                            : "bg-slate-500"
                        }`}
                        style={{
                          left: isPos ? "50%" : `${50 - pct / 2}%`,
                          width: `${pct / 2}%`,
                        }}
                      />
                    </div>
                    <span className="text-right text-xs font-medium text-white">
                      {h.bias >= 0 ? "+" : ""}
                      {h.bias.toFixed(1)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Panel 2: Live Binance L5 Orderbook (Crypto) OR 34-Bucket VBP Institutional DOM */}
          <div className="rounded-xl border border-[#1e2636] bg-[#0d121b] p-4">
            <div className="mb-3 flex items-center justify-between font-mono-tech text-xs font-semibold text-sky-400">
              <span>
                {desk === "crypto"
                  ? `LIVE BINANCE L5 DEPTH (${activeAsset.symbol})`
                  : "34-BUCKET VBP INSTITUTIONAL DOM (15M-EQ)"}
              </span>
              {desk === "crypto" && (
                <span className="text-[10px] text-emerald-400">100ms WS</span>
              )}
            </div>

            {desk === "crypto" && depth.bids.length > 0 && depth.asks.length > 0 ? (
              <div className="space-y-1 font-mono-tech text-[11px]">
                {(() => {
                  const maxN = Math.max(
                    ...depth.bids.map(([p, q]) => p * q),
                    ...depth.asks.map(([p, q]) => p * q),
                    1
                  );
                  return (
                    <>
                      {[...depth.asks].reverse().map(([p, q], i) => {
                        const usdK = (p * q) / 1000;
                        const w = Math.max(4, ((p * q) / maxN) * 100);
                        return (
                          <div key={`a-${i}`} className="relative flex items-center justify-between rounded px-2 py-0.5">
                            <div
                              className="absolute right-0 top-0 bottom-0 rounded bg-rose-500/20"
                              style={{ width: `${w}%` }}
                            />
                            <span className="relative text-rose-300">
                              A{5 - i} {fmtPx(p, "$")}
                            </span>
                            <span className="relative text-[#cbd5e1]">
                              ${usdK.toFixed(1)}K
                            </span>
                          </div>
                        );
                      })}
                      <div className="my-1 border-y border-[#1e293b] py-1 text-center text-[10px] text-sky-300">
                        LTP {fmtPx(liveSpot, "$")} · Push {depth.pushPct >= 0 ? "+" : ""}
                        {depth.pushPct.toFixed(1)}%
                      </div>
                      {depth.bids.map(([p, q], i) => {
                        const usdK = (p * q) / 1000;
                        const w = Math.max(4, ((p * q) / maxN) * 100);
                        return (
                          <div key={`b-${i}`} className="relative flex items-center justify-between rounded px-2 py-0.5">
                            <div
                              className="absolute right-0 top-0 bottom-0 rounded bg-emerald-500/20"
                              style={{ width: `${w}%` }}
                            />
                            <span className="relative text-emerald-300">
                              B{i + 1} {fmtPx(p, "$")}
                            </span>
                            <span className="relative text-[#cbd5e1]">
                              ${usdK.toFixed(1)}K
                            </span>
                          </div>
                        );
                      })}
                    </>
                  );
                })()}
              </div>
            ) : (
              <VbpDomChart buckets={data?.vbpDom ?? []} currency={activeAsset.currency} />
            )}
          </div>

          {/* Panel 3: Live Whale Taker Tape (Crypto) OR VBP HVN Summary */}
          <div className="rounded-xl border border-[#1e2636] bg-[#0d121b] p-4">
            <div className="mb-3 font-mono-tech text-xs font-semibold text-sky-400">
              {desk === "crypto"
                ? `24/7 WHALE TAKER PRINTS (${activeAsset.symbol})`
                : "34-BUCKET VBP INSTITUTIONAL HVN NODES"}
            </div>

            {desk === "crypto" ? (
              depth.whales.length > 0 ? (
                <div className="max-h-64 space-y-1.5 overflow-y-auto font-mono-tech text-[11px]">
                  {depth.whales.map((w, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between rounded border border-[#1a2232] bg-[#101724] px-2.5 py-1.5"
                    >
                      <span className="text-[#94a3b8]">{w.ts}</span>
                      <span
                        className={`font-semibold ${
                          w.side === "TAKER BUY" ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {w.side}
                      </span>
                      <span className="text-white">{fmtPx(w.price, "$")}</span>
                      <span className="font-semibold text-amber-300">${w.usdK.toFixed(1)}K</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center font-mono-tech text-xs text-[#64748b]">
                  Streaming live Binance `@aggTrade` for large taker sweeps...
                </div>
              )
            ) : (
              <div className="max-h-64 space-y-1.5 overflow-y-auto font-mono-tech text-[11px]">
                {(data?.vbpDom ?? [])
                  .filter((b) => b.medRatio >= 1.8)
                  .sort((a, b) => b.medRatio - a.medRatio)
                  .slice(0, 10)
                  .map((b, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between rounded border border-[#1a2232] bg-[#101724] px-2.5 py-1.5"
                    >
                      <span className={b.side === "DEMAND" ? "text-emerald-400" : "text-rose-400"}>
                        {b.side}
                      </span>
                      <span className="text-white">{fmtPx(b.price, activeAsset.currency)}</span>
                      <span className="text-amber-300">{b.medRatio.toFixed(1)}× med</span>
                      <span className="text-[10px] text-[#94a3b8]">{b.flag || "NODE"}</span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </section>

        {/* Volatility Lab (Rough Vol + HAR-RV-CJ & Crypto Deribit Dealer GEX) */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Engine 2: Rough Vol + HAR-RV-CJ */}
          <div className="rounded-xl border border-[#1e2636] bg-[#0d121b] p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold text-sky-400">
                <Cpu className="h-4 w-4" />
                <span>ENGINE 2: ROUGH VOLATILITY &amp; CAUSAL HAR-RV-CJ</span>
              </div>
              {data?.roughVol && (
                <span className="font-mono-tech text-[11px] text-emerald-400">
                  3.5× Audit: {data.roughVol.auditPass ? "PASS (0.0)" : "WARN"}
                </span>
              )}
            </div>

            {data?.roughVol ? (
              <>
                <div className="mb-3 flex flex-wrap gap-4 font-mono-tech text-xs text-[#cbd5e1]">
                  <span>
                    Hurst <strong className="text-violet-300">H = {data.roughVol.hurstH}</strong>
                  </span>
                  <span>
                    5d HAR Forecast <strong className="text-amber-300">{data.roughVol.harForecastPct}%</strong>
                  </span>
                  <span>
                    Realized 5d <strong className="text-white">{data.roughVol.realized5dPct}%</strong>
                  </span>
                  <span>
                    OOS R² <strong className="text-sky-300">{data.roughVol.oosR2}</strong>
                  </span>
                </div>
                <HarVolChart series={data.roughVol.series} />
              </>
            ) : (
              <div className="py-10 text-center font-mono-tech text-xs text-[#64748b]">
                Loading daily realized volatility history...
              </div>
            )}
          </div>

          {/* Engine 4: Crypto Dealer GEX (Crypto) OR VBP DOM (Crypto secondary) / News Catalyst */}
          <div className="rounded-xl border border-[#1e2636] bg-[#0d121b] p-4">
            {desk === "crypto" && data?.optionsLab ? (
              <>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold text-sky-400">
                    <Globe className="h-4 w-4" />
                    <span>
                      ENGINE 4: {data.optionsLab.underlying} MULTI-EXPIRY DEALER GEX ({data.optionsLab.contractsCount} LIVE OPTIONS)
                    </span>
                  </div>
                  <span
                    className={`font-mono-tech text-[11px] font-semibold ${
                      data.optionsLab.netGexM >= 0 ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {data.optionsLab.regime}
                  </span>
                </div>
                <div className="mb-3 flex flex-wrap gap-4 font-mono-tech text-xs text-[#cbd5e1]">
                  <span>
                    Net GEX{" "}
                    <strong className={data.optionsLab.netGexM >= 0 ? "text-emerald-400" : "text-rose-400"}>
                      {data.optionsLab.netGexM >= 0 ? "+" : ""}
                      {data.optionsLab.netGexM}$M
                    </strong>
                  </span>
                  <span>
                    30d IV <strong className="text-sky-300">{data.optionsLab.iv30Pct}%</strong>
                  </span>
                  <span>
                    Call Wall <strong className="text-emerald-300">${data.optionsLab.callWall.toLocaleString()}</strong>
                  </span>
                  <span>
                    Put Wall <strong className="text-rose-300">${data.optionsLab.putWall.toLocaleString()}</strong>
                  </span>
                </div>
                <GexStrikeChart bars={data.optionsLab.gexByStrike} spot={data.optionsLab.spot} />
              </>
            ) : (
              <>
                <div className="mb-3 flex items-center justify-between font-mono-tech text-xs font-semibold text-sky-400">
                  <span>CATALYST NEWS &amp; SENTIMENT WIRE</span>
                  <span
                    className={
                      (data?.news.score ?? 0) >= 15
                        ? "text-emerald-400"
                        : (data?.news.score ?? 0) <= -15
                        ? "text-rose-400"
                        : "text-amber-300"
                    }
                  >
                    Score: {(data?.news.score ?? 0) >= 0 ? "+" : ""}
                    {(data?.news.score ?? 0).toFixed(1)}
                  </span>
                </div>
                <NewsList items={data?.news.items ?? []} />
              </>
            )}
          </div>
        </section>

        {/* Crypto News Wire (when Options Lab occupied panel above) + 7-Layer Audit Table */}
        {desk === "crypto" && (data?.news.items.length ?? 0) > 0 && (
          <section className="rounded-xl border border-[#1e2636] bg-[#0d121b] p-4">
            <div className="mb-3 flex items-center justify-between font-mono-tech text-xs font-semibold text-sky-400">
              <span>CRYPTO CATALYST &amp; FLOW WIRE ({activeAsset.symbol})</span>
              <span
                className={
                  (data?.news.score ?? 0) >= 15
                    ? "text-emerald-400"
                    : (data?.news.score ?? 0) <= -15
                    ? "text-rose-400"
                    : "text-amber-300"
                }
              >
                Sentiment Score: {(data?.news.score ?? 0) >= 0 ? "+" : ""}
                {(data?.news.score ?? 0).toFixed(1)}
              </span>
            </div>
            <NewsList items={data?.news.items ?? []} />
          </section>
        )}

        {/* 7-Layer Zero-Leakage & Forward-Bias Audit Table */}
        <section className="rounded-xl border border-[#1e2636] bg-[#0d121b] p-4">
          <div className="mb-3 flex items-center gap-2 font-mono-tech text-xs font-semibold text-emerald-400">
            <ShieldCheck className="h-4 w-4" />
            <span>7-LAYER ZERO-LEAKAGE &amp; FORWARD-BIAS MATHEMATICAL AUDIT ({activeAsset.symbol})</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse font-mono-tech text-xs">
              <thead>
                <tr className="border-b border-[#1f2937] bg-[#111827] text-[#93c5fd]">
                  <th className="px-2.5 py-2 text-left">Horizon</th>
                  <th className="px-2.5 py-2 text-right">Source</th>
                  <th className="px-2.5 py-2 text-right">OHLCV Hygiene</th>
                  <th className="px-2.5 py-2 text-right">Truncated Replay</th>
                  <th className="px-2.5 py-2 text-right">3.5× Future Corrupt</th>
                  <th className="px-2.5 py-2 text-right">t+1 Exec Lag</th>
                  <th className="px-2.5 py-2 text-right">Trades / Win%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a2232]">
                {(data?.horizons ?? []).map((h) => (
                  <tr key={h.horizon} className="hover:bg-[#131d31]/60">
                    <td className="px-2.5 py-1.5 font-semibold text-white">{h.horizon}</td>
                    <td className="px-2.5 py-1.5 text-right text-[#94a3b8]">{h.source}</td>
                    <td className="px-2.5 py-1.5 text-right text-emerald-400">{h.hygiene}</td>
                    <td className="px-2.5 py-1.5 text-right text-emerald-400">{h.truncReplay}</td>
                    <td className="px-2.5 py-1.5 text-right text-emerald-400">{h.corrupt35x}</td>
                    <td className="px-2.5 py-1.5 text-right text-emerald-400">{h.execLag}</td>
                    <td className="px-2.5 py-1.5 text-right text-[#cbd5e1]">
                      {h.nTrades} ({h.winPct.toFixed(0)}%)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

function MetricTile({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  accent: string;
}) {
  return (
    <div className="rounded-lg border border-[#1a2232] bg-[#0a0e16] px-3 py-2.5">
      <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#64748b]">
        {label}
      </div>
      <div className={`mt-1 font-mono-tech text-sm sm:text-base font-semibold ${accent}`}>
        {value}
      </div>
      <div className="mt-0.5 truncate font-mono-tech text-[10px] text-[#64748b]">{sub}</div>
    </div>
  );
}

function MiniCandleChart({ h, currency }: { h: HorizonResult; currency: "$" | "₹" }) {
  const candles = h.candles;
  const W = 520;
  const H = 150;
  const padX = 10;
  const padY = 14;

  if (!candles || candles.length < 2) {
    return (
      <div className="rounded-lg border border-[#1a2232] bg-[#0a0e16] p-3">
        <div className="font-mono-tech text-[11px] font-semibold text-white">{h.horizon}</div>
        <div className="py-10 text-center font-mono-tech text-xs text-[#64748b]">
          Warming up event-clock bars...
        </div>
      </div>
    );
  }

  let lo = Infinity;
  let hi = -Infinity;
  for (const c of candles) {
    if (c.l < lo) lo = c.l;
    if (c.h > hi) hi = c.h;
  }
  const span = Math.max(hi - lo, 1e-6);
  const yMin = lo - span * 0.08;
  const yMax = hi + span * 0.08;
  const toX = (i: number) => padX + (i / (candles.length - 1)) * (W - padX * 2);
  const toY = (v: number) => H - padY - ((v - yMin) / (yMax - yMin)) * (H - padY * 2);
  const bw = Math.max(2.5, ((W - padX * 2) / candles.length) * 0.62);
  const evPts = candles.map((c, i) => `${toX(i).toFixed(1)},${toY(c.evwap8).toFixed(1)}`).join(" ");
  const lastC = candles[candles.length - 1];

  return (
    <div className="rounded-lg border border-[#1a2232] bg-[#0a0e16] p-3">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px]">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-white">{h.horizon}</span>
          <span
            className={`font-semibold ${
              h.signal === "BUY"
                ? "text-emerald-400"
                : h.signal === "SELL"
                ? "text-rose-400"
                : "text-slate-400"
            }`}
          >
            {h.signal} ({h.bias >= 0 ? "+" : ""}
            {h.bias.toFixed(1)})
          </span>
          <span className="text-[#64748b]">{h.regime}</span>
        </div>
        <div className="flex items-center gap-2 text-[#94a3b8]">
          <span>{fmtPx(lastC.c, currency)}</span>
          <span
            className={
              h.windowRetPct >= 0 ? "text-emerald-400" : "text-rose-400"
            }
            title="Causal t+1 net return over visible 55-bar window"
          >
            55b {h.windowRetPct >= 0 ? "+" : ""}
            {h.windowRetPct.toFixed(2)}%
          </span>
          <span
            className={h.retPct >= 0 ? "text-emerald-300/80" : "text-rose-300/80"}
            title="Causal t+1 net return over full event-bar history"
          >
            Full {h.retPct >= 0 ? "+" : ""}
            {h.retPct.toFixed(2)}%
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="h-36 w-full">
        {candles.map((c, i) => {
          const x = toX(i);
          const up = c.c >= c.o;
          const col = up ? "#22c55e" : "#ef4444";
          const yTop = toY(Math.max(c.o, c.c));
          const yBot = toY(Math.min(c.o, c.c));
          const fillY = c.execPrice !== null ? toY(c.execPrice) : toY(c.o);
          const isLongFill = c.execAction === "ENTRY_LONG" || c.execAction === "FLIP_LONG";
          const isShortFill = c.execAction === "ENTRY_SHORT" || c.execAction === "FLIP_SHORT";
          const isExitFill = c.execAction === "EXIT_STOP" || c.execAction === "EXIT_DECAY";
          const colBandW = (W - padX * 2) / Math.max(candles.length - 1, 1);
          return (
            <g key={i}>
              {/* Subtle causal position-held tint so actual exposure is never hidden */}
              {c.pos !== 0 && (
                <rect
                  x={x - colBandW / 2}
                  y={padY}
                  width={colBandW}
                  height={H - padY * 2}
                  fill={c.pos === 1 ? "rgba(16,185,129,0.06)" : "rgba(244,63,94,0.06)"}
                />
              )}
              <line x1={x} y1={toY(c.h)} x2={x} y2={toY(c.l)} stroke={col} strokeWidth="1" />
              <rect
                x={x - bw / 2}
                y={yTop}
                width={bw}
                height={Math.max(1.5, yBot - yTop)}
                fill={col}
              />
              {/* Honest causal t+1 fill markers placed at the exact execution price */}
              {isLongFill && (
                <polygon
                  points={`${x},${Math.max(4, fillY - 1)} ${x - 3.6},${Math.min(H - 3, fillY + 5.5)} ${x + 3.6},${Math.min(H - 3, fillY + 5.5)}`}
                  fill="#34d399"
                  stroke="#022c22"
                  strokeWidth="0.6"
                />
              )}
              {isShortFill && (
                <polygon
                  points={`${x},${Math.min(H - 4, fillY + 1)} ${x - 3.6},${Math.max(3, fillY - 5.5)} ${x + 3.6},${Math.max(3, fillY - 5.5)}`}
                  fill="#f43f5e"
                  stroke="#4c0519"
                  strokeWidth="0.6"
                />
              )}
              {isExitFill && (
                <circle
                  cx={x}
                  cy={Math.max(4, Math.min(H - 4, fillY))}
                  r="2.4"
                  fill={c.execAction === "EXIT_STOP" ? "#fbbf24" : "#94a3b8"}
                  stroke="#0a0e16"
                  strokeWidth="0.7"
                />
              )}
            </g>
          );
        })}
        <polyline fill="none" stroke="#f59e0b" strokeWidth="1.5" points={evPts} />
      </svg>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[9px] text-[#64748b]">
        <span>▲/▼ Exact t+1 Open Fills (Zero Illusion) · ● Exit/Stop</span>
        <span>
          {h.nTrades} trades · {h.winPct.toFixed(0)}% win · DD {h.ddPct.toFixed(2)}%
        </span>
      </div>
    </div>
  );
}

function VbpDomChart({ buckets, currency }: { buckets: VbpBucket[]; currency: "$" | "₹" }) {
  if (!buckets.length) {
    return (
      <div className="py-12 text-center font-mono-tech text-xs text-[#64748b]">
        Awaiting 34-bucket VBP DOM...
      </div>
    );
  }
  const maxAct = Math.max(...buckets.map((b) => b.activity), 1e-9);
  const top = [...buckets].reverse().filter((_, i) => i % 2 === 0);
  return (
    <div className="space-y-1 font-mono-tech text-[10px]">
      {top.map((b, i) => {
        const w = Math.max(2, (b.activity / maxAct) * 100);
        const col =
          b.side === "DEMAND"
            ? b.flag.includes("WALL")
              ? "bg-emerald-500/45"
              : "bg-emerald-500/20"
            : b.flag.includes("WALL")
            ? "bg-rose-500/45"
            : "bg-rose-500/20";
        return (
          <div key={i} className="relative flex items-center justify-between rounded px-2 py-0.5">
            <div className={`absolute left-0 top-0 bottom-0 rounded ${col}`} style={{ width: `${w}%` }} />
            <span className="relative text-[#cbd5e1]">{fmtPx(b.price, currency)}</span>
            <span className="relative text-[#94a3b8]">
              {b.medRatio.toFixed(1)}× {b.flag ? `· ${b.flag}` : ""}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function HarVolChart({ series }: { series: { ts: number; rv5: number | null; har: number | null }[] }) {
  const valid = series.filter((s) => s.rv5 !== null || s.har !== null);
  if (valid.length < 5) return null;
  const W = 540;
  const H = 155;
  const pad = 16;
  const vals = valid.flatMap((s) => [s.rv5 ?? 0, s.har ?? 0]).filter((v) => v > 0);
  const minV = Math.min(...vals) * 0.9;
  const maxV = Math.max(...vals) * 1.08;
  const toX = (i: number) => pad + (i / (valid.length - 1)) * (W - pad * 2);
  const toY = (v: number) => H - pad - ((v - minV) / Math.max(maxV - minV, 1e-6)) * (H - pad * 2);

  const rvPts = valid
    .map((s, i) => (s.rv5 !== null ? `${toX(i).toFixed(1)},${toY(s.rv5).toFixed(1)}` : null))
    .filter(Boolean)
    .join(" ");
  const harPts = valid
    .map((s, i) => (s.har !== null ? `${toX(i).toFixed(1)},${toY(s.har).toFixed(1)}` : null))
    .filter(Boolean)
    .join(" ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-40 w-full rounded-lg border border-[#1a2232] bg-[#0a0e16]">
      <polyline fill="none" stroke="#64748b" strokeWidth="1.2" points={rvPts} />
      <polyline fill="none" stroke="#f59e0b" strokeWidth="2" points={harPts} />
      <text x={pad + 4} y={14} fill="#94a3b8" className="font-mono-tech text-[9px]">
        Gray: Realized 5d Vol% · Amber: Causal HAR-RV-CJ Forecast%
      </text>
    </svg>
  );
}

function GexStrikeChart({ bars, spot }: { bars: { strike: number; gexM: number }[]; spot: number }) {
  if (!bars.length) return null;
  const W = 540;
  const H = 155;
  const padX = 20;
  const padY = 18;
  const maxAbs = Math.max(...bars.map((b) => Math.abs(b.gexM)), 1);
  const zeroY = H / 2;
  const bw = Math.max(6, ((W - padX * 2) / bars.length) * 0.65);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-40 w-full rounded-lg border border-[#1a2232] bg-[#0a0e16]">
      <line x1={padX} y1={zeroY} x2={W - padX} y2={zeroY} stroke="#334155" strokeWidth="1" />
      {bars.map((b, i) => {
        const x = padX + (i / Math.max(bars.length - 1, 1)) * (W - padX * 2);
        const h = (Math.abs(b.gexM) / maxAbs) * (H / 2 - padY);
        const pos = b.gexM >= 0;
        const nearSpot = Math.abs(b.strike - spot) / spot < 0.025;
        return (
          <g key={b.strike}>
            <rect
              x={x - bw / 2}
              y={pos ? zeroY - h : zeroY}
              width={bw}
              height={Math.max(2, h)}
              fill={pos ? "#22c55e" : "#ef4444"}
              fillOpacity={nearSpot ? 1 : 0.78}
            />
            {i % 3 === 0 && (
              <text x={x} y={H - 4} textAnchor="middle" fill="#94a3b8" className="font-mono-tech text-[8px]">
                ${(b.strike / 1000).toFixed(0)}k
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function NewsList({ items }: { items: NewsData["items"] }) {
  if (!items.length) {
    return (
      <div className="py-6 text-center font-mono-tech text-xs text-[#64748b]">
        No recent headlines retrieved.
      </div>
    );
  }
  return (
    <div className="max-h-56 space-y-2 overflow-y-auto">
      {items.map((it, i) => (
        <div
          key={i}
          className="flex items-start justify-between gap-3 rounded-lg border border-[#1a2232] bg-[#0a0e16] px-3 py-2"
        >
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 font-mono-tech text-[10px]">
              <span className="text-sky-400">{it.tag}</span>
              <span className="text-[#64748b]">{it.time}</span>
            </div>
            <p className="text-xs leading-snug text-[#e2e8f0]">{it.headline}</p>
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold ${
              it.sentiment === "BULLISH"
                ? "bg-emerald-500/15 text-emerald-300"
                : it.sentiment === "BEARISH"
                ? "bg-rose-500/15 text-rose-300"
                : "bg-slate-700/40 text-slate-300"
            }`}
          >
            {it.sentiment === "BULLISH" ? (
              <TrendingUp className="h-3 w-3" />
            ) : it.sentiment === "BEARISH" ? (
              <TrendingDown className="h-3 w-3" />
            ) : null}
            {it.sentiment}
          </span>
        </div>
      ))}
    </div>
  );
}
