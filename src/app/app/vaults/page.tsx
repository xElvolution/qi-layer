"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PREVIEW_VAULTS, formatUsd } from "@/lib/data";
import { VerifiedSeal } from "@/components/BrandMark";

export default function VaultsPage() {
  const totalTvl = PREVIEW_VAULTS.reduce((sum, v) => sum + v.tvlUsd, 0);
  const totalAgents = PREVIEW_VAULTS.reduce((sum, v) => sum + v.activeAgents, 0);

  return (
    <div className="max-w-5xl space-y-12">
      {/* Header */}
      <div className="space-y-3">
        <VerifiedSeal label="Preview mode · X Layer Mainnet" />
        <h1 className="font-display text-[2.8rem] leading-[0.94] sm:text-[3.8rem]">
          Sovereign Vaults
        </h1>
        <p className="max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--ink-muted)" }}>
          Deposit USDC or OKB behind a hash-based SLH-DSA cold seal. Agents trade from approved rules while principal stays yours.
        </p>
      </div>

      {/* Big simple stats - hairline divided, no boxes */}
      <div
        className="grid grid-cols-1 gap-8 border-y py-8 sm:grid-cols-3"
        style={{ borderColor: "var(--border)" }}
      >
        <div>
          <div className="font-display text-[2.6rem] leading-none">
            {formatUsd(totalTvl)}
          </div>
          <div className="mt-2 text-sm" style={{ color: "var(--ink-muted)" }}>
            Total value sealed (preview)
          </div>
        </div>
        <div>
          <div className="font-display text-[2.6rem] leading-none" style={{ color: "var(--vermilion)" }}>
            {PREVIEW_VAULTS.length}
          </div>
          <div className="mt-2 text-sm" style={{ color: "var(--ink-muted)" }}>
            Active SLH-DSA vaults
          </div>
        </div>
        <div>
          <div className="font-display text-[2.6rem] leading-none">
            {totalAgents}
          </div>
          <div className="mt-2 text-sm" style={{ color: "var(--ink-muted)" }}>
            Authorized trading agents
          </div>
        </div>
      </div>

      {/* Vault rows - calm hairline editorial list */}
      <div className="divide-y border-b" style={{ borderColor: "var(--border)" }}>
        {PREVIEW_VAULTS.map((vault) => {
          const fillPct = Math.min(100, Math.round((vault.tvlUsd / vault.depositCapUsd) * 100));
          return (
            <div key={vault.id} className="py-8 first:pt-2">
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
                <div className="max-w-xl space-y-2.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-display text-[1.75rem] leading-tight">
                      {vault.name}
                    </h2>
                    {vault.slhDsaVerified && <VerifiedSeal label="SLH-DSA sealed" />}
                  </div>
                  <p className="text-[15px] leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                    {vault.description}
                  </p>
                  <div className="pt-1 text-xs" style={{ color: "var(--ink-faint)" }}>
                    Cold seal {vault.coldKeyFingerprint} · {vault.feeSummary}
                  </div>
                </div>

                <div className="flex flex-wrap items-end gap-8 lg:flex-nowrap lg:text-right">
                  <div>
                    <div className="font-display text-2xl leading-none">
                      {formatUsd(vault.tvlUsd)}
                    </div>
                    <div className="mt-1.5 text-xs" style={{ color: "var(--ink-muted)" }}>
                      {fillPct}% of {formatUsd(vault.depositCapUsd)} cap
                    </div>
                  </div>
                  <div>
                    <div className="font-display text-2xl leading-none" style={{ color: "var(--vermilion)" }}>
                      {vault.apyEstimate}
                    </div>
                    <div className="mt-1.5 text-xs" style={{ color: "var(--ink-muted)" }}>
                      1 {vault.shareToken} = {vault.exchangeRate} {vault.asset}
                    </div>
                  </div>
                  <Link
                    href={`/app/vaults/${vault.id}`}
                    className="inline-flex shrink-0 whitespace-nowrap shrink-0 whitespace-nowrap items-center gap-1.5 rounded-[6px] px-5 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90"
                    style={{ background: "var(--ink)", color: "var(--bg-paper)" }}
                  >
                    Open Vault
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
