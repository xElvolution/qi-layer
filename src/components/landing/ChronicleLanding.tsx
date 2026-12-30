"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useReducedMotion } from "framer-motion";
import { LandingNav } from "@/components/landing/LandingNav";
import { RedSealStamp } from "@/components/BrandMark";
import { useTheme } from "@/components/Providers";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface EraConfig {
  id: string;
  anchor?: string;
  label: string;
  headlineLines: string[];
  copy: string;
  art: string;
  artAlt: string;
  mobilePos: string;
  desktopPos: string;
  sealRotate: number;
  darkTone?: boolean;
  details?: { title: string; body: string }[];
}

const ERAS: EraConfig[] = [
  {
    id: "era-seals",
    label: "The Age of Seals",
    headlineLines: ["Trust, pressed", "in wax and ink."],
    copy: "Before keys, a carved seal made a promise anyone could see. Whoever held the stone held the fortune.",
    art: "/art/era-seals.webp",
    artAlt: "Carved jade seal pressed into red cinnabar paste on an aged ledger with ink mountains",
    mobilePos: "72% 72%",
    desktopPos: "center center",
    sealRotate: -5,
  },
  {
    id: "era-glass",
    label: "The Age of Glass Keys",
    headlineLines: ["A wallet turned", "into an open receipt."],
    copy: "Digital keys made money move in seconds, yet every signature leaves your public key exposed on a ledger anyone can read.",
    art: "/art/era-glass.webp",
    artAlt: "Translucent glass key resting on an unrolled ink receipt scroll with distant ink mountains",
    mobilePos: "76% 78%",
    desktopPos: "center center",
    sealRotate: 4,
  },
  {
    id: "era-storm",
    label: "The Coming Storm",
    headlineLines: ["One machine breaks", "every old lock."],
    copy: "When quantum computers arrive on Q-Day, the elliptic curves guarding wallets today will crack open in hours, not centuries.",
    art: "/art/era-storm.webp",
    artAlt: "Darkening sumi-e ink storm clouds above a cracking stone seal with a vermilion ember",
    mobilePos: "76% 72%",
    desktopPos: "center center",
    sealRotate: -6,
    darkTone: true,
  },
  {
    id: "era-new-seal",
    anchor: "security",
    label: "The New Seal",
    headlineLines: ["Two seals built", "for the quantum age."],
    copy: "Built natively on X Layer, QI pairs two post-quantum seals so speed and safety never fight each other.",
    art: "/art/era-new-seal.webp",
    artAlt: "Carved jade lattice seal and vermilion lacquer seal surrounded by concentric ink ripples",
    mobilePos: "75% 74%",
    desktopPos: "center center",
    sealRotate: 3,
    details: [
      {
        title: "SLH-DSA (The Vault Seal)",
        body: "Hash-based protection for your principal. Only your cold seal can withdraw funds or trigger an instant freeze.",
      },
      {
        title: "ML-DSA-65 (The Agent Seal)",
        body: "Fast lattice signatures that check every AI trade against your signed limits before it touches the market.",
      },
    ],
  },
];

const FLYWHEEL_BEATS = [
  {
    name: "Core",
    line: "The vault holds your money behind a hash-based seal.",
  },
  {
    name: "Mind",
    line: "Agents trade under signed rules and never hold your money.",
  },
  {
    name: "Pulse",
    line: "Profits fund buybacks the community signs for.",
  },
];

function BrushQiReveal() {
  const { theme } = useTheme();
  const reduced = useReducedMotion();
  const stroke1Ref = useRef<SVGPathElement>(null);
  const stroke2Ref = useRef<SVGPathElement>(null);
  const stroke3Ref = useRef<SVGPathElement>(null);
  const stroke4Ref = useRef<SVGPathElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const strokes = [
      stroke1Ref.current,
      stroke2Ref.current,
      stroke3Ref.current,
      stroke4Ref.current,
    ].filter(Boolean) as SVGPathElement[];

    if (strokes.length === 0) return;

    const lengths = strokes.map((p) => p.getTotalLength());
    const params =
      typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    const midPaint = params?.get("midpaint") === "1";

    if (reduced) {
      strokes.forEach((p) => {
        p.style.strokeDasharray = "none";
        p.style.strokeDashoffset = "0";
      });
      if (sealRef.current) {
        gsap.set(sealRef.current, { opacity: 0.92, scale: 1, rotation: -4 });
      }
      return;
    }

    strokes.forEach((p, i) => {
      p.style.strokeDasharray = String(lengths[i] + 4);
      p.style.strokeDashoffset = String(lengths[i] + 4);
    });

    if (sealRef.current) {
      gsap.set(sealRef.current, { opacity: 0, scale: 1.55, rotation: -15 });
    }

    const tl = gsap.timeline({ delay: 0.18 });
    tl.to(stroke1Ref.current, {
      strokeDashoffset: 0,
      duration: 0.42,
      ease: "power2.out",
    })
      .to(
        stroke2Ref.current,
        {
          strokeDashoffset: 0,
          duration: 0.34,
          ease: "power2.out",
        },
        "-=0.06"
      )
      .to(
        stroke3Ref.current,
        {
          strokeDashoffset: 0,
          duration: 0.34,
          ease: "power2.out",
        },
        "-=0.06"
      )
      .to(
        stroke4Ref.current,
        {
          strokeDashoffset: 0,
          duration: 0.72,
          ease: "power2.inOut",
        },
        "-=0.05"
      )
      .to(
        sealRef.current,
        {
          opacity: 0.92,
          scale: 1,
          rotation: -4,
          duration: 0.48,
          ease: "back.out(2.2)",
        },
        "-=0.14"
      );

    if (midPaint) {
      tl.pause(1.05);
    }

    return () => {
      tl.kill();
    };
  }, [reduced]);

  const brushSrc = theme === "dark" ? "/art/hero-brush-qi-dark.webp" : "/art/hero-brush-qi.webp";

  return (
    <div className="relative h-full w-full select-none">
      <svg
        viewBox="0 0 551 619"
        className="h-full w-full object-contain"
        role="img"
        aria-label="Sumi-e brush calligraphy of the character Qi (气)"
      >
        <defs>
          <mask id="qi-brush-stroke-mask">
            <rect width="551" height="619" fill="black" />
            {/* Stroke 1: top-left diagonal 丿 */}
            <path
              ref={stroke1Ref}
              d="M 240 42 L 62 232"
              fill="none"
              stroke="white"
              strokeWidth="128"
              strokeLinecap="round"
            />
            {/* Stroke 2: top horizontal 一 */}
            <path
              ref={stroke2Ref}
              d="M 135 178 Q 255 150 390 120"
              fill="none"
              stroke="white"
              strokeWidth="112"
              strokeLinecap="round"
            />
            {/* Stroke 3: middle horizontal 一 */}
            <path
              ref={stroke3Ref}
              d="M 122 262 Q 238 232 365 204"
              fill="none"
              stroke="white"
              strokeWidth="106"
              strokeLinecap="round"
            />
            {/* Stroke 4: bottom horizontal curving down-right into upward hook ⺄ */}
            <path
              ref={stroke4Ref}
              d="M 28 362 Q 195 312 346 270 Q 320 380 355 468 Q 412 562 496 575 Q 524 530 508 426"
              fill="none"
              stroke="white"
              strokeWidth="168"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </mask>
        </defs>
        <image
          href={brushSrc}
          x="0"
          y="0"
          width="551"
          height="619"
          preserveAspectRatio="xMidYMid meet"
          mask="url(#qi-brush-stroke-mask)"
        />
      </svg>

      {/* Authentic vermilion chop-seal stamping in below the brush 气 */}
      <div
        ref={sealRef}
        className="pointer-events-none absolute bottom-[5%] left-[32%] sm:bottom-[4%] sm:left-[34%]"
      >
        <RedSealStamp size={62} label="气" rotate={-4} animate={false} />
      </div>
    </div>
  );
}

export function ChronicleLanding() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      // Hero silk & mountain parallax
      gsap.to(".hero-silk-parallax", {
        yPercent: 10,
        ease: "none",
        scrollTrigger: {
          trigger: "#hero-scroll",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".hero-qi-parallax", {
        yPercent: -6,
        ease: "none",
        scrollTrigger: {
          trigger: "#hero-scroll",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      // Each era: gentle art parallax + ink-bleed fade + brush-wipe title reveal
      gsap.utils.toArray<HTMLElement>(".era-section").forEach((section) => {
        const art = section.querySelector(".era-art-parallax");
        const wipes = section.querySelectorAll(".brush-wipe");
        const bleeds = section.querySelectorAll(".ink-bleed");

        if (art) {
          gsap.fromTo(
            art,
            { yPercent: -5, scale: 1.06 },
            {
              yPercent: 5,
              scale: 1.02,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }

        if (wipes.length) {
          gsap.fromTo(
            wipes,
            { clipPath: "inset(0 100% 0 0)", opacity: 0.2 },
            {
              clipPath: "inset(0 0% 0 0)",
              opacity: 1,
              duration: 0.95,
              stagger: 0.14,
              ease: "power3.out",
              scrollTrigger: {
                trigger: section,
                start: "top 72%",
                once: true,
              },
            }
          );
        }

        if (bleeds.length) {
          gsap.fromTo(
            bleeds,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.85,
              stagger: 0.1,
              ease: "power2.out",
              scrollTrigger: {
                trigger: section,
                start: "top 70%",
                once: true,
              },
            }
          );
        }
      });

      // Finale monumental stone-and-gold 气 rising into place
      gsap.fromTo(
        ".finale-monument-rise",
        { yPercent: 12, scale: 0.94, opacity: 0.72 },
        {
          yPercent: 0,
          scale: 1.01,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: "#era-qi",
            start: "top bottom",
            end: "center center",
            scrub: true,
          },
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <div ref={rootRef} className="relative min-h-screen overflow-x-clip">
      <LandingNav />

      {/* ================================================================
          HERO - Direction A Ink-Wash Scroll
      ================================================================ */}
      <section
        id="hero-scroll"
        className="relative flex min-h-screen w-full items-center overflow-hidden pt-20"
        style={{ background: "var(--bg)" }}
      >
        {/* Aged silk + sumi-e ink mountains base layer */}
        <div className="hero-silk-parallax pointer-events-none absolute inset-[-6%] z-0">
          <img
            src="/art/hero-silk-bg.webp"
            alt=""
            aria-hidden="true"
            className="silk-hero-bg h-full w-full object-cover object-bottom"
          />
        </div>

        {/* Content grid: desktop left-type / right-气, mobile portrait stacked cleanly */}
        <div className="relative z-10 mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-6 px-6 py-10 sm:px-12 lg:grid-cols-12 lg:gap-4 lg:px-16 lg:py-0">
          {/* Mobile-first brush 气 sits above headline on narrow portrait, right column on desktop */}
          <div className="hero-qi-parallax order-1 mx-auto h-[300px] w-[268px] sm:h-[380px] sm:w-[340px] lg:order-2 lg:col-span-6 lg:ml-auto lg:mr-0 lg:h-[76vh] lg:max-h-[700px] lg:w-[620px]">
            <BrushQiReveal />
          </div>

          <div className="order-2 flex flex-col items-start lg:order-1 lg:col-span-6 lg:pb-10">
            <motion.h1
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[3.4rem] leading-[0.9] sm:text-[5.2rem] lg:text-[7rem]"
              style={{ color: "var(--ink)" }}
            >
              The Chronicle
              <br />
              of <span style={{ color: "var(--vermilion)" }}>Qi</span>
            </motion.h1>

            <motion.p
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 max-w-[440px] text-[1.125rem] leading-[1.5] sm:text-[1.3125rem]"
              style={{ color: "var(--ink-muted)" }}
            >
              AI agents that trade for you, without ever holding your money.
            </motion.p>

            <motion.div
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="mt-9"
            >
              <a
                href="#era-seals"
                className="inline-flex items-center justify-center rounded-[6px] px-7 py-4 text-[17px] font-semibold text-[#faf5ea] transition-opacity hover:opacity-90"
                style={{ background: "var(--vermilion)" }}
              >
                Enter the chronicle
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================================================================
          CHRONICLE ERAS 1–4 - Unrolling Ink Scroll
      ================================================================ */}
      {ERAS.map((era) => (
        <section
          key={era.id}
          id={era.id}
          className="era-section relative flex min-h-[88vh] w-full items-start overflow-hidden border-t lg:min-h-[94vh] lg:items-center"
          style={{
            background: "var(--bg)",
            borderColor: "var(--border)",
          }}
        >
          {era.anchor && <span id={era.anchor} className="absolute -top-20" />}

          {/* Full-bleed ink painting layer with parallax */}
          <div className="era-art-parallax pointer-events-none absolute inset-[-5%] z-0">
            <img
              src={era.art}
              alt={era.artAlt}
              loading="lazy"
              className="silk-art-layer h-full w-full object-cover hidden lg:block"
              style={{ objectPosition: era.desktopPos }}
            />
            <img
              src={era.art}
              alt={era.artAlt}
              loading="lazy"
              className="silk-art-layer h-full w-full object-cover lg:hidden"
              style={{ objectPosition: era.mobilePos }}
            />
          </div>

          {/* Mobile top parchment veil so portrait typography is always crisp over the painting */}
          <div
            className="pointer-events-none absolute inset-0 z-[1] lg:hidden"
            style={{
              background:
                "linear-gradient(to bottom, var(--bg) 0%, color-mix(in srgb, var(--bg) 88%, transparent) 38%, color-mix(in srgb, var(--bg) 25%, transparent) 62%, transparent 82%)",
            }}
          />

          {/* Subtle desktop left-edge parchment wash for effortless reading */}
          <div
            className="pointer-events-none absolute inset-0 z-[1] hidden lg:block"
            style={{
              background:
                "linear-gradient(to right, color-mix(in srgb, var(--bg) 52%, transparent) 0%, color-mix(in srgb, var(--bg) 18%, transparent) 38%, transparent 56%)",
            }}
          />

          <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pt-16 pb-[300px] sm:px-12 lg:px-16 lg:py-24">
            <div className="max-w-[540px]">
              <div className="ink-bleed flex items-center gap-3.5">
                <span
                  className="text-[19px] font-semibold tracking-[-0.01em]"
                  style={{ color: "var(--vermilion)" }}
                >
                  {era.label}
                </span>
                <RedSealStamp size={26} label="气" rotate={era.sealRotate} delay={0.18} />
              </div>

              <h2
                className="font-display mt-5 text-[3.1rem] leading-[0.92] sm:text-[4.5rem] lg:text-[5.5rem]"
                style={{ color: "var(--ink)" }}
              >
                {era.headlineLines.map((line, idx) => (
                  <span key={idx} className="brush-wipe block">
                    {line}
                  </span>
                ))}
              </h2>

              <p
                className="ink-bleed mt-6 max-w-[430px] text-[1.0625rem] leading-[1.58] sm:text-[1.25rem]"
                style={{ color: "var(--ink-muted)" }}
              >
                {era.copy}
              </p>

              {era.details && (
                <div
                  className="ink-bleed mt-9 space-y-5 border-t pt-6"
                  style={{ borderColor: "var(--border-strong)" }}
                >
                  {era.details.map((d) => (
                    <div key={d.title} className="space-y-1">
                      <div
                        className="text-[17px] font-bold tracking-[-0.01em]"
                        style={{ color: "var(--ink)" }}
                      >
                        {d.title}
                      </div>
                      <p
                        className="text-[15px] leading-[1.55]"
                        style={{ color: "var(--ink-muted)" }}
                      >
                        {d.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      ))}

      {/* ================================================================
          INK FLOOD TRANSITION -> FINALE: The Age of QI (Direction C Epic)
      ================================================================ */}
      <div
        className="relative h-28 w-full sm:h-40"
        style={{
          background:
            "linear-gradient(to bottom, var(--bg) 0%, #1c1814 48%, #04060a 100%)",
        }}
        aria-hidden="true"
      />

      <section
        id="era-qi"
        className="relative flex min-h-[104vh] w-full flex-col justify-end overflow-hidden bg-[#04060a] text-[#f8f2e6]"
      >
        <span id="how-it-works" className="absolute -top-16" />

        {/* Storm vortex + ancient walled Chinese city + wet stone water reflection */}
        <div className="pointer-events-none absolute inset-0 z-0">
          <img
            src="/art/finale-bg.webp"
            alt="Gold and jade quantum storm over an ancient walled city with pagodas and water reflection"
            loading="lazy"
            className="h-full w-full object-cover object-[center_42%] sm:object-[center_46%]"
          />
        </div>

        {/* Colossal 3D weathered-stone & hammered-gold TRUE 气 (U+6C14) monument */}
        <div className="finale-monument-rise pointer-events-none absolute inset-x-0 top-[76px] z-[2] flex justify-center sm:top-[2%]">
          <img
            src="/art/finale-qi-monument.webp"
            alt="Colossal carved weathered stone and hammered gold sculpture of the character Qi (气)"
            loading="lazy"
            className="h-[250px] w-[250px] object-contain sm:h-[440px] sm:w-[440px] lg:h-[540px] lg:w-[540px]"
          />
        </div>

        {/* Subtle golden inverted reflection shimmer on the water pool */}
        <div className="pointer-events-none absolute inset-x-0 top-[54%] z-[1] flex justify-center opacity-25 mix-blend-screen">
          <img
            src="/art/finale-qi-monument.webp"
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="h-[240px] w-[240px] -scale-y-100 object-contain blur-[6px] sm:h-[340px] sm:w-[340px]"
          />
        </div>

        {/* Foreground shadow veil strictly over lower rooftops so storm, 气, and city walls stay luminous */}
        <div
          className="pointer-events-none absolute inset-0 z-[3]"
          style={{
            background:
              "linear-gradient(to top, rgba(4,6,10,0.96) 0%, rgba(4,6,10,0.82) 26%, rgba(4,6,10,0.28) 48%, rgba(4,6,10,0) 64%)",
          }}
        />

        {/* Finale Editorial Content */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pt-[288px] pb-10 sm:px-12 sm:pt-[440px] lg:px-16 lg:pt-[480px] lg:pb-16">
          <div className="text-center">
            <h2
              className="font-display text-[3.5rem] leading-[0.9] sm:text-[5.5rem] lg:text-[7.5rem]"
              style={{
                textShadow: "0 6px 36px rgba(0,0,0,0.85)",
              }}
            >
              The Age of <span style={{ color: "#f0c35a" }}>Qi</span>
            </h2>
          </div>

          {/* Three plain flywheel beats - hairline divided, zero cards */}
          <div className="mx-auto mt-7 grid max-w-[1060px] grid-cols-1 gap-4 border-t border-white/15 pt-6 sm:mt-10 sm:grid-cols-3 sm:gap-10 sm:pt-8">
            {FLYWHEEL_BEATS.map((beat) => (
              <div key={beat.name} className="text-left sm:text-left">
                <div
                  className="font-display text-[1.65rem] leading-none"
                  style={{ color: "#f0c35a" }}
                >
                  {beat.name}
                </div>
                <p className="mt-2.5 text-[16px] leading-[1.52] text-[#e6dccb]">
                  {beat.line}
                </p>
              </div>
            ))}
          </div>

          {/* One big CTA */}
          <div className="mt-7 flex justify-center sm:mt-10">
            <Link
              href="/app"
              className="inline-flex items-center justify-center rounded-[6px] px-9 py-4 text-[18px] font-bold text-[#14100a] transition-transform hover:scale-[1.02]"
              style={{ background: "#f0c35a" }}
            >
              Open the App
            </Link>
          </div>
        </div>
      </section>

      {/* ================================================================
          MONUMENTAL INK FOOTER
      ================================================================ */}
      <footer
        className="relative overflow-hidden border-t"
        style={{
          background: "var(--bg)",
          borderColor: "var(--border)",
          color: "var(--ink)",
        }}
      >
        <div className="mx-auto max-w-[1440px] px-6 pt-16 pb-8 sm:px-12 lg:px-16 lg:pt-20">
          {/* Closing CTA band */}
          <div
            className="flex flex-col items-start justify-between gap-6 border-b pb-10 lg:flex-row lg:items-end"
            style={{ borderColor: "var(--border-strong)" }}
          >
            <div className="max-w-[620px]">
              <h3 className="font-display text-[2.6rem] leading-[0.94] sm:text-[3.8rem] lg:text-[4.5rem]">
                Ready to seal <span style={{ color: "var(--vermilion)" }}>your vault?</span>
              </h3>
              <p
                className="mt-4 text-[18px] leading-[1.5]"
                style={{ color: "var(--ink-muted)" }}
              >
                Explore post-quantum vaults, signed agent policies, and community buybacks on X Layer.
              </p>
            </div>
            <div className="flex items-center gap-5">
              <RedSealStamp size={48} label="气" rotate={-5} />
              <Link
                href="/app"
                className="inline-flex items-center justify-center rounded-[6px] px-7 py-4 text-[17px] font-semibold text-[#faf5ea] transition-opacity hover:opacity-90"
                style={{ background: "var(--vermilion)" }}
              >
                Open App
              </Link>
            </div>
          </div>

          {/* Structured link columns */}
          <div className="grid grid-cols-2 gap-8 py-9 sm:grid-cols-3 lg:grid-cols-4">
            <div>
              <div className="text-[15px] font-bold" style={{ color: "var(--ink)" }}>
                Chronicle
              </div>
              <ul className="mt-4 space-y-2.5 text-[15px]" style={{ color: "var(--ink-muted)" }}>
                <li><a href="#era-seals" className="hover:opacity-70">The Age of Seals</a></li>
                <li><a href="#era-glass" className="hover:opacity-70">The Age of Glass Keys</a></li>
                <li><a href="#era-storm" className="hover:opacity-70">The Coming Storm</a></li>
                <li><a href="#era-new-seal" className="hover:opacity-70">The New Seal</a></li>
                <li><a href="#era-qi" className="hover:opacity-70">The Age of Qi</a></li>
              </ul>
            </div>

            <div>
              <div className="text-[15px] font-bold" style={{ color: "var(--ink)" }}>
                Application
              </div>
              <ul className="mt-4 space-y-2.5 text-[15px]" style={{ color: "var(--ink-muted)" }}>
                <li><Link href="/app/vaults" className="hover:opacity-70">Vaults</Link></li>
                <li><Link href="/app/agents" className="hover:opacity-70">Agents</Link></li>
                <li><Link href="/app/arena" className="hover:opacity-70">Arena</Link></li>
                <li><Link href="/app/pulse" className="hover:opacity-70">Pulse</Link></li>
              </ul>
            </div>

            <div>
              <div className="text-[15px] font-bold" style={{ color: "var(--ink)" }}>
                Security
              </div>
              <ul className="mt-4 space-y-2.5 text-[15px]" style={{ color: "var(--ink-muted)" }}>
                <li>SLH-DSA Vault Seal</li>
                <li>ML-DSA-65 Agent Seal</li>
                <li>Quantum Freeze</li>
                <li>Zero-Custody Policies</li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-3 lg:col-span-1">
              <div className="text-[15px] font-bold" style={{ color: "var(--ink)" }}>
                Network
              </div>
              <p className="mt-4 text-[15px] leading-[1.6]" style={{ color: "var(--ink-muted)" }}>
                Built natively for X Layer Mainnet (Chain 196). Post-quantum verification without leaving the chain.
              </p>
            </div>
          </div>

          {/* Monumental full-bleed animated QI wordmark with brush-stroke letter reveal */}
          <div
            className="flex items-end justify-between border-t pt-8"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="flex items-baseline gap-2 sm:gap-5">
              {["Q", "I"].map((letter, i) => (
                <motion.span
                  key={letter}
                  initial={false}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={reduced ? undefined : { y: -8 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{
                    duration: 0.9,
                    delay: i * 0.18,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="font-display inline-block select-none text-[28vw] leading-[0.92] sm:text-[20vw] lg:text-[14.5rem]"
                  style={{ color: i === 1 ? "var(--vermilion)" : "var(--ink)" }}
                >
                  {letter}
                </motion.span>
              ))}
            </div>

            <div className="flex flex-col items-end gap-4 pb-3 sm:pb-6">
              <RedSealStamp size={64} label="气" rotate={-5} delay={0.35} />
              <p className="text-right text-sm" style={{ color: "var(--ink-faint)" }}>
                QI Protocol · X Layer Mainnet
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
