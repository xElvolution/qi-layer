"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck, Plus, Bot } from "lucide-react";
import { PREVIEW_VAULTS, PREVIEW_AGENTS, PREVIEW_ACTIVITY } from "@/lib/data";
import { VerifiedSeal } from "@/components/BrandMark";
import { LiveChainPanel } from "@/components/app/LiveChainPanel";
import { InkAreaChart, InkSparkline } from "@/components/app/InkCharts";

const TREASURY_CURVE = [
  { label: "Dec 01", value: 642000 },
  { label: "Dec 05", value: 658400 },
  { label: "Dec 09", value: 671200 },
  { label: "Dec 13", value: 669800 },
  { label: "Dec 17", value: 694500 },
  { label: "Dec 21", value: 712900 },
  { label: "Dec 25", value: 726400 },
  { label: "Dec 30", value: 740100 },
];

const AGENT_SPARKS: Record<string, number[]> = {
  "jade-arbiter": [100, 103, 105, 104, 109, 114, 118.4],
  "silk-delta": [100, 101.2, 102.5, 103.8, 105.1, 107.4, 109.6],
  "storm-keeper": [100, 104, 101, 108, 115, 112, 121.8],
  "vermilion-pulse": [100, 101, 102.8, 104.2, 105.9, 106.5, 108.3],
};

export default function VaultsDashboardPage() {
  const totalTvl = PREVIEW_VAULTS.reduce((s, v) => s + v.tvlUsd, 0);

  return (
    <div className="space-y-12">
      {/* Header + Quick Actions */}
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <VerifiedSeal label="Preview portfolio · Live X Layer Mainnet telemetry" />
          <h1 className="font-display mt-3 text-4xl sm:text-5xl tracking-[-0.04em]" style={{ color: "var(--ink)" }}>
            Sovereign Dashboard
          </h1>
          <p className="mt-2 max-w-xl text-base leading-relaxed" style={{ color: "var(--ink-muted)" }}>
            Deposit behind hash-based SLH-DSA cold seals. Agents trade under ML-DSA-65 signed rules while principal stays yours.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/app/verify"
            className="inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-[6px] border px-4 py-2.5 text-sm font-semibold transition-opacity hover:opacity-80"
            style={{ borderColor: "var(--border-strong)", color: "var(--ink)" }}
          >
            <ShieldCheck className="h-4 w-4" style={{ color: "var(--vermilion)" }} />
            Verify PQ Signature Live
          </Link>
          <Link
            href="/app/agents?create=1"
            className="inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-[6px] px-4 py-2.5 text-sm font-semibold text-[#faf5ea] transition-opacity hover:opacity-90"
            style={{ background: "var(--vermilion)" }}
          >
            <Plus className="h-4 w-4" />
            Create Agent
          </Link>
        </div>
      </div>

      {/* REAL Live X Layer Mainnet Strip */}
      <LiveChainPanel />

      {/* Top Metrics + Interactive Sealed Treasury Curve */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-faint)" }}>
              Total Sealed Value · 30-Day Curve (Preview Data)
            </span>
            <span className="text-xs font-semibold text-emerald-600">+15.3% 30d</span>
          </div>
          <InkAreaChart data={TREASURY_CURVE} height={210} prefix="$" />
        </div>

        <div
          className="lg:col-span-4 flex flex-col justify-between gap-6 border-t pt-6 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0"
          style={{ borderColor: "var(--border)" }}
        >
          <div>
            <div className="text-xs" style={{ color: "var(--ink-faint)" }}>Total Sealed (Preview)</div>
            <div className="font-display mt-1 text-4xl tabular-nums" style={{ color: "var(--ink)" }}>
              ${totalTvl.toLocaleString()}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 border-t pt-5" style={{ borderColor: "var(--border)" }}>
            <div>
              <div className="font-display text-3xl" style={{ color: "var(--vermilion)" }}>
                {PREVIEW_VAULTS.length}
              </div>
              <div className="text-xs mt-0.5" style={{ color: "var(--ink-muted)" }}>SLH-DSA Vaults</div>
            </div>
            <div>
              <div className="font-display text-3xl" style={{ color: "var(--ink)" }}>
                {PREVIEW_AGENTS.length}
              </div>
              <div className="text-xs mt-0.5" style={{ color: "var(--ink-muted)" }}>Signed Agents</div>
            </div>
          </div>
          <div className="border-t pt-4 text-xs leading-relaxed" style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}>
            All vault cold keys enforce <strong style={{ color: "var(--ink)" }}>SLH-DSA-SHA2-128s</strong>. Agents hold zero custody.
          </div>
        </div>
      </div>

      {/* Your Agents at a Glance with PnL Sparklines */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between border-b pb-3" style={{ borderColor: "var(--border)" }}>
          <h2 className="font-display text-2xl" style={{ color: "var(--ink)" }}>
            Agents at a Glance
          </h2>
          <Link href="/app/agents" className="text-sm font-medium hover:opacity-70" style={{ color: "var(--vermilion)" }}>
            All agents & create -&gt;
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {PREVIEW_AGENTS.slice(0, 4).map((ag) => (
            <Link
              key={ag.id}
              href={`/app/agents/${ag.id}`}
              className="group flex items-center justify-between gap-4 border-b pb-5 transition-opacity hover:opacity-80"
              style={{ borderColor: "var(--border)" }}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Bot className="h-4 w-4 shrink-0" style={{ color: "var(--vermilion)" }} />
                  <span className="font-display text-lg truncate" style={{ color: "var(--ink)" }}>
                    {ag.name}
                  </span>
                </div>
                <div className="mt-1 text-xs truncate" style={{ color: "var(--ink-muted)" }}>
                  {ag.strategy} · Preview
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <InkSparkline
                  values={AGENT_SPARKS[ag.id] ?? [100, 102, 105, 104, 108, 111]}
                  positive={ag.pnl30dPct >= 0}
                />
                <div className="text-right">
                  <div className="font-display text-lg text-emerald-600">
                    +{ag.pnl30dPct.toFixed(1)}%
                  </div>
                  <div className="text-[11px]" style={{ color: "var(--ink-faint)" }}>30d PnL</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Sovereign Vaults List */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between border-b pb-3" style={{ borderColor: "var(--border)" }}>
          <h2 className="font-display text-2xl" style={{ color: "var(--ink)" }}>
            Sovereign Vaults
          </h2>
          <span className="text-xs" style={{ color: "var(--ink-faint)" }}>Preview data · X Layer Mainnet</span>
        </div>

        <div className="divide-y" style={{ borderColor: "var(--border)" }}>
          {PREVIEW_VAULTS.map((vault) => {
            const pct = Math.round((vault.tvlUsd / vault.depositCapUsd) * 100);
            return (
              <div
                key={vault.id}
                className="flex flex-col justify-between gap-6 py-7 lg:flex-row lg:items-center"
                style={{ borderColor: "var(--border)" }}
              >
                <div className="max-w-xl">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-display text-2xl" style={{ color: "var(--ink)" }}>
                      {vault.name}
                    </h3>
                    <VerifiedSeal label="SLH-DSA sealed" />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                    {vault.description}
                  </p>
                  <div className="mt-2 text-xs" style={{ color: "var(--ink-faint)" }}>
                    Cold seal {vault.coldKeyFingerprint} · {vault.feeSummary}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-8 lg:flex-nowrap">
                  <div className="text-left lg:text-right">
                    <div className="font-display text-2xl tabular-nums" style={{ color: "var(--ink)" }}>
                      ${vault.tvlUsd.toLocaleString()}
                    </div>
                    <div className="text-xs" style={{ color: "var(--ink-faint)" }}>
                      {pct}% of ${vault.depositCapUsd.toLocaleString()} cap
                    </div>
                  </div>

                  <div className="text-left lg:text-right">
                    <div className="font-display text-2xl" style={{ color: "var(--vermilion)" }}>
                      {vault.apyEstimate}
                    </div>
                    <div className="text-xs" style={{ color: "var(--ink-faint)" }}>
                      1 {vault.shareToken} = {vault.exchangeRate} {vault.asset}
                    </div>
                  </div>

                  <Link
                    href={`/app/vaults/${vault.id}`}
                    className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-[6px] px-5 py-2.5 text-sm font-semibold transition-opacity hover:opacity-85"
                    style={{ background: "var(--ink)", color: "var(--bg-paper)" }}
                  >
                    Open Vault
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Activity Strip */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between border-b pb-3" style={{ borderColor: "var(--border)" }}>
          <h2 className="font-display text-2xl" style={{ color: "var(--ink)" }}>
            Recent Sealed Activity
          </h2>
          <Link href="/app/activity" className="text-sm font-medium hover:opacity-70" style={{ color: "var(--vermilion)" }}>
            Full ledger -&gt;
          </Link>
        </div>

        <div className="divide-y" style={{ borderColor: "var(--border)" }}>
          {PREVIEW_ACTIVITY.slice(0, 4).map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 py-4 text-sm">
              <div>
                <div className="font-semibold" style={{ color: "var(--ink)" }}>
                  {item.title}
                </div>
                <div className="text-xs mt-0.5" style={{ color: "var(--ink-muted)" }}>
                  {item.detail} · {item.timestamp}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <VerifiedSeal label={item.precompile} />
                <span className="font-semibold tabular-nums" style={{ color: "var(--ink)" }}>
                  {item.amount}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
