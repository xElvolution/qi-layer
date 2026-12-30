"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  Flame,
  Lock,
  ShieldCheck,
  Sliders,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

const STEPS = [
  {
    eyebrow: "Welcome to QI",
    title: "Your capital stays in your vault.",
    body: "QI separates custody from trading. Autonomous AI agents execute strategies on X Layer, while your principal stays locked inside your sovereign vault.",
    icon: Lock,
    accent: "var(--gold)",
    soft: "var(--gold-soft)",
    callout: "Even if an agent is prompt-injected, it cannot move funds outside your signed rules.",
  },
  {
    eyebrow: "Two Post-Quantum Locks",
    title: "Built for X Layer's native precompiles.",
    body: "Your vault uses SLH-DSA (pure hash-based math) for cold withdrawals and the Quantum Freeze kill switch. Daily agent rules are signed with fast ML-DSA-65 lattice signatures.",
    icon: ShieldCheck,
    accent: "var(--jade)",
    soft: "var(--jade-soft)",
    callout: "ML-DSA-65 (~9,006 gas) for active policies · SLH-DSA (30,000 gas) for cold root authority.",
  },
  {
    eyebrow: "Arena & Pulse",
    title: "Copy verified agents. Vote on buybacks.",
    body: "Follow autonomous agents with transparent profit and loss in the Arena. Execution fees flow into QI Pulse, where holders sign post-quantum intents to trigger buybacks.",
    icon: Flame,
    accent: "var(--gold)",
    soft: "var(--gold-soft)",
    callout: "0.3% execution fee and 10% performance fee on realized copy-trade profits.",
  },
];

const ROLES = [
  {
    id: "depositor",
    label: "Vault Depositor",
    desc: "Hold liquid qUSDC with SLH-DSA cold protection.",
  },
  {
    id: "copier",
    label: "Copy-Trader",
    desc: "Allocate to verified AI agents in the Arena.",
  },
  {
    id: "operator",
    label: "Agent Operator",
    desc: "Publish ML-DSA-65 policies and run strategies.",
  },
] as const;

const RISK_CAPS = [
  { id: "conservative", label: "Conservative", cap: "1.5% daily max loss" },
  { id: "balanced", label: "Balanced", cap: "3.0% daily max loss" },
  { id: "active", label: "Active", cap: "5.0% daily max loss" },
] as const;

export function AppOnboarding({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);
  const [role, setRole] = useState<string>("depositor");
  const [riskCap, setRiskCap] = useState<string>("balanced");

  const totalSteps = STEPS.length + 1;
  const isFinal = step === STEPS.length;

  const finish = () => {
    try {
      localStorage.setItem("qi-onboarded-v1", "true");
      localStorage.setItem("qi-profile-role", role);
      localStorage.setItem("qi-profile-risk", riskCap);
    } catch {
      // ignore
    }
    onComplete();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto px-5 py-6 sm:px-10 sm:py-8"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      {/* Top bar */}
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between">
        <BrandMark />
        <button
          type="button"
          onClick={finish}
          className="rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
          style={{
            borderColor: "var(--border)",
            color: "var(--ink-muted)",
          }}
        >
          Skip
        </button>
      </div>

      {/* Center stage */}
      <div className="mx-auto my-auto w-full max-w-2xl py-8">
        <AnimatePresence mode="wait">
          {!isFinal ? (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ type: "spring", stiffness: 200, damping: 24 }}
              className="placard-gold rounded-2xl p-7 sm:p-10 space-y-6"
            >
              {(() => {
                const current = STEPS[step];
                const Icon = current.icon;
                return (
                  <>
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-12 w-12 items-center justify-center rounded-xl border"
                        style={{
                          borderColor: current.accent,
                          background: current.soft,
                          color: current.accent,
                        }}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span
                        className="text-xs font-code uppercase tracking-[0.2em]"
                        style={{ color: current.accent }}
                      >
                        {current.eyebrow}
                      </span>
                    </div>

                    <h1 className="font-editorial text-3xl sm:text-5xl font-medium leading-[1.08]">
                      {current.title}
                    </h1>

                    <p
                      className="text-base sm:text-lg leading-relaxed"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      {current.body}
                    </p>

                    <div
                      className="rounded-xl border px-4 py-3.5 text-xs font-code leading-relaxed"
                      style={{
                        borderColor: "var(--border)",
                        background: "var(--bg-elevated)",
                        color: "var(--ink)",
                      }}
                    >
                      {current.callout}
                    </div>
                  </>
                );
              })()}
            </motion.div>
          ) : (
            <motion.div
              key="setup"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ type: "spring", stiffness: 200, damping: 24 }}
              className="placard-gold rounded-2xl p-7 sm:p-10 space-y-6"
            >
              <div className="flex items-center gap-3">
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-xl border"
                  style={{
                    borderColor: "var(--jade)",
                    background: "var(--jade-soft)",
                    color: "var(--jade)",
                  }}
                >
                  <Sliders className="h-5 w-5" />
                </span>
                <span
                  className="text-xs font-code uppercase tracking-[0.2em]"
                  style={{ color: "var(--jade)" }}
                >
                  Workspace Setup
                </span>
              </div>

              <div className="space-y-2">
                <h1 className="font-editorial text-3xl sm:text-4xl font-medium">
                  Tailor your starting view.
                </h1>
                <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
                  You can switch roles and adjust policy limits anytime inside Settings. Currently running in honest preview mode while mainnet contracts deploy.
                </p>
              </div>

              <div className="space-y-3">
                <div className="text-xs font-code uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                  Primary Role
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {ROLES.map((r) => {
                    const active = role === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setRole(r.id)}
                        className="rounded-xl border p-3.5 text-left transition-all cursor-pointer"
                        style={{
                          borderColor: active ? "var(--gold)" : "var(--border)",
                          background: active ? "var(--gold-soft)" : "var(--bg-elevated)",
                        }}
                      >
                        <div className="flex items-center justify-between text-sm font-semibold mb-1">
                          <span>{r.label}</span>
                          {active && <Check className="h-3.5 w-3.5" style={{ color: "var(--gold)" }} />}
                        </div>
                        <p className="text-xs leading-snug" style={{ color: "var(--ink-muted)" }}>
                          {r.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-xs font-code uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                  Default Policy Guardrail
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {RISK_CAPS.map((rc) => {
                    const active = riskCap === rc.id;
                    return (
                      <button
                        key={rc.id}
                        type="button"
                        onClick={() => setRiskCap(rc.id)}
                        className="rounded-lg border px-3 py-2.5 text-left transition-all cursor-pointer"
                        style={{
                          borderColor: active ? "var(--jade)" : "var(--border)",
                          background: active ? "var(--jade-soft)" : "var(--bg-elevated)",
                        }}
                      >
                        <div className="text-xs font-semibold">{rc.label}</div>
                        <div className="text-[11px] font-code" style={{ color: "var(--ink-muted)" }}>
                          {rc.cap}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom progress dots + actions */}
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
          style={{ borderColor: "var(--border)", color: "var(--ink)" }}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>

        {/* Progress dots */}
        <div className="flex items-center gap-2" role="tablist" aria-label="Onboarding progress">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setStep(i)}
              aria-label={`Go to step ${i + 1}`}
              className="h-2 rounded-full transition-all cursor-pointer"
              style={{
                width: i === step ? "24px" : "8px",
                background: i === step ? "var(--gold)" : "var(--border)",
              }}
            />
          ))}
        </div>

        {!isFinal ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
            className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-medium tracking-wider uppercase cursor-pointer"
            style={{ background: "var(--ink)", color: "var(--bg)" }}
          >
            Next
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={finish}
            className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-medium tracking-wider uppercase cursor-pointer"
            style={{ background: "var(--jade)", color: "#05140e" }}
          >
            <Bot className="h-3.5 w-3.5" />
            Enter Workspace
          </button>
        )}
      </div>
    </div>
  );
}
