"use client";

import React, { useState } from "react";
import { ExternalLink } from "lucide-react";
import { PREVIEW_ACTIVITY } from "@/lib/data";
import { VerifiedSeal } from "@/components/BrandMark";

const CATEGORIES = ["All", "Vault", "Policy", "Trade", "Pulse"] as const;

export default function ActivityPage() {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>("All");
  const rows =
    filter === "All"
      ? PREVIEW_ACTIVITY
      : PREVIEW_ACTIVITY.filter((a) => a.category === filter);

  return (
    <div className="max-w-5xl space-y-12">
      <div className="space-y-3">
        <VerifiedSeal label="On-chain verification log · Preview" />
        <h1 className="font-display text-[2.8rem] leading-[0.94] sm:text-[3.8rem]">
          Activity
        </h1>
        <p className="max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--ink-muted)" }}>
          Every vault deposit, policy update, agent execution, and Pulse buyback intent carries a post-quantum signature verified on X Layer.
        </p>
      </div>

      <div className="flex flex-wrap gap-6 border-b pb-3 text-sm font-semibold" style={{ borderColor: "var(--border)" }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className="cursor-pointer transition-colors"
            style={{
              color: filter === cat ? "var(--vermilion)" : "var(--ink-muted)",
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="divide-y border-b" style={{ borderColor: "var(--border)" }}>
        {rows.map((item) => (
          <div key={item.id} className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-semibold text-base">{item.title}</span>
                <VerifiedSeal label={item.precompile} />
              </div>
              <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
                {item.detail}
              </p>
            </div>
            <div className="flex items-center gap-5 sm:text-right">
              <div>
                <div className="font-semibold text-sm">{item.amount}</div>
                <div className="text-xs" style={{ color: "var(--ink-faint)" }}>
                  {item.timestamp}
                </div>
              </div>
              <a
                href={item.explorerUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-4"
                style={{ color: "var(--ink-muted)" }}
              >
                OKLink
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
