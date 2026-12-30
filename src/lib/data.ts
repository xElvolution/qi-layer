export type DataMode = "preview" | "mainnet";

/**
 * Single switch for the app data layer.
 * While mainnet contracts and live agent runners are deploying,
 * every screen operates in clearly labeled preview mode.
 */
export const DATA_MODE: DataMode = "preview";

export interface VaultItem {
  id: string;
  name: string;
  asset: "USDC" | "OKB";
  shareToken: string;
  tvlUsd: number;
  apyEstimate: string;
  exchangeRate: number;
  coldKeyFingerprint: string;
  slhDsaVerified: boolean;
  frozen: boolean;
  activeAgents: number;
  depositCapUsd: number;
  description: string;
  feeSummary: string;
}

export interface PolicyManifest {
  policyId: string;
  signerScheme: "ML-DSA-65";
  publicKeyHash: string;
  signaturePreview: string;
  maxTradeUsd: number;
  dailyLossLimitPct: number;
  allowedRouters: string[];
  profitSweepThresholdUsd: number;
  expiresAt: string;
}

export interface AgentTrade {
  id: string;
  timestamp: string;
  pair: string;
  side: "Buy" | "Sell";
  sizeUsd: number;
  pnlUsd: number;
  router: string;
  verifiedBy: "ML-DSA-65";
}

export interface AgentItem {
  id: string;
  name: string;
  codename: string;
  vaultId: string;
  strategy: string;
  status: "Preview" | "Paused";
  pnl30dPct: number;
  sharpe: number;
  maxDrawdownPct: number;
  winRatePct: number;
  copiers: number;
  aumUsd: number;
  manifest: PolicyManifest;
  recentTrades: AgentTrade[];
}

export interface PulseProposal {
  id: string;
  title: string;
  summary: string;
  buybackAmountUsd: number;
  targetToken: string;
  status: "Voting Open (Preview)" | "Queued" | "Executed (Preview)";
  votesFor: number;
  quorumTarget: number;
  endsIn: string;
  scheme: "ML-DSA-65";
}

export interface ActivityItem {
  id: string;
  timestamp: string;
  category: "Vault" | "Policy" | "Trade" | "Pulse";
  title: string;
  detail: string;
  amount: string;
  precompile: "ML-DSA-65" | "SLH-DSA";
  explorerUrl: string;
  status: "Preview";
}

export const PREVIEW_VAULTS: VaultItem[] = [
  {
    id: "sovereign-usdc",
    name: "QI Sovereign USDC Vault",
    asset: "USDC",
    shareToken: "qUSDC",
    tvlUsd: 428500,
    apyEstimate: "14.2% est.",
    exchangeRate: 1.0418,
    coldKeyFingerprint: "slh2-128s:0x9f4a...7c21",
    slhDsaVerified: true,
    frozen: false,
    activeAgents: 2,
    depositCapUsd: 1000000,
    description:
      "Primary stablecoin vault protected by a 32-byte SLH-DSA cold root key. Principal withdrawals and Quantum Freeze require hash-based verification on X Layer.",
    feeSummary: "0.3% execution fee, 10% performance fee on profits",
  },
  {
    id: "okb-reserve",
    name: "QI OKB Sovereign Reserve",
    asset: "OKB",
    shareToken: "qOKB",
    tvlUsd: 215400,
    apyEstimate: "11.6% est.",
    exchangeRate: 1.0285,
    coldKeyFingerprint: "slh2-128s:0x4b18...e904",
    slhDsaVerified: true,
    frozen: false,
    activeAgents: 1,
    depositCapUsd: 750000,
    description:
      "Native OKB liquidity vault with strict router allowlists and automatic daily profit sweeps back to the sovereign cold ledger.",
    feeSummary: "0.3% execution fee, 10% performance fee on profits",
  },
  {
    id: "jade-momentum",
    name: "QI Jade High-Velocity Vault",
    asset: "USDC",
    shareToken: "qUSDC-J",
    tvlUsd: 96200,
    apyEstimate: "22.8% est.",
    exchangeRate: 1.0842,
    coldKeyFingerprint: "slh2-128s:0x1d77...a350",
    slhDsaVerified: true,
    frozen: false,
    activeAgents: 1,
    depositCapUsd: 250000,
    description:
      "Capped alpha vault dedicated to fast momentum execution on X Layer DEX pools, governed by tight per-trade and daily drawdown ceilings.",
    feeSummary: "0.3% execution fee, 10% performance fee on profits",
  },
];

export const PREVIEW_AGENTS: AgentItem[] = [
  {
    id: "jade-arb",
    name: "Jade Arbitrageur",
    codename: "QI-MIND-ARB",
    vaultId: "sovereign-usdc",
    strategy:
      "Cross-pool stable and OKB spread capture across X Layer decentralized exchanges with zero custody exposure.",
    status: "Preview",
    pnl30dPct: 14.8,
    sharpe: 2.94,
    maxDrawdownPct: 1.8,
    winRatePct: 76.4,
    copiers: 48,
    aumUsd: 284000,
    manifest: {
      policyId: "pol_ml65_882a",
      signerScheme: "ML-DSA-65",
      publicKeyHash: "0x6e41c9a0b72d...f813a4",
      signaturePreview: "0x91ab44e2...3309 bytes (FIPS 204)",
      maxTradeUsd: 12500,
      dailyLossLimitPct: 1.5,
      allowedRouters: ["OKX DEX Aggregator (X Layer)", "QuickSwap X Layer"],
      profitSweepThresholdUsd: 2500,
      expiresAt: "Jan 31, 2027 · 23:59 UTC",
    },
    recentTrades: [
      {
        id: "tr-1",
        timestamp: "12m ago",
        pair: "OKB / USDC",
        side: "Buy",
        sizeUsd: 8420,
        pnlUsd: 142.6,
        router: "OKX DEX Aggregator",
        verifiedBy: "ML-DSA-65",
      },
      {
        id: "tr-2",
        timestamp: "47m ago",
        pair: "WETH / USDC",
        side: "Sell",
        sizeUsd: 11200,
        pnlUsd: 218.4,
        router: "QuickSwap X Layer",
        verifiedBy: "ML-DSA-65",
      },
      {
        id: "tr-3",
        timestamp: "2h ago",
        pair: "OKB / USDT",
        side: "Buy",
        sizeUsd: 6850,
        pnlUsd: -34.2,
        router: "OKX DEX Aggregator",
        verifiedBy: "ML-DSA-65",
      },
    ],
  },
  {
    id: "pulse-momentum",
    name: "Pulse Momentum",
    codename: "QI-MIND-MOM",
    vaultId: "jade-momentum",
    strategy:
      "Trend-following liquidity scanner tracking breakout X Layer and Pump.fun ecosystem pairs under strict stop-loss guardrails.",
    status: "Preview",
    pnl30dPct: 26.4,
    sharpe: 2.31,
    maxDrawdownPct: 4.6,
    winRatePct: 64.2,
    copiers: 73,
    aumUsd: 196500,
    manifest: {
      policyId: "pol_ml65_319f",
      signerScheme: "ML-DSA-65",
      publicKeyHash: "0x2a88d41f90c3...119be2",
      signaturePreview: "0x7c02f1b8...3309 bytes (FIPS 204)",
      maxTradeUsd: 7500,
      dailyLossLimitPct: 3.0,
      allowedRouters: ["OKX DEX Aggregator (X Layer)", "X Layer Pulse Pool"],
      profitSweepThresholdUsd: 1500,
      expiresAt: "Jan 31, 2027 · 23:59 UTC",
    },
    recentTrades: [
      {
        id: "tr-4",
        timestamp: "8m ago",
        pair: "QI / USDC",
        side: "Buy",
        sizeUsd: 5400,
        pnlUsd: 312.8,
        router: "X Layer Pulse Pool",
        verifiedBy: "ML-DSA-65",
      },
      {
        id: "tr-5",
        timestamp: "1h ago",
        pair: "OKB / USDC",
        side: "Sell",
        sizeUsd: 7100,
        pnlUsd: 184.0,
        router: "OKX DEX Aggregator",
        verifiedBy: "ML-DSA-65",
      },
    ],
  },
  {
    id: "vellum-mm",
    name: "Vellum Market Maker",
    codename: "QI-MIND-VMM",
    vaultId: "okb-reserve",
    strategy:
      "Neutral inventory rebalancing and tight bid-ask quoting on core X Layer pools with automatic daily profit sweeps.",
    status: "Preview",
    pnl30dPct: 10.9,
    sharpe: 3.18,
    maxDrawdownPct: 1.1,
    winRatePct: 81.9,
    copiers: 31,
    aumUsd: 215400,
    manifest: {
      policyId: "pol_ml65_504c",
      signerScheme: "ML-DSA-65",
      publicKeyHash: "0x84bb0912a6f1...e029d7",
      signaturePreview: "0x3f98a21c...3309 bytes (FIPS 204)",
      maxTradeUsd: 15000,
      dailyLossLimitPct: 1.0,
      allowedRouters: ["OKX DEX Aggregator (X Layer)"],
      profitSweepThresholdUsd: 3000,
      expiresAt: "Jan 31, 2027 · 23:59 UTC",
    },
    recentTrades: [
      {
        id: "tr-6",
        timestamp: "21m ago",
        pair: "OKB / USDC",
        side: "Sell",
        sizeUsd: 14100,
        pnlUsd: 96.4,
        router: "OKX DEX Aggregator",
        verifiedBy: "ML-DSA-65",
      },
      {
        id: "tr-7",
        timestamp: "3h ago",
        pair: "USDT / USDC",
        side: "Buy",
        sizeUsd: 14800,
        pnlUsd: 41.2,
        router: "OKX DEX Aggregator",
        verifiedBy: "ML-DSA-65",
      },
    ],
  },
];

export const PREVIEW_PROPOSALS: PulseProposal[] = [
  {
    id: "prop-buyback-1",
    title: "Epoch Buyback: Route 60% of Agent Execution Fees to QI Burn",
    summary:
      "Deploy accumulated preview execution fees from QI Mind agents into an automated X Layer DEX market buyback and permanent burn.",
    buybackAmountUsd: 18450,
    targetToken: "QI",
    status: "Voting Open (Preview)",
    votesFor: 742,
    quorumTarget: 1000,
    endsIn: "18h 24m",
    scheme: "ML-DSA-65",
  },
  {
    id: "prop-buyback-2",
    title: "Raise Jade Arbitrageur Single-Trade Cap to 15,000 USDC",
    summary:
      "Sign an updated ML-DSA-65 Policy Manifest expanding per-trade notional limit while holding daily drawdown strictly at 1.5%.",
    buybackAmountUsd: 0,
    targetToken: "Policy Manifest",
    status: "Voting Open (Preview)",
    votesFor: 418,
    quorumTarget: 1000,
    endsIn: "2d 06h",
    scheme: "ML-DSA-65",
  },
  {
    id: "prop-buyback-3",
    title: "Genesis Liquidity Reserve Sweep & First QI Buyback",
    summary:
      "Initial treasury fee sweep verifying gasless ML-DSA-65 intent execution via the X Layer precompile.",
    buybackAmountUsd: 12100,
    targetToken: "QI",
    status: "Executed (Preview)",
    votesFor: 1120,
    quorumTarget: 1000,
    endsIn: "Completed",
    scheme: "ML-DSA-65",
  },
];

export const PREVIEW_ACTIVITY: ActivityItem[] = [
  {
    id: "act-1",
    timestamp: "12m ago",
    category: "Trade",
    title: "Jade Arbitrageur executed OKB / USDC swap",
    detail: "Policy pol_ml65_882a verified within 12,500 USDC cap",
    amount: "+$142.60 PnL",
    precompile: "ML-DSA-65",
    explorerUrl:
      "https://www.oklink.com/xlayer/address/0x786c617965720000000000000000000000000100",
    status: "Preview",
  },
  {
    id: "act-2",
    timestamp: "38m ago",
    category: "Vault",
    title: "SLH-DSA Cold Authority Health Check",
    detail: "QI Sovereign USDC Vault root fingerprint verified (32-byte key)",
    amount: "Active · Unfrozen",
    precompile: "SLH-DSA",
    explorerUrl:
      "https://www.oklink.com/xlayer/address/0x786c617965720000000000000000000000000101",
    status: "Preview",
  },
  {
    id: "act-3",
    timestamp: "1h ago",
    category: "Policy",
    title: "Policy Manifest Renewed for Pulse Momentum",
    detail: "Daily drawdown locked at 3.0%, auto-sweep at 1,500 USDC",
    amount: "~9,006 gas",
    precompile: "ML-DSA-65",
    explorerUrl:
      "https://www.oklink.com/xlayer/address/0x786c617965720000000000000000000000000100",
    status: "Preview",
  },
  {
    id: "act-4",
    timestamp: "3h ago",
    category: "Pulse",
    title: "Community Buyback Intent Batch Relayed",
    detail: "184 post-quantum intents aggregated for Epoch Buyback",
    amount: "$18,450 queued",
    precompile: "ML-DSA-65",
    explorerUrl:
      "https://www.oklink.com/xlayer/address/0x786c617965720000000000000000000000000100",
    status: "Preview",
  },
  {
    id: "act-5",
    timestamp: "5h ago",
    category: "Vault",
    title: "Automatic Profit Sweep to Sovereign Cold Ledger",
    detail: "Vellum Market Maker swept excess realized gains to qOKB reserve",
    amount: "+$3,040.00",
    precompile: "SLH-DSA",
    explorerUrl:
      "https://www.oklink.com/xlayer/address/0x786c617965720000000000000000000000000101",
    status: "Preview",
  },
];

export function formatUsd(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: n >= 1000 ? 0 : 2,
  }).format(n);
}
