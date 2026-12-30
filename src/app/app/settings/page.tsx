"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { PRECOMPILES, xLayerMainnet } from "@/lib/chain";
import { useTheme } from "@/components/Providers";
import { VerifiedSeal } from "@/components/BrandMark";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [role, setRole] = useState("depositor");
  const [riskCap, setRiskCap] = useState("balanced");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      setRole(localStorage.getItem("qi-profile-role") || "depositor");
      setRiskCap(localStorage.getItem("qi-profile-risk") || "balanced");
    } catch {
      // ignore
    }
  }, []);

  const savePrefs = () => {
    try {
      localStorage.setItem("qi-profile-role", role);
      localStorage.setItem("qi-profile-risk", riskCap);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="max-w-4xl space-y-12">
      <div className="space-y-3">
        <VerifiedSeal label="X Layer Mainnet (196)" />
        <h1 className="font-display text-[2.8rem] leading-[0.94] sm:text-[3.8rem]">
          Settings
        </h1>
        <p className="max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--ink-muted)" }}>
          Configure your surface theme, default risk profile, and inspect the live X Layer post-quantum precompiles.
        </p>
      </div>

      {/* Appearance */}
      <div className="border-t pt-8 space-y-4" style={{ borderColor: "var(--border)" }}>
        <h2 className="font-display text-2xl">Surface</h2>
        <div className="flex gap-4">
          {(["light", "dark"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTheme(t)}
              className="rounded-[6px] border px-5 py-2.5 text-sm font-semibold capitalize cursor-pointer"
              style={{
                borderColor: theme === t ? "var(--vermilion)" : "var(--border)",
                color: theme === t ? "var(--vermilion)" : "var(--ink)",
              }}
            >
              {t === "light" ? "Parchment Light" : "Ink Dark"}
            </button>
          ))}
        </div>
      </div>

      {/* Profile */}
      <div className="border-t pt-8 space-y-5" style={{ borderColor: "var(--border)" }}>
        <h2 className="font-display text-2xl">Default Risk Profile</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium" style={{ color: "var(--ink-muted)" }}>
              Primary role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full border-b bg-transparent py-2.5 text-base font-medium focus:outline-none"
              style={{ borderColor: "var(--border-strong)", color: "var(--ink)" }}
            >
              <option value="depositor">Vault Depositor</option>
              <option value="copier">Copy-Trader</option>
              <option value="operator">Agent Operator</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium" style={{ color: "var(--ink-muted)" }}>
              Daily loss cap
            </label>
            <select
              value={riskCap}
              onChange={(e) => setRiskCap(e.target.value)}
              className="w-full border-b bg-transparent py-2.5 text-base font-medium focus:outline-none"
              style={{ borderColor: "var(--border-strong)", color: "var(--ink)" }}
            >
              <option value="conservative">Conservative (1.5%)</option>
              <option value="balanced">Balanced (3.0%)</option>
              <option value="active">Active (5.0%)</option>
            </select>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={savePrefs}
            className="rounded-[6px] px-6 py-2.5 text-sm font-semibold text-[#faf5ea] cursor-pointer"
            style={{ background: "var(--vermilion)" }}
          >
            Save preferences
          </button>
          {saved && <span className="text-sm" style={{ color: "var(--jade)" }}>Saved locally.</span>}
        </div>
      </div>

      {/* X Layer Precompiles */}
      <div className="border-t pt-8 space-y-5" style={{ borderColor: "var(--border)" }}>
        <h2 className="font-display text-2xl">X Layer Post-Quantum Precompiles</h2>
        <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
          Network: {xLayerMainnet.name} (Chain ID {xLayerMainnet.id}) · RPC {xLayerMainnet.rpcUrls.default.http[0]}
        </p>
        <div className="divide-y border-y" style={{ borderColor: "var(--border)" }}>
          {Object.values(PRECOMPILES).map((pc) => (
            <div key={pc.name} className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-base">{pc.name}</span>
                  <VerifiedSeal label={pc.gas} />
                </div>
                <div className="text-sm" style={{ color: "var(--ink-muted)" }}>{pc.role}</div>
                <div className="text-xs break-all" style={{ color: "var(--ink-faint)" }}>{pc.address}</div>
              </div>
              <a
                href={pc.explorerUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4 shrink-0"
                style={{ color: "var(--vermilion)" }}
              >
                Inspect on OKLink
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
