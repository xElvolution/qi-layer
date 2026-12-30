"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  Bot,
  Flame,
  Lock,
  Menu,
  Settings,
  Trophy,
  Wallet,
  X,
} from "lucide-react";
import { useAccount, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import { injected } from "wagmi/connectors";
import { xLayerMainnet } from "@/lib/chain";
import { DATA_MODE } from "@/lib/data";
import { BrandMark, ThemeToggle } from "@/components/BrandMark";
import { AppOnboarding } from "@/components/app/AppOnboarding";

const NAV_ITEMS = [
  { label: "Vaults", href: "/app/vaults", icon: Lock },
  { label: "Agents", href: "/app/agents", icon: Bot },
  { label: "Arena", href: "/app/arena", icon: Trophy },
  { label: "Pulse", href: "/app/pulse", icon: Flame },
  { label: "Activity", href: "/app/activity", icon: Activity },
  { label: "Settings", href: "/app/settings", icon: Settings },
];

function WalletControl() {
  const { address, isConnected, chainId } = useAccount();
  const { connect, error: connectError } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain } = useSwitchChain();
  const [notice, setNotice] = useState<string | null>(null);

  const handleConnect = () => {
    setNotice(null);
    if (typeof window !== "undefined" && !(window as unknown as { ethereum?: unknown }).ethereum) {
      setNotice("No browser wallet detected. Install OKX Wallet or MetaMask for X Layer (196).");
      setTimeout(() => setNotice(null), 4000);
      return;
    }
    connect({ connector: injected(), chainId: xLayerMainnet.id });
  };

  if (isConnected && address) {
    const wrongChain = chainId !== xLayerMainnet.id;
    return (
      <div className="flex items-center gap-2">
        {wrongChain && (
          <button
            type="button"
            onClick={() => switchChain({ chainId: xLayerMainnet.id })}
            className="rounded-full px-3 py-1.5 text-xs font-medium cursor-pointer"
            style={{ background: "var(--crimson-soft)", color: "var(--crimson)" }}
          >
            Switch to X Layer
          </button>
        )}
        <button
          type="button"
          onClick={() => disconnect()}
          className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-code cursor-pointer"
          style={{
            borderColor: "var(--border-gold)",
            background: "var(--gold-soft)",
            color: "var(--ink)",
          }}
        >
          <span className="h-2 w-2 rounded-full" style={{ background: "var(--jade)" }} />
          {address.slice(0, 6)}...{address.slice(-4)}
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleConnect}
        className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium tracking-wide transition-transform hover:scale-[1.02] cursor-pointer"
        style={{ background: "var(--ink)", color: "var(--bg)" }}
      >
        <Wallet className="h-3.5 w-3.5" />
        Connect Wallet
      </button>
      {(notice || connectError) && (
        <div
          className="absolute right-0 top-11 z-40 w-64 rounded-lg border p-3 text-xs leading-snug shadow-lg"
          style={{
            borderColor: "var(--border-gold)",
            background: "var(--bg-card)",
            color: "var(--ink)",
          }}
        >
          {notice ?? connectError?.message}
        </div>
      )}
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [checkedOnboarding, setCheckedOnboarding] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const force = params.get("onboarding") === "1";
      const done = localStorage.getItem("qi-onboarded-v1") === "true";
      if (force || !done) {
        setShowOnboarding(true);
      }
    } catch {
      // ignore
    }
    setCheckedOnboarding(true);
  }, []);

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg)", color: "var(--ink)" }}>
      {checkedOnboarding && showOnboarding && (
        <AppOnboarding onComplete={() => setShowOnboarding(false)} />
      )}

      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:flex w-60 shrink-0 flex-col justify-between border-r px-4 py-5 sticky top-0 h-screen"
        style={{
          borderColor: "var(--border)",
          background: "var(--bg-elevated)",
        }}
      >
        <div className="space-y-7">
          <div className="px-2 flex items-center justify-between">
            <Link href="/app/vaults">
              <BrandMark />
            </Link>
          </div>

          <nav className="space-y-1" aria-label="Workspace navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors"
                  style={{
                    background: active ? "var(--gold-soft)" : "transparent",
                    color: active ? "var(--ink)" : "var(--ink-muted)",
                    borderLeft: active
                      ? "2px solid var(--gold)"
                      : "2px solid transparent",
                  }}
                >
                  <Icon
                    className="h-4 w-4"
                    style={{ color: active ? "var(--gold)" : "var(--ink-muted)" }}
                  />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t pt-4" style={{ borderColor: "var(--border)" }}>
          <div
            className="rounded-lg border px-3 py-2.5 text-[11px] font-code space-y-1"
            style={{
              borderColor: "var(--border)",
              background: "var(--bg-card)",
              color: "var(--ink-muted)",
            }}
          >
            <div className="flex items-center justify-between">
              <span>Network</span>
              <span style={{ color: "var(--jade)" }}>X Layer · 196</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Data</span>
              <span style={{ color: "var(--gold)" }}>
                {DATA_MODE === "preview" ? "Preview" : "Mainnet"}
              </span>
            </div>
          </div>

          <Link
            href="/"
            className="flex items-center gap-2 px-2 py-1.5 text-xs transition-opacity hover:opacity-100 opacity-70"
            style={{ color: "var(--ink-muted)" }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Chronicle
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header
          className="sticky top-0 z-30 flex h-16 items-center justify-between border-b px-4 sm:px-6 backdrop-blur-md"
          style={{
            borderColor: "var(--border)",
            background: "color-mix(in srgb, var(--bg) 82%, transparent)",
          }}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle workspace menu"
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border cursor-pointer"
              style={{ borderColor: "var(--border)", color: "var(--ink)" }}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <div className="lg:hidden">
              <BrandMark compact />
            </div>

            <div className="hidden sm:flex items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-code"
                style={{
                  borderColor: "var(--border)",
                  background: "var(--bg-elevated)",
                  color: "var(--ink-muted)",
                }}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--jade)" }} />
                X Layer Mainnet · 196
              </span>
              {DATA_MODE === "preview" && (
                <span
                  className="inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-code"
                  style={{
                    background: "var(--gold-soft)",
                    color: "var(--gold)",
                  }}
                >
                  Preview Mode · Contracts Deploying Soon
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <WalletControl />
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            className="lg:hidden border-b px-4 py-4 space-y-1"
            style={{
              borderColor: "var(--border)",
              background: "var(--bg-elevated)",
            }}
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium"
                  style={{
                    background: active ? "var(--gold-soft)" : "transparent",
                    color: active ? "var(--ink)" : "var(--ink-muted)",
                  }}
                >
                  <Icon className="h-4 w-4" style={{ color: active ? "var(--gold)" : "var(--ink-muted)" }} />
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 px-3 pt-3 text-xs"
              style={{ color: "var(--ink-muted)" }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Chronicle
            </Link>
          </div>
        )}

        {/* Workspace body */}
        <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
