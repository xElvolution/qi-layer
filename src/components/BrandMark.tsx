"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/Providers";

export function BrandMark({
  compact = false,
  withSeal = false,
}: {
  compact?: boolean;
  withSeal?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className="font-display text-[30px] leading-none tracking-[-0.045em]"
        style={{ color: "var(--ink)" }}
      >
        QI
      </span>
      {withSeal && !compact && <RedSealStamp size={22} animate={false} />}
    </span>
  );
}

export function RedSealStamp({
  size = 56,
  label = "气",
  rotate = -4,
  animate = true,
  delay = 0,
  className = "",
}: {
  size?: number;
  label?: string;
  rotate?: number;
  animate?: boolean;
  delay?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const shouldAnimate = animate && !reduced;

  const inner = (
    <span
      className={`inline-flex items-center justify-center select-none ${className}`}
      style={{
        width: size,
        height: size,
        border: `${Math.max(1.5, size * 0.045)}px solid var(--vermilion)`,
        borderRadius: Math.max(2, size * 0.06),
        color: "var(--vermilion)",
        background: "color-mix(in srgb, var(--vermilion) 6%, transparent)",
        boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--vermilion) 28%, transparent)",
        transform: shouldAnimate ? undefined : `rotate(${rotate}deg)`,
      }}
      aria-hidden="true"
    >
      <span
        style={{
          fontSize: size * 0.56,
          lineHeight: 1,
          fontWeight: 700,
          fontFamily: '"Noto Serif CJK SC", "Songti SC", Georgia, serif',
        }}
      >
        {label}
      </span>
    </span>
  );

  if (!shouldAnimate) return inner;

  return (
    <motion.span
      className="inline-block"
      initial={{ scale: 1.55, rotate: rotate - 11, opacity: 0 }}
      whileInView={{ scale: 1, rotate, opacity: 0.92 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{
        type: "spring",
        stiffness: 290,
        damping: 20,
        delay,
      }}
    >
      {inner}
    </motion.span>
  );
}

export function VerifiedSeal({ label = "Sealed" }: { label?: string }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-medium"
      style={{ color: "var(--vermilion)" }}
    >
      <span
        className="inline-flex h-4 w-4 items-center justify-center rounded-[2px] border text-[10px] font-bold leading-none"
        style={{
          borderColor: "var(--vermilion)",
          background: "var(--vermilion-soft)",
        }}
        aria-hidden="true"
      >
        气
      </span>
      <span>{label}</span>
    </span>
  );
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Switch to parchment light theme" : "Switch to ink dark theme"}
      title={theme === "dark" ? "Parchment Light" : "Ink Dark"}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-[6px] border transition-colors cursor-pointer ${className}`}
      style={{
        borderColor: "var(--border)",
        background: "transparent",
        color: "var(--ink)",
      }}
    >
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
