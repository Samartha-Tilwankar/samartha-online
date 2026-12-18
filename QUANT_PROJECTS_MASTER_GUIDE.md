# Quantitative Engineering Portfolio — Master Code & Logic Guide

This document provides a complete, module-by-module technical breakdown of all **6 projects** in your quantitative engineering portfolio—covering the underlying math, data structures, design invariants, and why each implementation choice matters in real trading and systems interviews.

---

## 1. Nanosecond Limit Order Book & Matching Engine (`lob-matching-engine`)

**Stack:** C++20, CMake, Lock-Free Atomics, GitHub Actions CI  
**Goal:** Deterministic, zero-allocation price-time priority matching engine engineered for mechanical sympathy (L1/L2 cache locality and zero `malloc`/`free` jitter on the hot path).

```mermaid
flowchart LR
    Feed["ITCH Binary Feed (32B msgs)"] --> Ring["SpscRingBuffer (alignas 64)"]
    Ring --> Engine["OrderBook Matching Core"]
    Engine --> Bitmap["2-Level 64-bit PriceBitmap"]
    Engine --> Levels["Flat PriceLevel Array"]
    Engine --> Pool["SlabPool<OrderNode> (O(1) Free-List)"]
    Engine --> Trades["TradeEvent Callback"]
```

### Module-by-Module Logic

1. **Lock-Free SPSC Ring Buffer (`include/spsc_ring_buffer.hpp`)**
   - **Why:** Passing market-data messages between a network I/O thread and the matching thread using a `std::mutex` triggers kernel futex stalls (microseconds).
   - **How:** Uses a power-of-two capacity so wrap-around is a single bitmask (`(head + 1) & mask_`).
   - **False-Sharing Elimination:** `head_` and `tail_` are placed on separate 64-byte cache lines (`alignas(64)`). Without this, producer writes invalidate the consumer's L1 cache line under the MESI coherence protocol (~60 ns cross-core stall per message).
   - **Cached Shadow Indices:** Each thread keeps a non-atomic shadow copy (`cached_tail_`, `cached_head_`) of the remote index, avoiding expensive `memory_order_acquire` loads until the local view appears full or empty.

2. **Zero-Allocation Slab Allocator (`include/slab_pool.hpp`)**
   - **Why:** `new`/`delete` inside a matching loop causes unpredictable p99.9 latency spikes due to heap lock contention and memory fragmentation.
   - **How:** Pre-allocates a contiguous `std::vector<OrderNode>` and a parallel `next_free_` index stack. `allocate()` pops `free_head_` in 2 instructions (`O(1)`); `deallocate(idx)` pushes it back in 2 instructions (`O(1)`).

3. **Two-Level 64-Bit Price Bitmap (`PriceBitmap` in `include/order_book.hpp`)**
   - **Why:** `std::map<Price, Level>` uses red-black tree nodes scattered across the heap (pointer chasing = cache misses).
   - **How:** Prices are mapped to dense integer ticks `[0, num_ticks)`. `l1_` stores 1 bit per tick (64 ticks per `uint64_t`), and `l0_` summarizes which `l1_` words are non-zero.
   - **O(1) Best Bid / Best Ask:** Uses C++20 `<bit>` hardware intrinsics (`std::countr_zero` for lowest active ask tick; `63 - std::countl_zero` for highest active bid tick).

4. **Intrusive Price-Time Priority Book (`OrderBook` in `include/order_book.hpp`)**
   - Each `PriceLevel` is an intrusive doubly-linked list of 32-bit `SlabPool` indices (`head`, `tail`, `total_qty`, `order_count`).
   - `id_to_slot_[order_id]` provides **O(1)** direct-indexed cancel and modify.
   - **FIFO-Preserving Modify:** Reducing order size at the same price mutates `node.remaining` in-place without losing queue priority; changing price or increasing size cancels and re-inserts at the tail.
   - **Time-In-Force (`GTC` vs `IOC`):** Aggressive orders sweep opposite levels via `match_level()`. Unfilled `GTC` quantity rests on the book; unfilled `IOC` quantity is immediately discarded.

5. **Binary ITCH Protocol & Latency Histogram (`include/itch_protocol.hpp`, `include/latency_histogram.hpp`)**
   - `ItchMessage` is `alignas(32)` and statically asserted to `sizeof == 32` bytes (2 messages per 64-byte cache line).
   - `src/benchmark.cpp` measures single-thread p50/p90/p99/p99.9 latency and verifies exact trade-count determinism across the 2-thread SPSC pipeline.

---

## 2. Kalman-Filtered Statistical Arbitrage Engine (`stat-arb-pairs`)

**Stack:** Python, NumPy, SciPy  
**Goal:** Adaptive cointegration and Ornstein-Uhlenbeck (OU) mean-reversion pairs trading with dynamic hedge-ratio estimation, regime filtering, and mathematical proof of zero lookahead bias.

### Mathematical Model & Module Logic

1. **Point-in-Time Cointegration & OU Half-Life (`src/stat_arb/cointegration.py`)**
   - **Engle-Granger ADF Test:** Regresses $\Delta s_t = c + \lambda s_{t-1} + \sum_{i=1}^p \gamma_i \Delta s_{t-i} + \varepsilon_t$ and computes $t_\lambda = \hat{\lambda} / \text{SE}(\hat{\lambda})$. Strongly negative values reject the unit-root null hypothesis.
   - **OU Half-Life:** Models spread mean reversion as $ds_t = -\theta (s_t - \mu)\,dt + \sigma\,dW_t$. In discrete time ($\Delta s_t = c + \lambda s_{t-1} + \varepsilon_t$), the expected time to revert halfway to equilibrium is:
     $$\tau_{1/2} = -\frac{\ln 2}{\lambda} \quad (\text{for } \lambda < 0)$$
   - Pairs outside the `[5, 35]` trading-day half-life band are gated out (too fast = microstructure noise; too slow = capital tie-up & structural drift).

2. **Strictly Causal Online Kalman Filter (`src/stat_arb/kalman.py`)**
   - **State Vector:** $\theta_t = [\alpha_t, \beta_t]^T$ (time-varying intercept & hedge ratio).
   - **State Transition:** $\theta_t = \theta_{t-1} + w_t$, with process covariance $Q = \frac{\delta}{1-\delta} I_2$.
   - **Observation Equation:** $y_t = H_t \theta_t + v_t$, where $H_t = [1, x_t]$ and $v_t \sim \mathcal{N}(0, R)$.
   - **Predict-Before-Update (Zero Leakage):** At step $t$, the innovation $e_t = y_t - H_t \theta_{t|t-1}$, innovation variance $S_t = H_t P_{t|t-1} H_t^T + R$, and standardized signal $z_t = e_t / \sqrt{S_t}$ are computed **strictly before** updating $\theta_{t|t}$ with $y_t$.
   - **Numerical Stability:** Covariance is updated via the symmetric Joseph form $P_{t|t} = (I - K_t H_t) P_{t|t-1} (I - K_t H_t)^T + K_t R K_t^T$.

3. **Causal Volatility-Regime Gate (`src/stat_arb/regime.py`)**
   - Compares 15-day realized spread volatility against 60-day realized volatility. When $\sigma_{15} / \sigma_{60} > 2.0$, new entries are suppressed to avoid catching falling knives during structural breaks.

4. **Strict `t+1` Causal Backtester (`src/stat_arb/backtester.py`)**
   - Signals decided at close $t$ take effect on day $t+1$ (`held_pos[1:] = desired_pos[:-1]`) using the lagged hedge ratio $\beta_{t-1}$ normalized by gross exposure $1 + |\beta_{t-1}|$.
   - Deducts 8 bps round-trip execution/impact cost (`4 bps` per side on turnover) plus 50 bps annualized short-borrow accrual.
   - **3.5× Future-Corruption Proof (`tests/test_stat_arb.py`):** Multiplies all prices after cutoff $t = 250$ by `3.5×` and asserts `0.0` difference across `equity_curve[:251]`, `z_score[:251]`, and `positions[:251]`.

---

## 3. SVI Volatility Surface Calibrator & Greeks Engine (`vol-surface-pricer`)

**Stack:** Python, NumPy, SciPy  
**Goal:** Calibrate noisy market option quotes into a smooth, static-arbitrage-free implied volatility surface and compute a full 500-strike first- and second-order Greeks matrix in milliseconds.

### Mathematical Model & Module Logic

1. **Vectorized Black-76 Pricing, Brent IV & Fused Greeks (`src/vol_surface/black_scholes.py`)**
   - Prices calls/puts in forward space $F = S e^{(r-q)T}$ and inverts market quotes via Brent's root finder (`scipy.optimize.brentq`, tolerance `1e-8`).
   - Computes `Delta`, `Gamma`, `Vega`, `Vanna` ($\partial \Delta / \partial \sigma$), and `Volga` ($\partial^2 V / \partial \sigma^2$) in a single vectorized NumPy pass, verified against central finite differences in `tests/test_vol_surface.py`.

2. **Gatheral's Raw SVI & Butterfly Arbitrage Constraint (`src/vol_surface/svi.py`)**
   - Parameterizes total implied variance $w(k) = \sigma_{\text{imp}}^2(k) T$ as a function of log-moneyness $k = \ln(K / F)$:
     $$w(k) = a + b \left(\rho (k - m) + \sqrt{(k - m)^2 + \sigma^2}\right)$$
   - **Butterfly No-Arbitrage Density:** Enforces Gatheral's condition $g(k) \ge 0$ across a dense log-moneyness grid:
     $$g(k) = \left(1 - \frac{k w'(k)}{2 w(k)}\right)^2 - \frac{w'(k)^2}{4}\left(\frac{1}{w(k)} + \frac{1}{4}\right) + \frac{w''(k)}{2} \ge 0$$
   - Solved via bounded trust-region nonlinear least squares (`scipy.optimize.least_squares`) with ATM-centered exponential weights and heavy penalty terms for any $g(k) < 0$ or $w_{\min} < 0$.
   - **Breeden-Litzenberger RND:** Extracts the market-implied risk-neutral probability density $q(K) = e^{rT} \frac{\partial^2 C}{\partial K^2}$ via second finite differences on the calibrated SVI call curve.

3. **Calendar-Arbitrage-Free Multi-Expiry Surface (`src/vol_surface/surface.py`)**
   - Verifies $\partial_T w(k, T) \ge 0$ across adjacent expiries (`calendar_arb_free()`).
   - Interpolates intermediate maturities linearly in **total variance** $w(k, T)$ (not IV), which mathematically guarantees preservation of calendar monotonicity.

---

## 4. Event-Driven Market Microstructure Simulator (`multi-agent-sim`)

**Stack:** Python, NumPy  
**Goal:** Study how optimal inventory-aware market making (Avellaneda-Stoikov) outperforms naive symmetric quoting when order arrivals cluster (Hawkes bursts) and informed traders snipe stale quotes.

### Mathematical Model & Module Logic

1. **Self-Exciting Hawkes Order Arrivals (`src/microstructure_sim/hawkes.py`)**
   - Real electronic order flow arrives in bursts, not memoryless Poisson streams.
   - Implements **Ogata's thinning algorithm** for the exponential Hawkes intensity:
     $$\lambda(t) = \mu + \sum_{t_i < t} \alpha e^{-\beta (t - t_i)}, \quad \frac{\alpha}{\beta} < 1$$
   - Every accepted order excites arrival intensity by $+\alpha$, which decays exponentially at rate $\beta$.

2. **Avellaneda-Stoikov Market Maker vs. Naive Baseline (`src/microstructure_sim/agents.py`)**
   - `NaiveMarketMaker` quotes $s \pm \delta_0$ regardless of inventory $q$, accumulating dangerous directional exposure during toxic runs.
   - `AvellanedaStoikovMM` solves the HJB optimal-control approximation:
     - **Reservation Price:** $r(s, q, t) = s - q \gamma \sigma^2 (T - t)$ — when long ($q > 0$), shifts both bid and ask *down* to attract sellers less and buyers more, actively shedding inventory.
     - **Optimal Spread:** $\delta^a + \delta^b = \gamma \sigma^2 (T - t) + \frac{2}{\gamma} \ln\!\left(1 + \frac{\gamma}{\kappa}\right)$ — widens quotes when volatility $\sigma$ or risk aversion $\gamma$ is high.

3. **Heterogeneous Multi-Agent Engine (`src/microstructure_sim/engine.py`)**
   - Simulates a latent fundamental value $V_t$ (diffusion + information jumps) alongside an observed midprice that lags $V_t$.
   - Three flow archetypes interact with the market maker on identical Hawkes timestamps:
     - **Informed (Toxic) Traders:** Snipe the ask whenever $V_t > P_{\text{ask}}$ or hit the bid whenever $V_t < P_{\text{bid}}$.
     - **Momentum Traders:** Follow recent midprice direction with exponential fill intensity $e^{-\kappa \delta}$.
     - **Noise Traders:** Symmetric uninformed liquidity demand.
   - **Verified Result:** Reduces inventory variance by **>90%** relative to naive symmetric quoting while eliminating toxic adverse selection.

---

## 5. 24/7 Crypto Live Quant Terminal (`crypto-live-terminal`)

**Stack:** Python, Asyncio, WebSockets, NumPy, SciPy, Matplotlib, ProsusAI/FinBERT, Google Colab  
**Goal:** Real-time 24/7 institutional crypto research terminal combining Binance WebSockets, Deribit live options chains, 8 event-clock timeframes, 4 volatility engines, FinBERT sentiment, and 7-layer zero-leakage audits.

### Architecture & Key Engineering Fixes
- **Zero Geo-Block Routing:** Automatically prioritizes `data-api.binance.vision` (REST) and `wss://data-stream.binance.vision/stream` (WS) over `api.binance.com` so cloud/Colab US IPs never hit Binance `HTTP 451`.
- **24/7 Event-Clock Bars (`30S-EQ` → `1D-EQ 1440m`):** Bars close when cumulative dollar volume hits a lagged median activity threshold (no fixed wall-clock distortion during quiet vs. volatile regimes).
- **4 Orthogonal Alphas:**
  1. `α1` (38%): OFI / CVD Price-Flow Divergence & Confirmation
  2. `α2` (24%): 8-bar Event-VWAP (`EVWAP8`) + Short-Horizon OFI Momentum
  3. `α3` (20%): Weighted Permutation Entropy (`WPE`) Regime & Order-Trend (`SOTD`) — gates out high-entropy chop (`WPE >= 0.84`) on 30S/1M
  4. `α4` (18%): 34-Bucket Exponentially Decayed Volume-By-Price (`VBP`) Institutional DOM blended with live 100ms L5 orderbook pressure
- **4 Volatility Labs on Live Deribit Options:**
  - SVI + Variance Swap + Breeden-Litzenberger RND
  - Rough Volatility Hurst `H` (log-vol structure function) + Bipower Variation Jump Share + Causal HAR-RV-CJ
  - **Heston Lewis Quadrature Upgrade:** Uses **512-point midpoint integration** on `[0, 120]` (`_U_HEST = (np.arange(512) + 0.5) * _DU_H`) instead of coarse left-endpoint quadrature, eliminating `u=0` over-integration on high-IV (50–120%) BTC options (verified within `< 0.03 bps` of Black-76).
  - Dealer Gamma (`GEX`), Vanna, and Charm profiles by strike.

---

## 6. `samartha.online` — Quant Portfolio & 24/7 3-Desk Web Terminal (`samartha-online`)

**Stack:** Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Vercel  
**Goal:** Production personal site & interactive resume at `https://samartha.online` featuring a live 24/7 3-desk quantitative terminal at `https://samartha.online/terminal`.

### Architecture & Module Breakdown
- **`src/data/profile.ts`:** Single source of truth for identity, experience, projects, research notes, reading list, and GitHub links.
- **`src/components/StochasticCanvas.tsx`:** Interactive HTML5 Canvas simulating live Ornstein-Uhlenbeck stochastic paths (`θ`, `σ`, `μ` parameters) in the hero section.
- **`src/lib/quantEngine.ts`:** Pure TypeScript port of the causal 4-alpha + event-clock + 34-bucket VBP DOM + Rough Vol HAR-RV-CJ + 7-Layer Audit engine (`0.000000000000` divergence verified in production).
- **`src/app/api/terminal/route.ts`:** `force-dynamic` serverless aggregator routing:
  - **Crypto Desk:** Binance Vision REST klines + Deribit live BTC/ETH options GEX
  - **US Desk:** Yahoo Finance v8 RTH (`390m`) equity/ETF/index feeds
  - **India NSE/BSE Desk:** Yahoo Finance NSE/BSE (`375m` IST) feeds (keeping private Kotak Neo v3 `MPIN`/`TOTP` credentials strictly inside private Colab, never exposed in public browser code)
- **`src/components/LiveTerminal.tsx`:** Client-side dark quant terminal connecting directly from the user's browser to `wss://data-stream.binance.vision/stream` for real-time 100ms L5 depth and `@aggTrade` whale taker prints.
