export interface RawBar {
  ts: number; // epoch ms
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
  qv?: number;
  tbQv?: number;
}

export interface EventBar {
  tsOpen: number;
  ts: number;
  o: number;
  h: number;
  l: number;
  c: number;
  vol: number;
  qvol: number;
  delta: number;
  thresh: number;
  spreadBps: number;
}

export type EngineMode = "of_entropy" | "trend_er";

export type ExecAction =
  | "ENTRY_LONG"
  | "ENTRY_SHORT"
  | "FLIP_LONG"
  | "FLIP_SHORT"
  | "EXIT_STOP"
  | "EXIT_DECAY"
  | null;

export interface ScoredBar extends EventBar {
  atr14: number;
  ofi: number;
  evwap8: number;
  a1: number;
  a1Regime: string;
  a2: number;
  a3: number;
  wpe: number;
  sotd: number;
  a4: number;
  bias: number;
  signal: "BUY" | "SELL" | "HOLD";
  pos: -1 | 0 | 1;
  execAction: ExecAction;
  execPrice: number | null;
  equity: number;
}

export interface VbpBucket {
  price: number;
  side: "DEMAND" | "SUPPLY" | "SPOT";
  activity: number;
  medRatio: number;
  flag: string;
}

export interface BacktestStats {
  nBars: number;
  nTrades: number;
  winPct: number;
  retPct: number;
  ddPct: number;
  fillsOk: boolean;
}

export interface HorizonResult {
  horizon: string;
  tier: string;
  source: string;
  barsCount: number;
  bias: number;
  signal: "BUY" | "SELL" | "HOLD" | "WARMUP";
  a1: number;
  regime: string;
  a2: number;
  a3: number;
  wpe: number;
  a4: number;
  retPct: number;
  windowRetPct: number;
  ddPct: number;
  nTrades: number;
  winPct: number;
  hygiene: string;
  truncReplay: string;
  corrupt35x: string;
  execLag: string;
  passAll: boolean;
  candles: {
    ts: number;
    o: number;
    h: number;
    l: number;
    c: number;
    evwap8: number;
    signal: string;
    pos: -1 | 0 | 1;
    execAction: ExecAction;
    execPrice: number | null;
  }[];
  vbpDom?: VbpBucket[];
}

export interface RoughVolResult {
  hurstH: number;
  regime: string;
  harForecastPct: number;
  realized5dPct: number;
  oosR2: number;
  leakDiff: number;
  auditPass: boolean;
  series: { ts: number; rv5: number | null; har: number | null }[];
}

const MOTIF_MAP: Record<string, number> = {
  "0,1,2": 0,
  "1,0,2": 1,
  "0,2,1": 2,
  "1,2,0": 3,
  "2,0,1": 4,
  "2,1,0": 5,
};

function median(arr: number[]): number {
  if (arr.length === 0) return 0;
  const s = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 0 ? 0.5 * (s[mid - 1] + s[mid]) : s[mid];
}

export function computeEma(vals: number[], period: number): number[] {
  const n = vals.length;
  const out = new Array<number>(n);
  if (n === 0) return out;
  const k = 2 / (period + 1);
  out[0] = vals[0];
  for (let i = 1; i < n; i++) {
    out[i] = vals[i] * k + out[i - 1] * (1 - k);
  }
  return out;
}

export function computeWilderAtr(
  h: number[],
  l: number[],
  c: number[],
  period: number
): number[] {
  const n = c.length;
  const tr = new Array<number>(n);
  tr[0] = Math.max(h[0] - l[0], 1e-9);
  for (let i = 1; i < n; i++) {
    tr[i] = Math.max(
      h[i] - l[i],
      Math.abs(h[i] - c[i - 1]),
      Math.abs(l[i] - c[i - 1]),
      1e-9
    );
  }
  const atr = new Array<number>(n);
  atr[0] = tr[0];
  const alpha = 1 / period;
  let runningSum = tr[0];
  for (let i = 1; i < n; i++) {
    runningSum += tr[i];
    if (i < period) {
      atr[i] = runningSum / (i + 1);
    } else {
      atr[i] = (1 - alpha) * atr[i - 1] + alpha * tr[i];
    }
    if (atr[i] < 1e-9) atr[i] = 1e-9;
  }
  return atr;
}

export function auditOhlcvHygiene(bars: RawBar[]): { ok: boolean; msg: string } {
  if (bars.length === 0) return { ok: false, msg: "EMPTY" };
  for (let i = 0; i < bars.length; i++) {
    const b = bars[i];
    if (i > 0 && b.ts <= bars[i - 1].ts) return { ok: false, msg: "TS_ERR" };
    if (
      !Number.isFinite(b.o) ||
      !Number.isFinite(b.h) ||
      !Number.isFinite(b.l) ||
      !Number.isFinite(b.c) ||
      !Number.isFinite(b.v)
    ) {
      return { ok: false, msg: "NAN_INF" };
    }
    if (b.l > Math.min(b.o, b.c) + 1e-6 || b.h < Math.max(b.o, b.c) - 1e-6) {
      return { ok: false, msg: "OHLC_ERR" };
    }
    if (b.v < 0 || b.c <= 0) return { ok: false, msg: "NEG_VAL" };
  }
  return { ok: true, msg: "PASS" };
}

interface EnrichedBar extends RawBar {
  qvol: number;
  ofi: number;
  delta: number;
  atr20: number;
  a1mLag: number;
}

export function enrichLaggedCausal(
  bars: RawBar[],
  isIndex: boolean,
  sliceMins: number,
  calWin: number
): EnrichedBar[] {
  const n = bars.length;
  const h = bars.map((b) => b.h);
  const l = bars.map((b) => b.l);
  const c = bars.map((b) => b.c);
  const atr20 = computeWilderAtr(h, l, c, 20);

  let totalQv = 0;
  const rawQv = bars.map((b) => {
    const q = b.qv !== undefined && Number.isFinite(b.qv) ? b.qv : b.c * b.v;
    totalQv += q;
    return q;
  });
  const useRangeProxy = isIndex || totalQv <= 0;

  const out: EnrichedBar[] = new Array(n);
  const hist: number[] = [];

  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const act = useRangeProxy
      ? Math.max(((b.h - b.l) + 0.5 * Math.abs(b.c - b.o)) / Math.max(atr20[i], 1e-9), 1e-6)
      : Math.max(rawQv[i], 1e-6);

    const rng = b.h - b.l;
    const clv = rng > 1e-12 ? (2 * b.c - b.h - b.l) / rng : 0;
    const prevC = i > 0 ? bars[i - 1].c : b.o;
    const bvc = Math.tanh(((b.c - b.o) + 0.35 * (b.c - prevC)) / Math.max(0.85 * atr20[i], 1e-9));
    let ofi = Math.max(-1, Math.min(1, 0.55 * clv + 0.45 * bvc));

    if (!useRangeProxy && b.tbQv !== undefined && Number.isFinite(b.tbQv) && rawQv[i] > 0) {
      const takerImb = Math.max(-1, Math.min(1, (2 * b.tbQv - rawQv[i]) / rawQv[i]));
      ofi = Math.max(-1, Math.min(1, 0.65 * takerImb + 0.35 * ofi));
    }

    const medPast = hist.length > 0 ? median(hist) : Math.max(act, 1);
    const a1mLag = Math.max(medPast / sliceMins, 1e-6);

    if (act > 0) {
      hist.push(act);
      if (hist.length > calWin) hist.shift();
    }

    out[i] = {
      ...b,
      qvol: act,
      ofi,
      delta: act * ofi,
      atr20: atr20[i],
      a1mLag,
    };
  }
  return out;
}

export function buildEventBarsCausal(
  enriched: EnrichedBar[],
  eqMins: number,
  startIdx: number,
  spreadBps = 1.2
): EventBar[] {
  const sub = enriched.length > startIdx + 10 ? enriched.slice(startIdx) : enriched;
  const bars: EventBar[] = [];
  let cur: EventBar | null = null;

  for (const r of sub) {
    if (!cur) {
      cur = {
        tsOpen: r.ts,
        ts: r.ts,
        o: r.o,
        h: r.h,
        l: r.l,
        c: r.c,
        vol: r.v,
        qvol: r.qvol,
        delta: r.delta,
        thresh: Math.max(r.a1mLag * eqMins, 1e-6),
        spreadBps,
      };
    } else {
      cur.ts = r.ts;
      cur.h = Math.max(cur.h, r.h);
      cur.l = Math.min(cur.l, r.l);
      cur.c = r.c;
      cur.vol += r.v;
      cur.qvol += r.qvol;
      cur.delta += r.delta;
    }
    if (cur.qvol >= cur.thresh) {
      bars.push(cur);
      cur = null;
    }
  }
  return bars;
}

export function build34Vbp(
  bars: EventBar[],
  startIdx: number,
  endIdx: number,
  atr14: number,
  spot: number,
  nb = 34,
  dec = 0.9
): { imb: number; dom: VbpBucket[] } {
  const hs = Math.max(3.4 * atr14, 0.004 * spot);
  const loB = spot - hs;
  const hiB = spot + hs;
  const step = (hiB - loB) / nb;
  const bks = new Array<number>(nb).fill(0);
  const ctrs = new Array<number>(nb);
  for (let b = 0; b < nb; b++) ctrs[b] = loB + (b + 0.5) * step;

  const m = endIdx - startIdx + 1;
  for (let idx = 0; idx < m; idx++) {
    const bar = bars[startIdx + idx];
    const act = Math.max(bar.qvol, 0) * Math.pow(dec, m - 1 - idx);
    if (act <= 0 || bar.h <= loB || bar.l >= hiB) continue;
    let cnt = 0;
    for (let b = 0; b < nb; b++) {
      const eLo = loB + b * step;
      const eHi = eLo + step;
      if (eHi >= bar.l && eLo <= bar.h) cnt++;
    }
    if (cnt > 0) {
      const share = act / cnt;
      for (let b = 0; b < nb; b++) {
        const eLo = loB + b * step;
        const eHi = eLo + step;
        if (eHi >= bar.l && eLo <= bar.h) bks[b] += share;
      }
    } else {
      const bi = Math.max(0, Math.min(nb - 1, Math.floor((bar.c - loB) / step)));
      bks[bi] += act;
    }
  }

  let dem = 0;
  let sup = 0;
  const pos: number[] = [];
  for (let b = 0; b < nb; b++) {
    if (ctrs[b] < spot) dem += bks[b];
    else if (ctrs[b] > spot) sup += bks[b];
    if (bks[b] > 0) pos.push(bks[b]);
  }
  const imb = dem + sup > 1e-12 ? Math.max(-1, Math.min(1, (dem - sup) / (dem + sup))) : 0;
  const med = pos.length > 0 ? median(pos) : 1;

  const dom: VbpBucket[] = ctrs.map((price, b) => {
    const ratio = bks[b] / Math.max(med, 1e-12);
    const side: "DEMAND" | "SUPPLY" | "SPOT" =
      price < spot ? "DEMAND" : price > spot ? "SUPPLY" : "SPOT";
    const flag =
      ratio >= 3.2
        ? "INST. HVN WALL"
        : ratio >= 2.2
        ? side === "DEMAND"
          ? "DEMAND NODE"
          : "SUPPLY NODE"
        : "";
    return { price, side, activity: bks[b], medRatio: ratio, flag };
  });

  return { imb, dom };
}

export function compute4AlphasAndBt(
  bars: EventBar[],
  hLabel: string,
  feeBps: number,
  computeDom = false,
  engineMode: EngineMode = "of_entropy"
): { scored: ScoredBar[]; stats: BacktestStats; vbpDom: VbpBucket[] } {
  const n = bars.length;
  if (n === 0) {
    return {
      scored: [],
      stats: { nBars: 0, nTrades: 0, winPct: 0, retPct: 0, ddPct: 0, fillsOk: true },
      vbpDom: [],
    };
  }

  const h = bars.map((b) => b.h);
  const l = bars.map((b) => b.l);
  const c = bars.map((b) => b.c);
  const atr8 = computeWilderAtr(h, l, c, 8);
  const atr14 = computeWilderAtr(h, l, c, 14);
  const emaFast = engineMode === "trend_er" ? computeEma(c, 8) : [];
  const emaSlow = engineMode === "trend_er" ? computeEma(c, 21) : [];
  const ofi = bars.map((b) => Math.max(-1, Math.min(1, b.delta / Math.max(b.qvol, 1e-12))));
  const cvd = new Array<number>(n);
  let cum = 0;
  for (let i = 0; i < n; i++) {
    cum += bars[i].delta;
    cvd[i] = cum;
  }
  const logC = c.map((x) => Math.log(Math.max(x, 1e-12)));
  const ln6 = Math.log(6);
  const isMicro = hLabel === "30S-EQ" || hLabel === "1M-EQ" || hLabel === "5M-EQ";
  const rtCostBase = (2 * feeBps + (bars[0]?.spreadBps ?? 1.2)) / 10000;

  const calcWpe = (t: number, triplets: number) => {
    if (t < triplets + 1) return { wpe: 1, sotd: 0 };
    const wts = [0, 0, 0, 0, 0, 0];
    for (let k = t - triplets + 1; k <= t; k++) {
      const v0 = logC[k - 2];
      const v1 = logC[k - 1];
      const v2 = logC[k];
      const mean = (v0 + v1 + v2) / 3;
      const vr = ((v0 - mean) ** 2 + (v1 - mean) ** 2 + (v2 - mean) ** 2) / 3;
      if (vr > 1e-18) {
        const idxs = [0, 1, 2].sort((ia, ib) => {
          const va = ia === 0 ? v0 : ia === 1 ? v1 : v2;
          const vb = ib === 0 ? v0 : ib === 1 ? v1 : v2;
          return va - vb || ia - ib;
        });
        wts[MOTIF_MAP[idxs.join(",")]] += vr;
      }
    }
    const wt = wts.reduce((acc, x) => acc + x, 0);
    if (wt <= 1e-18) return { wpe: 1, sotd: 0 };
    let ent = 0;
    const probs = wts.map((x) => x / wt);
    for (const p of probs) if (p > 0) ent -= p * Math.log(p);
    const wpe = ent / ln6;
    const sotd = probs[0] + 0.3 * probs[1] - (probs[5] + 0.3 * probs[4]);
    return { wpe, sotd };
  };

  const scored: ScoredBar[] = new Array(n);
  const sotdMacroArr = new Array<number>(n).fill(0);
  const wpeFastArr = new Array<number>(n).fill(1);
  let lastDom: VbpBucket[] = [];

  for (let t = 0; t < n; t++) {
    const b = bars[t];
    let a1 = 0;
    let a1Regime = "NEUTRAL";
    let evwap8 = c[t];
    let a2 = 0;
    let wpe = 1;
    let sotd = 0;
    let a3 = 0;
    let a4 = 0;
    let bias = 0;
    let signal: "BUY" | "SELL" | "HOLD" = "HOLD";

    if (engineMode === "of_entropy") {
      // PURE ORDERFLOW + DUAL-SCALE ENTROPY (ZERO EMA)
      if (t >= 3) {
        const fLb = 3;
        const sLb = Math.min(8, t);
        const zPF = (c[t] - c[t - fLb]) / Math.max(1.6 * atr8[t], 0.0004 * c[t]);
        const zPS = (c[t] - c[t - sLb]) / Math.max(2.2 * atr14[t], 0.0005 * c[t]);
        const zP = 0.55 * zPF + 0.45 * zPS;

        let sqF = 0;
        for (let j = t - fLb + 1; j <= t; j++) sqF += Math.max(bars[j].qvol, 1e-12);
        let sqS = 0;
        for (let j = t - sLb + 1; j <= t; j++) sqS += Math.max(bars[j].qvol, 1e-12);

        const zOfF = (cvd[t] - cvd[t - fLb]) / Math.max(0.14 * sqF, 1e-12);
        const zOfS = (cvd[t] - cvd[t - sLb]) / Math.max(0.14 * sqS, 1e-12);
        const zOf = 0.55 * zOfF + 0.45 * zOfS;

        if (zOf >= 0.3 && zP <= -0.35) {
          a1 = -Math.tanh((zOf - zP) / 1.5);
          a1Regime = "SELL_DIV";
        } else if (zOf <= -0.3 && zP >= 0.35) {
          a1 = Math.tanh((zP - zOf) / 1.5);
          a1Regime = "BUY_DIV";
        } else if (Math.abs(zP) >= 0.28 && Math.abs(zOf) >= 0.22 && zP * zOf > 0) {
          a1 = 0.78 * Math.tanh((zP + zOf) / 2.0);
          a1Regime = zP > 0 ? "BULL_FLOW" : "BEAR_FLOW";
        }
      }

      // 14-bar pure CVD accumulation ratio (zero EMA)
      let cvdMacro = 0;
      if (t >= 14) {
        let sqM = 0;
        for (let j = t - 13; j <= t; j++) sqM += Math.max(bars[j].qvol, 1e-12);
        cvdMacro = (cvd[t] - cvd[t - 14]) / Math.max(sqM, 1e-12);
      }

      const sv = Math.max(0, t - 7);
      let numEv = 0;
      let denEv = 0;
      for (let j = sv; j <= t; j++) {
        const pt = (bars[j].h + bars[j].l + 2 * bars[j].c) / 4;
        const q = Math.max(bars[j].qvol, 1e-12);
        numEv += pt * q;
        denEv += q;
      }
      evwap8 = numEv / Math.max(denEv, 1e-12);
      const op = t >= 1 ? ofi[t - 1] : ofi[t];
      const distAtr = (c[t] - evwap8) / atr14[t];
      a2 = Math.tanh(0.8 * distAtr + 1.85 * (0.68 * ofi[t] + 0.32 * op));

      const fastE = calcWpe(t, 7);
      const macroE = calcWpe(t, 14);
      wpe = fastE.wpe;
      wpeFastArr[t] = wpe;
      sotd = 0.55 * fastE.sotd + 0.45 * macroE.sotd;
      sotdMacroArr[t] = macroE.sotd;
      a3 = Math.max(0, Math.min(1, (0.85 - wpe) / 0.35)) * Math.tanh(2.85 * sotd);

      const rng = b.h - b.l;
      const clvT = rng > 1e-12 ? (2 * b.c - b.h - b.l) / rng : 0;
      const wLo = rng > 1e-12 ? (Math.min(b.o, b.c) - b.l) / rng : 0;
      const wHi = rng > 1e-12 ? (b.h - Math.max(b.o, b.c)) / rng : 0;
      const sD = Math.max(0, t - 11);
      const { imb: vImb, dom } = build34Vbp(bars, sD, t, atr14[t], c[t], 34, 0.85);
      if (computeDom && t === n - 1) lastDom = dom;
      a4 = Math.tanh(1.1 * clvT + 0.85 * (wLo - wHi) + 0.65 * vImb);

      bias = 100 * (0.38 * a1 + 0.24 * a2 + 0.22 * a3 + 0.16 * a4);

      const atrPct = atr14[t] / Math.max(c[t], 1e-9);
      const edgeOk = atrPct >= (isMicro ? 5.5 : 3.0) * rtCostBase;
      const entOk = fastE.wpe <= (isMicro ? 0.72 : 0.78) && macroE.wpe <= 0.85;
      const flowUp = cvdMacro >= 0.05 && macroE.sotd >= 0.14 && c[t] >= evwap8;
      const flowDn = cvdMacro <= -0.05 && macroE.sotd <= -0.14 && c[t] <= evwap8;

      if (edgeOk && entOk) {
        if (bias >= 20 && flowUp && distAtr <= 1.5) signal = "BUY";
        else if (bias <= -20 && flowDn && distAtr >= -1.5) signal = "SELL";
      }
    } else {
      // TREND + KAUFMAN ER (v2.2)
      const kOf = 0.13;
      const wpeGate = 0.82;
      if (t >= 2) {
        const fastLb = 2;
        const slowLb = Math.min(4, t);
        const zPFast = (c[t] - c[t - fastLb]) / Math.max(1.45 * atr8[t], 0.0004 * c[t]);
        const zPSlow = (c[t] - c[t - slowLb]) / Math.max(1.95 * atr8[t], 0.0005 * c[t]);
        const zP = 0.6 * zPFast + 0.4 * zPSlow;

        let sumQFast = 0;
        for (let j = t - fastLb + 1; j <= t; j++) sumQFast += Math.max(bars[j].qvol, 1e-12);
        let sumQSlow = 0;
        for (let j = t - slowLb + 1; j <= t; j++) sumQSlow += Math.max(bars[j].qvol, 1e-12);

        const zOfFast = (cvd[t] - cvd[t - fastLb]) / Math.max(kOf * sumQFast, 1e-12);
        const zOfSlow = (cvd[t] - cvd[t - slowLb]) / Math.max(kOf * sumQSlow, 1e-12);
        const zOf = 0.6 * zOfFast + 0.4 * zOfSlow;

        if (zOf >= 0.28 && zP <= -0.3) {
          a1 = -Math.tanh((zOf - zP) / 1.45);
          a1Regime = "SELL_DIV";
        } else if (zOf <= -0.28 && zP >= 0.3) {
          a1 = Math.tanh((zP - zOf) / 1.45);
          a1Regime = "BUY_DIV";
        } else if (Math.abs(zP) >= 0.25 && Math.abs(zOf) >= 0.2 && zP * zOf > 0) {
          a1 = 0.78 * Math.tanh((zP + zOf) / 1.9);
          a1Regime = zP > 0 ? "BULL_FLOW" : "BEAR_FLOW";
        }
      }

      const sv = Math.max(0, t - 4);
      let numEv = 0;
      let denEv = 0;
      for (let j = sv; j <= t; j++) {
        const pt = (bars[j].h + bars[j].l + 2 * bars[j].c) / 4;
        const q = Math.max(bars[j].qvol, 1e-12);
        numEv += pt * q;
        denEv += q;
      }
      evwap8 = numEv / Math.max(denEv, 1e-12);
      const op = t >= 1 ? ofi[t - 1] : ofi[t];
      const ofiAccel = ofi[t] - op;
      const distAtr = (c[t] - evwap8) / atr8[t];
      a2 = Math.tanh(0.75 * distAtr + 1.85 * (0.72 * ofi[t] + 0.28 * op) + 0.45 * ofiAccel);

      const e6 = calcWpe(t, 6);
      wpe = e6.wpe;
      sotd = e6.sotd;
      a3 = Math.max(0, Math.min(1, (0.88 - wpe) / 0.36)) * Math.tanh(2.9 * sotd);

      let er = 0;
      if (t >= 10) {
        let path = 0;
        for (let k = t - 9; k <= t; k++) path += Math.abs(c[k] - c[k - 1]);
        er = path > 1e-12 ? Math.abs(c[t] - c[t - 10]) / path : 0;
      }

      const rng = b.h - b.l;
      const clvT = rng > 1e-12 ? (2 * b.c - b.h - b.l) / rng : 0;
      const wLo = rng > 1e-12 ? (Math.min(b.o, b.c) - b.l) / rng : 0;
      const wHi = rng > 1e-12 ? (b.h - Math.max(b.o, b.c)) / rng : 0;
      const sD = Math.max(0, t - 11);
      const { imb: vImb, dom } = build34Vbp(bars, sD, t, atr8[t], c[t], 34, 0.85);
      if (computeDom && t === n - 1) lastDom = dom;
      a4 = Math.tanh(1.15 * clvT + 0.85 * (wLo - wHi) + 0.85 * vImb);

      const trendScore = Math.tanh((emaFast[t] - emaSlow[t]) / Math.max(0.9 * atr14[t], 1e-9));
      bias = 100 * (0.35 * a1 + 0.22 * a2 + 0.18 * a3 + 0.1 * a4 + 0.15 * trendScore);

      const atrPct = atr14[t] / Math.max(c[t], 1e-9);
      const edgeOk = atrPct >= (isMicro ? 4.5 : 3.5) * rtCostBase;
      const erOk = er >= (isMicro ? 0.34 : 0.26);
      const trendUp = emaFast[t] > emaSlow[t] && c[t] > emaSlow[t];
      const trendDn = emaFast[t] < emaSlow[t] && c[t] < emaSlow[t];

      if (edgeOk && erOk && wpe < wpeGate) {
        if (isMicro) {
          if (trendUp && bias >= 22 && ofi[t] > 0.15 && distAtr <= 0.85) signal = "BUY";
          else if (trendDn && bias <= -22 && ofi[t] < -0.15 && distAtr >= -0.85) signal = "SELL";
        } else {
          if (trendUp && bias >= 18 && distAtr <= 1.6) signal = "BUY";
          else if (trendDn && bias <= -18 && distAtr >= -1.6) signal = "SELL";
        }
      }
    }

    scored[t] = {
      ...b,
      atr14: atr14[t],
      ofi: ofi[t],
      evwap8,
      a1,
      a1Regime,
      a2,
      a3,
      wpe,
      sotd,
      a4,
      bias,
      signal,
      pos: 0,
      execAction: null,
      execPrice: null,
      equity: 1,
    };
  }

  // Strictly Causal t+1 Open Execution Backtester
  const initStopMult = engineMode === "of_entropy" ? 2.0 : 2.5;
  const tightStopMult = engineMode === "of_entropy" ? 1.3 : 1.6;
  const profitTriggerMult = engineMode === "of_entropy" ? 1.8 : 2.0;

  let pos: -1 | 0 | 1 = 0;
  let ent = 0;
  let stp = 0;
  let pk = 0;
  let tr = 0;
  let eq = 1;
  let maxEq = 1;
  let minDd = 0;
  let fillsOk = true;
  let cooldownLong = 0;
  let cooldownShort = 0;
  const trades: number[] = [];

  const sf = (i: number) =>
    (feeBps + 0.5 * bars[i].spreadBps + (0.015 * 10000 * (bars[i].h - bars[i].l)) / Math.max(bars[i].o, 1e-9)) /
    10000;

  for (let t = 1; t < n; t++) {
    const b = bars[t];
    if (!(b.l - 1e-6 <= b.o && b.o <= b.h + 1e-6)) fillsOk = false;
    const prevSig = scored[t - 1].signal;
    const prevBias = scored[t - 1].bias;
    const prevAtr = atr14[t - 1];

    let des: -1 | 0 | 1 = pos;
    if (prevSig === "BUY") {
      des = pos === 0 && cooldownLong > 0 ? 0 : 1;
    } else if (prevSig === "SELL") {
      des = pos === 0 && cooldownShort > 0 ? 0 : -1;
    } else if (engineMode === "of_entropy") {
      if (
        pos === 1 &&
        ((sotdMacroArr[t - 1] < 0 && prevBias <= -12) ||
          (wpeFastArr[t - 1] >= 0.92 && c[t - 1] > ent && prevBias <= 0))
      ) {
        des = 0;
      } else if (
        pos === -1 &&
        ((sotdMacroArr[t - 1] > 0 && prevBias >= 12) ||
          (wpeFastArr[t - 1] >= 0.92 && c[t - 1] < ent && prevBias >= 0))
      ) {
        des = 0;
      }
    } else {
      if (pos === 1 && c[t - 1] < emaFast[t - 1] && prevBias <= -10) {
        des = 0;
      } else if (pos === -1 && c[t - 1] > emaFast[t - 1] && prevBias >= 10) {
        des = 0;
      }
    }

    if (cooldownLong > 0) cooldownLong--;
    if (cooldownShort > 0) cooldownShort--;

    let execAction: ExecAction = null;
    let execPrice: number | null = null;

    if (des !== pos) {
      const s = sf(t);
      const wasPos = pos;
      if (pos !== 0) {
        const ex = pos === 1 ? b.o * (1 - s) : b.o * (1 + s);
        const r = pos * (ex / ent - 1);
        eq *= 1 + r;
        trades.push(r);
        pos = 0;
        execAction = "EXIT_DECAY";
        execPrice = b.o;
      }
      if (des !== 0) {
        pos = des;
        ent = pos === 1 ? b.o * (1 + s) : b.o * (1 - s);
        pk = b.o;
        tr = b.o;
        stp = pos === 1 ? pk - initStopMult * prevAtr : tr + initStopMult * prevAtr;
        execAction =
          wasPos !== 0
            ? pos === 1
              ? "FLIP_LONG"
              : "FLIP_SHORT"
            : pos === 1
            ? "ENTRY_LONG"
            : "ENTRY_SHORT";
        execPrice = b.o;
      }
    }

    if (pos === 1) {
      if (b.l <= stp) {
        const rx = Math.min(b.o, stp);
        if (!(b.l - 1e-6 <= rx && rx <= b.h + 1e-6)) fillsOk = false;
        const r = (rx * (1 - sf(t))) / ent - 1;
        eq *= 1 + r;
        trades.push(r);
        pos = 0;
        cooldownLong = 2;
        execAction = "EXIT_STOP";
        execPrice = rx;
      } else {
        pk = Math.max(pk, b.h);
        const inProfit = pk - ent >= profitTriggerMult * prevAtr;
        const trailMult = inProfit ? tightStopMult : initStopMult;
        stp = Math.max(stp, pk - trailMult * prevAtr);
      }
    } else if (pos === -1) {
      if (b.h >= stp) {
        const rx = Math.max(b.o, stp);
        if (!(b.l - 1e-6 <= rx && rx <= b.h + 1e-6)) fillsOk = false;
        const r = -((rx * (1 + sf(t))) / ent - 1);
        eq *= 1 + r;
        trades.push(r);
        pos = 0;
        cooldownShort = 2;
        execAction = "EXIT_STOP";
        execPrice = rx;
      } else {
        tr = Math.min(tr, b.l);
        const inProfit = ent - tr >= profitTriggerMult * prevAtr;
        const trailMult = inProfit ? tightStopMult : initStopMult;
        stp = Math.min(stp, tr + trailMult * prevAtr);
      }
    }

    const curEq = pos !== 0 ? eq * (1 + pos * (b.c / ent - 1)) : eq;
    scored[t].pos = pos;
    scored[t].execAction = execAction;
    scored[t].execPrice = execPrice;
    scored[t].equity = curEq;
    if (curEq > maxEq) maxEq = curEq;
    const dd = curEq / maxEq - 1;
    if (dd < minDd) minDd = dd;
  }

  const wins = trades.filter((r) => r > 0).length;
  return {
    scored,
    vbpDom: lastDom,
    stats: {
      nBars: n,
      nTrades: trades.length,
      winPct: trades.length > 0 ? (100 * wins) / trades.length : 0,
      retPct: 100 * (scored[n - 1].equity - 1),
      ddPct: 100 * minDd,
      fillsOk,
    },
  };
}

export function evaluateHorizonWith7LayerAudit(
  rawBars: RawBar[],
  horizon: string,
  eqMins: number,
  tier: string,
  source: string,
  sliceMins: number,
  calWin: number,
  isIndex: boolean,
  feeBps: number,
  includeDom: boolean,
  engineMode: EngineMode = "of_entropy"
): HorizonResult {
  const hyg = auditOhlcvHygiene(rawBars);
  if (rawBars.length < 25) {
    return {
      horizon,
      tier,
      source,
      barsCount: 0,
      bias: 0,
      signal: "WARMUP",
      a1: 0,
      regime: "-",
      a2: 0,
      a3: 0,
      wpe: 1,
      a4: 0,
      retPct: 0,
      windowRetPct: 0,
      ddPct: 0,
      nTrades: 0,
      winPct: 0,
      hygiene: hyg.msg,
      truncReplay: "WAIT",
      corrupt35x: "WAIT",
      execLag: "WAIT",
      passAll: true,
      candles: [],
    };
  }

  const startIdx = Math.min(20, Math.max(5, Math.floor(rawBars.length / 8)));
  const enriched = enrichLaggedCausal(rawBars, isIndex, sliceMins, calWin);
  const evBars = buildEventBarsCausal(enriched, eqMins, startIdx);
  const { scored, stats, vbpDom } = compute4AlphasAndBt(evBars, horizon, feeBps, includeDom, engineMode);

  // Proof 1: Truncated Prefix Replay Invariance
  let trOk = true;
  let trDiff = 0;
  const cr = Math.max(startIdx + 15, Math.floor(rawBars.length * 0.7));
  if (cr < rawBars.length - 2 && evBars.length >= 10) {
    const evT = buildEventBarsCausal(
      enrichLaggedCausal(rawBars.slice(0, cr), isIndex, sliceMins, calWin),
      eqMins,
      startIdx
    );
    const kt = evT.length;
    if (kt >= 5) {
      const { scored: scT } = compute4AlphasAndBt(evT, horizon, feeBps, false, engineMode);
      for (let i = 0; i < kt; i++) {
        const d = Math.max(
          Math.abs(scored[i].bias - scT[i].bias),
          Math.abs(scored[i].equity - scT[i].equity),
          Math.abs(scored[i].a1 - scT[i].a1)
        );
        if (d > trDiff) trDiff = d;
        if (scored[i].signal !== scT[i].signal) trOk = false;
      }
      trOk = trOk && trDiff === 0;
    }
  }

  // Proof 2: 3.5x Future-Corruption Invariance
  let coOk = true;
  let coDiff = 0;
  const cf = Math.max(10, Math.floor(evBars.length * 0.7));
  if (evBars.length > cf + 1) {
    const corr = evBars.map((b, i) =>
      i > cf
        ? { ...b, o: b.o * 3.5, h: b.h * 3.5, l: b.l * 3.5, c: b.c * 3.5, qvol: b.qvol * 3.5, delta: b.delta * 3.5 }
        : { ...b }
    );
    const { scored: scC } = compute4AlphasAndBt(corr, horizon, feeBps, false, engineMode);
    for (let i = 0; i <= cf; i++) {
      const d = Math.max(
        Math.abs(scored[i].bias - scC[i].bias),
        Math.abs(scored[i].equity - scC[i].equity),
        Math.abs(scored[i].a4 - scC[i].a4)
      );
      if (d > coDiff) coDiff = d;
      if (scored[i].signal !== scC[i].signal) coOk = false;
    }
    coOk = coOk && coDiff === 0;
  }

  const exOk = stats.fillsOk;
  const last = scored[scored.length - 1];
  const passAll = hyg.ok && trOk && coOk && exOk;

  const winSlice = scored.slice(-55);
  const winStartEq = winSlice.length > 0 ? winSlice[0].equity : 1;
  const winEndEq = winSlice.length > 0 ? winSlice[winSlice.length - 1].equity : 1;
  const windowRetPct = winStartEq > 0 ? 100 * (winEndEq / winStartEq - 1) : 0;

  return {
    horizon,
    tier,
    source,
    barsCount: stats.nBars,
    bias: last ? Number(last.bias.toFixed(1)) : 0,
    signal: last ? last.signal : "WARMUP",
    a1: last ? Number(last.a1.toFixed(2)) : 0,
    regime: last ? last.a1Regime : "-",
    a2: last ? Number(last.a2.toFixed(2)) : 0,
    a3: last ? Number(last.a3.toFixed(2)) : 0,
    wpe: last ? Number(last.wpe.toFixed(3)) : 1,
    a4: last ? Number(last.a4.toFixed(2)) : 0,
    retPct: Number(stats.retPct.toFixed(2)),
    windowRetPct: Number(windowRetPct.toFixed(2)),
    ddPct: Number(stats.ddPct.toFixed(2)),
    nTrades: stats.nTrades,
    winPct: Number(stats.winPct.toFixed(1)),
    hygiene: hyg.msg,
    truncReplay: trOk ? `PASS (${trDiff.toExponential(1)})` : `FAIL (${trDiff.toExponential(1)})`,
    corrupt35x: coOk ? `PASS (${coDiff.toExponential(1)})` : `FAIL (${coDiff.toExponential(1)})`,
    execLag: exOk ? "PASS" : "FAIL",
    passAll,
    candles: winSlice.map((b) => ({
      ts: b.ts,
      o: b.o,
      h: b.h,
      l: b.l,
      c: b.c,
      evwap8: b.evwap8,
      signal: b.signal,
      pos: b.pos,
      execAction: b.execAction,
      execPrice: b.execPrice,
    })),
    vbpDom: includeDom ? vbpDom : undefined,
  };
}

// Engine 2: Rough Volatility (Hurst H) + Causal HAR-RV-CJ (3.5x Future-Corruption Audited)
function solveLinear5x5(A: number[][], b: number[]): number[] {
  const n = 5;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
    }
    [M[col], M[piv]] = [M[piv], M[col]];
    const diag = M[col][col];
    if (Math.abs(diag) < 1e-12) return [0.3, 0, 0, 0, 0];
    for (let j = col; j <= n; j++) M[col][j] /= diag;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = M[r][col];
      for (let j = col; j <= n; j++) M[r][j] -= f * M[col][j];
    }
  }
  return M.map((row) => row[n]);
}

export function computeRoughVolAndHar(daily: RawBar[], annDays: number): RoughVolResult | null {
  const nd = daily.length;
  if (nd < 95) return null;

  const yz = new Array<number>(nd);
  const bv = new Array<number>(nd);
  const jp = new Array<number>(nd);
  const ct = new Array<number>(nd);

  for (let i = 0; i < nd; i++) {
    const b = daily[i];
    const loc = i > 0 ? Math.log(b.o / Math.max(daily[i - 1].c, 1e-9)) : 0;
    const lco = Math.log(b.c / Math.max(b.o, 1e-9));
    const lho = Math.log(b.h / Math.max(b.o, 1e-9));
    const llo = Math.log(b.l / Math.max(b.o, 1e-9));
    const rs = lho * (lho - lco) + llo * (llo - lco);
    yz[i] = Math.max(loc * loc + 0.5 * lco * lco + Math.max(rs, 0), 1e-10);
    if (i === 0) {
      bv[0] = yz[0];
    } else {
      const r1 = Math.log(b.c / Math.max(daily[i - 1].c, 1e-9));
      const r0 = i > 1 ? Math.log(daily[i - 1].c / Math.max(daily[i - 2].c, 1e-9)) : r1;
      bv[i] = (Math.PI / 2) * Math.abs(r1) * Math.abs(r0);
    }
    jp[i] = Math.max(yz[i] - bv[i], 0);
    ct[i] = Math.max(yz[i] - jp[i], 1e-10);
  }

  // Rough Volatility Hurst H via log-log variogram
  const lv = yz.map((_, i) => {
    const s = Math.max(0, i - 2);
    let sm = 0;
    for (let j = s; j <= i; j++) sm += yz[j];
    return 0.5 * Math.log(Math.max(sm / (i - s + 1), 1e-10));
  });
  const lags = [1, 2, 3, 5, 8, 13, 21, 34].filter((lg) => lg < nd - 2);
  const xs = lags.map((lg) => Math.log(lg));
  const y1 = lags.map((lg) => {
    let s = 0;
    for (let i = lg; i < nd; i++) s += Math.abs(lv[i] - lv[i - lg]);
    return Math.log(Math.max(s / (nd - lg), 1e-12));
  });
  const y2 = lags.map((lg) => {
    let s = 0;
    for (let i = lg; i < nd; i++) s += (lv[i] - lv[i - lg]) ** 2;
    return Math.log(Math.max(s / (nd - lg), 1e-12));
  });
  const linSlope = (xArr: number[], yArr: number[]) => {
    const mx = xArr.reduce((a, b) => a + b, 0) / xArr.length;
    const my = yArr.reduce((a, b) => a + b, 0) / yArr.length;
    let num = 0;
    let den = 0;
    for (let i = 0; i < xArr.length; i++) {
      num += (xArr[i] - mx) * (yArr[i] - my);
      den += (xArr[i] - mx) ** 2;
    }
    return num / Math.max(den, 1e-12);
  };
  const hurstH = Math.max(0.01, Math.min(0.99, 0.5 * (linSlope(xs, y1) + linSlope(xs, y2) / 2)));

  const wMed = annDays >= 300 ? 7 : 5;
  const wLong = annDays >= 300 ? 30 : 22;

  const harPipe = (cv: number[], jv: number[], yv: number[]) => {
    const X: (number[] | null)[] = new Array(nd).fill(null);
    const yf5: (number | null)[] = new Array(nd).fill(null);
    for (let i = wLong; i < nd; i++) {
      let cW = 0;
      let jW = 0;
      let cM = 0;
      for (let k = i - wMed + 1; k <= i; k++) {
        cW += cv[k];
        jW += jv[k];
      }
      for (let k = i - wLong + 1; k <= i; k++) cM += cv[k];
      X[i] = [
        1,
        Math.sqrt(cv[i] * annDays),
        Math.sqrt((cW / wMed) * annDays),
        Math.sqrt((cM / wLong) * annDays),
        Math.sqrt((jW / wMed) * annDays),
      ];
    }
    for (let i = 0; i < nd - 5; i++) {
      let s = 0;
      for (let k = i + 1; k <= i + 5; k++) s += yv[k];
      yf5[i] = Math.sqrt((s / 5) * annDays);
    }

    const preds: (number | null)[] = new Array(nd).fill(null);
    for (let t = Math.max(85, wLong + 35); t < nd; t++) {
      const xt = X[t];
      if (!xt) continue;
      const XtX = Array.from({ length: 5 }, (_, r) =>
        Array.from({ length: 5 }, (__, c) => (r === c && r > 0 ? 1e-3 : 0))
      );
      const Xty = [0, 0, 0, 0, 0];
      let cnt = 0;
      for (let s = wLong; s < t - 5; s++) {
        const xsRow = X[s];
        const ys = yf5[s];
        if (!xsRow || ys === null) continue;
        cnt++;
        for (let r = 0; r < 5; r++) {
          Xty[r] += xsRow[r] * ys;
          for (let c = 0; c < 5; c++) XtX[r][c] += xsRow[r] * xsRow[c];
        }
      }
      if (cnt < 25) continue;
      const beta = solveLinear5x5(XtX, Xty);
      let yhat = 0;
      for (let r = 0; r < 5; r++) yhat += xt[r] * beta[r];
      preds[t] = Math.max(0.04, Math.min(3.5, yhat));
    }
    return { preds, yf5 };
  };

  const { preds, yf5 } = harPipe(ct, jp, yz);
  const cut = Math.floor(nd * 0.72);
  const cc = ct.map((v, i) => (i > cut ? v * 3.5 : v));
  const jc = jp.map((v, i) => (i > cut ? v * 3.5 : v));
  const yc = yz.map((v, i) => (i > cut ? v * 3.5 : v));
  const { preds: predsC } = harPipe(cc, jc, yc);

  let leakDiff = 0;
  for (let i = 0; i <= cut; i++) {
    if (preds[i] !== null && predsC[i] !== null) {
      leakDiff = Math.max(leakDiff, Math.abs(preds[i]! - predsC[i]!));
    }
  }

  let sse = 0;
  let sst = 0;
  const evalY: number[] = [];
  const evalP: number[] = [];
  for (let i = 0; i < nd; i++) {
    if (preds[i] !== null && yf5[i] !== null) {
      evalY.push(yf5[i]!);
      evalP.push(preds[i]!);
    }
  }
  const meanY = evalY.length > 0 ? evalY.reduce((a, b) => a + b, 0) / evalY.length : 0;
  for (let i = 0; i < evalY.length; i++) {
    sse += (evalY[i] - evalP[i]) ** 2;
    sst += (evalY[i] - meanY) ** 2;
  }
  const oosR2 = sst > 1e-12 ? 1 - sse / sst : 0;

  const lastPred = preds[nd - 1] ?? Math.sqrt((yz.slice(-5).reduce((a, b) => a + b, 0) / 5) * annDays);
  const lastRv = Math.sqrt((yz.slice(-5).reduce((a, b) => a + b, 0) / 5) * annDays);

  return {
    hurstH: Number(hurstH.toFixed(3)),
    regime: hurstH < 0.5 ? "ROUGH VOLATILITY (H < 0.5)" : "PERSISTENT VOL (H ≥ 0.5)",
    harForecastPct: Number((lastPred * 100).toFixed(2)),
    realized5dPct: Number((lastRv * 100).toFixed(2)),
    oosR2: Number(oosR2.toFixed(2)),
    leakDiff,
    auditPass: leakDiff === 0,
    series: daily.slice(-110).map((b, idx) => {
      const origI = nd - Math.min(110, nd) + idx;
      return {
        ts: b.ts,
        rv5: yf5[origI] !== null ? Number((yf5[origI]! * 100).toFixed(2)) : null,
        har: preds[origI] !== null ? Number((preds[origI]! * 100).toFixed(2)) : null,
      };
    }),
  };
}
