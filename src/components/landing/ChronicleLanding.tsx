"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown, ArrowRight } from "lucide-react";
import { useTheme } from "@/components/Providers";
import { RedSealStamp } from "@/components/BrandMark";
import { LandingNav } from "@/components/landing/LandingNav";
import { ChronicleAfterword } from "@/components/landing/ChronicleAfterword";
import type { WorldScrollState } from "@/components/landing/QiInkWorld3D";

gsap.registerPlugin(ScrollTrigger);

const QiInkWorld3D = dynamic(
  () => import("@/components/landing/QiInkWorld3D").then((m) => m.QiInkWorld3D),
  { ssr: false }
);

interface BeatCaption {
  id: string;
  start: number;
  end: number;
  title: string;
  accent?: string;
  body: string;
  darkText?: boolean;
}

const BEATS: BeatCaption[] = [
  {
    id: "seals",
    start: 0.16,
    end: 0.36,
    title: "The Age of ",
    accent: "Seals",
    body: "For centuries, wealth lived behind wax and jade. Then digital wallets turned private keys into glass anyone can read or break.",
  },
  {
    id: "core",
    start: 0.40,
    end: 0.57,
    title: "QI Core ",
    accent: "Vaults",
    body: "Inside the walled city, every pagoda vault locks your principal behind hash-based SLH-DSA post-quantum seals verified natively on X Layer.",
  },
  {
    id: "mind",
    start: 0.59,
    end: 0.74,
    title: "QI Mind & ",
    accent: "Pulse",
    body: "Autonomous agents glide along signed trade paths and never touch principal. Any rule violation stops cold at the vermilion seal gate, while profits lift gold into community buybacks.",
  },
];

export function ChronicleLanding() {
  const { theme } = useTheme();
  const dark = theme === "dark";
  const reduced = Boolean(useReducedMotion());

  const [isMobile, setIsMobile] = useState(false);
  const [progress, setProgress] = useState(0);
  const [footerVisible, setFooterVisible] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const stateRef = useRef<WorldScrollState>({
    progress: 0,
    dark,
    reduced,
    mouseX: 0,
    mouseY: 0,
  });

  useEffect(() => {
    stateRef.current.dark = dark;
    stateRef.current.reduced = reduced;
  }, [dark, reduced]);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Lenis smooth scroll + GSAP ScrollTrigger scrubbed camera progress
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !reduced,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      if (!trackRef.current) return;
      ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          stateRef.current.progress = self.progress;
          setProgress(self.progress);
        },
      });
    });

    const onMove = (e: MouseEvent) => {
      stateRef.current.mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      stateRef.current.mouseY = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    const onScrollFooter = () => {
      const ft = document.getElementById("chronicle-afterword") ?? document.getElementById("monumental-footer");
      if (!ft) return;
      setFooterVisible(ft.getBoundingClientRect().top < window.innerHeight * 0.85);
    };
    window.addEventListener("scroll", onScrollFooter, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", onScrollFooter);
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, [reduced]);

  const skipToFinale = () => {
    const finaleAnchor = document.getElementById("chronicle-finale");
    if (finaleAnchor && lenisRef.current) {
      lenisRef.current.scrollTo(finaleAnchor, { duration: 1.4 });
    } else if (finaleAnchor) {
      finaleAnchor.scrollIntoView({ behavior: "smooth" });
    }
  };

  const heroOpacity = Math.max(0, 1 - progress / 0.11);
  const finaleOpacity = Math.min(1, Math.max(0, (progress - 0.80) / 0.11)) * (footerVisible ? 0.15 : 1);
  const inStorm = progress > 0.74;

  const activeBeat = BEATS.find((b) => progress >= b.start && progress <= b.end);
  const beatFade = activeBeat
    ? Math.min(
        1,
        Math.max(0, (progress - activeBeat.start) / 0.03),
        // fade out early: text is gone by ~55% of the beat so the scene plays clear
        Math.max(
          0,
          (activeBeat.start + (activeBeat.end - activeBeat.start) * 0.55 - progress) /
            ((activeBeat.end - activeBeat.start) * 0.2)
        )
      )
    : 0;
  const beatEase = beatFade * beatFade * (3 - 2 * beatFade);

  return (
    <div className="relative min-h-screen" style={{ color: "var(--ink)" }}>
      <LandingNav onDarkSky={dark || inStorm} />

      {/* Continuous 3D Ancient China Sumi-e World (Fixed Fullscreen WebGL) */}
      <QiInkWorld3D stateRef={stateRef} dark={dark} isMobile={isMobile} />

      {/* Fixed Cinema HUD & Story Overlay driven continuously by scroll progress */}
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between px-6 pb-8 pt-24 sm:px-12 lg:px-16">
        <div className="flex items-start justify-between">
          {/* Subtle scroll depth rail */}
          <div
            className="hidden sm:flex items-center gap-3 text-xs tracking-wide transition-colors duration-500"
            style={{ color: inStorm || dark ? "rgba(248,242,230,0.68)" : "rgba(23,19,15,0.62)" }}
          >
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ background: inStorm ? "#f5c24c" : "var(--vermilion)" }}
            />
            <span>X Layer Mainnet · Post-Quantum Protocol</span>
          </div>

          {/* Right progress meter */}
          <div className="hidden sm:flex flex-col items-end gap-1.5">
            <div
              className="h-24 w-[2px] overflow-hidden rounded-full"
              style={{ background: inStorm || dark ? "rgba(255,255,255,0.16)" : "rgba(23,19,15,0.16)" }}
            >
              <div
                className="w-full rounded-full transition-all duration-150"
                style={{
                  height: `${Math.max(8, Math.round(progress * 100))}%`,
                  background: inStorm ? "#f5c24c" : "var(--vermilion)",
                }}
              />
            </div>
          </div>
        </div>

        {/* HERO OVERLAY (0.00 -> 0.11): Huge heavy black display type across bottom + Qi in vermilion */}
        {heroOpacity > 0.01 && (
          <div
            className="pointer-events-auto mx-auto w-full max-w-[1440px] transition-opacity duration-150"
            style={{ opacity: heroOpacity }}
          >
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <div className="flex items-end gap-4 sm:gap-6">
                  <img
                    src="/ink/seal-qi.webp"
                    alt=""
                    aria-hidden="true"
                    className="mb-1 hidden h-12 w-12 -rotate-3 select-none sm:mb-2 sm:block sm:h-14 sm:w-14 lg:h-16 lg:w-16"
                    draggable={false}
                  />
                  <h1
                    className="font-display text-[42px] leading-[0.94] tracking-[-0.045em] sm:text-[64px] lg:text-[84px]"
                    style={{ color: dark ? "#f8f2e6" : "#15120f" }}
                  >
                    The Chronicle of{" "}
                    <span style={{ color: "var(--vermilion)" }}>Qi</span>
                  </h1>
                </div>
                <p
                  className="mt-4 max-w-xl text-base leading-relaxed sm:text-lg"
                  style={{ color: dark ? "rgba(248,242,230,0.8)" : "rgba(23,19,15,0.78)" }}
                >
                  AI agents that trade for you on X Layer, without ever holding your money.
                </p>

              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/app"
                  className="inline-flex items-center gap-2 rounded-[6px] px-7 py-3.5 text-[15px] font-semibold text-[#faf5ea] transition-opacity hover:opacity-90"
                  style={{ background: "var(--vermilion)" }}
                >
                  Open App
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* MID-FLIGHT BEAT CAPTIONS (plain English, no cards, no number prefixes) */}
        {activeBeat && (
          <div
            className="relative mx-auto w-full max-w-[1440px] pb-6"
            style={{
              opacity: beatEase,
              transform: `translateY(${(1 - beatEase) * 18}px)`,
              filter: `blur(${(1 - beatEase) * 6}px)`,
            }}
          >
            
            <div className="relative max-w-xl">
              <h2
                className="font-display text-[36px] leading-[0.98] tracking-[-0.04em] sm:text-[54px] lg:text-[64px]"
                style={{ color: dark ? "#f8f2e6" : "#15120f" }}
              >
                {activeBeat.title}
                <span style={{ color: "var(--vermilion)" }}>{activeBeat.accent}</span>
              </h2>
              <p
                className="mt-3 text-base leading-relaxed sm:text-lg"
                style={{ color: dark ? "rgba(248,242,230,0.86)" : "rgba(23,19,15,0.82)" }}
              >
                {activeBeat.body}
              </p>
            </div>
          </div>
        )}

        {/* FINALE OVERLAY (0.80 -> 1.00): Gold & Jade Storm + Core / Mind / Pulse + CTA */}
        {finaleOpacity > 0.02 && (
          <div
            className="pointer-events-auto relative mx-auto w-full max-w-[1440px] pb-4 text-center transition-opacity duration-200"
            style={{ opacity: finaleOpacity }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[-24px] -bottom-10 -top-16 -z-10 sm:hidden"
              style={{ background: "linear-gradient(to top, rgba(6,12,10,0.88) 0%, rgba(6,12,10,0.62) 55%, rgba(6,12,10,0) 100%)" }}
            />
            <h2 className="font-display text-[44px] leading-[0.96] tracking-[-0.04em] text-[#f8f2e6] sm:text-[68px] lg:text-[84px]">
              The Age of <span style={{ color: "#f5c24c" }}>Qi</span>
            </h2>
            <div className="mx-auto mt-6 grid max-w-4xl grid-cols-1 gap-5 border-t border-white/15 pt-5 text-left sm:grid-cols-3 sm:gap-8">
              <div>
                <div className="font-display text-xl text-[#f5c24c]">Core</div>
                <p className="mt-1 text-sm leading-relaxed text-[#f8f2e6]/80">
                  The vault holds your money behind a hash-based post-quantum seal.
                </p>
              </div>
              <div>
                <div className="font-display text-xl text-[#f5c24c]">Mind</div>
                <p className="mt-1 text-sm leading-relaxed text-[#f8f2e6]/80">
                  Agents trade under signed ML-DSA rules and never hold your funds.
                </p>
              </div>
              <div>
                <div className="font-display text-xl text-[#f5c24c]">Pulse</div>
                <p className="mt-1 text-sm leading-relaxed text-[#f8f2e6]/80">
                  Profits fund community-signed buybacks across X Layer.
                </p>
              </div>
            </div>
            <div className="mt-7 flex justify-center">
              <Link
                href="/app"
                className="inline-flex items-center gap-2 rounded-[6px] bg-[#f5c24c] px-8 py-3.5 text-[15px] font-semibold text-[#0a0a0a] transition-opacity hover:opacity-90"
              >
                Open the App
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Bottom Center Skip Animation Control (like qu.ai) */}
        {!footerVisible && progress < 0.86 && (
          <div className="pointer-events-auto flex justify-center">
            <button
              type="button"
              onClick={skipToFinale}
              className="inline-flex items-center gap-1.5 text-xs font-medium tracking-widest uppercase transition-opacity hover:opacity-100 cursor-pointer"
              style={{
                color: inStorm || dark ? "rgba(248,242,230,0.72)" : "rgba(23,19,15,0.68)",
              }}
            >
              <span>Skip animation</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* 22,000px Continuous Scroll Track driving the 3D camera spline */}
      <div id="scroll-journey" ref={trackRef} className="relative z-10 h-[22000px] w-full">
        <div id="chronicle-top" className="absolute top-0 h-1 w-full" />
        <div id="chronicle-city" className="absolute top-[52%] h-1 w-full" />
        <div id="chronicle-finale" className="absolute top-[88%] h-1 w-full" />
      </div>

      <ChronicleAfterword />
    </div>
  );
}
