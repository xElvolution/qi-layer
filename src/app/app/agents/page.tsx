"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PREVIEW_AGENTS, formatUsd } from "@/lib/data";
import { VerifiedSeal } from "@/components/BrandMark";

export default function AgentsPage() {
  return (
    <div className="max-w-5xl space-y-12">
      <div className="space-y-3">
        <VerifiedSeal label="ML-DSA-65 signed policies · Preview" />
        <h1 className="font-display text-[2.8rem] leading-[0.94] sm:text-[3.8rem]">
          Trading Agents
        </h1>
        <p className="max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--ink-muted)" }}>
          Every agent operates under an explicit post-quantum policy manifest verified on X Layer. Agents trade within signed caps and never hold custody.
        </p>
      </div>

      <div className="divide-y border-y" style={{ borderColor: "var(--border)" }}>
        {PREVIEW_AGENTS.map((agent) => (
          <div key={agent.id} className="py-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-xl space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-display text-[1.75rem] leading-tight">
                    {agent.name}
                  </h2>
                  <VerifiedSeal label={agent.manifest.signerScheme} />
                </div>
                <p className="text-[15px] leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                  {agent.strategy}
                </p>
                <div className="text-xs" style={{ color: "var(--ink-faint)" }}>
                  Max trade {formatUsd(agent.manifest.maxTradeUsd)} · Daily loss cap {agent.manifest.dailyLossLimitPct}% · {agent.copiers} copiers
                </div>
              </div>

              <div className="flex flex-wrap items-end gap-8 lg:flex-nowrap lg:text-right">
                <div>
                  <div className="font-display text-2xl leading-none" style={{ color: "var(--vermilion)" }}>
                    +{agent.pnl30dPct}%
                  </div>
                  <div className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>30d return</div>
                </div>
                <div>
                  <div className="font-display text-2xl leading-none">{agent.winRatePct}%</div>
                  <div className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>Win rate</div>
                </div>
                <Link
                  href={`/app/agents/${agent.id}`}
                  className="inline-flex items-center gap-1.5 rounded-[6px] px-5 py-2.5 text-sm font-semibold transition-opacity hover:opacity-85"
                  style={{ background: "var(--ink)", color: "var(--bg-paper)" }}
                >
                  Inspect Policy
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
