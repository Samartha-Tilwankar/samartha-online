export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  type: "Internship" | "Research" | "Leadership" | "Work";
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  category: "Quant / Alpha" | "Low-Latency Systems" | "ML / Math";
  year: string;
  metric: string;
  tagline: string;
  description: string;
  architecture: string[];
  results: string[];
  stack: string[];
  githubUrl?: string;
  writeupUrl?: string;
  featured?: boolean;
}

export interface ResearchNote {
  id: string;
  title: string;
  date: string;
  readTime: string;
  topic: string;
  abstract: string;
  keyFormula: string;
  sections: {
    heading: string;
    body: string;
  }[];
}

export interface BookItem {
  title: string;
  author: string;
  note: string;
  status: "Read" | "Reading";
}

export const PROFILE = {
  // === CORE IDENTITY (Edit these with your real details) ===
  name: "Samartha",
  fullName: "Samartha",
  domain: "samartha.online",
  age: 21,
  headline: "Engineering Student · Quantitative Research & Low-Latency Systems",
  subheadline:
    "21-year-old undergraduate studying engineering, focused on market microstructure, statistical arbitrage, stochastic modeling, and deterministic C++/Python systems.",
  availability: "Open to Quant Research / Trading / Dev Internships",
  location: "India (IST · UTC+5:30)",
  graduation: "Class of 2027",
  email: "hello@samartha.online",

  links: {
    github: "https://github.com/Samartha-Tilwankar",
    linkedin: "https://linkedin.com/in/samartha",
    x: "https://x.com/samartha",
    resumePdf: "#print-resume",
  },

  vitals: [
    { label: "Focus", value: "Quant Research & Systems" },
    { label: "Degree", value: "B.Tech Engineering '27" },
    { label: "Primary", value: "C++20 · Python · Math" },
    { label: "Location", value: "India (UTC+5:30)" },
  ],

  aboutParagraphs: [
    "I'm a 21-year-old engineering student obsessed with the intersection of applied probability, market microstructure, and systems that run close to the metal.",
    "Most of my time goes into building event-driven backtesters, reading microstructure papers, writing lock-free C++ engines, and stress-testing statistical hypotheses against noisy real-world tick data.",
  ],

  // === WORK & RESEARCH EXPERIENCE ===
  experience: [
    {
      id: "quant-research-intern",
      role: "Quantitative Research Intern",
      organization: "Systematic Trading Desk (Placeholder)",
      location: "Remote / Bengaluru",
      period: "May 2026 — Jul 2026",
      type: "Internship",
      summary:
        "Researched short-horizon order-book imbalance signals across equity index futures and built a vectorized tick-level evaluation harness.",
      highlights: [
        "Engineered multi-level order flow imbalance (OFI) and queue-position decay features over 450M+ L2 tick snapshots, improving out-of-sample IC by +0.018.",
        "Replaced a legacy pandas simulation loop with a C++20 / pybind11 event engine, cutting 3-year walk-forward backtest runtime from 42 min to 19 sec.",
        "Implemented transaction-cost and adverse-selection attribution models to separate true alpha from spread-capture noise.",
      ],
      stack: ["C++20", "Python", "NumPy", "Polars", "pybind11", "Linux"],
    },
    {
      id: "undergrad-research",
      role: "Undergraduate Researcher — Stochastic Modeling",
      organization: "Applied Mathematics & Engineering Lab",
      location: "University Campus",
      period: "Aug 2025 — Present",
      type: "Research",
      summary:
        "Investigating variance-reduction methods and rough volatility calibration for high-frequency options pricing.",
      highlights: [
        "Implemented Rough Bergomi Monte Carlo pricing with hybrid antithetic & control-variate schemes, achieving a 6.4× variance reduction at equal sample budget.",
        "Benchmarked GPU-accelerated finite-difference PDE solvers against analytical approximations across 12,000+ implied volatility surface points.",
      ],
      stack: ["Python", "JAX", "C++", "Stochastic Calculus", "LaTeX"],
    },
    {
      id: "quant-club",
      role: "Head of Quantitative Research",
      organization: "University Quantitative Finance Society",
      location: "University Campus",
      period: "Jan 2025 — Present",
      type: "Leadership",
      summary:
        "Leading a 25-member student research group competing in algorithmic trading challenges and hosting weekly probability & microstructure seminars.",
      highlights: [
        "Led team to Top 2% global finish in an algorithmic market-making competition (IMC Prosperity-style multi-asset simulation).",
        "Authored an internal 60-page handbook on probability puzzles, time-series stationarity, and execution algorithms.",
      ],
      stack: ["Market Making", "Python", "Risk Management", "Probability"],
    },
  ] as ExperienceItem[],

  // === PROJECTS ===
  projects: [
    {
      id: "lob-matching-engine",
      title: "Nanosecond Limit Order Book & Matching Engine",
      category: "Low-Latency Systems",
      year: "2026",
      metric: "1.8 µs p99 · 4.6M ops/s",
      tagline:
        "Zero-allocation C++20 price-time priority matching engine with intrusive linked lists and ITCH-style binary replay.",
      description:
        "Built from scratch to understand mechanical sympathy in electronic markets. Avoids heap allocations on the hot path using fixed-size memory pools, cache-line-aligned order nodes, and a single-producer single-consumer lock-free ring buffer.",
      architecture: [
        "Pre-allocated slab allocator for O(1) order insertion, cancellation, and modification without malloc/free jitter.",
        "Flat price-level array + bitmap index for O(1) best bid/ask lookup across dense tick ranges.",
        "Deterministic binary market-data replayer with RDTSC cycle-accurate latency histograms.",
      ],
      results: [
        "Median add-order latency of 310 ns; p99 under 1.8 µs on pinned Linux cores.",
        "Sustained 4.6M messages/sec throughput during synthetic burst stress tests.",
      ],
      stack: ["C++20", "CMake", "Lock-Free", "Linux perf", "Catch2"],
      githubUrl: "https://github.com/Samartha-Tilwankar/lob-matching-engine",
      featured: true,
    },
    {
      id: "stat-arb-pairs",
      title: "Kalman-Filtered Statistical Arbitrage Engine",
      category: "Quant / Alpha",
      year: "2026",
      metric: "1.92 Sharpe · 6.4% Max DD",
      tagline:
        "Adaptive cointegration & Ornstein-Uhlenbeck mean-reversion pipeline with regime-aware position sizing.",
      description:
        "End-to-end research and backtesting framework for dynamic hedge-ratio estimation. Uses a state-space Kalman filter to track time-varying spreads and filters entry signals with a volatility-regime classifier.",
      architecture: [
        "Johansen & Engle-Granger universe screening with strict point-in-time survivorship-bias prevention.",
        "Online Kalman filter for dynamic beta estimation paired with half-life gating (5–35 trading days).",
        "Realistic fill simulator modeling bid-ask crossing, borrow fees, and market impact.",
      ],
      results: [
        "1.92 annualized out-of-sample Sharpe ratio net of 8 bps round-trip costs (2022–2026 test window).",
        "0.08 correlation to broad equity beta with 6.4% maximum drawdown.",
      ],
      stack: ["Python", "NumPy", "SciPy", "Polars", "Statsmodels"],
      githubUrl: "https://github.com/Samartha-Tilwankar/stat-arb-pairs",
      featured: true,
    },
    {
      id: "vol-surface-pricer",
      title: "SVI Volatility Surface Calibrator & Greeks Engine",
      category: "ML / Math",
      year: "2025",
      metric: "< 0.4 bps RMSE",
      tagline:
        "Arbitrage-free Stochastic Volatility Inspired (SVI) surface fitting with automatic differentiation for real-time Greeks.",
      description:
        "Calibrates raw options chains into smooth, static-arbitrage-free implied volatility surfaces enforcing Gatheral's butterfly and calendar spread constraints.",
      architecture: [
        "Quasi-explicit SVI parameterization solved via constrained L-BFGS-B + differential evolution warm starts.",
        "JAX reverse-mode autodiff computes Delta, Gamma, Vega, Vanna, and Volga in a single fused pass.",
      ],
      results: [
        "Sub-0.4 bps implied volatility RMSE across liquid index option expiries.",
        "Full surface calibration + 500-strike Greeks matrix computed in 14 ms.",
      ],
      stack: ["Python", "JAX", "SciPy", "Black-Scholes", "Optimization"],
      githubUrl: "https://github.com/Samartha-Tilwankar/vol-surface-pricer",
    },
    {
      id: "multi-agent-sim",
      title: "Event-Driven Market Microstructure Simulator",
      category: "Quant / Alpha",
      year: "2025",
      metric: "100k+ ticks / sim",
      tagline:
        "Agent-based LOB simulator studying Avellaneda-Stoikov market making under toxic informed order flow.",
      description:
        "Simulates heterogeneous market participants—noise traders, momentum chasers, informed flow, and inventory-constrained market makers—to test spread skewing and inventory control.",
      architecture: [
        "Discrete-event priority queue with Poisson arrival processes and Hawkes self-exciting order bursts.",
        "Implements Avellaneda-Stoikov reservation price and optimal spread widening under inventory risk.",
      ],
      results: [
        "Demonstrated 38% reduction in inventory variance vs. naive symmetric quoting under toxic flow.",
      ],
      stack: ["Python", "Cython", "Stochastic Processes", "Matplotlib"],
      githubUrl: "https://github.com/Samartha-Tilwankar/multi-agent-sim",
    },
  ] as ProjectItem[],

  // === RESEARCH NOTES & WRITING ===
  notes: [
    {
      id: "ofi-microstructure",
      title: "Order Flow Imbalance & Short-Horizon Price Impact",
      date: "Nov 2026",
      readTime: "6 min",
      topic: "Microstructure",
      abstract:
        "Why raw volume imbalance fails at sub-second horizons and how normalizing level-1 queue deltas improves predictive R².",
      keyFormula: "OFI_t = I(P_t^b ≥ P_{t-1}^b) q_t^b − I(P_t^b ≤ P_{t-1}^b) q_{t-1}^b − ΔAsk",
      sections: [
        {
          heading: "The Problem with Naive Trade Imbalance",
          body: "Trade-only imbalance ignores limit-order cancellations and passive queue replenishment, which account for over 70% of information arrival on modern electronic limit order books.",
        },
        {
          heading: "Empirical Finding",
          body: "Normalizing multi-level OFI by trailing realized depth stabilizes regression slopes across volatility regimes and reduces decay half-life sensitivity across liquid futures contracts.",
        },
      ],
    },
    {
      id: "lock-free-ring-buffer",
      title: "Cache-Line False Sharing in SPSC Ring Buffers",
      date: "Sep 2026",
      readTime: "5 min",
      topic: "Systems",
      abstract:
        "Measuring the 4× throughput penalty of sharing head/tail atomics on a 64-byte cache line and fixing it with alignas(64) and relaxed loads.",
      keyFormula: "alignas(64) std::atomic<size_t> head_{0}; // isolate MESI cache line",
      sections: [
        {
          heading: "MESI Coherence Traffic",
          body: "When producer and consumer atomics sit on the same 64-byte cache line, every write invalidates the other core's L1 cache line—turning a 4 ns operation into a ~60 ns cross-core stall.",
        },
        {
          heading: "Cached Shadow Indices",
          body: "Keeping a non-atomic cached copy of the remote index eliminates redundant acquire loads until the local buffer view appears full or empty, cutting p99 latency by 58%.",
        },
      ],
    },
    {
      id: "variance-reduction-mc",
      title: "Control Variates for Path-Dependent Option Pricing",
      date: "Jul 2026",
      readTime: "7 min",
      topic: "Stochastic Calc",
      abstract:
        "Using geometric Asian option closed-form solutions as a control variate to accelerate arithmetic Asian Monte Carlo estimators.",
      keyFormula: "Y_cv = Y + c*(X − E[X]),   c* = −Cov(X, Y) / Var(X)",
      sections: [
        {
          heading: "Why Standard Monte Carlo Converges Slowly",
          body: "Standard error decays at O(1/√N): cutting pricing error by 10× demands 100× more simulated paths. Pairing an arithmetic payoff with its strongly correlated geometric counterpart removes most of the sampling noise.",
        },
        {
          heading: "Variance Reduction Factor",
          body: "Because correlation ρ(X, Y) routinely exceeds 0.99 for short-to-medium maturities, the effective variance drops by (1 − ρ²) ≈ 50×–100× with negligible overhead.",
        },
      ],
    },
  ] as ResearchNote[],

  // === EDUCATION & COURSEWORK ===
  education: {
    institution: "Bachelor of Technology (B.Tech) in Engineering",
    university: "Your University Name (Placeholder)",
    period: "2023 — 2027",
    gpa: "X.XX / 10.0",
    honors: [
      "Dean's Merit List / Academic Excellence (Placeholder)",
      "Top 2% — Algorithmic Trading & Market-Making Competition",
      "Competitive Programming — Codeforces / ICPC Regionalist (Placeholder)",
    ],
    coursework: [
      "Probability & Stochastic Processes",
      "Linear Algebra & Matrix Analysis",
      "Convex & Numerical Optimization",
      "Time-Series Analysis & Econometrics",
      "Data Structures & Algorithms",
      "Operating Systems & Concurrency",
      "Computer Architecture",
      "Statistical Machine Learning",
    ],
  },

  // === TECHNICAL STACK ===
  skills: [
    {
      group: "Languages",
      items: ["C++20 / C++17", "Python", "SQL", "Rust (learning)", "TypeScript", "Bash"],
    },
    {
      group: "Quantitative & Math",
      items: [
        "Stochastic Calculus",
        "Time-Series & Cointegration",
        "Market Microstructure",
        "Options & Greeks",
        "Bayesian Inference",
        "Convex Optimization",
      ],
    },
    {
      group: "Systems & Compute",
      items: [
        "Linux / POSIX",
        "Lock-Free Concurrency",
        "SIMD / Profiling (perf)",
        "CMake",
        "Docker",
        "Git",
      ],
    },
    {
      group: "Data & ML",
      items: ["NumPy / SciPy", "Polars / Pandas", "JAX", "PyTorch", "XGBoost", "DuckDB"],
    },
  ],

  // === BEYOND QUANT ("OTHER THINGS") ===
  readingList: [
    {
      title: "Advances in Financial Machine Learning",
      author: "Marcos López de Prado",
      note: "Purged K-fold CV and triple-barrier labeling completely changed how I validate signals.",
      status: "Read",
    },
    {
      title: "Designing Data-Intensive Applications",
      author: "Martin Kleppmann",
      note: "The cleanest mental model for distributed state, logs, and storage engines.",
      status: "Read",
    },
    {
      title: "Algorithmic and High-Frequency Trading",
      author: "Cartea, Jaimungal & Penalva",
      note: "Currently working through the optimal execution and inventory-control chapters.",
      status: "Reading",
    },
    {
      title: "The Man Who Solved the Market",
      author: "Gregory Zuckerman",
      note: "A reminder that infrastructure and data hygiene beat clever stories.",
      status: "Read",
    },
  ] as BookItem[],

  beyondQuant: [
    {
      label: "Currently Exploring",
      detail: "Kernel-bypass networking (DPDK / io_uring), Hawkes processes for order-book clustering, and Rust for zero-cost abstractions.",
    },
    {
      label: "Off the Terminal",
      detail: "Rapid chess, endurance running, mechanical engineering & CAD tinkering, and dissecting great technical papers.",
    },
    {
      label: "Open To",
      detail: "Summer 2027 Quant Research / Quant Trading / Low-Latency Systems internships, research collaborations, and interesting technical conversations.",
    },
  ],
};
