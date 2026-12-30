"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, ShieldAlert, Sparkles, Flame, Loader2 } from "lucide-react";
import {
  generateAndSignPqc,
  verifyOnXLayerMainnet,
  bytesToHex,
  ML_DSA_PRECOMPILE,
  SLH_DSA_PRECOMPILE,
  type PqcScheme,
  type PqcSignatureBundle,
  type PqcVerifyResult,
} from "@/lib/xlayerPqc";

export function PqcLiveVerifier() {
  const [scheme, setScheme] = useState<PqcScheme>("ml-dsa-65");
  const [message, setMessage] = useState(
    "QI Sovereign Policy: authorize Jade Arbiter max 12% position on X Layer Mainnet (Chain 196)"
  );
  const [bundle, setBundle] = useState<PqcSignatureBundle | null>(null);
  const [result, setResult] = useState<PqcVerifyResult | null>(null);
  const [busy, setBusy] = useState<"sign" | "tamper" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runLiveVerify = async () => {
    setBusy("sign");
    setError(null);
    try {
      // Yield a frame so spinner paints cleanly before heavy crypto
      await new Promise((r) => setTimeout(r, 30));
      const b = await generateAndSignPqc(scheme, message);
      setBundle(b);
      const v = await verifyOnXLayerMainnet(b, false);
      setResult(v);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Precompile verification failed");
    } finally {
      setBusy(null);
    }
  };

  const runTamperTest = async () => {
    if (!bundle) return;
    setBusy("tamper");
    setError(null);
    try {
      const v = await verifyOnXLayerMainnet(bundle, true);
      setResult(v);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tamper test failed");
    } finally {
      setBusy(null);
    }
  };

  const switchScheme = (next: PqcScheme) => {
    setScheme(next);
    setBundle(null);
    setResult(null);
    setError(null);
  };

  const precompileAddr = scheme === "ml-dsa-65" ? ML_DSA_PRECOMPILE : SLH_DSA_PRECOMPILE;

  return (
    <div className="space-y-8">
      {/* Scheme Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-6">
          {(
            [
              { id: "ml-dsa-65", label: "ML-DSA-65 (Agent Seal)", spec: "FIPS 204 · 0x...0100" },
              { id: "slh-dsa-sha2-128s", label: "SLH-DSA-SHA2-128s (Vault Cold Seal)", spec: "FIPS 205 · 0x...0101" },
            ] as const
          ).map((tab) => {
            const active = scheme === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchScheme(tab.id)}
                className="relative pb-2 text-left cursor-pointer transition-opacity"
                style={{ opacity: active ? 1 : 0.55 }}
              >
                <div className="text-base font-bold" style={{ color: "var(--ink)" }}>
                  {tab.label}
                </div>
                <div className="text-xs" style={{ color: "var(--ink-faint)" }}>
                  {tab.spec}
                </div>
                {active && (
                  <motion.div
                    layoutId="pqc-tab-underline"
                    className="absolute bottom-[-17px] left-0 right-0 h-[2px]"
                    style={{ background: "var(--vermilion)" }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <span
          className="inline-flex items-center gap-1.5 text-xs font-semibold"
          style={{ color: "#15803d" }}
        >
          <span className="h-2 w-2 rounded-full bg-emerald-600" />
          Live Mainnet Precompile Call
        </span>
      </div>

      {/* Input & Controls */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: "var(--ink)" }}>
              Message to sign in-browser ({scheme === "slh-dsa-sha2-128s" ? "SHA-256 hashed to 32 bytes for precompile" : "raw UTF-8 bytes"})
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-[6px] border px-4 py-3 text-sm leading-relaxed focus:outline-none"
              style={{
                background: "transparent",
                borderColor: "var(--border-strong)",
                color: "var(--ink)",
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={runLiveVerify}
              disabled={busy !== null}
              data-testid="pqc-verify-btn"
              className="inline-flex items-center gap-2 rounded-[6px] px-5 py-3 text-sm font-semibold text-[#faf5ea] transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
              style={{ background: "var(--vermilion)" }}
            >
              {busy === "sign" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {busy === "sign" ? "Signing & calling Chain 196..." : "Generate, Sign & Verify Live"}
            </button>

            <button
              type="button"
              onClick={runTamperTest}
              disabled={!bundle || busy !== null}
              data-testid="pqc-tamper-btn"
              className="inline-flex items-center gap-2 rounded-[6px] border px-5 py-3 text-sm font-semibold transition-opacity hover:opacity-80 disabled:opacity-35 cursor-pointer"
              style={{
                borderColor: "var(--border-strong)",
                color: "var(--ink)",
              }}
            >
              {busy === "tamper" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Flame className="h-4 w-4" style={{ color: "var(--vermilion)" }} />
              )}
              Tamper 1 Byte & Re-verify
            </button>
          </div>

          <div className="text-xs leading-relaxed" style={{ color: "var(--ink-faint)" }}>
            Precompile address: <span style={{ color: "var(--ink-muted)" }}>{precompileAddr}</span>
            <br />
            Wire format:{" "}
            {scheme === "ml-dsa-65"
              ? "pk (1,952 bytes) || sig (3,309 bytes) || msg"
              : "pk (32 bytes) || msg (32 bytes) || sig (7,856 bytes) = 7,920 bytes fixed · 30,000 gas"}
          </div>

          {error && (
            <div className="text-sm font-medium" style={{ color: "var(--vermilion)" }}>
              {error}
            </div>
          )}
        </div>

        {/* Live Precompile Result & Animated Seal Stamp */}
        <div
          className="lg:col-span-5 flex flex-col justify-between border-t pt-6 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0"
          style={{ borderColor: "var(--border)" }}
        >
          <AnimatePresence mode="wait">
            {result && bundle ? (
              <motion.div
                key={result.tampered ? "tampered" : "valid"}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-5"
              >
                {/* Animated Vermilion / Rejected Seal Stamp */}
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {result.valid ? (
                      <ShieldCheck className="h-7 w-7 text-emerald-600" />
                    ) : (
                      <ShieldAlert className="h-7 w-7" style={{ color: "var(--vermilion)" }} />
                    )}
                    <div>
                      <div className="font-display text-2xl leading-none" style={{ color: "var(--ink)" }}>
                        {result.valid ? "Seal Verified" : "Forgery Rejected"}
                      </div>
                      <div className="mt-1 text-xs" style={{ color: "var(--ink-faint)" }}>
                        {result.tampered
                          ? `Flipped 1 byte at offset ${result.tamperOffset} -> precompile returned 0`
                          : `eth_call succeeded at X Layer block #${result.blockNumber}`}
                      </div>
                    </div>
                  </div>

                  <motion.div
                    initial={{ scale: 2.1, rotate: -18, opacity: 0 }}
                    animate={{ scale: 1, rotate: result.valid ? -5 : 9, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 320, damping: 18 }}
                    className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-[4px] border-2 select-none"
                    style={{
                      borderColor: result.valid ? "var(--vermilion)" : "var(--ink-faint)",
                      color: result.valid ? "var(--vermilion)" : "var(--ink-faint)",
                    }}
                  >
                    <span className="text-2xl leading-none font-bold">{result.valid ? "气" : "破"}</span>
                    <span className="text-[9px] font-bold tracking-wider uppercase mt-0.5">
                      {result.valid ? "VALID" : "VOID"}
                    </span>
                  </motion.div>
                </div>

                {/* Exact Raw Mainnet Return Proof */}
                <div className="space-y-2 border-t pt-4 text-xs" style={{ borderColor: "var(--border)" }}>
                  <div className="flex justify-between gap-2">
                    <span style={{ color: "var(--ink-faint)" }}>eth_call return word</span>
                    <span
                      data-testid="pqc-raw-return"
                      className="font-mono font-semibold break-all text-right"
                      style={{ color: result.valid ? "#15803d" : "var(--vermilion)" }}
                    >
                      {result.rawReturnHex}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--ink-faint)" }}>Calldata size</span>
                    <span style={{ color: "var(--ink)" }}>{result.calldataByteLength.toLocaleString()} bytes</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--ink-faint)" }}>Browser keygen / sign</span>
                    <span style={{ color: "var(--ink)" }}>{bundle.keygenMs} ms / {bundle.signMs} ms</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--ink-faint)" }}>Mainnet eth_call latency</span>
                    <span style={{ color: "var(--ink)" }}>{result.ethCallMs} ms</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span style={{ color: "var(--ink-faint)" }}>Public key head</span>
                    <span className="font-mono truncate max-w-[200px]" style={{ color: "var(--ink-muted)" }}>
                      {bytesToHex(bundle.publicKey).slice(0, 26)}...
                    </span>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex h-full flex-col justify-center py-6 text-sm"
                style={{ color: "var(--ink-muted)" }}
              >
                <div className="font-display text-xl mb-2" style={{ color: "var(--ink)" }}>
                  Ready to verify on Chain 196
                </div>
                <p className="leading-relaxed">
                  Click <strong>Generate, Sign & Verify Live</strong> to mint a real post-quantum keypair in your browser, sign the message above, and execute an authentic <code className="text-xs">eth_call</code> against X Layer Mainnet&apos;s native precompile.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
