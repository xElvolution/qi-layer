"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ExternalLink,
  Lock,
  ShieldCheck,
  Snowflake,
} from "lucide-react";
import { PRECOMPILES } from "@/lib/chain";
import { PREVIEW_VAULTS, formatUsd } from "@/lib/data";

export default function VaultDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const vault = PREVIEW_VAULTS.find((v) => v.id === id) ?? PREVIEW_VAULTS[0];

  const [tab, setTab] = useState<"deposit" | "withdraw">("deposit");
  const [amount, setAmount] = useState("1000");
  const [frozen, setFrozen] = useState(vault.frozen);
  const [feedback, setFeedback] = useState<string | null>(null);

  const numericAmount = Math.max(0, Number(amount) || 0);
  const sharesEstimate =
    tab === "deposit"
      ? numericAmount / vault.exchangeRate
      : numericAmount * vault.exchangeRate;

  const handlePreviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(
      tab === "deposit"
        ? `Preview calculated: depositing ${numericAmount.toLocaleString()} ${vault.asset} mints ~${sharesEstimate.toFixed(2)} ${vault.shareToken}. On-chain deposits open when mainnet contracts deploy.`
        : `Preview calculated: withdrawing ${numericAmount.toLocaleString()} ${vault.shareToken} requires an SLH-DSA cold signature verified at 0x786c...0101.`
    );
  };

  return (
    <div className="space-y-6">
      <Link
        href="/app/vaults"
        className="inline-flex items-center gap-1.5 text-xs font-medium opacity-75 hover:opacity-100"
        style={{ color: "var(--ink-muted)" }}
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Vaults
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="font-ui text-2xl font-semibold">{vault.name}</h1>
            <span
              className="rounded-full px-2.5 py-0.5 text-xs font-code"
              style={{ background: "var(--jade-soft)", color: "var(--jade)" }}
            >
              {vault.shareToken}
            </span>
          </div>
          <p className="text-sm max-w-2xl" style={{ color: "var(--ink-muted)" }}>
            {vault.description}
          </p>
        </div>

        <div className="text-right">
          <div className="text-xs font-code uppercase" style={{ color: "var(--ink-muted)" }}>
            Preview TVL
          </div>
          <div className="font-ui text-2xl font-semibold">{formatUsd(vault.tvlUsd)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Deposit / Withdraw interactive preview */}
        <div className="lg:col-span-7 placard rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="inline-flex rounded-lg border p-1" style={{ borderColor: "var(--border)", background: "var(--bg-elevated)" }}>
              <button
                type="button"
                onClick={() => {
                  setTab("deposit");
                  setFeedback(null);
                }}
                className="rounded-md px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                style={{
                  background: tab === "deposit" ? "var(--ink)" : "transparent",
                  color: tab === "deposit" ? "var(--bg)" : "var(--ink-muted)",
                }}
              >
                Deposit
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("withdraw");
                  setFeedback(null);
                }}
                className="rounded-md px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                style={{
                  background: tab === "withdraw" ? "var(--ink)" : "transparent",
                  color: tab === "withdraw" ? "var(--bg)" : "var(--ink-muted)",
                }}
              >
                Withdraw (SLH-DSA)
              </button>
            </div>
            <span className="text-xs font-code" style={{ color: "var(--gold)" }}>
              Preview Calculator
            </span>
          </div>

          <form onSubmit={handlePreviewSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-code uppercase" style={{ color: "var(--ink-muted)" }}>
                Amount ({tab === "deposit" ? vault.asset : vault.shareToken})
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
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
              style={{
                borderColor: "var(--border)",
                background: "var(--bg-elevated)",
              }}
            >
              <div className="flex justify-between">
                <span style={{ color: "var(--ink-muted)" }}>
                  {tab === "deposit" ? "Estimated qShares Received" : "Estimated Underlying Returned"}
                </span>
                <span className="font-semibold">
                  {sharesEstimate.toFixed(2)} {tab === "deposit" ? vault.shareToken : vault.asset}
                </span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--ink-muted)" }}>Exchange Rate</span>
                <span>1 {vault.shareToken} = {vault.exchangeRate} {vault.asset}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--ink-muted)" }}>Protocol Fees</span>
                <span>{vault.feeSummary}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={frozen}
              className="w-full rounded-full py-3 text-xs font-medium uppercase tracking-wider transition-opacity disabled:opacity-40 cursor-pointer"
              style={{ background: "var(--ink)", color: "var(--bg)" }}
            >
              {frozen
                ? "Vault Frozen by Quantum Freeze"
                : tab === "deposit"
                ? "Preview Deposit (Contracts Coming Soon)"
                : "Preview SLH-DSA Cold Withdrawal"}
            </button>

            {feedback && (
              <div
                className="rounded-lg border p-3.5 text-xs leading-relaxed"
                style={{
                  borderColor: "var(--border-gold)",
                  background: "var(--gold-soft)",
                  color: "var(--ink)",
                }}
              >
                {feedback}
              </div>
            )}
          </form>
        </div>

        {/* Cold Key & Quantum Freeze status */}
        <div className="lg:col-span-5 space-y-4">
          <div className="placard-gold rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Lock className="h-4 w-4" style={{ color: "var(--gold)" }} />
                SLH-DSA Cold Authority
              </div>
              <span
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-code"
                style={{ background: "var(--jade-soft)", color: "var(--jade)" }}
              >
                <ShieldCheck className="h-3 w-3" />
                Verified
              </span>
            </div>

            <p className="text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              Principal withdrawals are gated by a 32-byte hash-based SLH-DSA-SHA2-128s public key stored in a single contract slot.
            </p>

            <div
              className="rounded-lg border p-3 font-code text-[11px] space-y-1.5"
              style={{ borderColor: "var(--border)", background: "var(--bg-elevated)" }}
            >
              <div className="flex justify-between gap-2">
                <span style={{ color: "var(--ink-muted)" }}>Root Key</span>
                <span className="truncate">{vault.coldKeyFingerprint}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span style={{ color: "var(--ink-muted)" }}>Precompile</span>
                <a
                  href={PRECOMPILES.SLH_DSA_SHA2_128S.explorerUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                  style={{ color: "var(--gold)" }}
                >
                  0x786c...0101
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <div className="flex justify-between gap-2">
                <span style={{ color: "var(--ink-muted)" }}>Verification Cost</span>
                <span>30,000 gas</span>
              </div>
            </div>
          </div>

          <div className="placard rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Snowflake className="h-4 w-4" style={{ color: frozen ? "var(--crimson)" : "var(--jade)" }} />
                Quantum Freeze Kill Switch
              </div>
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-code"
                style={{
                  background: frozen ? "var(--crimson-soft)" : "var(--jade-soft)",
                  color: frozen ? "var(--crimson)" : "var(--jade)",
                }}
              >
                {frozen ? "FROZEN (PREVIEW)" : "ARMED · READY"}
              </span>
            </div>

            <p className="text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              Halts all AI agent execution immediately with a single SLH-DSA signature while preserving sovereign cold-key recovery.
            </p>

            <button
              type="button"
              onClick={() => setFrozen((v) => !v)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium transition-colors cursor-pointer"
              style={{
                borderColor: frozen ? "var(--jade)" : "var(--crimson)",
                background: frozen ? "var(--jade-soft)" : "var(--crimson-soft)",
                color: frozen ? "var(--jade)" : "var(--crimson)",
              }}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              {frozen ? "Release Preview Freeze" : "Test Quantum Freeze (Preview)"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
