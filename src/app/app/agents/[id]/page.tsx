"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PREVIEW_AGENTS } from "@/lib/data";
import { RedSealStamp, VerifiedSeal } from "@/components/BrandMark";
import { InkAreaChart, SignedPolicyScroll } from "@/components/app/InkCharts";

export default function AgentDossierPage() {
  const params = useParams<{ id: string }>();
  const agent = PREVIEW_AGENTS.find((a) => a.id === params?.id) ?? PREVIEW_AGENTS[0];

  const pnlCurve = [
    { label: "Day 1", value: 10000 },
    { label: "Day 5", value: 10240 },
    { label: "Day 10", value: 10490 },
    { label: "Day 15", value: 10380 },
    { label: "Day 20", value: 10910 },
    { label: "Day 25", value: 11340 },
    { label: "Day 30", value: Math.round(10000 * (1 + agent.pnl30dPct / 100)) },
  ];

  return (
    <div className="space-y-10">
      <Link
        href="/app/agents"
        className="inline-flex items-center gap-1.5 text-sm font-medium hover:opacity-70"
        style={{ color: "var(--ink-muted)" }}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Agents
      </Link>

      {/* Character Dossier Header */}
      <div className="flex flex-col justify-between gap-6 border-b pb-8 sm:flex-row sm:items-end" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-start gap-5">
          <RedSealStamp size={64} label="气" rotate={-4} />
          <div>
            <VerifiedSeal label="Character Dossier · Preview Performance" />
            <h1 className="font-display mt-2 text-4xl sm:text-5xl tracking-[-0.04em]" style={{ color: "var(--ink)" }}>
              {agent.name}
            </h1>
            <p className="mt-2 max-w-xl text-base leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              {agent.strategy}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <div>
            <div className="font-display text-3xl text-emerald-600">+{agent.pnl30dPct.toFixed(1)}%</div>
            <div className="text-xs" style={{ color: "var(--ink-faint)" }}>30d Return</div>
          </div>
          <div>
            <div className="font-display text-3xl" style={{ color: "var(--ink)" }}>{agent.sharpe.toFixed(2)}</div>
            <div className="text-xs" style={{ color: "var(--ink-faint)" }}>Sharpe Ratio</div>
          </div>
          <div>
            <div className="font-display text-3xl" style={{ color: "var(--ink)" }}>{agent.winRatePct}%</div>
            <div className="text-xs" style={{ color: "var(--ink-faint)" }}>Win Rate</div>
          </div>
        </div>
      </div>

      {/* Interactive PnL Curve */}
      <section className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-faint)" }}>
          Simulated $10,000 Allocation Curve (Preview Data)
        </div>
        <InkAreaChart data={pnlCurve} height={220} prefix="$" />
      </section>

      {/* Signed Sovereign Rule Scroll */}
      <SignedPolicyScroll
        agentName={agent.name}
        policyHash={agent.manifest.publicKeyHash}
        signedAt={`Active until ${agent.manifest.expiresAt}`}
        rules={[
          { label: "Post-Quantum Signer", value: agent.manifest.signerScheme },
          { label: "Max Single Trade", value: `$${agent.manifest.maxTradeUsd.toLocaleString()}` },
          { label: "Daily Loss Circuit Breaker", value: `${agent.manifest.dailyLossLimitPct}% hard stop` },
          { label: "Profit Sweep Threshold", value: `$${agent.manifest.profitSweepThresholdUsd.toLocaleString()} -> Cold Vault` },
          { label: "Allowed Venues", value: agent.manifest.allowedRouters.join(", ") },
          { label: "Custody Rights", value: "Zero principal custody (trade-only router allowance)" },
        ]}
      />

      {/* Recent Trades Table */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl" style={{ color: "var(--ink)" }}>
          Recent Verified Trades (Preview)
        </h2>
        <div className="divide-y" style={{ borderColor: "var(--border)" }}>
          {agent.recentTrades.map((t) => (
            <div key={t.id} className="flex flex-wrap items-center justify-between gap-4 py-4 text-sm">
              <div>
                <span className="font-semibold" style={{ color: "var(--ink)" }}>
                  {t.side} {t.pair}
                </span>
                <span className="ml-3 text-xs" style={{ color: "var(--ink-faint)" }}>
                  {t.router} · {t.timestamp}
                </span>
              </div>
              <div className="flex items-center gap-6">
                <span className="tabular-nums" style={{ color: "var(--ink-muted)" }}>
                  ${t.sizeUsd.toLocaleString()}
                </span>
                <span
                  className="font-semibold tabular-nums"
                  style={{ color: t.pnlUsd >= 0 ? "#15803d" : "var(--vermilion)" }}
                >
                  {t.pnlUsd >= 0 ? "+" : ""}${t.pnlUsd.toLocaleString()}
                </span>
                <VerifiedSeal label={t.verifiedBy} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
