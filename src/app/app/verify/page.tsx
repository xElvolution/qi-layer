"use client";

import React from "react";
import { LiveChainPanel } from "@/components/app/LiveChainPanel";
import { PqcLiveVerifier } from "@/components/app/PqcLiveVerifier";
import { VerifiedSeal } from "@/components/BrandMark";

export default function VerifyPqcPage() {
  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <VerifiedSeal label="Live X Layer Mainnet (Chain 196)" />
        </div>
        <h1 className="font-display text-4xl sm:text-5xl tracking-[-0.04em]" style={{ color: "var(--ink)" }}>
          Verify a Post-Quantum Signature Live
        </h1>
        <p className="max-w-2xl text-base leading-relaxed" style={{ color: "var(--ink-muted)" }}>
          Generate a real FIPS 204 (ML-DSA-65) or FIPS 205 (SLH-DSA-SHA2-128s) keypair right in your browser, sign any message, and verify it live against X Layer Mainnet&apos;s native precompiles. Flip a single byte to watch the chain reject forgery instantly.
        </p>
      </div>

      <LiveChainPanel />

      <PqcLiveVerifier />

      {/* Technical reference strip */}
      <div className="grid grid-cols-1 gap-8 border-t pt-8 sm:grid-cols-2" style={{ borderColor: "var(--border)" }}>
        <div>
          <div className="font-display text-xl" style={{ color: "var(--ink)" }}>
            ML-DSA-65 Agent Seal
          </div>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
            Used for high-frequency QI Mind agent policy manifests and trade authorizations. Public key is 1,952 bytes, signature is 3,309 bytes, verified on-chain at <code className="text-xs">0x786c...0100</code>.
          </p>
        </div>
        <div>
          <div className="font-display text-xl" style={{ color: "var(--ink)" }}>
            SLH-DSA-SHA2-128s Vault Cold Seal
          </div>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
            Hash-based stateless cold root seal guarding QI Core vault principal withdrawals and Quantum Freeze. Fixed 7,920-byte calldata at <code className="text-xs">0x786c...0101</code> for 30,000 flat gas.
          </p>
        </div>
      </div>
    </div>
  );
}
