"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Activity, Cpu, Flame, Play, Pause, RotateCcw, Zap } from "lucide-react";

interface BookLevel {
  price: number;
  qty: number;
  orders: number;
}

interface TradeFill {
  id: number;
  side: "BUY" | "SELL";
  price: number;
  qty: number;
  latencyNs: number;
  ts: string;
}

function initialBids(): BookLevel[] {
  return [
    { price: 135.40, qty: 420, orders: 6 },
    { price: 135.35, qty: 680, orders: 9 },
    { price: 135.30, qty: 910, orders: 12 },
    { price: 135.25, qty: 1240, orders: 15 },
    { price: 135.20, qty: 1580, orders: 18 },
  ];
}

function initialAsks(): BookLevel[] {
  return [
    { price: 135.45, qty: 390, orders: 5 },
    { price: 135.50, qty: 640, orders: 8 },
    { price: 135.55, qty: 870, orders: 11 },
    { price: 135.60, qty: 1120, orders: 14 },
    { price: 135.65, qty: 1490, orders: 16 },
  ];
}

function nowTime(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

export function OrderBookPlayground() {
  const [bids, setBids] = useState<BookLevel[]>(initialBids);
  const [asks, setAsks] = useState<BookLevel[]>(initialAsks);
  const [trades, setTrades] = useState<TradeFill[]>([
    { id: 1, side: "BUY", price: 135.45, qty: 150, latencyNs: 284, ts: "11:30:01" },
    { id: 2, side: "SELL", price: 135.40, qty: 90, latencyNs: 312, ts: "11:30:02" },
    { id: 3, side: "BUY", price: 135.45, qty: 210, latencyNs: 265, ts: "11:30:04" },
  ]);
  const [autoStream, setAutoStream] = useState(true);
  const [orderQty, setOrderQty] = useState(250);
  const [opsCount, setOpsCount] = useState(1420);
  const [lastLatencyNs, setLastLatencyNs] = useState(284);

  const bestBid = bids[0]?.price ?? 135.4;
  const bestAsk = asks[0]?.price ?? 135.45;
  const spreadBps = ((bestAsk - bestBid) / ((bestAsk + bestBid) / 2)) * 10000;

  const imbalance = useMemo(() => {
    const bq = bids[0]?.qty ?? 1;
    const aq = asks[0]?.qty ?? 1;
    return (bq - aq) / (bq + aq);
  }, [bids, asks]);

  const maxDepth = useMemo(() => {
    const all = [...bids, ...asks].map((l) => l.qty);
    return Math.max(1, ...all);
  }, [bids, asks]);

  const submitMarketOrder = (side: "BUY" | "SELL", qty: number) => {
    const lat = 240 + Math.floor(Math.random() * 145);
    setLastLatencyNs(lat);
    setOpsCount((c) => c + 1);

    if (side === "BUY") {
      setAsks((prev) => {
        let remaining = qty;
        const next: BookLevel[] = [];
        let fillPrice = prev[0]?.price ?? 135.45;
        for (const lvl of prev) {
          if (remaining <= 0) {
            next.push(lvl);
            continue;
          }
          fillPrice = lvl.price;
          if (lvl.qty > remaining) {
            next.push({ ...lvl, qty: lvl.qty - remaining, orders: Math.max(1, lvl.orders - 1) });
            remaining = 0;
          } else {
            remaining -= lvl.qty;
          }
        }
        while (next.length < 5) {
          const top = next[next.length - 1]?.price ?? fillPrice;
          next.push({
            price: Number((top + 0.05).toFixed(2)),
            qty: 420 + Math.floor(Math.random() * 750),
            orders: 4 + Math.floor(Math.random() * 9),
          });
        }
        setTrades((t) => [
          { id: Date.now() + Math.random(), side: "BUY", price: fillPrice, qty, latencyNs: lat, ts: nowTime() },
          ...t.slice(0, 5),
        ]);
        return next;
      });
    } else {
      setBids((prev) => {
        let remaining = qty;
        const next: BookLevel[] = [];
        let fillPrice = prev[0]?.price ?? 135.4;
        for (const lvl of prev) {
          if (remaining <= 0) {
            next.push(lvl);
            continue;
          }
          fillPrice = lvl.price;
          if (lvl.qty > remaining) {
            next.push({ ...lvl, qty: lvl.qty - remaining, orders: Math.max(1, lvl.orders - 1) });
            remaining = 0;
          } else {
            remaining -= lvl.qty;
          }
        }
        while (next.length < 5) {
          const low = next[next.length - 1]?.price ?? fillPrice;
          next.push({
            price: Number((low - 0.05).toFixed(2)),
            qty: 450 + Math.floor(Math.random() * 750),
            orders: 4 + Math.floor(Math.random() * 9),
          });
        }
        setTrades((t) => [
          { id: Date.now() + Math.random(), side: "SELL", price: fillPrice, qty, latencyNs: lat, ts: nowTime() },
          ...t.slice(0, 5),
        ]);
        return next;
      });
    }
  };

  const addPassiveLiquidity = (side: "BUY" | "SELL") => {
    const lat = 190 + Math.floor(Math.random() * 110);
    setLastLatencyNs(lat);
    setOpsCount((c) => c + 1);
    if (side === "BUY") {
      setBids((prev) =>
        prev.map((lvl, idx) =>
          idx === 0 ? { ...lvl, qty: lvl.qty + orderQty, orders: lvl.orders + 1 } : lvl
        )
      );
    } else {
      setAsks((prev) =>
        prev.map((lvl, idx) =>
          idx === 0 ? { ...lvl, qty: lvl.qty + orderQty, orders: lvl.orders + 1 } : lvl
        )
      );
    }
  };

  const triggerToxicBurst = () => {
    submitMarketOrder("BUY", 650);
    setTimeout(() => submitMarketOrder("BUY", 480), 140);
  };

  const resetBook = () => {
    setBids(initialBids());
    setAsks(initialAsks());
    setOpsCount(1420);
    setLastLatencyNs(284);
  };

  // Gentle live market-maker replenishment simulation
  useEffect(() => {
    if (!autoStream) return;
    const id = setInterval(() => {
      const r = Math.random();
      if (r < 0.35) {
        setBids((prev) =>
          prev.map((l, i) =>
            i === Math.floor(Math.random() * prev.length)
              ? { ...l, qty: Math.max(120, l.qty + Math.floor((Math.random() - 0.45) * 180)) }
              : l
          )
        );
      } else if (r < 0.7) {
        setAsks((prev) =>
          prev.map((l, i) =>
            i === Math.floor(Math.random() * prev.length)
              ? { ...l, qty: Math.max(120, l.qty + Math.floor((Math.random() - 0.45) * 180)) }
              : l
          )
        );
      } else {
        submitMarketOrder(Math.random() > 0.5 ? "BUY" : "SELL", 80 + Math.floor(Math.random() * 160));
      }
    }, 1600);
    return () => clearInterval(id);
  }, [autoStream]);

  return (
    <div className="p-5 sm:p-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--border)" }}>
        <div>
          <div className="flex items-center gap-2 font-mono-tech text-[11px] font-semibold text-cyan-400">
            <Cpu className="h-3.5 w-3.5" />
            <span>INTERACTIVE C++20 L3 ORDER BOOK &amp; MATCHING ENGINE SANDBOX</span>
          </div>
          <p className="mt-0.5 text-xs" style={{ color: "var(--ink-secondary)" }}>
            Submit live limit/market orders or fire a toxic sweep to watch L1 OFI, depth queues &amp; slab-arena latency react.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px]">
          <span className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 font-semibold text-cyan-300">
            Match: {lastLatencyNs} ns
          </span>
          <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-semibold text-amber-300">
            Spread: {spreadBps.toFixed(1)} bps
          </span>
          <button
            type="button"
            onClick={() => setAutoStream((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 transition hover:bg-[var(--surface-subtle)]"
            style={{ borderColor: "var(--border-strong)", color: "var(--ink)" }}
          >
            {autoStream ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {autoStream ? "Live" : "Paused"}
          </button>
          <button
            type="button"
            onClick={resetBook}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-1 transition hover:bg-[var(--surface-subtle)]"
            style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
            aria-label="Reset order book"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => submitMarketOrder("BUY", orderQty)}
            className="cursor-pointer rounded-lg bg-emerald-500 px-3 py-1.5 font-mono-tech text-[11px] font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            Market Buy ({orderQty})
          </button>
          <button
            type="button"
            onClick={() => submitMarketOrder("SELL", orderQty)}
            className="cursor-pointer rounded-lg bg-rose-500 px-3 py-1.5 font-mono-tech text-[11px] font-bold text-white transition hover:bg-rose-400"
          >
            Market Sell ({orderQty})
          </button>
          <button
            type="button"
            onClick={() => addPassiveLiquidity("BUY")}
            className="cursor-pointer rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 font-mono-tech text-[11px] font-semibold text-emerald-400 transition hover:bg-emerald-500/20"
          >
            + Bid Limit
          </button>
          <button
            type="button"
            onClick={() => addPassiveLiquidity("SELL")}
            className="cursor-pointer rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 font-mono-tech text-[11px] font-semibold text-rose-400 transition hover:bg-rose-500/20"
          >
            + Ask Limit
          </button>
          <button
            type="button"
            onClick={triggerToxicBurst}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 font-mono-tech text-[11px] font-semibold text-amber-300 transition hover:bg-amber-500/20"
          >
            <Flame className="h-3 w-3" />
            Toxic Sweep
          </button>
        </div>

        <div className="flex items-center gap-2 font-mono-tech text-[11px]" style={{ color: "var(--ink-secondary)" }}>
          <span>Size:</span>
          {[100, 250, 500].map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setOrderQty(sz)}
              className="cursor-pointer rounded border px-2 py-0.5 transition"
              style={{
                borderColor: orderQty === sz ? "var(--accent)" : "var(--border)",
                backgroundColor: orderQty === sz ? "var(--accent-soft)" : "transparent",
                color: orderQty === sz ? "var(--accent)" : "var(--ink-secondary)",
              }}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Main 3-Column Order Book + Tape Grid */}
      <div className="mt-5 grid gap-4 lg:grid-cols-12">
        {/* Bids */}
        <div className="rounded-xl border p-3.5 lg:col-span-4" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface-subtle)" }}>
          <div className="mb-2 flex justify-between font-mono-tech text-[10px] font-bold uppercase text-emerald-400">
            <span>Bid Price</span>
            <span>Qty (Orders)</span>
          </div>
          <div className="space-y-1.5">
            {bids.map((lvl) => {
              const pct = Math.min(100, Math.round((lvl.qty / maxDepth) * 100));
              return (
                <div key={lvl.price} className="relative overflow-hidden rounded-md px-2 py-1 font-mono-tech text-xs">
                  <div
                    className="pointer-events-none absolute inset-y-0 right-0 bg-emerald-500/15 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                  <div className="relative flex justify-between">
                    <span className="font-semibold text-emerald-400">${lvl.price.toFixed(2)}</span>
                    <span style={{ color: "var(--ink)" }}>
                      {lvl.qty} <span className="text-[10px]" style={{ color: "var(--ink-muted)" }}>({lvl.orders})</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Asks */}
        <div className="rounded-xl border p-3.5 lg:col-span-4" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface-subtle)" }}>
          <div className="mb-2 flex justify-between font-mono-tech text-[10px] font-bold uppercase text-rose-400">
            <span>Ask Price</span>
            <span>Qty (Orders)</span>
          </div>
          <div className="space-y-1.5">
            {asks.map((lvl) => {
              const pct = Math.min(100, Math.round((lvl.qty / maxDepth) * 100));
              return (
                <div key={lvl.price} className="relative overflow-hidden rounded-md px-2 py-1 font-mono-tech text-xs">
                  <div
                    className="pointer-events-none absolute inset-y-0 left-0 bg-rose-500/15 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                  <div className="relative flex justify-between">
                    <span className="font-semibold text-rose-400">${lvl.price.toFixed(2)}</span>
                    <span style={{ color: "var(--ink)" }}>
                      {lvl.qty} <span className="text-[10px]" style={{ color: "var(--ink-muted)" }}>({lvl.orders})</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Tape & OFI Telemetry */}
        <div className="flex flex-col justify-between rounded-xl border p-3.5 lg:col-span-4" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface-subtle)" }}>
          <div>
            <div className="mb-2 flex items-center justify-between font-mono-tech text-[10px] font-bold uppercase text-cyan-400">
              <span className="inline-flex items-center gap-1">
                <Activity className="h-3 w-3" /> Execution Tape
              </span>
              <span>Ops: {opsCount.toLocaleString()}</span>
            </div>
            <div className="space-y-1 font-mono-tech text-[11px]">
              {trades.slice(0, 5).map((tr) => (
                <div key={tr.id} className="flex items-center justify-between">
                  <span className={tr.side === "BUY" ? "font-bold text-emerald-400" : "font-bold text-rose-400"}>
                    {tr.side} {tr.qty} @ ${tr.price.toFixed(2)}
                  </span>
                  <span className="text-[10px]" style={{ color: "var(--ink-muted)" }}>
                    {tr.latencyNs}ns
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 border-t pt-2.5" style={{ borderColor: "var(--border)" }}>
            <div className="mb-1 flex justify-between font-mono-tech text-[10px]">
              <span style={{ color: "var(--ink-muted)" }}>L1 Order Book Imbalance (OFI)</span>
              <span className={imbalance >= 0 ? "font-bold text-emerald-400" : "font-bold text-rose-400"}>
                {imbalance >= 0 ? "+" : ""}
                {(imbalance * 100).toFixed(1)}%
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full transition-all duration-300 ${imbalance >= 0 ? "bg-emerald-400" : "bg-rose-400"}`}
                style={{ width: `${Math.min(100, Math.max(8, Math.round(50 + imbalance * 50)))}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
