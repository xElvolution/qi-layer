"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  Copy,
  ExternalLink,
  Flame,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PRECOMPILES } from "@/lib/chain";

export function WaxSealArtifact() {
  return (
    <div className="placard-gold relative overflow-hidden rounded-xl p-6 sm:p-8">
      <div className="flex items-center justify-between text-xs font-code uppercase tracking-widest mb-6" style={{ color: "var(--ink-muted)" }}>
        <span>Exhibit Artifact</span>
        <span style={{ color: "var(--gold)" }}>Imperial Wax Seal</span>
      </div>

      <div className="relative flex flex-col items-center justify-center py-6">
        {/* Scroll parchment lines */}
        <div
          className="w-full max-w-sm rounded-lg border p-5 space-y-3"
          style={{
            borderColor: "var(--border)",
            background: "var(--bg-elevated)",
          }}
        >
          <div className="flex items-center justify-between text-[11px] font-code" style={{ color: "var(--ink-muted)" }}>
            <span>LEDGER ENTRY · SILK ROAD</span>
            <span>SEALED</span>
          </div>
          <div className="h-2 w-4/5 rounded-full" style={{ background: "var(--border)" }} />
          <div className="h-2 w-3/5 rounded-full" style={{ background: "var(--border)" }} />
          <div className="h-2 w-11/12 rounded-full" style={{ background: "var(--border)" }} />

          <div className="pt-4 flex items-center justify-between">
            <span className="font-editorial text-sm italic" style={{ color: "var(--ink-muted)" }}>
              Witnessed in ink &amp; wax
            </span>
            <motion.div
              initial={{ scale: 1.25, rotate: -14, opacity: 0 }}
              whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ type: "spring", stiffness: 180, damping: 16 }}
              className="flex h-16 w-16 items-center justify-center rounded-full border-2 shadow-lg"
              style={{
                borderColor: "var(--gold)",
                background: "radial-gradient(circle at 35% 35%, var(--gold-bright), var(--gold) 70%)",
                color: "#15120c",
              }}
            >
              <span className="font-editorial text-2xl font-semibold">气</span>
            </motion.div>
          </div>
        </div>
      </div>

      <p className="mt-4 text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
        For five thousand years, custody meant physical possession. Break the wax, and everyone knew the seal was forged.
      </p>
    </div>
  );
}

export function ReceiptPrinterArtifact() {
  const lines = [
    { label: "SIGNER", val: "0x74a9...c18e (ECDSA)" },
    { label: "PUBKEY", val: "EXPOSED ON FIRST SPEND" },
    { label: "AGENT KEY", val: "HOT PRIVATE KEY IN RAM" },
    { label: "RISK", val: "PROMPT INJECTION = TOTAL DRAIN" },
  ];

  return (
    <div className="placard relative overflow-hidden rounded-xl p-6 sm:p-8">
      <div className="flex items-center justify-between text-xs font-code uppercase tracking-widest mb-5" style={{ color: "var(--ink-muted)" }}>
        <span>Visual Metaphor</span>
        <span style={{ color: "var(--crimson)" }}>Exposed Receipt Printer</span>
      </div>

      {/* Printer slot */}
      <div className="mx-auto max-w-sm">
        <div
          className="h-3.5 rounded-t-md border-x border-t"
          style={{
            borderColor: "var(--border)",
            background: "var(--bg-elevated)",
          }}
        />
        <motion.div
          initial={{ y: -18, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{ type: "spring", stiffness: 160, damping: 20 }}
          className="mx-3 border-x border-b p-4 font-code text-xs space-y-2.5"
          style={{
            borderColor: "var(--border)",
            background: "var(--bg-elevated)",
          }}
        >
          <div className="border-b pb-2 text-center tracking-widest uppercase" style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}>
            LEGACY WALLET RECEIPT
          </div>
          {lines.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-2">
              <span style={{ color: "var(--ink-faint)" }}>{row.label}</span>
              <span
                className="text-right"
                style={{
                  color: row.label === "RISK" ? "var(--crimson)" : "var(--ink)",
                }}
              >
                {row.val}
              </span>
            </div>
          ))}
          <div
            className="mt-3 rounded px-2.5 py-1.5 text-[11px]"
            style={{
              background: "var(--crimson-soft)",
              color: "var(--crimson)",
            }}
          >
            Every trade prints your public key onto a permanent ledger. Hand an AI agent that key, and one bad prompt empties the vault.
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export function QuantumStormArtifact() {
  return (
    <div className="placard relative overflow-hidden rounded-xl p-6 sm:p-8">
      <div className="flex items-center justify-between text-xs font-code uppercase tracking-widest mb-5" style={{ color: "var(--ink-muted)" }}>
        <span>Cryptographic Fault Line</span>
        <span style={{ color: "var(--crimson)" }}>Shor&apos;s Horizon</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div
          className="rounded-lg border p-4 space-y-2.5"
          style={{
            borderColor: "rgba(224,90,82,0.35)",
            background: "var(--crimson-soft)",
          }}
        >
          <div className="flex items-center gap-2 text-xs font-code uppercase tracking-wider" style={{ color: "var(--crimson)" }}>
            <KeyRound className="h-3.5 w-3.5" />
            Legacy ECDSA (secp256k1)
          </div>
          <p className="text-sm leading-relaxed" style={{ color: "var(--ink)" }}>
            Elliptic curves solve cleanly under Shor&apos;s algorithm. Long-term treasuries and autonomous hot keys sit on borrowed time.
          </p>
          <div className="pt-1 font-code text-[11px]" style={{ color: "var(--crimson)" }}>
            Status: Vulnerable at Q-Day
          </div>
        </div>

        <div
          className="rounded-lg border p-4 space-y-2.5"
          style={{
            borderColor: "rgba(46,196,146,0.35)",
            background: "var(--jade-soft)",
          }}
        >
          <div className="flex items-center gap-2 text-xs font-code uppercase tracking-wider" style={{ color: "var(--jade)" }}>
            <ShieldCheck className="h-3.5 w-3.5" />
            Post-Quantum Dual Seal
          </div>
          <p className="text-sm leading-relaxed" style={{ color: "var(--ink)" }}>
            Lattice math (ML-DSA-65) governs fast agent rules, while pure SHA-2 hash trees (SLH-DSA) lock cold principal forever.
          </p>
          <div className="pt-1 font-code text-[11px]" style={{ color: "var(--jade)" }}>
            Status: Native on X Layer Mainnet
          </div>
        </div>
      </div>
    </div>
  );
}

export function XLayerPrecompileArtifact() {
  const [copied, setCopied] = useState<string | null>(null);

  const copyAddr = (addr: string) => {
    navigator.clipboard?.writeText(addr).catch(() => {});
    setCopied(addr);
    setTimeout(() => setCopied(null), 1600);
  };

  const items = [
    {
      ...PRECOMPILES.ML_DSA_65,
      accent: "var(--jade)",
      soft: "var(--jade-soft)",
    },
    {
      ...PRECOMPILES.SLH_DSA_SHA2_128S,
      accent: "var(--gold)",
      soft: "var(--gold-soft)",
    },
  ];

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <motion.div
          key={item.address}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ type: "spring", stiffness: 180, damping: 22 }}
          className="placard rounded-xl p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5">
              <span
                className="inline-flex h-2.5 w-2.5 rounded-full"
                style={{ background: item.accent }}
              />
              <span className="font-ui text-base font-semibold">
                {item.name}
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-code"
                style={{ background: item.soft, color: item.accent }}
              >
                {item.gas}
              </span>
            </div>
            <span className="text-xs font-code" style={{ color: "var(--ink-muted)" }}>
              {item.family}
            </span>
          </div>

          <p className="text-sm mb-3" style={{ color: "var(--ink-muted)" }}>
            {item.role}
          </p>

          <div
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 font-code text-xs"
            style={{
              borderColor: "var(--border)",
              background: "var(--bg-elevated)",
            }}
          >
            <span className="truncate">{item.address}</span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => copyAddr(item.address)}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] transition-colors cursor-pointer"
                style={{ background: "var(--bg-subtle)", color: "var(--ink)" }}
              >
                {copied === item.address ? (
                  <>
                    <Check className="h-3 w-3" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> Copy
                  </>
                )}
              </button>
              <a
                href={item.explorerUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] hover:underline"
                style={{ color: item.accent }}
              >
                OKLink
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

const LAYERS = [
  {
    id: "core",
    name: "QI Core",
    subtitle: "The Sovereign Vault",
    metaphor: "A two-key bank vault with a glass observation window",
    icon: Lock,
    accent: "var(--gold)",
    soft: "var(--gold-soft)",
    copy: "Deposit USDC or OKB and receive liquid qShares (qUSDC). Principal withdrawals and the Quantum Freeze kill switch only respond to your 32-byte SLH-DSA hash-based cold key.",
    spec: "SLH-DSA-SHA2-128s · 30,000 gas · Liquid qUSDC",
  },
  {
    id: "mind",
    name: "QI Mind",
    subtitle: "Zero-Trust AI Agents",
    metaphor: "A glass trading booth with locked steel guardrails",
    icon: Sparkles,
    accent: "var(--jade)",
    soft: "var(--jade-soft)",
    copy: "Autonomous AI agents trade X Layer DEXs without ever touching custody. Every trade is checked on chain against an ML-DSA-65 signed Policy Manifest: max trade size, allowed routers, daily drawdown cap, and automatic profit sweeps.",
    spec: "ML-DSA-65 · ~9,006 gas · Copy-Trade Arena",
  },
  {
    id: "pulse",
    name: "QI Pulse",
    subtitle: "Community Buyback Engine",
    metaphor: "A jade flywheel powered by real trading fees",
    icon: Flame,
    accent: "var(--gold)",
    soft: "var(--gold-soft)",
    copy: "Execution fees and copy-trade performance profits route into the QI Pulse pool. Token holders sign gasless ML-DSA-65 intents to trigger transparent on-chain buybacks.",
    spec: "Gasless PQ Intents · Automated Fee Routing",
  },
] as const;

export function QiFlywheelArtifact() {
  const [activeId, setActiveId] = useState<(typeof LAYERS)[number]["id"]>("core");
  const active = LAYERS.find((l) => l.id === activeId) ?? LAYERS[0];

  return (
    <div className="placard-gold rounded-2xl p-6 sm:p-8">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        {LAYERS.map((layer) => {
          const Icon = layer.icon;
          const isSelected = layer.id === activeId;
          return (
            <button
              key={layer.id}
              type="button"
              onClick={() => setActiveId(layer.id)}
              className="flex flex-col items-start gap-1.5 rounded-xl border p-4 text-left transition-all cursor-pointer"
              style={{
                borderColor: isSelected ? layer.accent : "var(--border)",
                background: isSelected ? layer.soft : "var(--bg-elevated)",
              }}
            >
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4" style={{ color: layer.accent }} />
                <span className="font-ui text-sm font-semibold">
                  {layer.name}
                </span>
              </div>
              <span className="text-xs" style={{ color: "var(--ink-muted)" }}>
                {layer.subtitle}
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ type: "spring", stiffness: 240, damping: 24 }}
          className="rounded-xl border p-5 sm:p-6 space-y-3"
          style={{
            borderColor: "var(--border)",
            background: "var(--bg-elevated)",
          }}
        >
          <div className="text-xs font-code uppercase tracking-widest" style={{ color: active.accent }}>
            Metaphor: {active.metaphor}
          </div>
          <p className="text-base leading-relaxed" style={{ color: "var(--ink)" }}>
            {active.copy}
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t text-xs font-code" style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}>
            <span>{active.spec}</span>
            <span style={{ color: active.accent }}>Closed-Loop Capital Flow</span>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
