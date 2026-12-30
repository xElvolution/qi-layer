"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Lock, ShieldCheck, Snowflake } from "lucide-react";
import { PREVIEW_VAULTS, formatUsd } from "@/lib/data";

export default function VaultsPage() {
  const totalTvl = PREVIEW_VAULTS.reduce((sum, v) => sum + v.tvlUsd, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-ui text-2xl font-semibold tracking-tight">
            Sovereign Vaults
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--ink-muted)" }}>
            Deposit assets for liquid qShares while keeping principal locked behind SLH-DSA cold authority.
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

      {/* Calm summary strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="placard rounded-xl p-5">
          <div className="text-xs font-code uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
            Preview Total Value Locked
          </div>
          <div className="mt-2 font-ui text-2xl font-semibold">{formatUsd(totalTvl)}</div>
          <div className="mt-1 text-xs" style={{ color: "var(--ink-faint)" }}>
            Across 3 sovereign vaults
          </div>
        </div>

        <div className="placard rounded-xl p-5">
          <div className="text-xs font-code uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
            Cold Authority Scheme
          </div>
          <div className="mt-2 font-ui text-2xl font-semibold" style={{ color: "var(--gold)" }}>
            SLH-DSA-128s
          </div>
          <div className="mt-1 text-xs font-code" style={{ color: "var(--ink-faint)" }}>
            Precompile 0x786c...0101
          </div>
        </div>

        <div className="placard rounded-xl p-5">
          <div className="text-xs font-code uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
            Quantum Freeze Status
          </div>
          <div className="mt-2 flex items-center gap-2 font-ui text-2xl font-semibold" style={{ color: "var(--jade)" }}>
            <ShieldCheck className="h-5 w-5" />
            All Active
          </div>
          <div className="mt-1 text-xs" style={{ color: "var(--ink-faint)" }}>
            Zero emergency freezes triggered
          </div>
        </div>
      </div>

      {/* Vault cards */}
      <div className="grid grid-cols-1 gap-4">
        {PREVIEW_VAULTS.map((vault) => {
          const capPct = Math.min(100, Math.round((vault.tvlUsd / vault.depositCapUsd) * 100));
          return (
            <Link
              key={vault.id}
              href={`/app/vaults/${vault.id}`}
              className="placard group block rounded-xl p-5 sm:p-6 transition-all hover:border-[var(--gold)]"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-lg"
                      style={{ background: "var(--gold-soft)", color: "var(--gold)" }}
                    >
                      <Lock className="h-4 w-4" />
                    </span>
                    <h2 className="font-ui text-lg font-semibold">{vault.name}</h2>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-code"
                      style={{ background: "var(--jade-soft)", color: "var(--jade)" }}
                    >
                      {vault.shareToken}
                    </span>
                    <span
                      className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-code"
                      style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
                    >
                      <Snowflake className="h-3 w-3" />
                      {vault.frozen ? "Frozen" : "Unfrozen"}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                    {vault.description}
                  </p>
                  <div className="text-xs font-code" style={{ color: "var(--ink-faint)" }}>
                    Cold Root: {vault.coldKeyFingerprint} · {vault.activeAgents} linked agent{vault.activeAgents > 1 ? "s" : ""}
                  </div>
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-6 shrink-0">
                  <div>
                    <div className="text-[11px] font-code uppercase" style={{ color: "var(--ink-muted)" }}>
                      Preview TVL
                    </div>
                    <div className="font-ui text-lg font-semibold">{formatUsd(vault.tvlUsd)}</div>
                    <div className="mt-1.5 h-1.5 w-28 overflow-hidden rounded-full" style={{ background: "var(--border)" }}>
                      <div className="h-full rounded-full" style={{ width: `${capPct}%`, background: "var(--gold)" }} />
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] font-code uppercase" style={{ color: "var(--ink-muted)" }}>
                      Est. Yield
                    </div>
                    <div className="font-ui text-lg font-semibold" style={{ color: "var(--jade)" }}>
                      {vault.apyEstimate}
                    </div>
                    <div className="text-[11px] font-code" style={{ color: "var(--ink-faint)" }}>
                      1 {vault.shareToken} = {vault.exchangeRate} {vault.asset}
                    </div>
                  </div>

                  <span
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border transition-transform group-hover:translate-x-0.5"
                    style={{ borderColor: "var(--border)", color: "var(--ink)" }}
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
