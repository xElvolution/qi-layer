"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PREVIEW_AGENTS, formatUsd } from "@/lib/data";
import { VerifiedSeal } from "@/components/BrandMark";

export default function AgentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const agent = PREVIEW_AGENTS.find((a) => a.id === id) ?? PREVIEW_AGENTS[0];
  const [allocation, setAllocation] = useState("2500");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  return (
    <div className="max-w-5xl space-y-12">
      <div>
        <Link
          href="/app/agents"
          className="inline-flex items-center gap-1.5 text-sm font-medium"
          style={{ color: "var(--ink-muted)" }}
        >
          <ArrowLeft className="h-4 w-4" />
          All Agents
        </Link>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <h1 className="font-display text-[2.5rem] leading-[0.95] sm:text-[3.4rem]">
            {agent.name}
          </h1>
          <VerifiedSeal label={`${agent.manifest.signerScheme} verified`} />
        </div>
        <p className="mt-3 max-w-2xl text-base leading-relaxed" style={{ color: "var(--ink-muted)" }}>
          {agent.strategy}
        </p>
      </div>

      <div
        className="grid grid-cols-2 gap-6 border-y py-7 sm:grid-cols-4"
        style={{ borderColor: "var(--border)" }}
      >
        <div>
          <div className="font-display text-2xl sm:text-3xl" style={{ color: "var(--vermilion)" }}>
            +{agent.pnl30dPct}%
          </div>
          <div className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>30d return</div>
        </div>
        <div>
          <div className="font-display text-2xl sm:text-3xl">{agent.sharpe}</div>
          <div className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>Sharpe ratio</div>
        </div>
        <div>
          <div className="font-display text-2xl sm:text-3xl">{agent.maxDrawdownPct}%</div>
          <div className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>Max drawdown</div>
        </div>
        <div>
          <div className="font-display text-2xl sm:text-3xl">{formatUsd(agent.aumUsd)}</div>
          <div className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>Allocated capital</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Signed Policy Manifest */}
        <div className="lg:col-span-7 space-y-5">
          <h2 className="font-display text-2xl">Signed Policy Manifest</h2>
          <div className="divide-y border-y text-sm" style={{ borderColor: "var(--border)" }}>
            <div className="flex justify-between py-3.5">
              <span style={{ color: "var(--ink-muted)" }}>Signer scheme</span>
              <span className="font-semibold">{agent.manifest.signerScheme}</span>
            </div>
            <div className="flex justify-between py-3.5">
              <span style={{ color: "var(--ink-muted)" }}>Max single trade</span>
              <span className="font-semibold">{formatUsd(agent.manifest.maxTradeUsd)}</span>
            </div>
            <div className="flex justify-between py-3.5">
              <span style={{ color: "var(--ink-muted)" }}>Daily loss limit</span>
              <span className="font-semibold">{agent.manifest.dailyLossLimitPct}%</span>
            </div>
            <div className="flex justify-between py-3.5">
              <span style={{ color: "var(--ink-muted)" }}>Allowed routers</span>
              <span className="font-semibold text-right">{agent.manifest.allowedRouters.join(", ")}</span>
            </div>
            <div className="flex justify-between py-3.5">
              <span style={{ color: "var(--ink-muted)" }}>Profit sweep threshold</span>
              <span className="font-semibold">{formatUsd(agent.manifest.profitSweepThresholdUsd)}</span>
            </div>
          </div>

          <div className="pt-4 space-y-4">
            <h3 className="font-display text-xl">Recent verified executions</h3>
            <div className="divide-y border-y text-sm" style={{ borderColor: "var(--border)" }}>
              {agent.recentTrades.map((t) => (
                <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                  <div>
                    <span className="font-semibold">{t.side} {t.pair}</span>
                    <span className="ml-2 text-xs" style={{ color: "var(--ink-faint)" }}>
                      {t.router} · {t.timestamp}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span>{formatUsd(t.sizeUsd)}</span>
                    <span style={{ color: t.pnlUsd >= 0 ? "var(--jade)" : "var(--vermilion)" }}>
                      {t.pnlUsd >= 0 ? "+" : ""}{formatUsd(t.pnlUsd)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Copy allocation */}
        <div
          className="lg:col-span-5 lg:border-l lg:pl-10 space-y-5"
          style={{ borderColor: "var(--border)" }}
        >
          <h2 className="font-display text-2xl">Allocate from Vault</h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
            Set how much of your vault balance this agent may trade under its signed rules. You can revoke permission anytime.
          </p>
          <input
            type="number"
            min="0"
            value={allocation}
            onChange={(e) => setAllocation(e.target.value)}
            className="w-full border-b bg-transparent py-3 font-display text-3xl focus:outline-none"
            style={{ borderColor: "var(--border-strong)", color: "var(--ink)" }}
          />
          <button
            type="button"
            onClick={() =>
              setStatusMsg(
                `Preview authorization signed: ${formatUsd(Number(allocation) || 0)} allocated to ${agent.name} under ML-DSA-65 policy.`
              )
            }
            className="w-full rounded-[6px] py-3.5 text-base font-semibold text-[#faf5ea] cursor-pointer"
            style={{ background: "var(--vermilion)" }}
          >
            Authorize Agent (Preview)
          </button>
          {statusMsg && (
            <p className="border-l-2 pl-4 text-sm" style={{ borderColor: "var(--vermilion)" }}>
              {statusMsg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
