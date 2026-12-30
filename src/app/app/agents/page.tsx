"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Plus, X, Sparkles, Loader2, CheckCircle2 } from "lucide-react";
import { PREVIEW_AGENTS, type AgentItem } from "@/lib/data";
import { VerifiedSeal } from "@/components/BrandMark";
import { InkSparkline } from "@/components/app/InkCharts";
import { generateAndSignPqc, verifyOnXLayerMainnet, bytesToHex } from "@/lib/xlayerPqc";

const ARCHETYPES = [
  { id: "jade-arbiter", name: "Jade Arbiter", desc: "Cross-DEX spread capture between OKB & USDC pools with tight slippage bounds." },
  { id: "silk-delta", name: "Silk Delta Neutral", desc: "Funding-rate harvesting hedged against spot OKB with zero directional drift." },
  { id: "storm-momentum", name: "Storm Volatility", desc: "Breakout trend execution gated by strict daily drawdown caps." },
  { id: "treasury-yield", name: "Imperial Treasury", desc: "Conservative stablecoin liquidity routing with automated daily profit sweeps." },
];

export default function AgentsPage() {
  const [agents, setAgents] = useState<AgentItem[]>(PREVIEW_AGENTS);
  const [showCreate, setShowCreate] = useState(false);

  // Create Agent wizard state
  const [agentName, setAgentName] = useState("Jade Sentinel");
  const [archetype, setArchetype] = useState(ARCHETYPES[0].id);
  const [maxTradeUsd, setMaxTradeUsd] = useState(15000);
  const [dailyLossPct, setDailyLossPct] = useState(2.5);
  const [sweepUsd, setSweepUsd] = useState(500);
  const [signing, setSigning] = useState(false);
  const [sealedProof, setSealedProof] = useState<{ pkHead: string; returnHex: string; block: string } | null>(null);

  const handleSignAndMint = async () => {
    setSigning(true);
    setSealedProof(null);
    try {
      await new Promise((r) => setTimeout(r, 40));
      const arch = ARCHETYPES.find((a) => a.id === archetype)!;
      const manifestMsg = `QI_POLICY|${agentName}|${arch.name}|maxTrade=${maxTradeUsd}|dailyLoss=${dailyLossPct}%|sweep=${sweepUsd}|chain=196`;
      const bundle = await generateAndSignPqc("ml-dsa-65", manifestMsg);
      const verified = await verifyOnXLayerMainnet(bundle, false);
      const pkHead = bytesToHex(bundle.publicKey).slice(0, 22) + "...";
      setSealedProof({
        pkHead,
        returnHex: verified.rawReturnHex,
        block: verified.blockNumber,
      });

      const created: AgentItem = {
        id: `custom-${Date.now()}`,
        name: agentName.trim() || "Jade Sentinel",
        codename: arch.name,
        vaultId: "sovereign-usdc",
        strategy: arch.desc,
        status: "Preview",
        pnl30dPct: 0.0,
        sharpe: 1.85,
        maxDrawdownPct: dailyLossPct,
        winRatePct: 68,
        copiers: 1,
        aumUsd: maxTradeUsd,
        manifest: {
          policyId: `pol-xlayer-${verified.blockNumber}`,
          signerScheme: "ML-DSA-65",
          publicKeyHash: pkHead,
          signaturePreview: bytesToHex(bundle.signature).slice(0, 26) + "...",
          maxTradeUsd,
          dailyLossLimitPct: dailyLossPct,
          allowedRouters: ["OKX DEX Router", "X Layer Swap V3"],
          profitSweepThresholdUsd: sweepUsd,
          expiresAt: "2027-12-30",
        },
        recentTrades: [],
      };
      setAgents((prev) => [created, ...prev]);
    } finally {
      setSigning(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <VerifiedSeal label="Preview roster · Live in-browser ML-DSA-65 policy signing" />
          <h1 className="font-display mt-3 text-4xl sm:text-5xl tracking-[-0.04em]" style={{ color: "var(--ink)" }}>
            QI Mind Agents
          </h1>
          <p className="mt-2 max-w-xl text-base leading-relaxed" style={{ color: "var(--ink-muted)" }}>
            Every agent operates under a signed ML-DSA-65 rule scroll. Create a new agent, tune its guardrails, and stamp its charter live on X Layer Mainnet.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowCreate((v) => !v);
            setSealedProof(null);
          }}
          className="inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-[6px] px-5 py-3 text-sm font-semibold text-[#faf5ea] transition-opacity hover:opacity-90 cursor-pointer"
          style={{ background: "var(--vermilion)" }}
        >
          {showCreate ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showCreate ? "Close Studio" : "Create & Sign Agent"}
        </button>
      </div>

      {/* Interactive Create Agent Flow */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-y-2 py-8"
            style={{ borderColor: "var(--ink)" }}
          >
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--ink-faint)" }}>
                    Agent Name
                  </label>
                  <input
                    type="text"
                    value={agentName}
                    onChange={(e) => setAgentName(e.target.value)}
                    className="w-full rounded-[6px] border px-4 py-2.5 text-base font-semibold focus:outline-none"
                    style={{ background: "transparent", borderColor: "var(--border-strong)", color: "var(--ink)" }}
                  />
                </div>

                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--ink-faint)" }}>
                    Choose Strategy Archetype
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {ARCHETYPES.map((a) => {
                      const active = archetype === a.id;
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => setArchetype(a.id)}
                          className="rounded-[6px] border p-3.5 text-left transition-all cursor-pointer"
                          style={{
                            borderColor: active ? "var(--vermilion)" : "var(--border)",
                            background: active ? "color-mix(in srgb, var(--vermilion) 6%, transparent)" : "transparent",
                          }}
                        >
                          <div className="font-semibold text-sm" style={{ color: "var(--ink)" }}>
                            {a.name}
                          </div>
                          <div className="mt-1 text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                            {a.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Guardrail Sliders */}
                <div className="space-y-4 pt-2">
                  <div>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span style={{ color: "var(--ink-muted)" }}>Max Trade Size</span>
                      <span className="font-semibold tabular-nums" style={{ color: "var(--ink)" }}>
                        ${maxTradeUsd.toLocaleString()}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={2000}
                      max={100000}
                      step={1000}
                      value={maxTradeUsd}
                      onChange={(e) => setMaxTradeUsd(Number(e.target.value))}
                      className="w-full accent-[#b3271e]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span style={{ color: "var(--ink-muted)" }}>Daily Drawdown Hard Stop</span>
                      <span className="font-semibold tabular-nums" style={{ color: "var(--vermilion)" }}>
                        {dailyLossPct.toFixed(1)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={8}
                      step={0.5}
                      value={dailyLossPct}
                      onChange={(e) => setDailyLossPct(Number(e.target.value))}
                      className="w-full accent-[#b3271e]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span style={{ color: "var(--ink-muted)" }}>Auto-Sweep Profits to Cold Vault</span>
                      <span className="font-semibold tabular-nums" style={{ color: "var(--ink)" }}>
                        ${sweepUsd.toLocaleString()}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={100}
                      max={5000}
                      step={100}
                      value={sweepUsd}
                      onChange={(e) => setSweepUsd(Number(e.target.value))}
                      className="w-full accent-[#b3271e]"
                    />
                  </div>
                </div>
              </div>

              {/* Right: Live ML-DSA-65 Signing & Seal Stamp */}
              <div
                className="lg:col-span-5 flex flex-col justify-between border-t pt-6 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0"
                style={{ borderColor: "var(--border)" }}
              >
                <div className="space-y-4">
                  <div className="font-display text-2xl" style={{ color: "var(--ink)" }}>
                    Stamp Policy with ML-DSA-65
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                    Clicking below generates a real FIPS 204 keypair in your browser, signs this rule manifest, and verifies it live against X Layer Mainnet precompile <code className="text-xs">0x786c...0100</code>.
                  </p>

                  <button
                    type="button"
                    onClick={handleSignAndMint}
                    disabled={signing}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-[6px] px-5 py-3.5 text-sm font-semibold text-[#faf5ea] transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
                    style={{ background: "var(--vermilion)" }}
                  >
                    {signing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                    {signing ? "Signing & Verifying on Chain 196..." : "Sign Charter & Stamp Seal"}
                  </button>
                </div>

                {sealedProof && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mt-6 border-t pt-5 space-y-3"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-emerald-600 font-semibold text-sm">
                        <CheckCircle2 className="h-4 w-4" />
                        Charter Verified at Block #{sealedProof.block}
                      </div>
                      <motion.div
                        initial={{ scale: 2.2, rotate: -18 }}
                        animate={{ scale: 1, rotate: -5 }}
                        transition={{ type: "spring", stiffness: 320, damping: 18 }}
                        className="flex h-12 w-12 items-center justify-center rounded-[4px] border-2 font-bold text-xl"
                        style={{ borderColor: "var(--vermilion)", color: "var(--vermilion)" }}
                      >
                        气
                      </motion.div>
                    </div>
                    <div className="text-xs font-mono space-y-1" style={{ color: "var(--ink-faint)" }}>
                      <div>Key: {sealedProof.pkHead}</div>
                      <div className="text-emerald-600 break-all">Return: {sealedProof.returnHex}</div>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Agents Roster */}
      <div className="divide-y" style={{ borderColor: "var(--border)" }}>
        {agents.map((agent, idx) => (
          <div
            key={agent.id}
            className="flex flex-col justify-between gap-6 py-7 lg:flex-row lg:items-center"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="max-w-xl">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl" style={{ color: "var(--ink)" }}>
                  {agent.name}
                </h2>
                <VerifiedSeal label="ML-DSA-65 signed" />
              </div>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                {agent.strategy}
              </p>
              <div className="mt-2 text-xs" style={{ color: "var(--ink-faint)" }}>
                Max trade ${agent.manifest.maxTradeUsd.toLocaleString()} · Daily stop {agent.manifest.dailyLossLimitPct}% · Policy {agent.manifest.policyId}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-7 lg:flex-nowrap">
              <InkSparkline
                values={[100, 102 + idx, 101 + idx * 1.5, 106 + idx, 109 + idx * 2, 110 + agent.pnl30dPct * 0.5]}
                positive={agent.pnl30dPct >= 0}
              />
              <div className="text-left lg:text-right">
                <div className="font-display text-2xl text-emerald-600">
                  +{agent.pnl30dPct.toFixed(1)}%
                </div>
                <div className="text-xs" style={{ color: "var(--ink-faint)" }}>30d PnL (preview)</div>
              </div>
              <Link
                href={`/app/agents/${agent.id}`}
                className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-[6px] px-5 py-2.5 text-sm font-semibold transition-opacity hover:opacity-85"
                style={{ background: "var(--ink)", color: "var(--bg-paper)" }}
              >
                Open Dossier
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
