"use client";

import React, { use } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, ShieldCheck } from "lucide-react";
import { PRECOMPILES } from "@/lib/chain";
import { PREVIEW_AGENTS, formatUsd } from "@/lib/data";

export default function AgentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const agent = PREVIEW_AGENTS.find((a) => a.id === id) ?? PREVIEW_AGENTS[0];
  const m = agent.manifest;

  return (
    <div className="space-y-6">
      <Link
        href="/app/agents"
        className="inline-flex items-center gap-1.5 text-xs font-medium opacity-75 hover:opacity-100"
        style={{ color: "var(--ink-muted)" }}
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Agents
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="font-ui text-2xl font-semibold">{agent.name}</h1>
            <span
              className="rounded-full px-2.5 py-0.5 text-xs font-code"
              style={{ background: "var(--jade-soft)", color: "var(--jade)" }}
            >
              {agent.codename}
            </span>
          </div>
          <p className="text-sm max-w-2xl" style={{ color: "var(--ink-muted)" }}>
            {agent.strategy}
          </p>
        </div>

        <Link
          href="/app/arena"
          className="rounded-full px-4 py-2 text-xs font-medium uppercase tracking-wider"
          style={{ background: "var(--ink)", color: "var(--bg)" }}
        >
          Open in Arena
        </Link>
      </div>

      {/* Policy Manifest */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 placard-gold rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <ShieldCheck className="h-4 w-4" style={{ color: "var(--jade)" }} />
              ML-DSA-65 Signed Policy Manifest
            </div>
            <a
              href={PRECOMPILES.ML_DSA_65.explorerUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-code hover:underline"
              style={{ color: "var(--jade)" }}
            >
              0x786c...0100
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { k: "Max Single Trade", v: formatUsd(m.maxTradeUsd) },
              { k: "Daily Loss Limit", v: `${m.dailyLossLimitPct}%` },
              { k: "Profit Sweep", v: formatUsd(m.profitSweepThresholdUsd) },
              { k: "Signer Scheme", v: m.signerScheme },
            ].map((item) => (
              <div
                key={item.k}
                className="rounded-lg border p-3"
                style={{ borderColor: "var(--border)", background: "var(--bg-elevated)" }}
              >
                <div className="text-[10px] font-code uppercase" style={{ color: "var(--ink-faint)" }}>
                  {item.k}
                </div>
                <div className="mt-1 font-code text-sm font-semibold">{item.v}</div>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-code uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              Allowed X Layer Routers
            </div>
            <div className="flex flex-wrap gap-2">
              {m.allowedRouters.map((router) => (
                <span
                  key={router}
                  className="rounded-md border px-2.5 py-1 font-code text-[11px]"
                  style={{ borderColor: "var(--border)", background: "var(--bg-elevated)" }}
                >
                  {router}
                </span>
              ))}
            </div>
          </div>

          <pre
            className="overflow-x-auto rounded-lg border p-3.5 font-code text-[11px] leading-relaxed"
            style={{
              borderColor: "var(--border)",
              background: "var(--bg-elevated)",
              color: "var(--ink-muted)",
            }}
          >
{JSON.stringify(
  {
    policyId: m.policyId,
    precompile: PRECOMPILES.ML_DSA_65.address,
    publicKeyHash: m.publicKeyHash,
    maxTradeUsd: m.maxTradeUsd,
    dailyLossLimitPct: m.dailyLossLimitPct,
    profitSweepThresholdUsd: m.profitSweepThresholdUsd,
    expiresAt: m.expiresAt,
  },
  null,
  2
)}
          </pre>
        </div>

        {/* Performance metrics */}
        <div className="lg:col-span-5 placard rounded-xl p-6 space-y-4">
          <div className="text-sm font-semibold">Preview Performance Summary</div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { k: "30d Return (Preview)", v: `+${agent.pnl30dPct}%`, accent: "var(--jade)" },
              { k: "Sharpe Ratio", v: agent.sharpe.toFixed(2), accent: "var(--ink)" },
              { k: "Max Drawdown", v: `-${agent.maxDrawdownPct}%`, accent: "var(--crimson)" },
              { k: "Win Rate", v: `${agent.winRatePct}%`, accent: "var(--gold)" },
            ].map((stat) => (
              <div
                key={stat.k}
                className="rounded-lg border p-3.5"
                style={{ borderColor: "var(--border)", background: "var(--bg-elevated)" }}
              >
                <div className="text-[11px] font-code" style={{ color: "var(--ink-muted)" }}>
                  {stat.k}
                </div>
                <div className="mt-1 font-ui text-xl font-semibold" style={{ color: stat.accent }}>
                  {stat.v}
                </div>
              </div>
            ))}
          </div>

          <div className="text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
            Metrics above are sample preview fixtures designed to illustrate policy enforcement before mainnet agent runners begin live execution.
          </div>
        </div>
      </div>

      {/* Recent Trades Table */}
      <div className="placard rounded-xl overflow-hidden">
        <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: "var(--border)" }}>
          <span className="text-sm font-semibold">Recent Trades (Preview)</span>
          <span className="text-xs font-code" style={{ color: "var(--ink-muted)" }}>
            Every swap verified via ML-DSA-65
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b font-code uppercase" style={{ borderColor: "var(--border)", color: "var(--ink-faint)" }}>
                <th className="px-5 py-3">Time</th>
                <th className="px-5 py-3">Pair</th>
                <th className="px-5 py-3">Side</th>
                <th className="px-5 py-3">Size</th>
                <th className="px-5 py-3">Router</th>
                <th className="px-5 py-3 text-right">Realized PnL</th>
              </tr>
            </thead>
            <tbody>
              {agent.recentTrades.map((tr) => (
                <tr key={tr.id} className="border-b last:border-b-0" style={{ borderColor: "var(--border)" }}>
                  <td className="px-5 py-3.5 font-code" style={{ color: "var(--ink-muted)" }}>{tr.timestamp}</td>
                  <td className="px-5 py-3.5 font-medium">{tr.pair}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className="rounded px-2 py-0.5 font-code text-[11px]"
                      style={{
                        background: tr.side === "Buy" ? "var(--jade-soft)" : "var(--gold-soft)",
                        color: tr.side === "Buy" ? "var(--jade)" : "var(--gold)",
                      }}
                    >
                      {tr.side}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-code">{formatUsd(tr.sizeUsd)}</td>
                  <td className="px-5 py-3.5" style={{ color: "var(--ink-muted)" }}>{tr.router}</td>
                  <td
                    className="px-5 py-3.5 text-right font-code font-semibold"
                    style={{ color: tr.pnlUsd >= 0 ? "var(--jade)" : "var(--crimson)" }}
                  >
                    {tr.pnlUsd >= 0 ? "+" : ""}
                    {formatUsd(tr.pnlUsd)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
