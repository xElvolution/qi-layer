"use client";

import React, { useState } from "react";
import { Check, Copy, ExternalLink, RotateCcw } from "lucide-react";
import { useAccount } from "wagmi";
import { PRECOMPILES, xLayerMainnet } from "@/lib/chain";
import { DATA_MODE } from "@/lib/data";
import { useTheme } from "@/components/Providers";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { address, isConnected, chainId } = useAccount();
  const [copied, setCopied] = useState<string | null>(null);

  const copy = (val: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopied(val);
    setTimeout(() => setCopied(null), 1500);
  };

  const replayOnboarding = () => {
    try {
      localStorage.removeItem("qi-onboarded-v1");
    } catch {
      // ignore
    }
    window.location.href = "/app/vaults?onboarding=1";
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-ui text-2xl font-semibold tracking-tight">
          Workspace Settings
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--ink-muted)" }}>
          X Layer mainnet endpoints, post-quantum precompile addresses, theme preference, and onboarding controls.
        </p>
      </div>

      {/* Appearance & Onboarding */}
      <div className="placard rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold">Theme Preference</div>
            <div className="text-xs" style={{ color: "var(--ink-muted)" }}>
              Switch between Obsidian Dark and Illuminated Parchment Light.
            </div>
          </div>
          <div className="inline-flex rounded-lg border p-1" style={{ borderColor: "var(--border)", background: "var(--bg-elevated)" }}>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className="rounded-md px-3.5 py-1.5 text-xs font-medium cursor-pointer"
              style={{
                background: theme === "dark" ? "var(--ink)" : "transparent",
                color: theme === "dark" ? "var(--bg)" : "var(--ink-muted)",
              }}
            >
              Obsidian Dark
            </button>
            <button
              type="button"
              onClick={() => setTheme("light")}
              className="rounded-md px-3.5 py-1.5 text-xs font-medium cursor-pointer"
              style={{
                background: theme === "light" ? "var(--ink)" : "transparent",
                color: theme === "light" ? "var(--bg)" : "var(--ink-muted)",
              }}
            >
              Parchment Light
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-5" style={{ borderColor: "var(--border)" }}>
          <div>
            <div className="text-sm font-semibold">First-Time Walkthrough</div>
            <div className="text-xs" style={{ color: "var(--ink-muted)" }}>
              Replay the 4-step introduction and update your role or risk preset.
            </div>
          </div>
          <button
            type="button"
            onClick={replayOnboarding}
            className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium cursor-pointer"
            style={{ borderColor: "var(--border)", color: "var(--ink)" }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay Onboarding
          </button>
        </div>
      </div>

      {/* X Layer Mainnet Network Config */}
      <div className="placard rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold">X Layer Mainnet Configuration</div>
          <span
            className="rounded-full px-2.5 py-0.5 text-[11px] font-code"
            style={{ background: "var(--gold-soft)", color: "var(--gold)" }}
          >
            Data Mode: {DATA_MODE === "preview" ? "Preview" : "Mainnet"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-code">
          <div className="rounded-lg border p-3.5" style={{ borderColor: "var(--border)", background: "var(--bg-elevated)" }}>
            <div style={{ color: "var(--ink-faint)" }}>CHAIN ID</div>
            <div className="mt-1 font-semibold">{xLayerMainnet.id} ({xLayerMainnet.name})</div>
          </div>
          <div className="rounded-lg border p-3.5" style={{ borderColor: "var(--border)", background: "var(--bg-elevated)" }}>
            <div style={{ color: "var(--ink-faint)" }}>RPC ENDPOINT</div>
            <div className="mt-1 font-semibold truncate">https://rpc.xlayer.tech</div>
          </div>
          <div className="rounded-lg border p-3.5" style={{ borderColor: "var(--border)", background: "var(--bg-elevated)" }}>
            <div style={{ color: "var(--ink-faint)" }}>CONNECTED WALLET</div>
            <div className="mt-1 font-semibold truncate">
              {isConnected && address ? `${address} (Chain ${chainId})` : "Not connected"}
            </div>
          </div>
          <div className="rounded-lg border p-3.5" style={{ borderColor: "var(--border)", background: "var(--bg-elevated)" }}>
            <div style={{ color: "var(--ink-faint)" }}>BLOCK EXPLORER</div>
            <a
              href="https://www.oklink.com/xlayer"
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-flex items-center gap-1 font-semibold hover:underline"
              style={{ color: "var(--jade)" }}
            >
              oklink.com/xlayer
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          <div className="text-xs font-code uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
            Native Post-Quantum Precompiles
          </div>
          {[PRECOMPILES.ML_DSA_65, PRECOMPILES.SLH_DSA_SHA2_128S].map((pc) => (
            <div
              key={pc.address}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 font-code text-xs"
              style={{ borderColor: "var(--border)", background: "var(--bg-elevated)" }}
            >
              <div>
                <span className="font-semibold">{pc.name}</span>
                <span className="ml-2 text-[11px]" style={{ color: "var(--ink-muted)" }}>
                  {pc.address}
                </span>
              </div>
              <button
                type="button"
                onClick={() => copy(pc.address)}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] cursor-pointer"
                style={{ background: "var(--bg-subtle)" }}
              >
                {copied === pc.address ? (
                  <>
                    <Check className="h-3 w-3" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> Copy
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
