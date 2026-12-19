export async function GET() {
  const text = `# Samartha Tilwankar — samartha.online

> Quantitative Research, Low-Latency C++20 Trading Infrastructure & Volatility Modeling.
> B.Tech Engineering Student at National Institute of Technology (NIT), Tiruchirappalli (Class of 2027).

## Key Pages
- Portfolio & Overview: https://samartha.online/
- Live 24/7 Multi-Market Quant Terminal (Crypto · US · India): https://samartha.online/terminal
- Official NIT Trichy Resume (PDF-ready): https://samartha.online/resume

## Flagship C++20 & Quant GitHub Repositories
- ITCH 5.0 / MoldUDP64 Feed Handler (C++20): https://github.com/Samartha-Tilwankar/itch-mdp3-feed-handler
- Cache-Aligned Lock-Free L3 Order Book Arena (C++20): https://github.com/Samartha-Tilwankar/lockfree-l3-orderbook-arena
- Sub-Microsecond Pre-Trade Risk & FIX 4.2 Gateway (C++20): https://github.com/Samartha-Tilwankar/pretrade-risk-gateway-cpp
- Nanosecond Limit Order Book & Matching Engine (C++20): https://github.com/Samartha-Tilwankar/lob-matching-engine
- Kalman-Filtered Statistical Arbitrage Engine: https://github.com/Samartha-Tilwankar/stat-arb-pairs
- SVI Volatility Surface Calibrator & Greeks Engine: https://github.com/Samartha-Tilwankar/vol-surface-pricer
- Event-Driven Market Microstructure Simulator: https://github.com/Samartha-Tilwankar/multi-agent-sim

## Verified Credentials
- RMO Qualifier (PRMO cleared in 9th grade, Top 1 in 300 in Maharashtra)
- Published Author in IRJMETS at age 14 ("Unification of Universal Heat Transfer Mechanisms")
- 6 Verified Coursera Certificates across Google Cloud x NYIF, Johns Hopkins University, and IBM.
`;
  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
