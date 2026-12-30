"use client";

import React, { useState } from "react";
import { Check, Flame, ShieldCheck } from "lucide-react";
import { PREVIEW_PROPOSALS, formatUsd } from "@/lib/data";

export default function PulsePage() {
  const [votedIds, setVotedIds] = useState<Record<string, string>>({});

  const handleVote = (id: string) => {
    const mockSig = `mldsa65:0x${Math.random().toString(16).slice(2, 10)}...${Math.random()
      .toString(16)
      .slice(2, 6)}`;
    setVotedIds((prev) => ({ ...prev, [id]: mockSig }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-ui text-2xl font-semibold tracking-tight">
            QI Pulse Buybacks
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--ink-muted)" }}>
            Agent execution fees flow into the Pulse pool. Holders sign gasless ML-DSA-65 intents to trigger buybacks and policy updates.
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
          Preview Governance
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="placard rounded-xl p-5">
          <div className="text-xs font-code uppercase" style={{ color: "var(--ink-muted)" }}>
            Preview Buyback Pool
          </div>
          <div className="mt-2 font-ui text-2xl font-semibold" style={{ color: "var(--gold)" }}>
            $30,550
          </div>
          <div className="mt-1 text-xs" style={{ color: "var(--ink-faint)" }}>
            Funded by 0.3% execution &amp; 10% perf fees
          </div>
        </div>

        <div className="placard rounded-xl p-5">
          <div className="text-xs font-code uppercase" style={{ color: "var(--ink-muted)" }}>
            Intent Signature Scheme
          </div>
          <div className="mt-2 font-ui text-2xl font-semibold" style={{ color: "var(--jade)" }}>
            ML-DSA-65
          </div>
          <div className="mt-1 text-xs font-code" style={{ color: "var(--ink-faint)" }}>
            Gasless relayer to 0x786c...0100
          </div>
        </div>

        <div className="placard rounded-xl p-5">
          <div className="text-xs font-code uppercase" style={{ color: "var(--ink-muted)" }}>
            Active Proposals
          </div>
          <div className="mt-2 font-ui text-2xl font-semibold">2 Open</div>
          <div className="mt-1 text-xs" style={{ color: "var(--ink-faint)" }}>
            1 completed preview epoch
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {PREVIEW_PROPOSALS.map((prop) => {
          const votedSig = votedIds[prop.id];
          const votes = prop.votesFor + (votedSig ? 1 : 0);
          const pct = Math.min(100, Math.round((votes / prop.quorumTarget) * 100));
          const isOpen = prop.status.startsWith("Voting Open");

          return (
            <div key={prop.id} className="placard rounded-xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <Flame className="h-4 w-4" style={{ color: "var(--gold)" }} />
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-code"
                      style={{
                        background: isOpen ? "var(--jade-soft)" : "var(--gold-soft)",
                        color: isOpen ? "var(--jade)" : "var(--gold)",
                      }}
                    >
                      {prop.status}
                    </span>
                    <span className="text-xs font-code" style={{ color: "var(--ink-faint)" }}>
                      {prop.endsIn}
                    </span>
                  </div>
                  <h2 className="font-ui text-lg font-semibold">{prop.title}</h2>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                    {prop.summary}
                  </p>
                </div>

                {prop.buybackAmountUsd > 0 && (
                  <div className="text-right shrink-0">
                    <div className="text-[11px] font-code uppercase" style={{ color: "var(--ink-muted)" }}>
                      Buyback Allocation
                    </div>
                    <div className="font-ui text-xl font-semibold" style={{ color: "var(--gold)" }}>
                      {formatUsd(prop.buybackAmountUsd)}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-code" style={{ color: "var(--ink-muted)" }}>
                  <span>Quorum Progress</span>
                  <span>
                    {votes} / {prop.quorumTarget} intents ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full" style={{ background: "var(--border)" }}>
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, background: "var(--jade)" }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-code" style={{ color: "var(--ink-faint)" }}>
                  <ShieldCheck className="h-3.5 w-3.5" style={{ color: "var(--jade)" }} />
                  Verified via {prop.scheme}
                </span>

                {isOpen && (
                  votedSig ? (
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-code"
                      style={{ background: "var(--jade-soft)", color: "var(--jade)" }}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Preview Signed ({votedSig})
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleVote(prop.id)}
                      className="rounded-full px-4 py-2 text-xs font-medium uppercase tracking-wider cursor-pointer"
                      style={{ background: "var(--ink)", color: "var(--bg)" }}
                    >
                      Sign ML-DSA-65 Intent (Preview)
                    </button>
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
