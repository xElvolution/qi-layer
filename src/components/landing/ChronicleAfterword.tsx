"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import { RedSealStamp } from "@/components/BrandMark";
import {
  fetchLiveXLayerSnapshot,
  generateAndSignPqc,
  verifyOnXLayerMainnet,
  type PqcScheme,
} from "@/lib/xlayerPqc";

const EASE = [0.22, 1, 0.36, 1] as const;

function BrushRule({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 18" className={className} aria-hidden="true" preserveAspectRatio="none">
      <motion.path
        d="M4 11 C 90 4, 180 15, 280 8 S 470 3, 596 10"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0.2 }}
        whileInView={{ pathLength: 1, opacity: 0.85 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 1.6, ease: EASE }}
      />
    </svg>
  );
}

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function VaultSealArt({ play }: { play: boolean }) {
  return (
    <svg viewBox="0 0 280 220" className="h-auto w-full" aria-hidden="true">
      <motion.path
        d="M48 168 C 70 150, 96 146, 140 148 C 186 150, 214 146, 236 166"
        fill="none"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
        opacity="0.18"
        initial={{ pathLength: 0 }}
        animate={play ? { pathLength: 1 } : { pathLength: 0 }}
        transition={{ duration: 1.2, ease: EASE }}
      />
      <motion.path
        d="M78 156 L78 92 C78 62, 104 42, 140 42 C176 42, 202 62, 202 92 L202 156"
        fill="none"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={play ? { pathLength: 1 } : { pathLength: 0 }}
        transition={{ duration: 1.4, ease: EASE }}
      />
      <motion.path
        d="M62 156 H218"
        stroke="currentColor"
        strokeWidth="8"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={play ? { pathLength: 1 } : { pathLength: 0 }}
        transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
      />
      <motion.g
        initial={{ y: -46, opacity: 0, rotate: -8 }}
        animate={play ? { y: 0, opacity: 1, rotate: -3 } : { y: -46, opacity: 0 }}
        transition={{ duration: 0.7, delay: 1.05, ease: [0.2, 1.4, 0.4, 1] }}
        style={{ transformOrigin: "140px 118px" }}
      >
        <rect x="112" y="92" width="56" height="56" rx="3" fill="#b3271e" />
        <text x="140" y="130" textAnchor="middle" fill="#f7f0e2" fontSize="30" fontFamily="serif">
          气
        </text>
      </motion.g>
    </svg>
  );
}

function CranePathArt({ play }: { play: boolean }) {
  return (
    <svg viewBox="0 0 280 220" className="h-auto w-full" aria-hidden="true">
      <motion.path
        d="M18 150 C 70 150, 78 78, 132 86 C 186 94, 196 150, 262 118"
        fill="none"
        stroke="#c9a24a"
        strokeWidth="2.2"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={play ? { pathLength: 1 } : { pathLength: 0 }}
        transition={{ duration: 1.8, ease: EASE }}
      />
      <motion.g
        initial={{ opacity: 0 }}
        animate={play ? { opacity: 1 } : { opacity: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
      >
        <motion.g
          animate={play ? { x: [0, 46, 96, 150, 196], y: [0, -48, -52, -8, -28] } : { x: 0, y: 0 }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut", repeatType: "mirror" }}
        >
          <path
            d="M28 146 C 40 132, 54 128, 66 136 C 58 140, 52 148, 50 156 C 42 150, 34 150, 28 146 Z"
            fill="currentColor"
            opacity="0.82"
          />
          <path d="M62 136 C 74 124, 86 126, 90 136 C 80 134, 72 138, 66 142 Z" fill="currentColor" opacity="0.7" />
          <path d="M40 132 L36 118" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </motion.g>
      </motion.g>
      <motion.circle
        cx="214"
        cy="132"
        r="16"
        fill="none"
        stroke="#b3271e"
        strokeWidth="2"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={play ? { pathLength: 1, opacity: 0.9 } : { pathLength: 0, opacity: 0 }}
        transition={{ duration: 1, delay: 1.2 }}
      />
    </svg>
  );
}

function BuybackArt({ play }: { play: boolean }) {
  return (
    <svg viewBox="0 0 280 220" className="h-auto w-full" aria-hidden="true">
      <motion.path
        d="M140 28 C 132 70, 150 96, 140 132"
        fill="none"
        stroke="#c9a24a"
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={play ? { pathLength: 1 } : { pathLength: 0 }}
        transition={{ duration: 1.3, ease: EASE }}
      />
      <motion.path
        d="M86 168 C 104 150, 176 150, 196 168 C 176 186, 106 188, 86 168 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={play ? { pathLength: 1 } : { pathLength: 0 }}
        transition={{ duration: 1.2, delay: 0.3, ease: EASE }}
      />
      {[0, 1, 2].map((i) => (
        <motion.circle
          key={i}
          cx={128 + i * 12}
          cy={48}
          r={3.2}
          fill="#d4a84a"
          initial={{ opacity: 0, y: 0 }}
          animate={play ? { opacity: [0, 0.9, 0], y: [0, 78] } : { opacity: 0 }}
          transition={{ duration: 2.2, delay: 0.8 + i * 0.35, repeat: Infinity, ease: "easeIn" }}
        />
      ))}
      <motion.path
        d="M108 176 C 124 166, 156 166, 174 176"
        fill="none"
        stroke="#c9a24a"
        strokeWidth="2"
        initial={{ pathLength: 0 }}
        animate={play ? { pathLength: 1 } : { pathLength: 0 }}
        transition={{ duration: 0.8, delay: 1.1 }}
      />
    </svg>
  );
}

const STEPS = [
  {
    name: "Core",
    title: "The vault holds the principal",
    body: "QI Core locks principal behind a hash-based SLH-DSA post-quantum seal that X Layer verifies on chain.",
    Art: VaultSealArt,
  },
  {
    name: "Mind",
    title: "Agents follow a signed path",
    body: "QI Mind agents trade under rules signed with ML-DSA. A rule break stops at the seal gate, and the agent never holds your funds.",
    Art: CranePathArt,
  },
  {
    name: "Pulse",
    title: "Profits return as buybacks",
    body: "QI Pulse routes profit into community-signed buybacks across X Layer.",
    Art: BuybackArt,
  },
];

function HowQiWorks() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const washY = useTransform(scrollYProgress, [0, 1], [40, -50]);

  return (
    <section id="how-qi-works" ref={ref} className="relative overflow-hidden px-6 py-24 sm:px-12 lg:px-16 lg:py-32">
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-10 h-[420px] w-[520px] rounded-full opacity-40 blur-3xl"
        style={{
          y: washY,
          background: "radial-gradient(circle, rgba(40,34,28,0.16), rgba(40,34,28,0) 70%)",
        }}
      />
      <div className="relative mx-auto max-w-[1280px]">
        <Reveal>
          <h2 className="font-display max-w-3xl text-[42px] leading-[0.96] tracking-[-0.04em] sm:text-[64px]" style={{ color: "var(--ink)" }}>
            How <span style={{ color: "var(--vermilion)" }}>QI</span> works
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed" style={{ color: "var(--ink-muted)" }}>
            Three parts share one rule: the principal stays sealed, the agent trades under a signature, and profit can fund a buyback.
          </p>
          <BrushRule className="mt-8 h-4 w-full max-w-xl text-[var(--ink)]" />
        </Reveal>

        <div className="mt-16 space-y-20 lg:space-y-28">
          {STEPS.map((step, i) => (
            <Reveal key={step.name} delay={i * 0.08}>
              <article className={i % 2 === 1 ? "grid items-center gap-8 lg:grid-cols-2 lg:gap-16 lg:[&>div:first-child]:order-2" : "grid items-center gap-8 lg:grid-cols-2 lg:gap-16"}>
                <div className="text-[var(--ink)]">
                  <step.Art play={inView} />
                </div>
                <div>
                  <div className="font-display text-2xl" style={{ color: "var(--vermilion)" }}>
                    {step.name}
                  </div>
                  <h3 className="font-display mt-2 text-[32px] leading-[1.05] tracking-[-0.03em] sm:text-[44px]" style={{ color: "var(--ink)" }}>
                    {step.title}
                  </h3>
                  <p className="mt-4 max-w-lg text-base leading-relaxed sm:text-lg" style={{ color: "var(--ink-muted)" }}>
                    {step.body}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

type CheckState = "idle" | "running" | "done" | "error";

function PostQuantumSeal() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const [scheme, setScheme] = useState<PqcScheme>("ml-dsa-65");
  const [state, setState] = useState<CheckState>("idle");
  const [validRaw, setValidRaw] = useState<string>("");
  const [tamperRaw, setTamperRaw] = useState<string>("");
  const [block, setBlock] = useState<string>("");
  const started = useRef(false);

  const run = async (next: PqcScheme) => {
    setState("running");
    setValidRaw("");
    setTamperRaw("");
    try {
      const bundle = await generateAndSignPqc(next, "QI chronicle seal check");
      const ok = await verifyOnXLayerMainnet(bundle, false);
      setValidRaw(ok.valid ? "1" : "0");
      setBlock(ok.blockNumber);
      const bad = await verifyOnXLayerMainnet(bundle, true);
      setTamperRaw(bad.valid ? "1" : "0");
      setState("done");
    } catch {
      setState("error");
    }
  };

  useEffect(() => {
    if (!inView || started.current) return;
    started.current = true;
    void run(scheme);
  }, [inView, scheme]);

  return (
    <section id="post-quantum-seal" ref={ref} className="relative px-6 py-24 sm:px-12 lg:px-16 lg:py-32">
      <div className="mx-auto grid max-w-[1280px] items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="min-w-0">
        <Reveal>
          <h2 className="font-display text-[42px] leading-[0.96] tracking-[-0.04em] sm:text-[60px]" style={{ color: "var(--ink)" }}>
            A post-quantum <span style={{ color: "var(--vermilion)" }}>seal</span>
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed" style={{ color: "var(--ink-muted)" }}>
            X Layer mainnet exposes two post-quantum precompiles. ML-DSA-65 lives at{" "}
            <span className="whitespace-nowrap">0x786c6179…000100</span>. SLH-DSA-SHA2-128s lives at{" "}
            <span className="whitespace-nowrap">0x786c6179…000101</span>. A valid signature returns 1. A tampered signature returns 0.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-base">
            {(["ml-dsa-65", "slh-dsa-sha2-128s"] as PqcScheme[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setScheme(s);
                  void run(s);
                }}
                className="border-b pb-1 transition-opacity hover:opacity-70"
                style={{
                  color: scheme === s ? "var(--vermilion)" : "var(--ink-muted)",
                  borderColor: scheme === s ? "var(--vermilion)" : "transparent",
                }}
              >
                {s === "ml-dsa-65" ? "ML-DSA-65" : "SLH-DSA-SHA2-128s"}
              </button>
            ))}
          </div>
          <Link
            href="/app/verify"
            className="mt-8 inline-flex items-center gap-2 text-base font-semibold"
            style={{ color: "var(--vermilion)" }}
          >
            Open the live verifier
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
        </div>

        <div className="min-w-0">
        <Reveal delay={0.12}>
          <div className="relative px-2 py-4">
            <svg viewBox="0 0 420 160" className="h-auto w-full text-[var(--ink)]" aria-hidden="true">
              <motion.path
                d="M16 120 C 80 20, 150 150, 220 60 S 340 20, 404 100"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                opacity="0.28"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.6, ease: EASE }}
              />
            </svg>
            <div className="mt-2 grid gap-6 sm:grid-cols-2">
              <CheckReadout label="Valid signature" value={validRaw} state={state} tone="ok" />
              <CheckReadout label="Tampered signature" value={tamperRaw} state={state} tone="bad" />
            </div>
            <p className="mt-5 text-sm" style={{ color: "var(--ink-muted)" }}>
              {state === "running" && "Signing in this browser, then calling the X Layer precompile."}
              {state === "done" && block && "Checked against X Layer block " + block + "."}
              {state === "error" && "The live check could not reach X Layer from this browser."}
              {state === "idle" && "The check starts when this section comes into view."}
            </p>
          </div>
        </Reveal>
      </div>
      </div>
    </section>
  );
}

function CheckReadout({
  label,
  value,
  state,
  tone,
}: {
  label: string;
  value: string;
  state: CheckState;
  tone: "ok" | "bad";
}) {
  return (
    <div>
      <div className="text-sm" style={{ color: "var(--ink-muted)" }}>
        {label}
      </div>
      <motion.div
        className="font-display mt-1 text-[72px] leading-none tracking-[-0.04em]"
        style={{ color: tone === "ok" ? "var(--ink)" : "var(--vermilion)" }}
        initial={{ opacity: 0.25 }}
        animate={{ opacity: value ? 1 : 0.35 }}
      >
        {state === "running" && !value ? "..." : value || "·"}
      </motion.div>
    </div>
  );
}

function LiveOnXLayer() {
  const [block, setBlock] = useState<string | null>(null);
  const [gas, setGas] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const snap = await fetchLiveXLayerSnapshot();
        if (!alive) return;
        setBlock(snap.blockNumber.toString());
        setGas(snap.gasPriceGwei);
        setError(false);
      } catch {
        if (alive) setError(true);
      }
    };
    void load();
    const id = window.setInterval(load, 12000);
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, []);

  return (
    <section id="live-x-layer" className="relative px-6 py-20 sm:px-12 lg:px-16">
      <div className="mx-auto max-w-[1280px]">
        <Reveal>
          <h2 className="font-display text-[40px] leading-[0.98] tracking-[-0.04em] sm:text-[56px]" style={{ color: "var(--ink)" }}>
            Live on <span style={{ color: "var(--vermilion)" }}>X Layer</span>
          </h2>
          <BrushRule className="mt-6 h-4 w-full max-w-md text-[var(--ink)]" />
        </Reveal>
        <Reveal delay={0.1}>
          <div className="mt-10 flex flex-col gap-8 border-y py-8 sm:flex-row sm:items-end sm:justify-between" style={{ borderColor: "var(--border)" }}>
            <div>
              <div className="text-sm" style={{ color: "var(--ink-muted)" }}>
                Latest block
              </div>
              <div className="font-display mt-1 text-[48px] leading-none tracking-[-0.04em] sm:text-[72px]" style={{ color: "var(--ink)" }}>
                {block ?? (error ? "Unavailable" : "Reading")}
              </div>
            </div>
            <div>
              <div className="text-sm" style={{ color: "var(--ink-muted)" }}>
                Gas price
              </div>
              <div className="font-display mt-1 text-[48px] leading-none tracking-[-0.04em] sm:text-[72px]" style={{ color: "var(--ink)" }}>
                {gas ? gas + " gwei" : error ? "Unavailable" : "Reading"}
              </div>
            </div>
            <p className="max-w-xs text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              Read from rpc.xlayer.tech, chain 196. This strip shows the current block and gas price only.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function BuiltForXLayer() {
  return (
    <section id="built-for-x-layer" className="relative px-6 py-20 sm:px-12 lg:px-16">
      <Reveal className="mx-auto max-w-[1280px]">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <h2 className="font-display text-[40px] leading-[0.98] tracking-[-0.04em] sm:text-[58px]" style={{ color: "var(--ink)" }}>
              Built for <span style={{ color: "var(--vermilion)" }}>X Layer</span>
            </h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              QI is a post-quantum agent protocol on X Layer mainnet. The seals are checked by the chain itself, not by a separate service.
            </p>
          </div>
          <RedSealStamp size={72} label="气" rotate={-6} />
        </div>
      </Reveal>
    </section>
  );
}

function WordmarkLetter({
  letter,
  index,
  reduced,
}: {
  letter: string;
  index: number;
  reduced: boolean;
}) {
  return (
    <motion.span
      className="inline-block"
      initial={reduced ? false : { y: "0.55em", opacity: 0 }}
      whileInView={{ y: "0em", opacity: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      whileHover={reduced ? undefined : { y: "-0.08em", color: "var(--vermilion)" }}
      transition={{ duration: 0.85, delay: reduced ? 0 : index * 0.045, ease: EASE }}
    >
      {letter === " " ? "\u00A0" : letter}
    </motion.span>
  );
}

function WordmarkLine({ text, offset, reduced, className }: { text: string; offset: number; reduced: boolean; className: string }) {
  return (
    <div className={className} aria-hidden="true">
      {text.split("").map((letter, i) => (
        <WordmarkLetter key={letter + "-" + offset + "-" + i} letter={letter} index={offset + i} reduced={reduced} />
      ))}
    </div>
  );
}

export function ChronicleAfterword() {
  const footerRef = useRef<HTMLElement>(null);
  const reduced = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll({ target: footerRef, offset: ["start end", "end end"] });
  const drift = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [28, -8]);

  return (
    <div id="chronicle-afterword" className="relative z-30 overflow-x-clip" style={{ background: "var(--bg-paper)", color: "var(--ink)" }}>
      <HowQiWorks />
      <PostQuantumSeal />
      <LiveOnXLayer />
      <BuiltForXLayer />

      <footer
        id="monumental-footer"
        ref={footerRef}
        className="relative overflow-hidden border-t"
        style={{ background: "var(--bg-paper)", borderColor: "var(--border)" }}
      >
        <div className="mx-auto max-w-[1440px] px-6 pt-16 sm:px-12 lg:px-16 lg:pt-20">
          <div className="flex flex-col items-start justify-between gap-8 border-b pb-12 lg:flex-row lg:items-end" style={{ borderColor: "var(--border)" }}>
            <div>
              <h2 className="font-display text-[42px] leading-[0.96] tracking-[-0.04em] sm:text-[64px]" style={{ color: "var(--ink)" }}>
                Ready to seal <span style={{ color: "var(--vermilion)" }}>your vault?</span>
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--ink-muted)" }}>
                Verify ML-DSA-65 and SLH-DSA signatures on X Layer mainnet, set agent rules, and open the vaults.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <RedSealStamp size={52} label="气" rotate={-4} />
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

          <div className="grid grid-cols-2 gap-10 py-12 sm:grid-cols-4">
            <FooterCol
              title="Chronicle"
              links={[
                ["The Courtyard of Qi", "#chronicle-top"],
                ["The Walled City", "#chronicle-city"],
                ["The Age of Qi", "#chronicle-finale"],
                ["How QI works", "#how-qi-works"],
              ]}
            />
            <FooterCol
              title="Application"
              links={[
                ["Dashboard and vaults", "/app/vaults"],
                ["Live PQ verifier", "/app/verify"],
                ["Agents and create", "/app/agents"],
                ["Arena leaderboard", "/app/arena"],
              ]}
            />
            <FooterCol
              title="Security"
              links={[
                ["SLH-DSA-SHA2-128s seal", "/app/verify"],
                ["ML-DSA-65 agent seal", "/app/verify"],
                ["Post-quantum seal", "#post-quantum-seal"],
              ]}
            />
            <div>
              <div className="font-display text-xl" style={{ color: "var(--ink)" }}>
                Network
              </div>
              <p className="mt-4 text-[15px] leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                Built for X Layer mainnet, chain 196. Post-quantum precompiles verify signatures on chain.
              </p>
            </div>
          </div>
        </div>

        <div className="relative w-full overflow-hidden px-4 pb-6 pt-4 sm:px-8">
          <BrushRule className="mx-auto mb-4 h-4 w-[92%] text-[var(--ink)]" />
          <motion.div
            className="w-full"
            style={{ y: drift, color: "var(--ink)", fontSize: "clamp(2.2rem, 6.5vw, 7.1rem)" }}
            aria-label="Quantum Intelligence"
          >
            <WordmarkLine
              text="QUANTUM INTELLIGENCE"
              offset={0}
              reduced={reduced}
              className="font-display hidden w-full justify-between whitespace-nowrap leading-[0.82] tracking-[-0.055em] sm:flex"
            />
            <div className="sm:hidden">
              <WordmarkLine
                text="QUANTUM"
                offset={0}
                reduced={reduced}
                className="font-display flex w-full justify-between whitespace-nowrap leading-[0.86] tracking-[-0.05em]"
              />
              <WordmarkLine
                text="INTELLIGENCE"
                offset={7}
                reduced={reduced}
                className="font-display mt-1 flex w-full justify-between whitespace-nowrap leading-[0.86] tracking-[-0.05em]"
              />
            </div>
          </motion.div>
          <div className="mt-6 flex items-center justify-between px-2 pb-4 sm:px-4">
            <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
              QI Protocol, X Layer mainnet
            </p>
            <RedSealStamp size={48} label="气" rotate={-5} />
          </div>
        </div>
      </footer>
    </div>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <div className="font-display text-xl" style={{ color: "var(--ink)" }}>
        {title}
      </div>
      <ul className="mt-4 space-y-2.5 text-[15px]" style={{ color: "var(--ink-muted)" }}>
        {links.map(([label, href]) => (
          <li key={label}>
            {href.startsWith("#") ? (
              <a href={href} className="transition-opacity hover:opacity-70">
                {label}
              </a>
            ) : (
              <Link href={href} className="transition-opacity hover:opacity-70">
                {label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
