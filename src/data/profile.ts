export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  type: "Research" | "Trading" | "Publication" | "Achievement";
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  category: "Live Terminal" | "Quant / Alpha" | "Low-Latency Systems" | "ML / Math";
  year: string;
  metric: string;
  tagline: string;
  description: string;
  architecture: string[];
  results: string[];
  stack: string[];
  githubUrl?: string;
  liveUrl?: string;
  featured?: boolean;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  issuerShort: "Google Cloud × NYIF" | "Johns Hopkins University" | "IBM";
  category: "Quant & Trading" | "Statistics & Math" | "Deep Learning & LLMs";
  date: string;
  instructor: string;
  verifyId: string;
  verifyUrl: string;
  skills: string[];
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
  name: "Samartha",
  fullName: "Samartha Tilwankar",
  domain: "samartha.online",
  age: 21,
  dob: "05/03/2005",
  gender: "Male",
  headline: "NIT Trichy Engineering · Quantitative Research, Volatility Modeling & Systems",
  subheadline:
    "21-year-old B.Tech undergraduate at NIT Trichy building live 24/7 multi-market quant terminals, zero-allocation C++20 matching engines, arbitrage-free volatility surfaces, and ML trading pipelines.",
  availability: "Open to Quant Research · Quant Trading · Low-Latency Systems Roles",
  location: "NIT Trichy, India (IST · UTC+5:30)",
  graduation: "B.Tech '27 · NIT Trichy",
  email: "sam.maths.science@gmail.com",
  phone: "+91-9860185248",

  links: {
    github: "https://github.com/Samartha-Tilwankar",
    linkedin: "https://linkedin.com/in/samartha-tilwankar",
    x: "https://x.com/samartha",
    resumePage: "/resume",
    terminalPage: "/terminal",
  },

  vitals: [
    { label: "Institution", value: "NIT Trichy (B.Tech)" },
    { label: "Focus", value: "Quant Research & Systems" },
    { label: "Olympiad", value: "RMO Qualifier (Top ~0.3%)" },
    { label: "Credentials", value: "6 Verified Certs · Live Terminal" },
  ],

  aboutParagraphs: [
    "I'm Samartha Tilwankar, a 21-year-old B.Tech Chemical Engineering student at NIT Trichy obsessed with applied probability, market microstructure, volatility modeling, and deterministic low-latency systems.",
    "From publishing a heat-transfer unification paper in IRJMETS at age 14 and qualifying for the Regional Mathematical Olympiad (top ~0.3%, 1 in 300 qualifiers from Maharashtra), to engineering a live 24/7 multi-market quant terminal and C++20 limit order book, I build mathematically rigorous systems that survive real noisy markets.",
  ],

  // === VERIFIED COURSERA CERTIFICATES (6 TOTAL) ===
  certificates: [
    {
      id: "gcp-nyif-trading-ml",
      title: "Introduction to Trading, Machine Learning & GCP",
      issuer: "Google Cloud & New York Institute of Finance (NYIF)",
      issuerShort: "Google Cloud × NYIF",
      category: "Quant & Trading",
      date: "Dec '26",
      instructor: "Jack Farmer · Curriculum Director, NYIF",
      verifyId: "2YAVL5ZA5WYJ",
      verifyUrl: "https://coursera.org/verify/2YAVL5ZA5WYJ",
      skills: ["Algorithmic Trading", "ML Forecasting", "Google Cloud Platform", "Time-Series"],
    },
    {
      id: "jhu-biostat-2",
      title: "Mathematical Biostatistics Boot Camp 2",
      issuer: "Johns Hopkins University",
      issuerShort: "Johns Hopkins University",
      category: "Statistics & Math",
      date: "Dec '26",
      instructor: "Brian Caffo, PhD, MS · Johns Hopkins Bloomberg SPH",
      verifyId: "RP6KARBB56UO",
      verifyUrl: "https://coursera.org/verify/RP6KARBB56UO",
      skills: ["Hypothesis Testing", "Confidence Intervals", "Likelihood Inference", "Non-Parametrics"],
    },
    {
      id: "jhu-linear-models-1",
      title: "Advanced Linear Models for Data Science 1: Least Squares",
      issuer: "Johns Hopkins University",
      issuerShort: "Johns Hopkins University",
      category: "Statistics & Math",
      date: "Dec '26",
      instructor: "Brian Caffo, PhD, MS · Johns Hopkins Bloomberg SPH",
      verifyId: "05YGMTGNSWSJ",
      verifyUrl: "https://coursera.org/verify/05YGMTGNSWSJ",
      skills: ["Linear Algebra", "Projections & OLS", "Matrix Calculus", "Factor Regression"],
    },
    {
      id: "jhu-linear-models-2",
      title: "Advanced Linear Models for Data Science 2: Statistical Linear Models",
      issuer: "Johns Hopkins University",
      issuerShort: "Johns Hopkins University",
      category: "Statistics & Math",
      date: "Dec '26",
      instructor: "Brian Caffo, PhD, MS · Johns Hopkins Bloomberg SPH",
      verifyId: "JAG62XDX1JNN",
      verifyUrl: "https://coursera.org/verify/JAG62XDX1JNN",
      skills: ["GLMs", "Multivariate Normal Theory", "Variance Decomposition", "Statistical Inference"],
    },
    {
      id: "ibm-deep-learning-keras",
      title: "Introduction to Deep Learning & Neural Networks with Keras",
      issuer: "IBM",
      issuerShort: "IBM",
      category: "Deep Learning & LLMs",
      date: "Dec '26",
      instructor: "Alex Aklson, Ph.D. · Data Scientist, IBM",
      verifyId: "6B6LDJX9ERO8",
      verifyUrl: "https://coursera.org/verify/6B6LDJX9ERO8",
      skills: ["Deep Neural Networks", "Keras", "Backpropagation", "CNNs & RNNs"],
    },
    {
      id: "ibm-genai-llms",
      title: "Generative AI and LLMs: Architecture and Data Preparation",
      issuer: "IBM",
      issuerShort: "IBM",
      category: "Deep Learning & LLMs",
      date: "Dec '26",
      instructor: "Joseph Santarcangelo, Ph.D. · Senior Data Scientist, IBM",
      verifyId: "JACSSLRUA127",
      verifyUrl: "https://coursera.org/verify/JACSSLRUA127",
      skills: ["Transformer Architecture", "Tokenization", "LLM Data Pipelines", "Generative AI"],
    },
  ] as CertificateItem[],

  // === ACHIEVEMENTS, TRADING & RESEARCH EXPERIENCE ===
  experience: [
    {
      id: "live-quant-terminal-builder",
      role: "Independent Quantitative Systems Developer",
      organization: "samartha.online · Live Multi-Market Terminal",
      location: "NIT Trichy, India",
      period: "2025 — Present",
      type: "Research",
      summary:
        "Architected and deployed a 24/7 production quantitative research terminal spanning Crypto (Binance/Deribit), US Equities & Options (Alpaca/Yahoo), and India NSE/BSE (Kotak Neo v3).",
      highlights: [
        "Engineered an 8-timeframe event-clock 4-alpha matrix (CVD Divergence, EVWAP8+OFI, WPE/SOTD entropy filter, and 34-bucket VBP DOM) with strict t+1 open execution.",
        "Built a 7-Layer Zero-Lookahead Audit suite (exact Truncated Prefix Replay + 3.5x Future-Corruption invariance) alongside Rough Volatility (Hurst H) and Causal HAR-RV-CJ.",
        "Open-sourced 4 companion C++20/Python quant repositories on GitHub covering matching engines, Kalman stat-arb, SVI vol surfaces, and Hawkes market-making.",
      ],
      stack: ["Python", "C++20", "TypeScript", "Next.js", "WebSockets", "Deribit/Alpaca/Kotak"],
    },
    {
      id: "forex-ml-collab",
      role: "Quantitative Indicator Developer & Forex Research Collaborator",
      organization: "Independent Collaboration with Forex Traders",
      location: "Remote",
      period: "2024 — 2025",
      type: "Trading",
      summary:
        "Collaborated directly with active Forex traders to translate discretionary market-structure heuristics into live ML-assisted TradingView indicators and MT5 analysis workflows.",
      highlights: [
        "Integrated a Machine Learning Logistic Regression forecasting indicator inside TradingView (PineScript) backed by live Alpaca API data feeds.",
        "Built real-time visual telemetry and statistical validation workflows across MetaTrader 5, TradingView, and Forex Factory macro calendars.",
      ],
      stack: ["PineScript", "Python", "Alpaca API", "MetaTrader 5", "TradingView", "Logistic Regression"],
    },
    {
      id: "irjmets-paper",
      role: "Published Author — Heat Transfer Physics",
      organization: "IRJMETS (International Research Journal)",
      location: "Published at Age 14",
      period: "2019",
      type: "Publication",
      summary:
        'Authored and published the research paper "UNIFICATION OF UNIVERSAL HEAT TRANSFER MECHANISMS" in IRJMETS at the age of 14 using LaTeX / Overleaf.',
      highlights: [
        "Formulated a unified analytical treatment connecting conduction, convection, and radiative heat-transfer regimes.",
        "Typeset equations, derivations, and diagrams independently in Overleaf / LaTeX.",
      ],
      stack: ["LaTeX", "Overleaf", "Thermodynamics", "Applied Mathematics"],
    },
    {
      id: "rmo-qualifier",
      role: "PRMO Cleared & RMO State Qualifier",
      organization: "HBCSE Mathematical Olympiad (Maharashtra)",
      location: "Maharashtra, India",
      period: "9th Grade",
      type: "Achievement",
      summary:
        "Cleared the Pre-Regional Mathematical Olympiad (PRMO) in 9th grade under the combined 8th–12th grade criteria, qualifying for RMO among the top ~0.3% (1 in 300 qualifiers statewide).",
      highlights: [
        "Ranked in the top ~0.3% (1 in 300) across Maharashtra competing against 11th and 12th grade candidates.",
        "Built strong foundations in combinatorics, number theory, inequalities, and proof-based probability.",
      ],
      stack: ["Combinatorics", "Probability", "Number Theory", "Proof Writing"],
    },
  ] as ExperienceItem[],

  // === PROJECTS (LIVE TERMINAL + GITHUB REPOS + TRADINGVIEW ML) ===
  projects: [
    {
      id: "unified-quant-terminal",
      title: "Unified 24/7 Multi-Market Quant Terminal (Crypto · US · India)",
      category: "Live Terminal",
      year: "2026",
      metric: "24/7 Live · Causal Audit",
      tagline:
        "Production web & Python quant terminal combining 8 event-clock timeframes, 4 orthogonal alphas, Rough Vol/HAR-RV-CJ, Deribit GEX, and 7-layer anti-lookahead proofs.",
      description:
        "Live 24/7 multi-asset terminal deployed directly on samartha.online/terminal. Streams real-time Binance L5 order books, Deribit options GEX, US equities/options (Alpaca + yfinance), and Indian NSE/BSE indices & options (Kotak Neo v3) through a unified event-clock engine.",
      architecture: [
        "8 Event-Clock Timeframes (30S-EQ to 1D-EQ) built via strictly lagged causal volume-threshold calibration.",
        "4-Alpha Composite Matrix: CVD Divergence/Flow (38%), EVWAP8 + OFI (24%), Weighted Permutation Entropy + SOTD (20%), and 34-Bucket VBP DOM (18%).",
        "7-Layer Causal Audit proving exact invariance under Truncated Prefix Replay, 3.5x Future-Corruption, and strict t+1 Open Execution with Chandelier ATR stops.",
      ],
      results: [
        "Runs live 24/7 with sub-second Binance L5 book push telemetry and real-time Deribit Dealer Net GEX.",
        "Passes all 7 zero-lookahead integrity proofs on every market refresh.",
      ],
      stack: ["TypeScript", "Next.js", "Python", "Binance WS", "Deribit", "Alpaca", "Kotak Neo v3"],
      liveUrl: "/terminal",
      githubUrl: "https://github.com/Samartha-Tilwankar",
      featured: true,
    },
    {
      id: "itch-mdp3-feed-handler",
      title: "NASDAQ ITCH 5.0 / MoldUDP64 Binary Feed Handler",
      category: "Low-Latency Systems",
      year: "2026",
      metric: "Zero-Copy · SPSC Ring",
      tagline:
        "Ultra-low-latency C++20 exchange feed decoder with packed MoldUDP64 framing, sequence-gap arbitration, and cache-line-isolated SPSC transport.",
      description:
        "Infrastructure-grade market data feed handler decoding big-endian ITCH 5.0 wire messages (Add, Execute, Delete) with 48-bit nanosecond timestamps and shadow-index lock-free ring buffers to eliminate MESI L1 false sharing.",
      architecture: [
        "Packed wire-format structs with branch-minimal endian swaps and strict stale-packet / sequence-gap detection.",
        "alignas(64) SPSC lock-free ring buffer with cached shadow head/tail indices avoiding cross-core cache invalidations.",
        "Synthetic MoldUDP64 burst benchmark measuring end-to-end decode + enqueue p50/p99 latency in nanoseconds.",
      ],
      results: [
        "Decodes 200,000+ binary ITCH messages per burst with zero heap allocations on the hot path.",
        "Eliminates cross-core MESI coherence stalls between NIC reader and order-book consumer threads.",
      ],
      stack: ["C++20", "MoldUDP64", "NASDAQ ITCH 5.0", "Lock-Free SPSC", "CMake"],
      githubUrl: "https://github.com/Samartha-Tilwankar/itch-mdp3-feed-handler",
      featured: true,
    },
    {
      id: "lockfree-l3-orderbook-arena",
      title: "Cache-Aligned Lock-Free L3 Order Book Arena",
      category: "Low-Latency Systems",
      year: "2026",
      metric: "O(1) Bitscan BBO · Slab",
      tagline:
        "Zero-allocation C++20 Level-3 order book using a 64-byte aligned slab arena, intrusive FIFO price queues, and 64-bit hardware bitscan BBO.",
      description:
        "Built for deterministic sub-microsecond market making and microstructure replay. Replaces std::map/std::unordered_map with a pre-allocated slab pool, open-addressed SplitMix64 hash index, and hardware std::countl_zero/std::countr_zero best-bid/ask lookup.",
      architecture: [
        "64-byte cache-line-aligned OrderNode slab pool with O(1) free-stack recycling and zero malloc/free jitter.",
        "Intrusive doubly-linked FIFO queues per tick level + 64-bit bitmap BBO discovery across 4,096 price ticks.",
        "Real-time top-of-book Order Flow Imbalance (OFI) computed directly from active price-level aggregates.",
      ],
      results: [
        "O(1) add/cancel/BBO operations across 65,536 concurrent resting orders with zero dynamic allocations.",
      ],
      stack: ["C++20", "Slab Allocator", "Hardware Bitscan", "L3 Order Book", "CMake"],
      githubUrl: "https://github.com/Samartha-Tilwankar/lockfree-l3-orderbook-arena",
      featured: true,
    },
    {
      id: "pretrade-risk-gateway-cpp",
      title: "Sub-Microsecond Pre-Trade Risk & FIX 4.2 Gateway",
      category: "Low-Latency Systems",
      year: "2026",
      metric: "Zero-Alloc FIX · STP",
      tagline:
        "Inline deterministic pre-trade risk firewall and zero-allocation FIX 4.2 parser with atomic kill switch, fat-finger collar, and self-trade prevention.",
      description:
        "Production-style order-entry risk layer validating incoming FIX 4.2 NewOrderSingle messages against notional caps, basis-point price collars, wash-trade guards, and a nanosecond token-bucket rate limiter.",
      architecture: [
        "Zero-allocation std::string_view FIX 4.2 tag-value parser extracting ClOrdID, Side, Qty, and Limit Price.",
        "alignas(64) atomic kill switch, fat-finger bps collar, self-trade prevention (STP), and token-bucket throttle.",
      ],
      results: [
        "Validates 100,000+ FIX 4.2 orders per run with sub-microsecond average per-order risk check latency.",
      ],
      stack: ["C++20", "FIX 4.2", "Pre-Trade Risk", "Atomic Kill Switch", "CMake"],
      githubUrl: "https://github.com/Samartha-Tilwankar/pretrade-risk-gateway-cpp",
      featured: true,
    },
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
      metric: "1.92 BT Sharpe · 6.4% DD",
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
    {
      id: "tradingview-ml-alpaca",
      title: "ML Logistic Regression Indicator for TradingView (Alpaca API)",
      category: "ML / Math",
      year: "2024",
      metric: "Live Real-Time Signals",
      tagline:
        "Real-time logistic regression directional classifier built in PineScript and wired to live Alpaca API market feeds.",
      description:
        "Bridged statistical classification with live charting by engineering a PineScript Logistic Regression indicator synced with Alpaca API market data for real-time forecasting and Forex trader workflows.",
      architecture: [
        "Normalized momentum, volatility, and return features fed into an online logistic probability scorer.",
        "PineScript overlay plotting real-time directional probability bands and regime transitions on TradingView.",
      ],
      results: [
        "Deployed for live intraday discretionary + systematic validation alongside active Forex traders.",
      ],
      stack: ["PineScript", "Python", "Alpaca API", "TradingView", "MetaTrader 5"],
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

  // === EDUCATION & ACADEMIC RECORD (EXACT FROM NIT TRICHY RESUME) ===
  education: {
    institution: "B.Tech — Chemical Engineering",
    university: "National Institute of Technology (NIT), Tiruchirappalli",
    period: "2023 — Present",
    gpa: "NIT Trichy",
    records: [
      { year: "2023–Present", degree: "B.Tech – CHEM", institution: "NIT, Trichy", score: "6.85" },
      { year: "2023", degree: "Class XII (CBSE)", institution: "Alard Public School, CBSE", score: "91.8%" },
      { year: "2021", degree: "Class X", institution: "Blue Ridge Public School", score: "96.4%" },
    ],
    honors: [
      "Cleared Pre-Regional Mathematical Olympiad (PRMO) in 9th grade (8th–12th criteria); Qualified for RMO (top ~0.3%, 1 in 300 qualifiers from Maharashtra State).",
      'Published Research Paper "UNIFICATION OF UNIVERSAL HEAT TRANSFER MECHANISMS" in IRJMETS at age 14 using Overleaf/LaTeX.',
      "Completed 6 verified Coursera specializations across Google Cloud × NYIF, Johns Hopkins University, and IBM.",
    ],
    coursework: [
      "Probability & Stochastic Processes",
      "Advanced Linear Models & Least Squares",
      "Mathematical Biostatistics & Inference",
      "Deep Learning & Neural Networks (Keras)",
      "Generative AI & LLM Architecture",
      "Algorithmic Trading & ML on GCP",
      "Transport Phenomena & Heat Transfer",
      "Numerical Methods & Optimization",
    ],
  },

  // === TECHNICAL STACK ===
  skills: [
    {
      group: "Languages & Frameworks",
      items: ["Python", "C++20 / C++17", "TypeScript / Next.js", "PineScript", "SQL", "LaTeX / Overleaf"],
    },
    {
      group: "Quant, Volatility & Math",
      items: [
        "Stochastic Calculus",
        "SVI Vol Surfaces & GEX",
        "Rough Volatility (Hurst H)",
        "HAR-RV-CJ & Kalman Filter",
        "Market Microstructure (OFI/VBP)",
        "Linear & Statistical Models",
      ],
    },
    {
      group: "Trading Platforms & APIs",
      items: [
        "MetaTrader 5",
        "TradingView",
        "Alpaca API",
        "Kotak Neo v3",
        "Binance & Deribit WS",
        "Forex Factory",
      ],
    },
    {
      group: "ML, Data & Systems",
      items: ["NumPy / SciPy", "Pandas / Polars", "JAX / Keras", "Orange / Glueviz", "GCP", "Git / Linux"],
    },
  ],

  // === EXTRACURRICULARS & SPORTS ===
  sports: [
    "Consistent distance runner since age 14 — competing in 5K and 10K road races since 2019.",
    "FIDE Rated 1549 · Qualified Zonals in Chess (2018 & 2019); Represented Maharashtra at State Level in a team of 5.",
    "Qualified Zonal in Table Tennis representing school.",
  ],

  // === READING LIST ===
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
      label: "Endurance & Chess",
      detail:
        "FIDE 1549 State-level Chess player (represented Maharashtra in a team of 5), consistent 5K/10K road runner since age 14, and Zonal Table Tennis qualifier.",
    },
    {
      label: "Currently Building",
      detail:
        "Expanding the 24/7 Unified Quant Terminal on samartha.online/terminal, rough volatility calibration, and low-latency C++20 order-book infrastructure.",
    },
    {
      label: "Open To",
      detail:
        "Quant Research, Quantitative Trading, Low-Latency Systems, and ML Engineering internships & research collaborations.",
    },
  ],
};
