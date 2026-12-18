import type { Metadata } from "next";
import { LiveTerminal } from "@/components/LiveTerminal";

export const metadata: Metadata = {
  title: "Live Quant Terminal — Crypto 24/7 · US · India | samartha.online",
  description:
    "Live multi-market 8-timeframe event-clock 4-alpha quantitative terminal covering Crypto 24/7 (Binance WS + Deribit GEX), US Equities (SPY/QQQ/Tech), and India NSE/BSE (NIFTY/SENSEX).",
};

export default function TerminalPage() {
  return <LiveTerminal />;
}
