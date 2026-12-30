"use client";

import React, { useState } from "react";
import { PREVIEW_PROPOSALS, formatUsd } from "@/lib/data";
import { VerifiedSeal } from "@/components/BrandMark";

export default function PulsePage() {
  const [votedIds, setVotedIds] = useState<string[]>([]);

  const totalBuybacks = PREVIEW_PROPOSALS.reduce((s, p) => s + p.buybackAmountUsd, 0);

  return (
    <div className="max-w-5xl space-y-12">
      <div className="space-y-3">
        <VerifiedSeal label="Community buybacks · Preview" />
        <h1 className="font-display text-[2.8rem] leading-[0.94] sm:text-[3.8rem]">
          QI Pulse
        </h1>
        <p className="max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--ink-muted)" }}>
          Execution and performance fees accumulate in the Pulse treasury. Holders sign ML-DSA-65 buyback intents to direct protocol profits.
        </p>
      </div>

      <div
        className="grid grid-cols-1 gap-8 border-y py-8 sm:grid-cols-3"
        style={{ borderColor: "var(--border)" }}
      >
        <div>
          <div className="font-display text-[2.6rem] leading-none">
            {formatUsd(totalBuybacks)}
          </div>
          <div className="mt-2 text-sm" style={{ color: "var(--ink-muted)" }}>
            Proposed buyback volume (preview)
          </div>
        </div>
        <div>
          <div className="font-display text-[2.6rem] leading-none" style={{ color: "var(--vermilion)" }}>
            0.3%
          </div>
          <div className="mt-2 text-sm" style={{ color: "var(--ink-muted)" }}>
            Execution fee routed to Pulse
          </div>
        </div>
        <div>
          <div className="font-display text-[2.6rem] leading-none">10%</div>
          <div className="mt-2 text-sm" style={{ color: "var(--ink-muted)" }}>
            Realized copy-trade performance fee
          </div>
        </div>
      </div>

      <div className="divide-y border-b" style={{ borderColor: "var(--border)" }}>
        {PREVIEW_PROPOSALS.map((prop) => {
          const voted = votedIds.includes(prop.id);
          const votes = prop.votesFor + (voted ? 1 : 0);
          const pct = Math.min(100, Math.round((votes / prop.quorumTarget) * 100));

          return (
            <div key={prop.id} className="py-8 first:pt-2 space-y-5">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                <div className="max-w-2xl space-y-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-display text-2xl">{prop.title}</h2>
                    <VerifiedSeal label={prop.scheme} />
                  </div>
                  <p className="text-[15px] leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                    {prop.summary}
                  </p>
                </div>

                <div className="text-left lg:text-right">
                  <div className="font-display text-2xl" style={{ color: "var(--vermilion)" }}>
                    {formatUsd(prop.buybackAmountUsd)}
                  </div>
                  <div className="text-xs mt-1" style={{ color: "var(--ink-muted)" }}>
                    {prop.targetToken} · {prop.endsIn}
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex-1 max-w-md space-y-1.5">
                  <div className="flex justify-between text-xs" style={{ color: "var(--ink-muted)" }}>
                    <span>{votes.toLocaleString()} / {prop.quorumTarget.toLocaleString()} votes</span>
                    <span>{pct}% quorum</span>
                  </div>
                  <div className="h-1.5 w-full" style={{ background: "var(--border)" }}>
                    <div
                      className="h-full transition-all"
                      style={{ width: `${pct}%`, background: "var(--vermilion)" }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setVotedIds((prev) =>
                      prev.includes(prop.id) ? prev : [...prev, prop.id]
                    )
                  }
                  disabled={voted}
                  className="rounded-[6px] px-5 py-2.5 text-sm font-semibold transition-opacity cursor-pointer disabled:opacity-55"
                  style={{
                    background: voted ? "var(--border-strong)" : "var(--vermilion)",
                    color: voted ? "var(--ink)" : "#faf5ea",
                  }}
                >
                  {voted ? "Intent Signed (Preview)" : "Sign Buyback Intent (Preview)"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
