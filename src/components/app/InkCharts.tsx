"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { RedSealStamp } from "@/components/BrandMark";

export interface ChartPoint {
  label: string;
  value: number;
}

export function InkAreaChart({
  data,
  height = 210,
  prefix = "$",
  suffix = "",
  accent = "var(--vermilion)",
}: {
  data: ChartPoint[];
  height?: number;
  prefix?: string;
  suffix?: string;
  accent?: string;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const w = 640;
  const h = height;
  const padX = 12;
  const padY = 18;

  const min = Math.min(...data.map((d) => d.value));
  const max = Math.max(...data.map((d) => d.value));
  const span = Math.max(1, max - min);

  const coords = data.map((d, i) => {
    const x = padX + (i / Math.max(1, data.length - 1)) * (w - padX * 2);
    const y = h - padY - ((d.value - min) / span) * (h - padY * 2);
    return { x, y, ...d };
  });

  const lineD = coords.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const areaD = `${lineD} L ${coords[coords.length - 1].x.toFixed(1)} ${h} L ${coords[0].x.toFixed(1)} ${h} Z`;

  const active = hoverIdx !== null ? coords[hoverIdx] : coords[coords.length - 1];

  return (
    <div className="w-full">
      <div className="mb-3 flex items-baseline justify-between">
        <div>
          <span className="font-display text-3xl tabular-nums" style={{ color: "var(--ink)" }}>
            {prefix}{active.value.toLocaleString()}{suffix}
          </span>
          <span className="ml-3 text-xs" style={{ color: "var(--ink-faint)" }}>
            {active.label}
          </span>
        </div>
        <span className="text-xs" style={{ color: "var(--ink-faint)" }}>
          Hover curve to inspect
        </span>
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full overflow-visible select-none"
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="qiInkAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.22" />
            <stop offset="100%" stopColor={accent} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Subtle horizontal hairlines */}
        {[0.25, 0.5, 0.75].map((r) => (
          <line
            key={r}
            x1={padX}
            x2={w - padX}
            y1={h * r}
            y2={h * r}
            stroke="var(--border)"
            strokeDasharray="3 4"
          />
        ))}

        <path d={areaD} fill="url(#qiInkAreaGrad)" />

        <motion.path
          d={lineD}
          fill="none"
          stroke={accent}
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Active point */}
        <circle cx={active.x} cy={active.y} r={4.5} fill={accent} />
        <circle cx={active.x} cy={active.y} r={9} fill={accent} opacity={0.18} />

        {/* Interactive hit zones */}
        {coords.map((p, i) => (
          <rect
            key={p.label}
            x={p.x - w / data.length / 2}
            y={0}
            width={w / data.length}
            height={h}
            fill="transparent"
            className="cursor-crosshair"
            onMouseEnter={() => setHoverIdx(i)}
          />
        ))}
      </svg>
    </div>
  );
}

export function InkSparkline({
  values,
  positive = true,
}: {
  values: number[];
  positive?: boolean;
}) {
  const w = 112;
  const h = 32;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(0.01, max - min);
  const pts = values
    .map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * w;
      const y = h - 3 - ((v - min) / span) * (h - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-8 w-28 overflow-visible">
      <polyline
        fill="none"
        stroke={positive ? "#15803d" : "var(--vermilion)"}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts}
      />
    </svg>
  );
}

export function SignedPolicyScroll({
  agentName,
  policyHash,
  rules,
  signedAt,
}: {
  agentName: string;
  policyHash: string;
  rules: { label: string; value: string }[];
  signedAt: string;
}) {
  return (
    <div
      className="relative overflow-hidden border-y-2 py-7 px-6 sm:px-8"
      style={{
        borderColor: "var(--ink)",
        background: "color-mix(in srgb, var(--bg-paper) 75%, var(--vermilion) 3%)",
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5" style={{ borderColor: "var(--border)" }}>
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--vermilion)" }}>
            Signed Sovereign Charter · ML-DSA-65
          </div>
          <h3 className="font-display mt-1 text-2xl sm:text-3xl" style={{ color: "var(--ink)" }}>
            {agentName} Rule Scroll
          </h3>
        </div>
        <RedSealStamp size={52} label="气" rotate={-6} />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {rules.map((r) => (
          <div key={r.label} className="border-b pb-3" style={{ borderColor: "var(--border)" }}>
            <div className="text-xs" style={{ color: "var(--ink-faint)" }}>
              {r.label}
            </div>
            <div className="mt-1 text-sm font-semibold" style={{ color: "var(--ink)" }}>
              {r.value}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: "var(--ink-faint)" }}>
        <span className="font-mono">Policy Digest: {policyHash}</span>
        <span>Sealed {signedAt}</span>
      </div>
    </div>
  );
}
