"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Trophy, X } from "lucide-react";
import { PREVIEW_AGENTS, formatUsd, type AgentItem } from "@/lib/data";

export default function ArenaPage() {
  const [selected, setSelected] = useState<AgentItem | null>(null);
  const [allocation, setAllocation] = useState("2500");
  const [confirmed, setConfirmed] = useState(false);

  const ranked = [...PREVIEW_AGENTS].sort((a, b) => b.pnl30dPct - a.pnl30dPct);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-ui text-2xl font-semibold tracking-tight">
            Copy-Trade Arena
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--ink-muted)" }}>
            Transparent profit and loss rankings for post-quantum guarded AI agents. Allocate capital without giving up custody.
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
          Sample Preview Leaderboard
        </span>
      </div>

      <div className="placard rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr
                className="border-b font-code text-[11px] uppercase tracking-wider"
                style={{ borderColor: "var(--border)", color: "var(--ink-faint)" }}
              >
                <th className="px-5 py-3.5">Agent</th>
                <th className="px-5 py-3.5">30d PnL</th>
                <th className="px-5 py-3.5">Sharpe</th>
                <th className="px-5 py-3.5">Max Drawdown</th>
                <th className="px-5 py-3.5">Preview AUM</th>
                <th className="px-5 py-3.5">Policy Guardrail</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((agent, idx) => (
                <tr
                  key={agent.id}
                  className="border-b last:border-b-0 transition-colors hover:bg-[var(--bg-subtle)]"
                  style={{ borderColor: "var(--border)" }}
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-code"
                        style={{
                          background: idx === 0 ? "var(--gold-soft)" : "var(--bg-elevated)",
                          color: idx === 0 ? "var(--gold)" : "var(--ink-muted)",
                        }}
                      >
                        {idx === 0 ? <Trophy className="h-3.5 w-3.5" /> : `#${idx + 1}`}
                      </span>
                      <div>
                        <Link
                          href={`/app/agents/${agent.id}`}
                          className="font-semibold hover:underline"
                        >
                          {agent.name}
                        </Link>
                        <div className="text-xs font-code" style={{ color: "var(--ink-faint)" }}>
                          {agent.copiers} preview copiers
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 font-code font-semibold" style={{ color: "var(--jade)" }}>
                    +{agent.pnl30dPct}%
                  </td>
                  <td className="px-5 py-4 font-code">{agent.sharpe.toFixed(2)}</td>
                  <td className="px-5 py-4 font-code" style={{ color: "var(--crimson)" }}>
                    -{agent.maxDrawdownPct}%
                  </td>
                  <td className="px-5 py-4 font-code">{formatUsd(agent.aumUsd)}</td>
                  <td className="px-5 py-4">
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-code"
                      style={{ background: "var(--jade-soft)", color: "var(--jade)" }}
                    >
                      <ShieldCheck className="h-3 w-3" />
                      {agent.manifest.dailyLossLimitPct}% daily cap
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(agent);
                        setConfirmed(false);
                      }}
                      className="rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer"
                      style={{ background: "var(--ink)", color: "var(--bg)" }}
                    >
                      Copy Trade
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Copy-Trade Preview Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/55 backdrop-blur-xs">
          <div
            className="h-full w-full max-w-md overflow-y-auto border-l p-6 space-y-6"
            style={{
              borderColor: "var(--border)",
              background: "var(--bg-card)",
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-code uppercase" style={{ color: "var(--gold)" }}>
                  Copy-Trade Preview
                </div>
                <h2 className="font-ui text-xl font-semibold">{selected.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close drawer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border cursor-pointer"
                style={{ borderColor: "var(--border)" }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-code uppercase" style={{ color: "var(--ink-muted)" }}>
                Allocation Amount (USDC)
              </label>
              <input
                type="number"
                value={allocation}
                onChange={(e) => setAllocation(e.target.value)}
                className="w-full rounded-lg border px-4 py-3 font-code text-base focus:outline-none"
                style={{
                  borderColor: "var(--border)",
                  background: "var(--bg-elevated)",
                  color: "var(--ink)",
                }}
              />
            </div>

            <div
              className="rounded-lg border p-4 space-y-2 text-xs font-code"
              style={{ borderColor: "var(--border)", background: "var(--bg-elevated)" }}
            >
              <div className="flex justify-between">
                <span style={{ color: "var(--ink-muted)" }}>Max Single Trade</span>
                <span>{formatUsd(selected.manifest.maxTradeUsd)}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--ink-muted)" }}>Daily Loss Guardrail</span>
                <span>{selected.manifest.dailyLossLimitPct}%</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--ink-muted)" }}>Execution Fee</span>
                <span>0.3% per swap</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--ink-muted)" }}>Performance Fee</span>
                <span>10% on realized profits</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setConfirmed(true)}
              className="w-full rounded-full py-3 text-xs font-medium uppercase tracking-wider cursor-pointer"
              style={{ background: "var(--jade)", color: "#05140e" }}
            >
              Simulate Copy Allocation (Preview)
            </button>

            {confirmed && (
              <div
                className="rounded-lg border p-3.5 text-xs leading-relaxed"
                style={{
                  borderColor: "var(--border-gold)",
                  background: "var(--gold-soft)",
                }}
              >
                Preview saved for {formatUsd(Number(allocation) || 0)} following {selected.name}. Live vault delegation opens once X Layer mainnet contracts deploy.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
