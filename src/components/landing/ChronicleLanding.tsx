"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUpRight, Shield, Sparkles } from "lucide-react";
import { LandingNav } from "@/components/landing/LandingNav";
import { QiHeroScene } from "@/components/landing/QiHeroScene";
import {
  QiFlywheelArtifact,
  QuantumStormArtifact,
  ReceiptPrinterArtifact,
  WaxSealArtifact,
  XLayerPrecompileArtifact,
} from "@/components/landing/EraVisuals";
import { HighlightPill } from "@/components/BrandMark";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const ERAS = [
  {
    id: "era-seals",
    eraDate: "c. 3000 BCE to 1999",
    wing: "Gallery I · Physical Custody",
    title: "The Age of Seals & Ledgers",
    highlight: "wax, ink, and human witnesses",
    tone: "gold" as const,
    body: "Long before blockchains, empires protected treasuries with carved jade seals and hand-inked ledgers. Ownership was slow, tangible, and easy to inspect. If a seal broke, the theft was unmistakable.",
    Artifact: WaxSealArtifact,
  },
  {
    id: "era-keys",
    eraDate: "2009 to 2025",
    wing: "Gallery II · Elliptic Custody",
    title: "The Age of Glass Keys",
    highlight: "a receipt printer anyone can read",
    tone: "crimson" as const,
    body: "Crypto turned money programmable, yet left custody fragile. Every legacy transaction exposes your elliptic-curve public key on chain. Worse, giving an autonomous AI agent a hot private key means one prompt injection can drain everything.",
    Artifact: ReceiptPrinterArtifact,
  },
  {
    id: "era-storm",
    eraDate: "The Horizon",
    wing: "Gallery III · Q-Day Risk",
    title: "The Coming Quantum Storm",
    highlight: "curves shatter while hashes hold",
    tone: "crimson" as const,
    body: "Quantum machines running Shor's algorithm do not guess passwords. They invert elliptic curves directly. Treasuries built for decades cannot rely on yesterday's cryptography or unguarded AI signers.",
    Artifact: QuantumStormArtifact,
  },
  {
    id: "xlayer",
    eraDate: "2026 · Chain ID 196",
    wing: "Gallery IV · Native Precompiles",
    title: "The New Seal on X Layer",
    highlight: "native post-quantum verification",
    tone: "jade" as const,
    body: "X Layer is the only mainnet with post-quantum signature precompiles built straight into the execution layer. QI pairs both primitives: fast ML-DSA-65 lattice checks for daily agent guardrails, and pure SHA-2 SLH-DSA hash trees for cold vault sovereignty.",
    Artifact: XLayerPrecompileArtifact,
  },
  {
    id: "architecture",
    eraDate: "Present · The Flywheel",
    wing: "Gallery V · Quantum Intelligence",
    title: "The Age of QI",
    highlight: "AI trades, your vault keeps the keys",
    tone: "gold" as const,
    body: "QI unifies sovereign vaults, zero-trust AI trading agents, and community buybacks into one closed flywheel. Agents trade 24/7 inside post-quantum signed rules while principal remains locked behind your cold seal.",
    Artifact: QiFlywheelArtifact,
  },
];

const FOOTER_WORDMARK = ["Q", "I", " ", "·", " ", "气"];

function MonumentalFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });
  const wordmarkY = useTransform(scrollYProgress, [0, 1], [36, 0]);
  const smoothY = useSpring(wordmarkY, { stiffness: 120, damping: 24 });

  return (
    <footer
      ref={footerRef}
      className="relative overflow-hidden border-t pt-20 sm:pt-28"
      style={{
        borderColor: "var(--border)",
        background: "var(--bg-elevated)",
      }}
    >
      {/* Closing CTA band */}
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div
          className="placard-gold relative overflow-hidden rounded-2xl p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8"
        >
          <div className="max-w-2xl space-y-3">
            <div className="text-xs font-code uppercase tracking-[0.22em]" style={{ color: "var(--gold)" }}>
              X Layer Mainnet · Post-Quantum Season
            </div>
            <h2 className="font-editorial text-3xl sm:text-5xl font-medium tracking-tight">
              Step inside the sovereign vault.
            </h2>
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              Explore the QI workspace, inspect ML-DSA-65 agent policies, and preview SLH-DSA cold-key controls before mainnet contracts go live.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/app"
              className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium tracking-wider uppercase transition-transform hover:scale-[1.02]"
              style={{ background: "var(--ink)", color: "var(--bg)" }}
            >
              Launch QI App
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <a
              href="https://www.oklink.com/xlayer"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border px-5 py-3.5 text-sm font-medium transition-colors"
              style={{ borderColor: "var(--border)", color: "var(--ink)" }}
            >
              OKLink Explorer
            </a>
          </div>
        </div>

        {/* Structured link columns */}
        <div
          className="grid grid-cols-2 sm:grid-cols-4 gap-8 py-16 border-b text-sm"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="space-y-3">
            <div className="text-xs font-code uppercase tracking-widest" style={{ color: "var(--gold)" }}>
              Chronicle
            </div>
            <ul className="space-y-2" style={{ color: "var(--ink-muted)" }}>
              <li><a href="#era-seals" className="hover:opacity-100 opacity-85">Age of Seals</a></li>
              <li><a href="#era-keys" className="hover:opacity-100 opacity-85">Age of Glass Keys</a></li>
              <li><a href="#era-storm" className="hover:opacity-100 opacity-85">Quantum Storm</a></li>
              <li><a href="#architecture" className="hover:opacity-100 opacity-85">Age of QI</a></li>
            </ul>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-code uppercase tracking-widest" style={{ color: "var(--gold)" }}>
              Workspace
            </div>
            <ul className="space-y-2" style={{ color: "var(--ink-muted)" }}>
              <li><Link href="/app/vaults" className="hover:opacity-100 opacity-85">Vaults</Link></li>
              <li><Link href="/app/agents" className="hover:opacity-100 opacity-85">Agents</Link></li>
              <li><Link href="/app/arena" className="hover:opacity-100 opacity-85">Arena</Link></li>
              <li><Link href="/app/pulse" className="hover:opacity-100 opacity-85">Pulse</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-code uppercase tracking-widest" style={{ color: "var(--gold)" }}>
              X Layer Mainnet
            </div>
            <ul className="space-y-2" style={{ color: "var(--ink-muted)" }}>
              <li>
                <a
                  href="https://www.oklink.com/xlayer/address/0x786c617965720000000000000000000000000100"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:opacity-100 opacity-85"
                >
                  ML-DSA-65 Precompile
                </a>
              </li>
              <li>
                <a
                  href="https://www.oklink.com/xlayer/address/0x786c617965720000000000000000000000000101"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:opacity-100 opacity-85"
                >
                  SLH-DSA Precompile
                </a>
              </li>
              <li>
                <a
                  href="https://rpc.xlayer.tech"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:opacity-100 opacity-85"
                >
                  Chain ID 196 RPC
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-code uppercase tracking-widest" style={{ color: "var(--gold)" }}>
              Protocol
            </div>
            <ul className="space-y-2" style={{ color: "var(--ink-muted)" }}>
              <li><a href="#economics" className="hover:opacity-100 opacity-85">Fee Schedule</a></li>
              <li><Link href="/app/activity" className="hover:opacity-100 opacity-85">Activity Ledger</Link></li>
              <li><Link href="/app/settings" className="hover:opacity-100 opacity-85">Network Settings</Link></li>
              <li>
                <a
                  href="https://github.com/xElvolution/qi-layer"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:opacity-100 opacity-85"
                >
                  GitHub Repository
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-6 text-xs font-code" style={{ color: "var(--ink-faint)" }}>
          <span>QI (Quantum Intelligence) · qilayer.xyz</span>
          <span>Built on X Layer Mainnet (Chain 196) · Interface Preview</span>
        </div>
      </div>

      {/* Monumental full-bleed animated display wordmark */}
      <motion.div
        style={{ y: smoothY }}
        className="w-full overflow-hidden px-2 pb-10 pt-6 select-none"
      >
        <div
          className="flex w-full items-baseline justify-center gap-[0.04em] leading-[0.98] font-editorial font-medium tracking-[-0.04em]"
          style={{
            fontSize: "clamp(4.8rem, 19vw, 19rem)",
          }}
        >
          {FOOTER_WORDMARK.map((char, index) => (
            <motion.span
              key={index}
              initial={{ opacity: 0, y: 48 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                type: "spring",
                stiffness: 130,
                damping: 20,
                delay: index * 0.065,
              }}
              whileHover={{
                y: -8,
                color: "var(--gold)",
                transition: { type: "spring", stiffness: 300, damping: 18 },
              }}
              className="inline-block cursor-default transition-colors"
              style={{
                color: char === "气" ? "var(--gold)" : "var(--ink)",
                opacity: char === "·" ? 0.35 : 0.94,
              }}
            >
              {char === " " ? " " : char}
            </motion.span>
          ))}
        </div>
      </motion.div>
    </footer>
  );
}

export function ChronicleLanding() {
  const heroTrackRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef<number>(0);
  const [heroPct, setHeroPct] = useState(0);

  useEffect(() => {
    const el = heroTrackRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
          setHeroPct(Math.round(self.progress * 100));
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)", color: "var(--ink)" }}>
      <LandingNav />

      {/* Monumental scroll-driven WebGL Hero Track */}
      <section ref={heroTrackRef} className="relative h-[185vh]">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <div className="absolute inset-0">
            <QiHeroScene scrollProgressRef={scrollProgressRef} />
          </div>

          {/* Subtle vignette for readable museum typography */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, color-mix(in srgb, var(--bg) 62%, transparent) 0%, transparent 28%, transparent 58%, var(--bg) 100%)",
            }}
          />

          {/* Hero overlay placard */}
          <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-5 pt-24 pb-10 sm:px-8 sm:pt-28 sm:pb-12">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="flex flex-wrap items-center justify-between gap-3"
            >
              <span
                className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-code uppercase tracking-[0.2em] backdrop-blur-sm"
                style={{
                  borderColor: "var(--border-gold)",
                  background: "color-mix(in srgb, var(--bg-card) 75%, transparent)",
                  color: "var(--gold)",
                }}
              >
                <Sparkles className="h-3 w-3" />
                X Layer Mainnet · Chain 196 · Post-Quantum Exhibit
              </span>

              <span
                className="hidden sm:inline-flex items-center gap-2 text-xs font-code uppercase tracking-widest"
                style={{ color: "var(--ink-muted)" }}
              >
                Monolith Fracture: {heroPct}%
              </span>
            </motion.div>

            <div className="max-w-3xl space-y-5">
              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 130, damping: 20, delay: 0.1 }}
                className="font-editorial text-5xl sm:text-7xl lg:text-[5.25rem] font-medium leading-[0.96] tracking-tight"
              >
                The Chronicle of{" "}
                <span style={{ color: "var(--gold)" }}>Qi</span>.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.22 }}
                className="max-w-xl text-base sm:text-lg leading-relaxed"
                style={{ color: "var(--ink-muted)" }}
              >
                Autonomous AI agents that trade for you without ever holding your money, sealed by X Layer&apos;s native post-quantum cryptography.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.32 }}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <Link
                  href="/app"
                  className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium tracking-wider uppercase transition-transform hover:scale-[1.02]"
                  style={{ background: "var(--ink)", color: "var(--bg)" }}
                >
                  Enter the Protocol
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <a
                  href="#chronicle"
                  className="inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium backdrop-blur-sm transition-colors"
                  style={{
                    borderColor: "var(--border)",
                    background: "color-mix(in srgb, var(--bg-card) 65%, transparent)",
                    color: "var(--ink)",
                  }}
                >
                  Walk the Chronicle
                  <ArrowDown className="h-4 w-4" />
                </a>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Scroll-driven Museum Exhibit: The Five Eras */}
      <main id="chronicle" className="relative museum-grid">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-20 sm:py-28 space-y-28 sm:space-y-36">
          {ERAS.map((era, idx) => {
            const Artifact = era.Artifact;
            const reversed = idx % 2 === 1;
            return (
              <section
                key={era.id}
                id={era.id}
                className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
              >
                <motion.div
                  initial={{ opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{ type: "spring", stiffness: 150, damping: 22 }}
                  className={`lg:col-span-5 space-y-5 ${reversed ? "lg:order-2" : ""}`}
                >
                  <div className="flex flex-wrap items-center gap-3 text-xs font-code uppercase tracking-[0.18em]">
                    <span
                      className="rounded-sm border px-2.5 py-1"
                      style={{
                        borderColor: "var(--border-gold)",
                        color: "var(--gold)",
                        background: "var(--gold-soft)",
                      }}
                    >
                      {era.eraDate}
                    </span>
                    <span style={{ color: "var(--ink-muted)" }}>{era.wing}</span>
                  </div>

                  <h2 className="font-editorial text-4xl sm:text-5xl font-medium leading-[1.04] tracking-tight">
                    {era.title}
                  </h2>

                  <p className="text-base sm:text-lg leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                    Built around{" "}
                    <HighlightPill tone={era.tone}>{era.highlight}</HighlightPill>.{" "}
                    {era.body}
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ type: "spring", stiffness: 140, damping: 22, delay: 0.08 }}
                  className={`lg:col-span-7 ${reversed ? "lg:order-1" : ""}`}
                >
                  <Artifact />
                </motion.div>
              </section>
            );
          })}
        </div>

        {/* Economics & Honest Status Band */}
        <section
          id="economics"
          className="scroll-mt-24 border-t py-20 sm:py-28"
          style={{
            borderColor: "var(--border)",
            background: "color-mix(in srgb, var(--bg-elevated) 70%, var(--bg))",
          }}
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-12">
            <div className="max-w-2xl space-y-4">
              <div className="text-xs font-code uppercase tracking-[0.2em]" style={{ color: "var(--gold)" }}>
                Sustainable Protocol Economics
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl font-medium leading-tight">
                Real revenue, verified on chain.
              </h2>
              <p className="text-base leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                QI is designed as a durable financial protocol, not a short-lived campaign. Every fee flows transparently on X Layer mainnet.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  metric: "0.3%",
                  label: "Agent Execution Fee",
                  note: "Charged per verified autonomous swap inside a Policy Manifest.",
                },
                {
                  metric: "10%",
                  label: "Copy-Trade Performance Fee",
                  note: "Earned only on realized Arena profits swept back to vaults.",
                },
                {
                  metric: "2 Precompiles",
                  label: "Dual Post-Quantum Security",
                  note: "ML-DSA-65 for active rules and SLH-DSA for cold withdrawals.",
                },
                {
                  metric: "Chain 196",
                  label: "X Layer Mainnet Native",
                  note: "Direct integration with rpc.xlayer.tech and OKLink explorer.",
                },
              ].map((stat) => (
                <div key={stat.label} className="placard rounded-xl p-6 space-y-2.5">
                  <div className="font-editorial text-4xl font-semibold" style={{ color: "var(--gold)" }}>
                    {stat.metric}
                  </div>
                  <div className="font-ui text-sm font-semibold">{stat.label}</div>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                    {stat.note}
                  </p>
                </div>
              ))}
            </div>

            {/* Honest deployment placard */}
            <div
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border px-5 py-4 text-xs font-code"
              style={{
                borderColor: "var(--border-gold)",
                background: "var(--gold-soft)",
              }}
            >
              <div className="flex items-center gap-2.5">
                <Shield className="h-4 w-4 shrink-0" style={{ color: "var(--gold)" }} />
                <span>
                  TRANSPARENCY NOTICE: This interface is live in preview mode while QI smart contracts and mainnet agent runners complete final deployment on X Layer.
                </span>
              </div>
              <Link
                href="/app"
                className="shrink-0 underline underline-offset-4 font-semibold"
                style={{ color: "var(--ink)" }}
              >
                Inspect Workspace
              </Link>
            </div>
          </div>
        </section>
      </main>

      <MonumentalFooter />
    </div>
  );
}
