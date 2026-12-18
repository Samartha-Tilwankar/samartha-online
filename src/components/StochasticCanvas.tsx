"use client";

import React, { useMemo, useState } from "react";
import { RefreshCw, Activity } from "lucide-react";

// Deterministic mulberry32 PRNG so SSR and client hydration match identically
function createRng(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function boxMuller(rng: () => number): number {
  const u1 = Math.max(rng(), 1e-10);
  const u2 = rng();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

interface SimResult {
  paths: number[][];
  primary: number[];
  stationaryStd: number;
  halfLifeDays: number;
  maxAbsZ: number;
  meanReversionHits: number;
}

function simulateOU(theta: number, sigma: number, seed: number): SimResult {
  const rng = createRng(seed);
  const steps = 160;
  const numPaths = 10;
  const dt = 1 / 252;
  const sqrtDt = Math.sqrt(dt);

  const paths: number[][] = [];
  for (let p = 0; p < numPaths; p++) {
    const arr: number[] = [0];
    let x = (boxMuller(rng) * sigma) / Math.sqrt(2 * theta) * 0.4;
    arr[0] = x;
    for (let i = 1; i < steps; i++) {
      const dw = boxMuller(rng) * sqrtDt;
      x = x + theta * (0 - x) * dt + sigma * dw;
      arr.push(x);
    }
    paths.push(arr);
  }

  const primary = paths[0];
  const stationaryStd = sigma / Math.sqrt(2 * theta);
  const halfLifeDays = (Math.log(2) / theta) * 252;

  let maxAbsZ = 0;
  let crosses = 0;
  for (let i = 1; i < primary.length; i++) {
    const z = Math.abs(primary[i] / Math.max(stationaryStd, 1e-6));
    if (z > maxAbsZ) maxAbsZ = z;
    if ((primary[i - 1] < 0 && primary[i] >= 0) || (primary[i - 1] > 0 && primary[i] <= 0)) {
      crosses++;
    }
  }

  return {
    paths,
    primary,
    stationaryStd,
    halfLifeDays,
    maxAbsZ,
    meanReversionHits: crosses,
  };
}

export function StochasticCanvas() {
  const [theta, setTheta] = useState<number>(6.5);
  const [sigma, setSigma] = useState<number>(0.24);
  const [seed, setSeed] = useState<number>(20261217);

  const sim = useMemo(() => simulateOU(theta, sigma, seed), [theta, sigma, seed]);

  const width = 640;
  const height = 190;
  const padX = 16;
  const padY = 18;

  const yBound = Math.max(sim.stationaryStd * 3.1, 0.12);

  const toX = (i: number, len: number) =>
    padX + (i / (len - 1)) * (width - padX * 2);
  const toY = (v: number) => {
    const clamped = Math.max(-yBound, Math.min(yBound, v));
    const norm = (clamped + yBound) / (2 * yBound);
    return height - padY - norm * (height - padY * 2);
  };

  const toPolyline = (arr: number[]) =>
    arr.map((v, i) => `${toX(i, arr.length).toFixed(1)},${toY(v).toFixed(1)}`).join(" ");

  const upperBandY = toY(sim.stationaryStd * 2);
  const lowerBandY = toY(-sim.stationaryStd * 2);
  const zeroY = toY(0);

  return (
    <div
      className="no-print rounded-xl border transition-colors"
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--border)",
      }}
    >
      {/* Header Strip */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="flex items-center gap-2">
          <Activity className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
          <span className="font-mono-tech text-[11px] uppercase tracking-wider" style={{ color: "var(--ink-secondary)" }}>
            Ornstein-Uhlenbeck Spread Simulation
          </span>
          <span
            className="hidden sm:inline-block font-mono-tech text-[11px]"
            style={{ color: "var(--ink-muted)" }}
          >
            dXₜ = θ(μ − Xₜ)dt + σdWₜ
          </span>
        </div>

        <button
          type="button"
          onClick={() => setSeed((s) => s + 137)}
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono-tech text-[11px] transition-colors hover:opacity-80 cursor-pointer"
          style={{
            borderColor: "var(--border)",
            color: "var(--ink)",
            backgroundColor: "var(--surface-subtle)",
          }}
        >
          <RefreshCw className="h-3 w-3" />
          Resimulate
        </button>
      </div>

      {/* SVG Plot */}
      <div className="bg-quant-grid relative px-2 py-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-44 w-full overflow-visible"
          role="img"
          aria-label="Interactive Ornstein-Uhlenbeck mean reverting stochastic process simulation"
        >
          {/* ±2σ stationary band */}
          <rect
            x={padX}
            y={upperBandY}
            width={width - padX * 2}
            height={Math.max(0, lowerBandY - upperBandY)}
            fill="var(--accent-soft)"
          />

          {/* ±2σ dashed guides */}
          <line
            x1={padX}
            y1={upperBandY}
            x2={width - padX}
            y2={upperBandY}
            stroke="var(--accent)"
            strokeOpacity="0.35"
            strokeDasharray="3 4"
            strokeWidth="1"
          />
          <line
            x1={padX}
            y1={lowerBandY}
            x2={width - padX}
            y2={lowerBandY}
            stroke="var(--accent)"
            strokeOpacity="0.35"
            strokeDasharray="3 4"
            strokeWidth="1"
          />

          {/* Equilibrium mean μ = 0 */}
          <line
            x1={padX}
            y1={zeroY}
            x2={width - padX}
            y2={zeroY}
            stroke="var(--border-strong)"
            strokeWidth="1"
          />

          {/* Ensemble Monte Carlo paths */}
          {sim.paths.slice(1).map((path, idx) => (
            <polyline
              key={idx}
              fill="none"
              stroke="var(--ink-muted)"
              strokeOpacity="0.22"
              strokeWidth="1"
              points={toPolyline(path)}
            />
          ))}

          {/* Primary realized spread path */}
          <polyline
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={toPolyline(sim.primary)}
          />

          {/* End marker */}
          <circle
            cx={toX(sim.primary.length - 1, sim.primary.length)}
            cy={toY(sim.primary[sim.primary.length - 1])}
            r="3.5"
            fill="var(--accent)"
          />

          {/* Axis annotations */}
          <text
            x={width - padX - 4}
            y={upperBandY - 4}
            textAnchor="end"
            className="font-mono-tech text-[9px]"
            fill="var(--accent)"
          >
            +2σ_eq
          </text>
          <text
            x={width - padX - 4}
            y={lowerBandY + 11}
            textAnchor="end"
            className="font-mono-tech text-[9px]"
            fill="var(--accent)"
          >
            −2σ_eq
          </text>
          <text
            x={padX + 4}
            y={zeroY - 4}
            className="font-mono-tech text-[9px]"
            fill="var(--ink-muted)"
          >
            μ = 0
          </text>
        </svg>
      </div>

      {/* Controls & Live Telemetry */}
      <div
        className="grid grid-cols-1 gap-4 border-t px-4 py-3 sm:grid-cols-12 sm:items-center"
        style={{ borderColor: "var(--border)" }}
      >
        {/* Sliders */}
        <div className="flex flex-wrap items-center gap-5 sm:col-span-7">
          <label className="flex flex-col gap-1">
            <span className="font-mono-tech text-[10px] tracking-wider" style={{ color: "var(--ink-muted)" }}>
              <span className="uppercase">Reversion</span> θ = <strong style={{ color: "var(--ink)" }}>{theta.toFixed(1)}</strong>
            </span>
            <input
              type="range"
              min={1.5}
              max={18}
              step={0.5}
              value={theta}
              onChange={(e) => setTheta(parseFloat(e.target.value))}
              className="h-1 w-28 accent-[var(--accent)] cursor-pointer"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-mono-tech text-[10px] tracking-wider" style={{ color: "var(--ink-muted)" }}>
              <span className="uppercase">Volatility</span> σ = <strong style={{ color: "var(--ink)" }}>{sigma.toFixed(2)}</strong>
            </span>
            <input
              type="range"
              min={0.08}
              max={0.55}
              step={0.02}
              value={sigma}
              onChange={(e) => setSigma(parseFloat(e.target.value))}
              className="h-1 w-28 accent-[var(--accent)] cursor-pointer"
            />
          </label>
        </div>

        {/* Live Metrics */}
        <div className="grid grid-cols-3 gap-2 sm:col-span-5">
          <div>
            <div className="font-mono-tech text-[9px] uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              Half-Life
            </div>
            <div className="font-mono-tech text-xs font-medium" style={{ color: "var(--ink)" }}>
              {sim.halfLifeDays.toFixed(1)}d
            </div>
          </div>
          <div>
            <div className="font-mono-tech text-[9px] uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              Max |Z|
            </div>
            <div className="font-mono-tech text-xs font-medium" style={{ color: "var(--ink)" }}>
              {sim.maxAbsZ.toFixed(2)}σ
            </div>
          </div>
          <div>
            <div className="font-mono-tech text-[9px] tracking-wider" style={{ color: "var(--ink-muted)" }}>
              μ <span className="uppercase">Crosses</span>
            </div>
            <div className="font-mono-tech text-xs font-medium" style={{ color: "var(--accent)" }}>
              {sim.meanReversionHits}×
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
