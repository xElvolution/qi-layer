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
  ShieldCheck,
  Trophy,
  Wallet,
  X,
} from "lucide-react";
import { useAccount, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import { injected } from "wagmi/connectors";
import { xLayerMainnet } from "@/lib/chain";
import { DATA_MODE } from "@/lib/data";
import { BrandMark, ThemeToggle, VerifiedSeal } from "@/components/BrandMark";
import { AppOnboarding } from "@/components/app/AppOnboarding";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/app/vaults", icon: Lock },
  { label: "Verify PQ", href: "/app/verify", icon: ShieldCheck },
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
    if (
      typeof window !== "undefined" &&
      !(window as unknown as { ethereum?: unknown }).ethereum
    ) {
      setNotice("No browser wallet detected. Install OKX Wallet or MetaMask for X Layer (196).");
      setTimeout(() => setNotice(null), 4000);
      return;
    }
    connect({ connector: injected(), chainId: xLayerMainnet.id });
  };

  if (isConnected && address) {
    const wrongChain = chainId !== xLayerMainnet.id;
    return (
      <div className="flex items-center gap-2.5">
        {wrongChain && (
          <button
            type="button"
            onClick={() => switchChain({ chainId: xLayerMainnet.id })}
            className="rounded-[6px] px-3 py-1.5 text-xs font-semibold text-[#faf5ea] cursor-pointer"
            style={{ background: "var(--vermilion)" }}
          >
            Switch to X Layer
          </button>
        )}
        <button
          type="button"
          onClick={() => disconnect()}
          className="inline-flex items-center gap-2 rounded-[6px] border px-3.5 py-2 text-xs font-medium cursor-pointer"
          style={{
            borderColor: "var(--border-strong)",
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
        className="inline-flex items-center gap-2 rounded-[6px] px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-85 cursor-pointer"
        style={{ background: "var(--ink)", color: "var(--bg-paper)" }}
      >
        <Wallet className="h-4 w-4" />
        Connect Wallet
      </button>
      {(notice || connectError) && (
        <div
          className="absolute right-0 top-12 z-40 w-64 border p-3.5 text-xs leading-relaxed"
          style={{
            borderColor: "var(--border-strong)",
            background: "var(--bg-paper)",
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
      setShowOnboarding(force || !done);
    } catch {
      setShowOnboarding(false);
    } finally {
      setCheckedOnboarding(true);
    }
  }, []);

  return (
    <div
      className="min-h-screen"
      style={{ background: "var(--bg-paper)", color: "var(--ink)" }}
    >
      {checkedOnboarding && showOnboarding && (
        <AppOnboarding onComplete={() => setShowOnboarding(false)} />
      )}

      {/* Top hairline bar */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          borderColor: "var(--border)",
          background: "color-mix(in srgb, var(--bg-paper) 90%, transparent)",
        }}
      >
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-5">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border lg:hidden cursor-pointer"
              style={{ borderColor: "var(--border)", color: "var(--ink)" }}
            >
              <Menu className="h-4 w-4" />
            </button>

            <Link href="/app/vaults" className="focus:outline-none">
              <BrandMark withSeal />
            </Link>

            <span
              className="hidden sm:inline-block h-4 w-px"
              style={{ background: "var(--border)" }}
            />

            <div className="hidden sm:flex items-center gap-3 text-xs font-medium">
              <span style={{ color: "var(--ink-muted)" }}>X Layer (196)</span>
              {DATA_MODE === "preview" && (
                <VerifiedSeal label="Preview data" />
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden md:inline-flex items-center gap-1.5 text-sm font-medium transition-opacity hover:opacity-65"
              style={{ color: "var(--ink-muted)" }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Chronicle
            </Link>
            <ThemeToggle />
            <WalletControl />
          </div>
        </div>
      </header>

      {/* Main layout: hairline sidebar + spacious editorial canvas */}
      <div className="mx-auto flex max-w-[1400px]">
        <aside
          className="hidden lg:flex w-60 shrink-0 flex-col justify-between border-r px-6 py-10 min-h-[calc(100vh-4rem)]"
          style={{ borderColor: "var(--border)" }}
        >
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 py-2.5 text-[15px] font-medium transition-colors"
                  style={{
                    color: active ? "var(--vermilion)" : "var(--ink-muted)",
                    borderLeft: active ? "2px solid var(--vermilion)" : "2px solid transparent",
                    paddingLeft: "14px",
                  }}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div
            className="border-t pt-6 text-xs leading-relaxed space-y-2"
            style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
          >
            <VerifiedSeal label="Post-quantum active" />
            <p>
              Principal is protected by SLH-DSA. Agent policies verify through ML-DSA-65 on X Layer.
            </p>
            <button
              type="button"
              onClick={() => setShowOnboarding(true)}
              className="mt-2 inline-block text-xs font-semibold underline underline-offset-4 cursor-pointer"
              style={{ color: "var(--ink)" }}
            >
              Replay welcome guide
            </button>
          </div>
        </aside>

        {/* Mobile slide-over nav */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setMobileOpen(false)}
            />
            <div
              className="relative z-10 flex w-72 flex-col justify-between p-6"
              style={{ background: "var(--bg-paper)", color: "var(--ink)" }}
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b" style={{ borderColor: "var(--border)" }}>
                  <BrandMark withSeal />
                  <button
                    type="button"
                    aria-label="Close navigation"
                    onClick={() => setMobileOpen(false)}
                    className="p-1.5 cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <nav className="mt-6 space-y-2">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href || pathname.startsWith(item.href + "/");
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-3 py-2.5 text-base font-medium"
                        style={{
                          color: active ? "var(--vermilion)" : "var(--ink)",
                        }}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>
              <div className="border-t pt-5" style={{ borderColor: "var(--border)" }}>
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-2 text-sm font-medium"
                  style={{ color: "var(--ink-muted)" }}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Chronicle
                </Link>
              </div>
            </div>
          </div>
        )}

        <main className="min-w-0 flex-1 px-5 py-8 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
          {children}
        </main>
      </div>
    </div>
  );
}
