"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Bot, ShieldCheck } from "lucide-react";
import { PREVIEW_AGENTS, formatUsd } from "@/lib/data";

export default function AgentsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-ui text-2xl font-semibold tracking-tight">
            Zero-Trust AI Agents
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--ink-muted)" }}>
            Autonomous traders operating strictly inside ML-DSA-65 signed Policy Manifests. They never hold custody of your funds.
          </p>
        </div>
        <span
          className="rounded-full border px-3 py-1 text-xs font-code"
          style={{
            borderColor: "var(--border-gold)",
            background: "var(--gold-soft)",
            color: "var(--gold)",
          }}
        >
          Sample Preview Data
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PREVIEW_AGENTS.map((agent) => (
          <Link
            key={agent.id}
            href={`/app/agents/${agent.id}`}
            className="placard group flex flex-col justify-between rounded-xl p-5 space-y-5 transition-all hover:border-[var(--jade)]"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-lg"
                  style={{ background: "var(--jade-soft)", color: "var(--jade)" }}
                >
                  <Bot className="h-4 w-4" />
                </span>
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-code"
                  style={{ background: "var(--gold-soft)", color: "var(--gold)" }}
                >
                  <ShieldCheck className="h-3 w-3" />
                  ML-DSA-65 · {agent.status}
                </span>
              </div>

              <div>
                <h2 className="font-ui text-lg font-semibold">{agent.name}</h2>
                <div className="text-[11px] font-code" style={{ color: "var(--ink-faint)" }}>
                  {agent.codename} · Policy {agent.manifest.policyId}
                </div>
              </div>

              <p className="text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                {agent.strategy}
              </p>
            </div>

            <div className="space-y-3 border-t pt-4" style={{ borderColor: "var(--border)" }}>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <div className="text-[10px] font-code uppercase" style={{ color: "var(--ink-faint)" }}>
                    30d PnL
                  </div>
                  <div className="font-code font-semibold" style={{ color: "var(--jade)" }}>
                    +{agent.pnl30dPct}%
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-code uppercase" style={{ color: "var(--ink-faint)" }}>
                    Max Cap
                  </div>
                  <div className="font-code font-semibold">
                    {formatUsd(agent.manifest.maxTradeUsd)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-code uppercase" style={{ color: "var(--ink-faint)" }}>
                    Daily Loss
                  </div>
                  <div className="font-code font-semibold">
                    {agent.manifest.dailyLossLimitPct}%
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-medium" style={{ color: "var(--ink)" }}>
                <span>Inspect Policy Manifest</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
