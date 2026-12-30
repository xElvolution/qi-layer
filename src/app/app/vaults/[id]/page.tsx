"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { PREVIEW_AGENTS, PREVIEW_VAULTS, formatUsd } from "@/lib/data";
import { VerifiedSeal } from "@/components/BrandMark";

export default function VaultDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const vault = PREVIEW_VAULTS.find((v) => v.id === id) ?? PREVIEW_VAULTS[0];
  const vaultAgents = PREVIEW_AGENTS.filter((a) => a.vaultId === vault.id);

  const [mode, setMode] = useState<"deposit" | "withdraw">("deposit");
  const [amount, setAmount] = useState("1000");
  const [frozen, setFrozen] = useState(vault.frozen);
  const [message, setMessage] = useState<string | null>(null);

  const numAmount = Math.max(0, Number(amount) || 0);
  const shares = numAmount / vault.exchangeRate;

  const submitAction = () => {
    if (frozen && mode === "deposit") {
      setMessage("Vault is under Quantum Freeze. Unfreeze with your SLH-DSA cold seal first.");
      return;
    }
    setMessage(
      mode === "deposit"
        ? `Preview signed: deposit ${numAmount.toLocaleString()} ${vault.asset} for ${shares.toFixed(2)} ${vault.shareToken}.`
        : `Preview signed: SLH-DSA withdrawal of ${numAmount.toLocaleString()} ${vault.asset} queued.`
    );
  };

  return (
    <div className="max-w-5xl space-y-12">
      <div>
        <Link
          href="/app/vaults"
          className="inline-flex items-center gap-1.5 text-sm font-medium"
          style={{ color: "var(--ink-muted)" }}
        >
          <ArrowLeft className="h-4 w-4" />
          All Vaults
        </Link>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <h1 className="font-display text-[2.5rem] leading-[0.95] sm:text-[3.4rem]">
            {vault.name}
          </h1>
          <VerifiedSeal label={frozen ? "Quantum Freeze active" : "SLH-DSA sealed"} />
        </div>
        <p className="mt-3 max-w-2xl text-base leading-relaxed" style={{ color: "var(--ink-muted)" }}>
          {vault.description}
        </p>
      </div>

      {/* Key metrics */}
      <div
        className="grid grid-cols-2 gap-6 border-y py-7 sm:grid-cols-4"
        style={{ borderColor: "var(--border)" }}
      >
        <div>
          <div className="font-display text-2xl sm:text-3xl">{formatUsd(vault.tvlUsd)}</div>
          <div className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>Vault TVL</div>
        </div>
        <div>
          <div className="font-display text-2xl sm:text-3xl" style={{ color: "var(--vermilion)" }}>
            {vault.apyEstimate}
          </div>
          <div className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>Estimated yield</div>
        </div>
        <div>
          <div className="font-display text-2xl sm:text-3xl">{vault.exchangeRate}</div>
          <div className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
            {vault.asset} per {vault.shareToken}
          </div>
        </div>
        <div>
          <div className="font-display text-2xl sm:text-3xl">{vaultAgents.length}</div>
          <div className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>Authorized agents</div>
        </div>
      </div>

      {/* Two-column editorial workspace: Deposit/Withdraw + Cold Seal Controls */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <div className="flex gap-6 border-b" style={{ borderColor: "var(--border)" }}>
            {(["deposit", "withdraw"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setMode(tab);
                  setMessage(null);
                }}
                className="pb-3 text-base font-bold capitalize transition-colors cursor-pointer"
                style={{
                  color: mode === tab ? "var(--vermilion)" : "var(--ink-muted)",
                  borderBottom: mode === tab ? "2px solid var(--vermilion)" : "2px solid transparent",
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" style={{ color: "var(--ink-muted)" }}>
              Amount ({vault.asset})
            </label>
            <input
              type="number"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full border-b bg-transparent py-3 font-display text-3xl focus:outline-none"
              style={{ borderColor: "var(--border-strong)", color: "var(--ink)" }}
            />
            <div className="flex items-center justify-between pt-2 text-sm" style={{ color: "var(--ink-muted)" }}>
              <span>You {mode === "deposit" ? "receive" : "redeem"}</span>
              <span className="font-semibold" style={{ color: "var(--ink)" }}>
                {shares.toFixed(2)} {vault.shareToken}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={submitAction}
            className="w-full rounded-[6px] py-3.5 text-base font-semibold text-[#faf5ea] transition-opacity hover:opacity-90 cursor-pointer"
            style={{ background: "var(--vermilion)" }}
          >
            {mode === "deposit" ? `Deposit ${vault.asset} (Preview)` : `Sign SLH-DSA Withdrawal (Preview)`}
          </button>

          {message && (
            <p className="border-l-2 pl-4 text-sm leading-relaxed" style={{ borderColor: "var(--vermilion)", color: "var(--ink)" }}>
              {message}
            </p>
          )}
        </div>

        <div
          className="lg:col-span-5 lg:border-l lg:pl-10 space-y-6"
          style={{ borderColor: "var(--border)" }}
        >
          <div>
            <h2 className="font-display text-2xl">Quantum Freeze</h2>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              Triggering Quantum Freeze pauses every agent policy immediately using your 32-byte SLH-DSA cold seal ({vault.coldKeyFingerprint}).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFrozen((f) => !f)}
            className="inline-flex items-center gap-2 rounded-[6px] border px-5 py-3 text-sm font-semibold cursor-pointer"
            style={{
              borderColor: frozen ? "var(--jade)" : "var(--vermilion)",
              color: frozen ? "var(--jade)" : "var(--vermilion)",
            }}
          >
            <ShieldAlert className="h-4 w-4" />
            {frozen ? "Lift Quantum Freeze (Preview)" : "Trigger Quantum Freeze (Preview)"}
          </button>

          <div className="border-t pt-6 space-y-3" style={{ borderColor: "var(--border)" }}>
            <div className="text-sm font-bold">Authorized agents</div>
            {vaultAgents.map((agent) => (
              <Link
                key={agent.id}
                href={`/app/agents/${agent.id}`}
                className="flex items-center justify-between py-2 text-sm hover:opacity-70"
              >
                <span className="font-medium">{agent.name}</span>
                <span style={{ color: "var(--vermilion)" }}>+{agent.pnl30dPct}% (30d)</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
