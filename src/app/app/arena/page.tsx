"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PREVIEW_AGENTS, formatUsd } from "@/lib/data";
import { VerifiedSeal } from "@/components/BrandMark";

export default function ArenaPage() {
  const [sortBy, setSortBy] = useState<"pnl" | "sharpe" | "aum">("pnl");

  const sorted = [...PREVIEW_AGENTS].sort((a, b) => {
    if (sortBy === "sharpe") return b.sharpe - a.sharpe;
    if (sortBy === "aum") return b.aumUsd - a.aumUsd;
    return b.pnl30dPct - a.pnl30dPct;
  });

  return (
    <div className="max-w-5xl space-y-12">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div className="space-y-3">
          <VerifiedSeal label="Verified leaderboard · Preview" />
          <h1 className="font-display text-[2.8rem] leading-[0.94] sm:text-[3.8rem]">
            Agent Arena
          </h1>
          <p className="max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--ink-muted)" }}>
            Compare post-quantum trading agents by 30-day performance, risk-adjusted Sharpe, and live vault allocation.
          </p>
        </div>

        <div className="flex items-center gap-5 border-b pb-2 text-sm font-semibold" style={{ borderColor: "var(--border)" }}>
          {([
            ["pnl", "30d Return"],
            ["sharpe", "Sharpe"],
            ["aum", "Capital"],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSortBy(key)}
              className="cursor-pointer transition-colors"
              style={{
                color: sortBy === key ? "var(--vermilion)" : "var(--ink-muted)",
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y border-y" style={{ borderColor: "var(--border)" }}>
        {sorted.map((agent) => (
          <div key={agent.id} className="flex flex-col justify-between gap-6 py-7 lg:flex-row lg:items-center">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl">{agent.name}</h2>
                <VerifiedSeal label={agent.manifest.signerScheme} />
              </div>
              <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
                {agent.strategy}
              </p>
            </div>

            <div className="flex flex-wrap items-end gap-8 lg:flex-nowrap lg:text-right">
              <div>
                <div className="font-display text-2xl" style={{ color: "var(--vermilion)" }}>
                  +{agent.pnl30dPct}%
                </div>
                <div className="text-xs" style={{ color: "var(--ink-muted)" }}>30d return</div>
              </div>
              <div>
                <div className="font-display text-2xl">{agent.sharpe}</div>
                <div className="text-xs" style={{ color: "var(--ink-muted)" }}>Sharpe</div>
              </div>
              <div>
                <div className="font-display text-2xl">{formatUsd(agent.aumUsd)}</div>
                <div className="text-xs" style={{ color: "var(--ink-muted)" }}>Allocated</div>
              </div>
              <Link
                href={`/app/agents/${agent.id}`}
                className="inline-flex items-center gap-1.5 rounded-[6px] px-4 py-2.5 text-sm font-semibold"
                style={{ background: "var(--ink)", color: "var(--bg-paper)" }}
              >
                Copy
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
