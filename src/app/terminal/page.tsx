import type { Metadata } from "next";
import { LiveTerminal } from "@/components/LiveTerminal";

export const metadata: Metadata = {
  title: "Live Quant Terminal — Crypto 24/7 · US · India | samartha.online",
  description:
    "Live multi-market 8-horizon quantitative execution terminal covering Crypto 24/7, US Equities, and India NSE/BSE with strictly causal zero-lookahead audits.",
};

export default function TerminalPage() {
  return <LiveTerminal />;
}
