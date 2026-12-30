"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Copy, Trophy } from "lucide-react";
import { PREVIEW_AGENTS } from "@/lib/data";
import { VerifiedSeal } from "@/components/BrandMark";
import { InkSparkline } from "@/components/app/InkCharts";

const SPARKS: number[][] = [
  [100, 104, 103, 109, 114, 118, 124],
  [100, 102, 105, 106, 109, 113, 116],
  [100, 101, 104, 103, 107, 110, 112],
  [100, 102, 101, 105, 106, 108, 109],
];

export default function ArenaLeaderboardPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const ranked = [...PREVIEW_AGENTS].sort((a, b) => b.pnl30dPct - a.pnl30dPct);

  const handleCopy = (id: string) => {
    setCopiedId(id);
    setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2400);
  };

  return (
    <div className="space-y-10">
      <div>
        <VerifiedSeal label="Preview leaderboard · ML-DSA-65 verified strategies" />
        <h1 className="font-display mt-3 text-4xl sm:text-5xl tracking-[-0.04em]" style={{ color: "var(--ink)" }}>
          The Arena
        </h1>
        <p className="mt-2 max-w-xl text-base leading-relaxed" style={{ color: "var(--ink-muted)" }}>
          Compare autonomous agent performance by risk-adjusted return and copy any signed rule scroll to your own vault in one click.
        </p>
      </div>

      <div className="divide-y" style={{ borderColor: "var(--border)" }}>
        {ranked.map((agent, idx) => {
          const copied = copiedId === agent.id;
          return (
            <div
              key={agent.id}
              className="flex flex-col justify-between gap-6 py-6 lg:flex-row lg:items-center"
              style={{ borderColor: "var(--border)" }}
            >
              <div className="flex items-start gap-4 max-w-md">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] border font-display text-lg"
                  style={{
                    borderColor: idx === 0 ? "var(--vermilion)" : "var(--border-strong)",
                    color: idx === 0 ? "var(--vermilion)" : "var(--ink)",
                  }}
                >
                  {idx === 0 ? <Trophy className="h-4 w-4" /> : idx + 1}
                </div>
                <div>
                  <Link
                    href={`/app/agents/${agent.id}`}
                    className="font-display text-xl hover:opacity-75"
                    style={{ color: "var(--ink)" }}
                  >
                    {agent.name}
                  </Link>
                  <div className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
                    Sharpe {agent.sharpe.toFixed(2)} · Win {agent.winRatePct}% · Max DD {agent.maxDrawdownPct}%
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-7 lg:flex-nowrap">
                <InkSparkline values={SPARKS[idx % SPARKS.length]} positive={agent.pnl30dPct >= 0} />

                <div className="text-left lg:text-right min-w-[82px]">
                  <div className="font-display text-2xl text-emerald-600">
                    +{agent.pnl30dPct.toFixed(1)}%
                  </div>
                  <div className="text-xs" style={{ color: "var(--ink-faint)" }}>
                    {agent.copiers} copiers
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(agent.id)}
                  className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-[6px] px-4 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 cursor-pointer"
                  style={{
                    background: copied ? "#15803d" : "var(--ink)",
                    color: "#faf5ea",
                  }}
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Policy Copied" : "Copy Strategy"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
