"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/BrandMark";

const LINKS = [
  { label: "Chronicle", href: "#chronicle-top" },
  { label: "How it works", href: "#chronicle-city" },
  { label: "Security", href: "#chronicle-finale" },
];

export function LandingNav({ onDarkSky = false }: { onDarkSky?: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolledDark, setScrolledDark] = useState(false);

  useEffect(() => {
    const update = () => {
      const footer = document.getElementById("monumental-footer");
      if (!footer) return;
      const rect = footer.getBoundingClientRect();
      // While inside the storm finale (just above footer), use ivory ink
      const track = document.getElementById("scroll-journey");
      if (track) {
        const tr = track.getBoundingClientRect();
        const total = Math.max(1, tr.height - window.innerHeight);
        const p = Math.min(1, Math.max(0, -tr.top / total));
        setScrolledDark(p > 0.72 && rect.top > 72);
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const lightText = onDarkSky || scrolledDark;
  const fg = lightText ? "#f8f2e6" : "var(--ink)";
  const btnBg = lightText ? "#f5c24c" : "var(--ink)";
  const btnFg = lightText ? "#0a0a0a" : "var(--bg-paper)";

  return (
    <header className="fixed top-0 left-0 right-0 z-40 transition-colors duration-300">
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-6 sm:px-12 lg:px-16">
        <Link href="/" className="focus:outline-none">
          <span
            style={{ color: fg }}
            className="font-display text-[30px] leading-none tracking-[-0.045em]"
          >
            QI
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-9 text-[15px] font-medium">
          {LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="transition-opacity hover:opacity-65"
              style={{ color: fg }}
            >
              {item.label}
            </a>
          ))}
          <ThemeToggle className={lightText ? "!border-white/25 !text-[#f8f2e6]" : ""} />
          <Link
            href="/app"
            className="inline-flex items-center justify-center rounded-[6px] px-5 py-2.5 text-[15px] font-semibold transition-opacity hover:opacity-85"
            style={{ background: btnBg, color: btnFg }}
          >
            Open App
          </Link>
        </nav>

        <div className="flex items-center gap-2.5 md:hidden">
          <ThemeToggle className={lightText ? "!border-white/25 !text-[#f8f2e6]" : ""} />
          <Link
            href="/app"
            className="inline-flex items-center justify-center rounded-[6px] px-3.5 py-2 text-sm font-semibold"
            style={{ background: btnBg, color: btnFg }}
          >
            Open App
          </Link>
          <button
            type="button"
            aria-label="Toggle navigation"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border cursor-pointer"
            style={{
              borderColor: lightText ? "rgba(255,255,255,0.25)" : "var(--border)",
              color: fg,
            }}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div
          className="md:hidden border-b px-6 py-5"
          style={{
            background: "var(--bg-paper)",
            borderColor: "var(--border)",
          }}
        >
          <div className="flex flex-col gap-4 text-base font-medium">
            {LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                style={{ color: "var(--ink)" }}
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
