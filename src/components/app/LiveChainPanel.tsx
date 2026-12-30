"use client";

import React, { useEffect, useState } from "react";
import { Radio, ExternalLink } from "lucide-react";
import { fetchLiveXLayerSnapshot, type LiveChainSnapshot } from "@/lib/xlayerPqc";

export function LiveChainPanel() {
  const [snap, setSnap] = useState<LiveChainSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const poll = async () => {
      try {
        const s = await fetchLiveXLayerSnapshot();
        if (active) {
          setSnap(s);
          setError(null);
        }
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "RPC unavailable");
      }
    };
    poll();
    const id = setInterval(poll, 4500);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-4 border-y py-3.5 text-sm"
      style={{ borderColor: "var(--border)" }}
    >
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <span className="inline-flex items-center gap-2 font-semibold" style={{ color: "var(--ink)" }}>
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600" />
          </span>
          Live X Layer Mainnet
          <span className="font-normal" style={{ color: "var(--ink-faint)" }}>
            (Chain 196)
          </span>
        </span>

        {snap ? (
          <>
            <div className="flex items-center gap-2">
              <span style={{ color: "var(--ink-faint)" }}>Block</span>
              <span className="font-semibold tabular-nums" style={{ color: "var(--ink)" }}>
                #{snap.blockNumber.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span style={{ color: "var(--ink-faint)" }}>Gas</span>
              <span className="font-semibold tabular-nums" style={{ color: "var(--ink)" }}>
                {snap.gasPriceGwei} gwei
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span style={{ color: "var(--ink-faint)" }}>RPC</span>
              <span className="tabular-nums" style={{ color: "var(--ink-muted)" }}>
                {snap.latencyMs} ms
              </span>
            </div>
          </>
        ) : error ? (
          <span style={{ color: "var(--vermilion)" }}>RPC reconnecting...</span>
        ) : (
          <span className="inline-flex items-center gap-1.5" style={{ color: "var(--ink-faint)" }}>
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            Syncing rpc.xlayer.tech...
          </span>
        )}
      </div>

      <a
        href="https://www.oklink.com/xlayer"
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 text-xs font-medium transition-opacity hover:opacity-70"
        style={{ color: "var(--ink-muted)" }}
      >
        rpc.xlayer.tech
        <ExternalLink className="h-3 w-3" />
      </a>
    </div>
  );
}
