"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { BrandMark, ThemeToggle } from "@/components/BrandMark";

const NAV_LINKS = [
  { label: "Chronicle", href: "#chronicle" },
  { label: "X Layer", href: "#xlayer" },
  { label: "Architecture", href: "#architecture" },
  { label: "Economics", href: "#economics" },
];

export function LandingNav() {
  const [open, setOpen] = useState(false);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 border-b backdrop-blur-md transition-colors"
      style={{
        borderColor: "var(--border)",
        background: "color-mix(in srgb, var(--bg) 78%, transparent)",
      }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="focus:outline-none">
          <BrandMark />
        </Link>

        <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm tracking-wide transition-colors hover:opacity-100 opacity-75"
              style={{ color: "var(--ink)" }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/app"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium tracking-wider uppercase transition-transform hover:scale-[1.02]"
            style={{
              background: "var(--ink)",
              color: "var(--bg)",
            }}
          >
            Open App
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-full border cursor-pointer"
            style={{ borderColor: "var(--border)", color: "var(--ink)" }}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div
          className="md:hidden border-t px-5 py-5 space-y-4"
          style={{
            borderColor: "var(--border)",
            background: "var(--bg-elevated)",
          }}
        >
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="text-base font-medium py-1"
                style={{ color: "var(--ink)" }}
              >
                {item.label}
              </a>
            ))}
          </div>
          <Link
            href="/app"
            onClick={() => setOpen(false)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium tracking-wider uppercase"
            style={{ background: "var(--ink)", color: "var(--bg)" }}
          >
            Open App
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </header>
  );
}
