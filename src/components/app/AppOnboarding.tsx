"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { BrandMark, RedSealStamp, VerifiedSeal } from "@/components/BrandMark";

const STEPS = [
  {
    kicker: "The Vault Seal",
    title: "Your money stays behind your own seal.",
    body: "QI vaults hold USDC and OKB behind an SLH-DSA cold seal on X Layer. Withdrawals and Quantum Freeze belong only to you.",
    note: "Hash-based security verified on chain at precompile 0x...0101.",
  },
  {
    kicker: "The Agent Seal",
    title: "Agents trade by rules, never by custody.",
    body: "Every AI trading agent signs a strict ML-DSA-65 policy setting its max trade size, daily loss cap, and allowed routers.",
    note: "If a trade breaks your signed limits, X Layer rejects it before funds move.",
  },
  {
    kicker: "The Flywheel",
    title: "Profits return to the community.",
    body: "Execution and performance fees flow into QI Pulse, where holders sign post-quantum buyback proposals together.",
    note: "0.3% execution fee and 10% performance fee on realized copy-trade profits.",
  },
];

const ROLES = [
  { id: "depositor", label: "Vault Depositor", desc: "Hold liquid qUSDC behind an SLH-DSA cold seal." },
  { id: "copier", label: "Copy-Trader", desc: "Allocate to verified AI agents in the Arena." },
  { id: "operator", label: "Agent Operator", desc: "Publish ML-DSA-65 policies and run strategies." },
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
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto px-6 py-8 sm:px-12 sm:py-10"
      style={{ background: "var(--bg-paper)", color: "var(--ink)" }}
    >
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between">
        <BrandMark withSeal />
        <button
          type="button"
          onClick={finish}
          className="text-sm font-medium transition-opacity hover:opacity-65 cursor-pointer"
          style={{ color: "var(--ink-muted)" }}
        >
          Skip
        </button>
      </div>

      <div className="mx-auto my-10 w-full max-w-3xl">
        <AnimatePresence mode="wait">
          {!isFinal ? (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-3.5">
                <span
                  className="text-base font-semibold"
                  style={{ color: "var(--vermilion)" }}
                >
                  {STEPS[step].kicker}
                </span>
                <RedSealStamp size={24} label="气" rotate={-4} animate={false} />
              </div>

              <h1 className="font-display text-[2.8rem] leading-[0.94] sm:text-[4rem]">
                {STEPS[step].title}
              </h1>

              <p
                className="max-w-xl text-lg leading-relaxed sm:text-xl"
                style={{ color: "var(--ink-muted)" }}
              >
                {STEPS[step].body}
              </p>

              <div
                className="border-t pt-5 text-sm"
                style={{ borderColor: "var(--border)", color: "var(--ink-faint)" }}
              >
                {STEPS[step].note}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="setup"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
              className="space-y-8"
            >
              <div>
                <VerifiedSeal label="Quick setup" />
                <h1 className="font-display mt-3 text-[2.5rem] leading-[0.95] sm:text-[3.5rem]">
                  How will you use QI?
                </h1>
              </div>

              <div className="divide-y border-y" style={{ borderColor: "var(--border)" }}>
                {ROLES.map((r) => {
                  const selected = role === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRole(r.id)}
                      className="flex w-full items-center justify-between py-4 text-left cursor-pointer"
                    >
                      <div>
                        <div
                          className="text-base font-bold"
                          style={{ color: selected ? "var(--vermilion)" : "var(--ink)" }}
                        >
                          {r.label}
                        </div>
                        <div className="text-sm mt-0.5" style={{ color: "var(--ink-muted)" }}>
                          {r.desc}
                        </div>
                      </div>
                      {selected && <Check className="h-5 w-5" style={{ color: "var(--vermilion)" }} />}
                    </button>
                  );
                })}
              </div>

              <div>
                <div className="text-sm font-semibold mb-3" style={{ color: "var(--ink)" }}>
                  Default daily risk cap
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {RISK_CAPS.map((rc) => {
                    const selected = riskCap === rc.id;
                    return (
                      <button
                        key={rc.id}
                        type="button"
                        onClick={() => setRiskCap(rc.id)}
                        className="border-b-2 pb-3 pt-2 text-left transition-colors cursor-pointer"
                        style={{
                          borderColor: selected ? "var(--vermilion)" : "var(--border)",
                        }}
                      >
                        <div
                          className="text-base font-bold"
                          style={{ color: selected ? "var(--vermilion)" : "var(--ink)" }}
                        >
                          {rc.label}
                        </div>
                        <div className="text-xs mt-1" style={{ color: "var(--ink-muted)" }}>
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

      <div
        className="mx-auto flex w-full max-w-3xl items-center justify-between border-t pt-6"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="flex items-center gap-2">
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className="h-1.5 transition-all"
              style={{
                width: idx === step ? 28 : 8,
                background: idx === step ? "var(--vermilion)" : "var(--border-strong)",
              }}
            />
          ))}
        </div>

        <div className="flex items-center gap-4">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="text-sm font-medium cursor-pointer"
              style={{ color: "var(--ink-muted)" }}
            >
              Back
            </button>
          )}
          <button
            type="button"
            onClick={() => (isFinal ? finish() : setStep((s) => s + 1))}
            className="inline-flex items-center gap-2 rounded-[6px] px-6 py-3 text-sm font-semibold text-[#faf5ea] cursor-pointer"
            style={{ background: "var(--vermilion)" }}
          >
            {isFinal ? "Enter Vaults" : "Continue"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
