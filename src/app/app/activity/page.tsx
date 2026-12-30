"use client";

import React, { useState } from "react";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { PREVIEW_ACTIVITY, type ActivityItem } from "@/lib/data";

const FILTERS: Array<"All" | ActivityItem["category"]> = [
  "All",
  "Vault",
  "Policy",
  "Trade",
  "Pulse",
];

export default function ActivityPage() {
  const [filter, setFilter] = useState<"All" | ActivityItem["category"]>("All");

  const items =
    filter === "All"
      ? PREVIEW_ACTIVITY
      : PREVIEW_ACTIVITY.filter((item) => item.category === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-ui text-2xl font-semibold tracking-tight">
            Protocol Activity
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--ink-muted)" }}>
            Post-quantum verified operations linking directly to X Layer mainnet precompiles on OKLink.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className="rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer"
                style={{
                  borderColor: active ? "var(--gold)" : "var(--border)",
                  background: active ? "var(--gold-soft)" : "transparent",
                  color: active ? "var(--ink)" : "var(--ink-muted)",
                }}
              >
                {f}
              </button>
            );
          })}
        </div>
      </div>

      <div className="placard rounded-xl divide-y" style={{ borderColor: "var(--border)" }}>
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded px-2 py-0.5 text-[11px] font-code"
                  style={{
                    background:
                      item.precompile === "ML-DSA-65"
                        ? "var(--jade-soft)"
                        : "var(--gold-soft)",
                    color:
                      item.precompile === "ML-DSA-65"
                        ? "var(--jade)"
                        : "var(--gold)",
                  }}
                >
                  {item.precompile}
                </span>
                <span className="text-xs font-code" style={{ color: "var(--ink-faint)" }}>
                  {item.category} · {item.timestamp}
                </span>
                <span
                  className="rounded-full border px-2 py-0.5 text-[10px] font-code"
                  style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
                >
                  {item.status}
                </span>
              </div>
              <div className="text-sm font-medium">{item.title}</div>
              <div className="text-xs" style={{ color: "var(--ink-muted)" }}>
                {item.detail}
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <span className="font-code text-xs font-semibold">{item.amount}</span>
              <a
                href={item.explorerUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-code transition-colors hover:border-[var(--gold)]"
                style={{ borderColor: "var(--border)", color: "var(--ink)" }}
              >
                <ShieldCheck className="h-3.5 w-3.5" style={{ color: "var(--jade)" }} />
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
