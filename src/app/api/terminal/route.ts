import { NextRequest, NextResponse } from "next/server";
import { DESK_META, type DeskId } from "@/lib/marketCatalog";
import {
  computeRoughVolAndHar,
  evaluateHorizonWith7LayerAudit,
  type EngineMode,
  type RawBar,
} from "@/lib/quantEngine";

export const dynamic = "force-dynamic";

const UA = "Mozilla/5.0 (compatible; SamarthaQuantTerminal/2.0)";

async function fetchBinanceKlines(
  symbol: string,
  interval: string,
  limit = 1000
): Promise<{ bars: RawBar[]; source: string }> {
  const hosts = [
    { url: "https://data-api.binance.vision", tag: "Binance Vision" },
    { url: "https://api.binance.com", tag: "Binance Global" },
  ];
  for (const h of hosts) {
    try {
      const res = await fetch(
        `${h.url}/api/v3/klines?symbol=${encodeURIComponent(symbol)}&interval=${interval}&limit=${limit}`,
        { headers: { "User-Agent": UA }, cache: "no-store", signal: AbortSignal.timeout(7000) }
      );
      if (!res.ok) continue;
      const arr = (await res.json()) as unknown[][];
      if (!Array.isArray(arr) || arr.length === 0) continue;
      const bars: RawBar[] = [];
      for (const row of arr) {
        const ts = Number(row[0]);
        const o = Number(row[1]);
        const hi = Number(row[2]);
        const lo = Number(row[3]);
        const c = Number(row[4]);
        const v = Number(row[5]);
        const qv = Number(row[7]);
        const tbQv = Number(row[10]);
        if (!Number.isFinite(ts) || !Number.isFinite(c) || c <= 0) continue;
        bars.push({
          ts,
          o,
          h: Math.max(hi, o, c),
          l: Math.min(lo, o, c),
          c,
          v: Math.max(0, v),
          qv: Math.max(0, Number.isFinite(qv) ? qv : c * v),
          tbQv: Number.isFinite(tbQv) ? Math.max(0, tbQv) : undefined,
        });
      }
      if (bars.length > 0) return { bars, source: h.tag };
    } catch {
      continue;
    }
  }
  return { bars: [], source: "NONE" };
}

async function fetchYahooChart(
  symbol: string,
  range: string,
  interval: string
): Promise<{ bars: RawBar[]; source: string; metaPrice?: number }> {
  const urls = [
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${interval}&includePrePost=false`,
    `https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${interval}&includePrePost=false`,
  ];
  for (const u of urls) {
    try {
      const res = await fetch(u, {
        headers: { "User-Agent": UA, Accept: "application/json" },
        cache: "no-store",
        signal: AbortSignal.timeout(7500),
      });
      if (!res.ok) continue;
      const json = await res.json();
      const result = json?.chart?.result?.[0];
      if (!result) continue;
      const tsArr: number[] = result.timestamp ?? [];
      const q = result.indicators?.quote?.[0];
      if (!q || tsArr.length === 0) continue;
      const bars: RawBar[] = [];
      let prevTs = 0;
      for (let i = 0; i < tsArr.length; i++) {
        const ts = tsArr[i] * 1000;
        const o = q.open?.[i];
        const hi = q.high?.[i];
        const lo = q.low?.[i];
        const c = q.close?.[i];
        const v = q.volume?.[i] ?? 0;
        if (
          ts <= prevTs ||
          !Number.isFinite(o) ||
          !Number.isFinite(hi) ||
          !Number.isFinite(lo) ||
          !Number.isFinite(c) ||
          c <= 0
        ) {
          continue;
        }
        prevTs = ts;
        bars.push({
          ts,
          o,
          h: Math.max(hi, o, c),
          l: Math.min(lo, o, c),
          c,
          v: Math.max(0, Number.isFinite(v) ? v : 0),
        });
      }
      if (bars.length > 0) {
        return {
          bars,
          source: "Yahoo Finance Live",
          metaPrice: Number(result.meta?.regularMarketPrice) || bars[bars.length - 1].c,
        };
      }
    } catch {
      continue;
    }
  }
  return { bars: [], source: "NONE" };
}

interface CryptoOptionsLab {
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

function normPdf(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

async function fetchDeribitOptionsLab(ul: "BTC" | "ETH"): Promise<CryptoOptionsLab | null> {
  try {
    const res = await fetch(
      `https://www.deribit.com/api/v2/public/get_book_summary_by_currency?currency=${ul}&kind=option`,
      { headers: { "User-Agent": UA }, cache: "no-store", signal: AbortSignal.timeout(6500) }
    );
    if (!res.ok) return null;
    const json = await res.json();
    const items: Record<string, unknown>[] = json?.result ?? [];
    if (items.length === 0) return null;

    const nowMs = Date.now();
    let spot = 0;
    const strikeGex = new Map<number, number>();
    const callGex = new Map<number, number>();
    const putGex = new Map<number, number>();
    const nearSmile = new Map<number, { dte: number; iv: number }>();
    let iv30Sum = 0;
    let iv30Cnt = 0;
    let validCount = 0;

    for (const it of items) {
      const name = String(it.instrument_name ?? "");
      const parts = name.split("-");
      if (parts.length !== 4) continue;
      const strike = Number(parts[2]);
      const side = parts[3];
      const uPx = Number(it.underlying_price ?? 0);
      const markIv = Number(it.mark_iv ?? 0) / 100;
      const oi = Number(it.open_interest ?? 0);
      if (!Number.isFinite(strike) || uPx <= 0 || markIv <= 0.05 || markIv > 4.0) continue;
      if (spot === 0) spot = uPx;

      // Parse Deribit date like 26DEC26
      const m = parts[1].match(/^(\d{1,2})([A-Z]{3})(\d{2})$/);
      if (!m) continue;
      const months: Record<string, number> = {
        JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5,
        JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11,
      };
      const expMs = Date.UTC(2000 + Number(m[3]), months[m[2]] ?? 0, Number(m[1]), 8, 0, 0);
      const dte = (expMs - nowMs) / 86400000;
      if (dte < 0.5 || dte > 180) continue;
      validCount++;

      const T = dte / 365;
      const sT = markIv * Math.sqrt(T);
      const d1 = (Math.log(uPx / strike) + 0.5 * markIv * markIv * T) / Math.max(sT, 1e-6);
      const gamma = normPdf(d1) / Math.max(uPx * sT, 1e-12);
      const sgn = side === "C" ? 1 : -1;
      const gexM = (sgn * gamma * oi * uPx * (0.01 * uPx)) / 1e6;

      if (strike >= spot * 0.8 && strike <= spot * 1.2) {
        strikeGex.set(strike, (strikeGex.get(strike) ?? 0) + gexM);
        if (side === "C") callGex.set(strike, (callGex.get(strike) ?? 0) + gexM);
        else putGex.set(strike, (putGex.get(strike) ?? 0) + gexM);
      }

      if (dte >= 20 && dte <= 45 && Math.abs(Math.log(strike / uPx)) < 0.05) {
        iv30Sum += markIv * 100;
        iv30Cnt++;
      }

      if (dte >= 1 && dte <= 14 && strike >= spot * 0.88 && strike <= spot * 1.12) {
        const isOtm = (side === "P" && strike < uPx) || (side === "C" && strike >= uPx);
        if (isOtm) {
          const prev = nearSmile.get(strike);
          if (!prev || dte < prev.dte) nearSmile.set(strike, { dte, iv: markIv * 100 });
        }
      }
    }

    if (validCount === 0 || spot <= 0) return null;

    let netGexM = 0;
    const gexByStrike = Array.from(strikeGex.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([strike, gexM]) => {
        netGexM += gexM;
        return { strike, gexM: Number(gexM.toFixed(2)) };
      });

    let callWall = spot;
    let maxCg = -Infinity;
    for (const [k, v] of callGex.entries()) {
      if (v > maxCg) {
        maxCg = v;
        callWall = k;
      }
    }
    let putWall = spot;
    let minPg = Infinity;
    for (const [k, v] of putGex.entries()) {
      if (v < minPg) {
        minPg = v;
        putWall = k;
      }
    }

    const ivSmile = Array.from(nearSmile.entries())
      .sort((a, b) => a[0] - b[0])
      .slice(0, 11)
      .map(([strike, obj]) => ({ strike, ivPct: Number(obj.iv.toFixed(2)) }));

    return {
      underlying: ul,
      spot,
      contractsCount: validCount,
      iv30Pct: iv30Cnt > 0 ? Number((iv30Sum / iv30Cnt).toFixed(2)) : 52.0,
      netGexM: Number(netGexM.toFixed(2)),
      regime: netGexM >= 0 ? "POSITIVE GAMMA (Dealer Pinning)" : "NEGATIVE GAMMA (Squeeze/Cascade)",
      callWall,
      putWall,
      gexByStrike: gexByStrike.slice(0, 18),
      ivSmile,
    };
  } catch {
    return null;
  }
}

const POS_WORDS = new Set([
  "surge", "surges", "rally", "bullish", "breakout", "beat", "beats", "inflow",
  "inflows", "upgrade", "record", "ath", "approval", "growth", "soar", "buy",
  "accumulation", "strong", "gain", "gains", "outperform", "rise", "rises",
]);
const NEG_WORDS = new Set([
  "drop", "drops", "plunge", "bearish", "miss", "misses", "outflow", "outflows",
  "downgrade", "hack", "exploit", "liquidation", "crash", "selloff", "slump",
  "lawsuit", "warning", "tariff", "recession", "cut", "cuts", "fall", "falls",
]);

async function fetchCatalystNews(desk: DeskId, symbol: string) {
  const cleanSym = symbol.replace("USDT", "").replace(".NS", "").replace("^", "");
  const query =
    desk === "crypto"
      ? `${cleanSym} crypto OR Bitcoin OR ETF OR whale`
      : desk === "india"
      ? `${cleanSym === "NSEI" ? "NIFTY 50" : cleanSym === "BSESN" ? "SENSEX" : cleanSym} NSE India stock market`
      : `${cleanSym} stock OR options OR Fed`;

  try {
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;
    const res = await fetch(url, {
      headers: { "User-Agent": UA },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return { score: 0, items: [] };
    const xml = await res.text();
    const itemRegex = /<item>[\s\S]*?<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>[\s\S]*?<pubDate>([\s\S]*?)<\/pubDate>[\s\S]*?<\/item>/g;
    const items: { time: string; headline: string; sentiment: "BULLISH" | "BEARISH" | "NEUTRAL"; tag: string }[] = [];
    let polSum = 0;
    let m: RegExpExecArray | null;
    while ((m = itemRegex.exec(xml)) !== null && items.length < 8) {
      const headline = m[1].replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
      const pubDate = m[2].trim();
      const d = new Date(pubDate);
      const timeStr = Number.isNaN(d.getTime())
        ? pubDate.slice(0, 16)
        : d.toISOString().slice(5, 16).replace("T", " ") + " UTC";

      const words = headline.toLowerCase().match(/[a-z]+/g) ?? [];
      let p = 0;
      let n = 0;
      for (const w of words) {
        if (POS_WORDS.has(w)) p++;
        if (NEG_WORDS.has(w)) n++;
      }
      const sentiment: "BULLISH" | "BEARISH" | "NEUTRAL" =
        p > n ? "BULLISH" : n > p ? "BEARISH" : "NEUTRAL";
      polSum += sentiment === "BULLISH" ? 1 : sentiment === "BEARISH" ? -1 : 0;

      const low = headline.toLowerCase();
      const tag =
        low.includes("etf") || low.includes("sec") || low.includes("rbi") || low.includes("fed")
          ? "MACRO/REG"
          : low.includes("whale") || low.includes("options") || low.includes("futures")
          ? "FLOW"
          : low.includes("earnings") || low.includes("q1") || low.includes("q2") || low.includes("q3") || low.includes("q4")
          ? "EARNINGS"
          : "WIRE";
      items.push({ time: timeStr, headline: headline.slice(0, 160), sentiment, tag });
    }
    const score = items.length > 0 ? Number(((polSum / items.length) * 100).toFixed(1)) : 0;
    return { score, items };
  } catch {
    return { score: 0, items: [] };
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const deskParam = (searchParams.get("desk") ?? "crypto").toLowerCase() as DeskId;
  const desk: DeskId = deskParam in DESK_META ? deskParam : "crypto";
  const deskCfg = DESK_META[desk];

  const reqSym = searchParams.get("symbol") ?? deskCfg.defaultAsset;
  const asset = deskCfg.assets.find((a) => a.id === reqSym) ?? deskCfg.assets[0];
  const engineParam = searchParams.get("engine");
  const engineMode: EngineMode =
    engineParam === "b" || engineParam === "trend_er" ? "trend_er" : "of_entropy";

  let bars1s: RawBar[] = [];
  let src1s = "NONE";
  let bars1m: RawBar[] = [];
  let src1m = "NONE";
  let bars5m: RawBar[] = [];
  let src5m = "NONE";
  let bars1h: RawBar[] = [];
  let src1h = "NONE";
  let bars1d: RawBar[] = [];
  let metaSpot = 0;

  if (desk === "crypto") {
    const [r1s, r1m, r5m, r1h, r1d] = await Promise.all([
      fetchBinanceKlines(asset.symbol, "1s", 1000),
      fetchBinanceKlines(asset.symbol, "1m", 1000),
      fetchBinanceKlines(asset.symbol, "5m", 1000),
      fetchBinanceKlines(asset.symbol, "1h", 1000),
      fetchBinanceKlines(asset.symbol, "1d", 240),
    ]);
    bars1s = r1s.bars;
    src1s = r1s.source;
    bars1m = r1m.bars;
    src1m = r1m.source;
    bars5m = r5m.bars;
    src5m = r5m.source;
    bars1h = r1h.bars;
    src1h = r1h.source;
    bars1d = r1d.bars;
    if (bars1s.length > 0) metaSpot = bars1s[bars1s.length - 1].c;
    else if (bars1m.length > 0) metaSpot = bars1m[bars1m.length - 1].c;
  } else {
    const [r1m, r5m, r1h, r1d] = await Promise.all([
      fetchYahooChart(asset.symbol, "5d", "1m"),
      fetchYahooChart(asset.symbol, "30d", "5m"),
      fetchYahooChart(asset.symbol, "3mo", "60m"),
      fetchYahooChart(asset.symbol, "1y", "1d"),
    ]);
    bars1m = r1m.bars;
    src1m = r1m.source;
    bars5m = r5m.bars;
    src5m = r5m.source;
    bars1h = r1h.bars;
    src1h = r1h.source;
    bars1d = r1d.bars;
    metaSpot = r1m.metaPrice ?? r1h.metaPrice ?? r1d.metaPrice ?? 0;
  }

  const horizonSpecs: [string, number, "1s" | "1m" | "5m" | "1h"][] = [
    ["30S-EQ", 0.5, desk === "crypto" && bars1s.length >= 120 ? "1s" : "1m"],
    ["1M-EQ", 1.0, "1m"],
    ["5M-EQ", 5.0, "1m"],
    ["15M-EQ", 15.0, "1m"],
    ["30M-EQ", 30.0, "1m"],
    ["1H-EQ", 60.0, desk === "crypto" ? "5m" : "1m"],
    ["4H-EQ", 240.0, "1h"],
    ["1D-EQ", deskCfg.dayEqMins, "1h"],
  ];

  const tierMap = {
    "1s": { bars: bars1s, src: src1s, sm: 1 / 60, calWin: 180 },
    "1m": { bars: bars1m, src: src1m, sm: 1, calWin: 180 },
    "5m": { bars: bars5m.length >= 25 ? bars5m : bars1m, src: bars5m.length >= 25 ? src5m : src1m, sm: bars5m.length >= 25 ? 5 : 1, calWin: 96 },
    "1h": { bars: bars1h, src: src1h, sm: 60, calWin: 24 },
  };

  const horizons = horizonSpecs.map(([hLabel, eqMins, tierKey]) => {
    const tInfo = tierMap[tierKey];
    const useDaily = hLabel === "1D-EQ" && tInfo.bars.length < 90 && bars1d.length >= 45;
    const raw = useDaily ? bars1d : tInfo.bars;
    const sm = useDaily ? deskCfg.dayEqMins : tInfo.sm;
    const cw = useDaily ? 15 : tInfo.calWin;
    const tierName = useDaily ? "1d" : tierKey;

    return evaluateHorizonWith7LayerAudit(
      raw,
      hLabel,
      eqMins,
      tierName,
      tInfo.src,
      sm,
      cw,
      Boolean(asset.isIndex),
      deskCfg.feeBps,
      hLabel === "15M-EQ",
      engineMode
    );
  });

  const roughVol = computeRoughVolAndHar(bars1d, deskCfg.annDays);
  const [optionsLab, news] = await Promise.all([
    desk === "crypto" && asset.optionUl ? fetchDeribitOptionsLab(asset.optionUl) : Promise.resolve(null),
    fetchCatalystNews(desk, asset.symbol),
  ]);

  const allPass = horizons.every((h) => h.passAll) && (roughVol ? roughVol.auditPass : true);
  const buyCount = horizons.filter((h) => h.signal === "BUY").length;
  const sellCount = horizons.filter((h) => h.signal === "SELL").length;
  const vbpDom = horizons.find((h) => h.horizon === "15M-EQ")?.vbpDom ?? [];

  // Strip proprietary alpha components, internal regimes, entropy parameters, and indicator lines
  // before returning public JSON so strategy logic cannot be reverse-engineered via DevTools.
  const publicHorizons = horizons.map((h) => ({
    horizon: h.horizon,
    tier: h.tier,
    source: h.source,
    barsCount: h.barsCount,
    bias: h.bias,
    signal: h.signal,
    retPct: h.retPct,
    windowRetPct: h.windowRetPct,
    ddPct: h.ddPct,
    nTrades: h.nTrades,
    winPct: h.winPct,
    hygiene: h.hygiene,
    truncReplay: h.truncReplay,
    corrupt35x: h.corrupt35x,
    execLag: h.execLag,
    passAll: h.passAll,
    candles: h.candles.map((c) => ({
      ts: c.ts,
      o: c.o,
      h: c.h,
      l: c.l,
      c: c.c,
      pos: c.pos,
      execAction: c.execAction,
      execPrice: c.execPrice,
    })),
  }));

  return NextResponse.json({
    ok: true,
    timestamp: Date.now(),
    desk,
    engine: engineMode === "trend_er" ? "b" : "a",
    asset,
    spot: metaSpot || (bars1h.length > 0 ? bars1h[bars1h.length - 1].c : 0),
    confluence: {
      buy: buyCount,
      sell: sellCount,
      hold: horizons.length - buyCount - sellCount,
    },
    auditBadge: allPass
      ? "7-LAYER AUDIT: ALL PASS (0.000000000000)"
      : "AUDIT WARNING",
    allPass,
    horizons: publicHorizons,
    vbpDom,
    roughVol,
    optionsLab,
    news,
  });
}
