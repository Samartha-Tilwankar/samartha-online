export type DeskId = "crypto" | "us" | "india";

export interface DeskAsset {
  id: string;
  symbol: string;
  label: string;
  group: string;
  currency: "$" | "₹";
  isIndex?: boolean;
  binanceStream?: string;
  optionUl?: "BTC" | "ETH";
}

export const DESK_META: Record<
  DeskId,
  {
    name: string;
    shortName: string;
    feedSummary: string;
    sessionDesc: string;
    dayEqMins: number;
    annDays: number;
    feeBps: number;
    defaultAsset: string;
    assets: DeskAsset[];
  }
> = {
  crypto: {
    name: "Crypto 24/7 Live Terminal",
    shortName: "Crypto 24/7",
    feedSummary: "Binance Multiplex WS (aggTrade + depth5@100ms) + Deribit Options GEX",
    sessionDesc: "24/7/365 Continuous · 1D-EQ = 1440m",
    dayEqMins: 1440,
    annDays: 365,
    feeBps: 2.0,
    defaultAsset: "BTCUSDT",
    assets: [
      { id: "BTCUSDT", symbol: "BTCUSDT", label: "BTC/USDT — Bitcoin Spot (Binance)", group: "Flagship Majors", currency: "$", binanceStream: "btcusdt", optionUl: "BTC" },
      { id: "ETHUSDT", symbol: "ETHUSDT", label: "ETH/USDT — Ethereum Spot (Binance)", group: "Flagship Majors", currency: "$", binanceStream: "ethusdt", optionUl: "ETH" },
      { id: "SOLUSDT", symbol: "SOLUSDT", label: "SOL/USDT — Solana Spot (Binance)", group: "Top Alts", currency: "$", binanceStream: "solusdt", optionUl: "BTC" },
      { id: "BNBUSDT", symbol: "BNBUSDT", label: "BNB/USDT — BNB Spot (Binance)", group: "Top Alts", currency: "$", binanceStream: "bnbusdt", optionUl: "BTC" },
      { id: "XRPUSDT", symbol: "XRPUSDT", label: "XRP/USDT — XRP Spot (Binance)", group: "Top Alts", currency: "$", binanceStream: "xrpusdt", optionUl: "BTC" },
      { id: "DOGEUSDT", symbol: "DOGEUSDT", label: "DOGE/USDT — Dogecoin Spot (Binance)", group: "Top Alts", currency: "$", binanceStream: "dogeusdt", optionUl: "BTC" },
      { id: "ADAUSDT", symbol: "ADAUSDT", label: "ADA/USDT — Cardano Spot (Binance)", group: "Top Alts", currency: "$", binanceStream: "adausdt", optionUl: "BTC" },
      { id: "AVAXUSDT", symbol: "AVAXUSDT", label: "AVAX/USDT — Avalanche Spot (Binance)", group: "Top Alts", currency: "$", binanceStream: "avaxusdt", optionUl: "BTC" },
    ],
  },
  us: {
    name: "US Equities & Vol Terminal",
    shortName: "US Markets",
    feedSummary: "Alpaca / Yahoo Finance Live Feed + 4-Alpha MFT + Rough Vol HAR-RV-CJ",
    sessionDesc: "US RTH 09:30–16:00 ET · 1D-EQ = 390m",
    dayEqMins: 390,
    annDays: 252,
    feeBps: 0.5,
    defaultAsset: "SPY",
    assets: [
      { id: "SPY", symbol: "SPY", label: "SPY — S&P 500 ETF (NYSE Arca)", group: "Indices & ETFs", currency: "$" },
      { id: "QQQ", symbol: "QQQ", label: "QQQ — Nasdaq-100 ETF (Nasdaq)", group: "Indices & ETFs", currency: "$" },
      { id: "^GSPC", symbol: "^GSPC", label: "S&P 500 Spot Index (^GSPC)", group: "Indices & ETFs", currency: "$", isIndex: true },
      { id: "^NDX", symbol: "^NDX", label: "Nasdaq-100 Spot Index (^NDX)", group: "Indices & ETFs", currency: "$", isIndex: true },
      { id: "NVDA", symbol: "NVDA", label: "NVDA — NVIDIA Corp (Nasdaq)", group: "Top 5 US Stocks", currency: "$" },
      { id: "AAPL", symbol: "AAPL", label: "AAPL — Apple Inc (Nasdaq)", group: "Top 5 US Stocks", currency: "$" },
      { id: "MSFT", symbol: "MSFT", label: "MSFT — Microsoft Corp (Nasdaq)", group: "Top 5 US Stocks", currency: "$" },
      { id: "META", symbol: "META", label: "META — Meta Platforms (Nasdaq)", group: "Top 5 US Stocks", currency: "$" },
      { id: "TSLA", symbol: "TSLA", label: "TSLA — Tesla Inc (Nasdaq)", group: "Top 5 US Stocks", currency: "$" },
    ],
  },
  india: {
    name: "India NSE/BSE Quant Terminal",
    shortName: "India NSE/BSE",
    feedSummary: "NSE/BSE Live Feed (Kotak Neo v3 Architecture) + 8-TF 4-Alpha + VBP DOM",
    sessionDesc: "NSE/BSE 09:15–15:30 IST · 1D-EQ = 375m",
    dayEqMins: 375,
    annDays: 252,
    feeBps: 1.0,
    defaultAsset: "^NSEI",
    assets: [
      { id: "^NSEI", symbol: "^NSEI", label: "NIFTY 50 Spot Index (NSE)", group: "Indices", currency: "₹", isIndex: true },
      { id: "^BSESN", symbol: "^BSESN", label: "SENSEX Spot Index (BSE)", group: "Indices", currency: "₹", isIndex: true },
      { id: "RELIANCE.NS", symbol: "RELIANCE.NS", label: "RELIANCE (NSE-EQ)", group: "Top 5 NSE Stocks", currency: "₹" },
      { id: "HDFCBANK.NS", symbol: "HDFCBANK.NS", label: "HDFCBANK (NSE-EQ)", group: "Top 5 NSE Stocks", currency: "₹" },
      { id: "ICICIBANK.NS", symbol: "ICICIBANK.NS", label: "ICICIBANK (NSE-EQ)", group: "Top 5 NSE Stocks", currency: "₹" },
      { id: "INFY.NS", symbol: "INFY.NS", label: "INFY (NSE-EQ)", group: "Top 5 NSE Stocks", currency: "₹" },
      { id: "TCS.NS", symbol: "TCS.NS", label: "TCS (NSE-EQ)", group: "Top 5 NSE Stocks", currency: "₹" },
    ],
  },
};
