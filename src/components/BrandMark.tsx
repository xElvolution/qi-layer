"use client";

import React from "react";
import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/Providers";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className="relative flex h-8 w-8 items-center justify-center rounded-sm border transition-colors"
        style={{
          borderColor: "var(--border-gold)",
          background: "var(--gold-soft)",
        }}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="2.5"
            y="2.5"
            width="19"
            height="19"
            rx="2"
            stroke="var(--gold)"
            strokeWidth="1.25"
          />
          <circle
            cx="12"
            cy="12"
            r="5.2"
            stroke="var(--ink)"
            strokeWidth="1.5"
          />
          <path
            d="M14.8 14.8L18.5 18.5"
            stroke="var(--jade)"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="1.4" fill="var(--gold)" />
        </svg>
      </span>
      <span className="flex items-baseline gap-1.5">
        <span className="font-ui text-base font-semibold tracking-[0.18em] uppercase">
          QI
        </span>
        {!compact && (
          <span
            className="font-editorial text-sm italic"
            style={{ color: "var(--gold)" }}
          >
            气
          </span>
        )}
      </span>
    </span>
  );
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Switch to parchment light theme" : "Switch to obsidian dark theme"}
      title={theme === "dark" ? "Parchment Light" : "Obsidian Dark"}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer ${className}`}
      style={{
        borderColor: "var(--border)",
        background: "var(--bg-subtle)",
        color: "var(--ink)",
      }}
    >
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

export function HighlightPill({
  children,
  tone = "gold",
}: {
  children: React.ReactNode;
  tone?: "gold" | "jade" | "crimson";
}) {
  const bg =
    tone === "jade"
      ? "var(--jade-soft)"
      : tone === "crimson"
      ? "var(--crimson-soft)"
      : "var(--gold-soft)";
  const border =
    tone === "jade"
      ? "var(--jade)"
      : tone === "crimson"
      ? "var(--crimson)"
      : "var(--gold)";

  return (
    <span className="relative isolate inline-block px-2 py-0.5 mx-0.5 font-medium" style={{ color: "var(--ink)" }}>
      <motion.span
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ type: "spring", stiffness: 220, damping: 24, delay: 0.1 }}
        style={{
          originX: 0,
          background: bg,
          borderColor: border,
        }}
        className="absolute inset-0 z-0 rounded-sm border-b"
      />
      <span className="relative z-10">{children}</span>
    </span>
  );
}
