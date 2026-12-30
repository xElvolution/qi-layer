"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useTheme } from "@/components/Providers";

interface BlockDatum {
  basePos: [number, number, number];
  scatterDir: [number, number, number];
  ringPos: [number, number, number];
  rotSpeed: [number, number, number];
  scale: number;
  kind: "obsidian" | "gold" | "jade";
}

/**
 * Generates a monumental 3D block sculpture of the calligraphy glyph "气" (Qi)
 * framed inside an architectural monolith. Deterministic so SSR/hydration &
 * scroll shatter paths are repeatable and smooth.
 */
function buildQiBlocks(): BlockDatum[] {
  const grid = [
    "....###...............",
    "...####...............",
    "..################....",
    "..################....",
    ".###..................",
    "....############......",
    "....############......",
    "......................",
    "..################....",
    "..################....",
    "..............####....",
    "..............###.....",
    ".............####.....",
    ".............###......",
    "..............####..##",
    "...............#######",
    "................#####.",
  ];

  const blocks: BlockDatum[] = [];
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const rows = grid.length;
  const cols = grid[0].length;
  const spacing = 0.25;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== "#") continue;
      // 3 depth layers per glyph cell for monumental thickness
      for (let d = -1; d <= 1; d++) {
        const x = (c - cols / 2) * spacing;
        const y = (rows / 2 - r) * spacing + 1.05;
        const z = d * spacing * 0.95;

        const angle = Math.atan2(y - 1.15, x) + (rand() - 0.5) * 0.9;
        const radius = 2.6 + rand() * 4.2;
        const scatterDir: [number, number, number] = [
          Math.cos(angle) * radius,
          Math.sin(angle) * radius * 0.75 + (rand() - 0.3) * 2.2,
          (rand() - 0.5) * 5.2,
        ];

        const ringAngle = (blocks.length / 620) * Math.PI * 2;
        const ringR = 3.8 + (rand() - 0.5) * 0.7;
        const ringPos: [number, number, number] = [
          Math.cos(ringAngle) * ringR,
          0.35 + (rand() - 0.5) * 0.4,
          Math.sin(ringAngle) * ringR * 0.55 - 1.2,
        ];

        const p = rand();
        const kind: BlockDatum["kind"] =
          d === 0 && p > 0.45 ? "gold" : p > 0.82 ? "jade" : "obsidian";

        blocks.push({
          basePos: [x, y, z],
          scatterDir,
          ringPos,
          rotSpeed: [
            (rand() - 0.5) * 2.2,
            (rand() - 0.5) * 2.2,
            (rand() - 0.5) * 1.6,
          ],
          scale: 0.19 + rand() * 0.045,
          kind,
        });
      }
    }
  }

  return blocks;
}

function MonolithSculpture({
  scrollProgressRef,
  isDark,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  isDark: boolean;
}) {
  const blocks = useMemo(() => buildQiBlocks(), []);
  const obsidianRef = useRef<THREE.InstancedMesh>(null);
  const goldRef = useRef<THREE.InstancedMesh>(null);
  const jadeRef = useRef<THREE.InstancedMesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  const { obsIdx, goldIdx, jadeIdx } = useMemo(() => {
    const o: number[] = [];
    const g: number[] = [];
    const j: number[] = [];
    blocks.forEach((b, i) => {
      if (b.kind === "obsidian") o.push(i);
      else if (b.kind === "gold") g.push(i);
      else j.push(i);
    });
    return { obsIdx: o, goldIdx: g, jadeIdx: j };
  }, [blocks]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const smoothProgress = useRef(0);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const target = scrollProgressRef.current;
    smoothProgress.current = THREE.MathUtils.lerp(
      smoothProgress.current,
      target,
      Math.min(1, delta * 5.5)
    );
    const p = smoothProgress.current;

    // Split scroll into shatter (0.08 -> 0.65) and architectural reform (0.65 -> 1.0)
    const shatter = THREE.MathUtils.clamp((p - 0.05) / 0.55, 0, 1);
    const reform = THREE.MathUtils.clamp((p - 0.62) / 0.38, 0, 1);
    const easeShatter = shatter * shatter * (3 - 2 * shatter);
    const easeReform = reform * reform * (3 - 2 * reform);

    if (groupRef.current) {
      groupRef.current.rotation.y =
        Math.sin(t * 0.25) * 0.08 + state.pointer.x * 0.14;
      groupRef.current.rotation.x = state.pointer.y * 0.06;
    }

    const updateBucket = (
      mesh: THREE.InstancedMesh | null,
      indices: number[]
    ) => {
      if (!mesh) return;
      for (let k = 0; k < indices.length; k++) {
        const b = blocks[indices[k]];
        const breathe = Math.sin(t * 1.4 + indices[k] * 0.07) * 0.025 * (1 - easeShatter);

        // Position from monolith -> shattered cloud -> horizon ring
        const sx = b.basePos[0] + b.scatterDir[0] * easeShatter;
        const sy = b.basePos[1] + b.scatterDir[1] * easeShatter + breathe;
        const sz = b.basePos[2] + b.scatterDir[2] * easeShatter;

        const fx = THREE.MathUtils.lerp(sx, b.ringPos[0], easeReform);
        const fy = THREE.MathUtils.lerp(sy, b.ringPos[1], easeReform);
        const fz = THREE.MathUtils.lerp(sz, b.ringPos[2], easeReform);

        dummy.position.set(fx, fy, fz);
        dummy.rotation.set(
          b.rotSpeed[0] * easeShatter * 1.8,
          b.rotSpeed[1] * easeShatter * 1.8 + t * 0.12 * easeShatter,
          b.rotSpeed[2] * easeShatter * 1.5
        );
        const s = b.scale * (1 - easeReform * 0.22);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        mesh.setMatrixAt(k, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    };

    updateBucket(obsidianRef.current, obsIdx);
    updateBucket(goldRef.current, goldIdx);
    updateBucket(jadeRef.current, jadeIdx);

    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.45;
      coreRef.current.rotation.z = t * 0.25;
      const coreScale = 0.55 + easeShatter * 0.75 - easeReform * 0.4;
      coreRef.current.scale.setScalar(Math.max(0.25, coreScale));
    }
  });

  return (
    <group ref={groupRef} position={[0.85, 0.15, 0]}>
      {/* Obsidian architectural blocks */}
      <instancedMesh
        ref={obsidianRef}
        args={[undefined, undefined, obsIdx.length]}
        castShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={isDark ? "#282a34" : "#2b2722"}
          emissive={isDark ? "#16130d" : "#000000"}
          emissiveIntensity={isDark ? 0.45 : 0}
          metalness={0.82}
          roughness={0.24}
        />
      </instancedMesh>

      {/* Imperial gold blocks */}
      <instancedMesh
        ref={goldRef}
        args={[undefined, undefined, goldIdx.length]}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={isDark ? "#d6b25e" : "#a97d22"}
          emissive={isDark ? "#7a5b18" : "#5c420e"}
          emissiveIntensity={isDark ? 0.85 : 0.45}
          metalness={0.92}
          roughness={0.18}
        />
      </instancedMesh>

      {/* Post-quantum jade blocks */}
      <instancedMesh
        ref={jadeRef}
        args={[undefined, undefined, jadeIdx.length]}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={isDark ? "#2ec492" : "#157a59"}
          emissive={isDark ? "#177a58" : "#0b4632"}
          emissiveIntensity={isDark ? 1.15 : 0.55}
          metalness={0.65}
          roughness={0.22}
        />
      </instancedMesh>

      {/* Luminous inner core revealed during shatter */}
      <mesh ref={coreRef} position={[0, 1.1, 0]}>
        <octahedronGeometry args={[0.75, 0]} />
        <meshStandardMaterial
          color="#d6b25e"
          emissive="#2ec492"
          emissiveIntensity={isDark ? 1.2 : 0.65}
          wireframe
        />
      </mesh>
    </group>
  );
}

/**
 * Minimal museum visitor silhouettes standing on the reflective floor
 * to give monumental architectural scale beneath the giant Qi monolith.
 */
function VisitorSilhouettes({ isDark }: { isDark: boolean }) {
  const visitors: Array<{ pos: [number, number, number]; scale: number }> = [
    { pos: [-1.25, -1.95, 2.55], scale: 0.92 },
    { pos: [-0.82, -1.95, 2.85], scale: 0.84 },
    { pos: [2.35, -1.95, 2.45], scale: 0.95 },
    { pos: [0.95, -1.95, 3.15], scale: 0.82 },
  ];

  const col = isDark ? "#07070a" : "#1b1814";

  return (
    <group>
      {visitors.map((v, i) => (
        <group key={i} position={v.pos} scale={v.scale}>
          {/* Torso / cloak */}
          <mesh position={[0, 0.52, 0]}>
            <cylinderGeometry args={[0.09, 0.16, 0.98, 12]} />
            <meshStandardMaterial color={col} roughness={0.9} metalness={0.1} />
          </mesh>
          {/* Head */}
          <mesh position={[0, 1.14, 0]}>
            <sphereGeometry args={[0.105, 14, 14]} />
            <meshStandardMaterial color={col} roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function MuseumStage({
  scrollProgressRef,
  isDark,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  isDark: boolean;
}) {
  return (
    <>
      <color attach="background" args={[isDark ? "#060608" : "#efe9dc"]} />
      <fog attach="fog" args={[isDark ? "#060608" : "#efe9dc", 6.5, 18]} />

      {/* Museum gallery lighting */}
      <ambientLight intensity={isDark ? 0.45 : 0.95} />
      <spotLight
        position={[1.2, 9.2, 5.5]}
        angle={0.62}
        penumbra={0.85}
        intensity={isDark ? 72 : 42}
        color="#f2d28b"
      />
      {/* Warm museum backlight halo behind the monolith so silhouettes stand out */}
      <pointLight
        position={[0.8, 0.2, -2.5]}
        intensity={isDark ? 26 : 12}
        color="#d6b25e"
      />
      <pointLight
        position={[-4.5, 2.2, 2.5]}
        intensity={isDark ? 14 : 10}
        color="#2ec492"
      />
      <pointLight
        position={[4.5, 1.5, 3.0]}
        intensity={isDark ? 16 : 12}
        color="#d6b25e"
      />
      <pointLight
        position={[0, -0.8, 1.5]}
        intensity={isDark ? 9 : 6}
        color="#d6b25e"
      />

      <MonolithSculpture scrollProgressRef={scrollProgressRef} isDark={isDark} />
      <VisitorSilhouettes isDark={isDark} />

      {/* Reflective obsidian / polished stone museum floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.95, 0]}>
        <planeGeometry args={[42, 42]} />
        <meshStandardMaterial
          color={isDark ? "#090a0f" : "#dfd7c6"}
          metalness={isDark ? 0.88 : 0.35}
          roughness={isDark ? 0.18 : 0.42}
        />
      </mesh>

      {/* Subtle gold plinth ring on the floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.85, -1.935, 0]}>
        <ringGeometry args={[2.55, 2.6, 64]} />
        <meshBasicMaterial
          color={isDark ? "#d6b25e" : "#9a7220"}
          transparent
          opacity={0.45}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.85, -1.938, 0]}>
        <ringGeometry args={[3.95, 3.98, 64]} />
        <meshBasicMaterial
          color={isDark ? "#2ec492" : "#147a59"}
          transparent
          opacity={0.25}
        />
      </mesh>
    </>
  );
}

/**
 * Graceful lighter fallback for narrow mobile screens, reduced-motion users,
 * or browsers without WebGL. Keeps the exact museum monument composition.
 */
function MobileMonumentFallback() {
  return (
    <div
      className="relative flex h-full w-full items-start justify-center overflow-hidden pt-24 sm:pt-28"
      style={{ background: "var(--stage-glow)" }}
    >
      <svg
        viewBox="0 0 600 540"
        className="h-[46%] sm:h-[58%] w-auto max-w-[90%] select-none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="qiAura" cx="50%" cy="42%" r="48%">
            <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.32" />
            <stop offset="55%" stopColor="var(--jade)" stopOpacity="0.12" />
            <stop offset="100%" stopColor="var(--bg)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="floorFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--bg)" stopOpacity="0" />
          </linearGradient>
        </defs>

        <circle cx="300" cy="240" r="240" fill="url(#qiAura)" />

        {/* Architectural block aura */}
        <g opacity="0.55">
          <rect x="130" y="96" width="18" height="18" fill="var(--gold)" />
          <rect x="448" y="138" width="14" height="14" fill="var(--jade)" />
          <rect x="108" y="250" width="12" height="12" fill="var(--jade)" />
          <rect x="472" y="266" width="16" height="16" fill="var(--gold)" />
          <rect x="164" y="346" width="10" height="10" fill="var(--gold)" />
          <rect x="424" y="330" width="12" height="12" fill="var(--jade)" />
        </g>

        {/* Monumental Qi glyph */}
        <text
          x="300"
          y="310"
          textAnchor="middle"
          fontSize="245"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fill="var(--gold)"
          opacity="0.92"
        >
          气
        </text>
        <text
          x="300"
          y="310"
          textAnchor="middle"
          fontSize="245"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fill="none"
          stroke="var(--jade)"
          strokeWidth="1.2"
          opacity="0.5"
        >
          气
        </text>

        {/* Reflective floor ring & horizon */}
        <ellipse
          cx="300"
          cy="472"
          rx="215"
          ry="28"
          fill="url(#floorFade)"
          stroke="var(--gold)"
          strokeOpacity="0.4"
          strokeWidth="1"
        />

        {/* Museum visitor silhouettes */}
        <g fill="var(--ink)" opacity="0.72">
          <circle cx="195" cy="442" r="7" />
          <path d="M187 451 h16 l3 36 h-22 z" />
          <circle cx="222" cy="448" r="6" />
          <path d="M215 456 h14 l2 31 h-18 z" />
          <circle cx="395" cy="444" r="7" />
          <path d="M387 453 h16 l3 34 h-22 z" />
        </g>
      </svg>
    </div>
  );
}

export function QiHeroScene({
  scrollProgressRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const { theme } = useTheme();
  const [useWebGL, setUseWebGL] = useState(false);

  useEffect(() => {
    const isDesktop = window.innerWidth >= 768;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isDesktop || reduced) {
      setUseWebGL(false);
      return;
    }
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") || canvas.getContext("webgl");
      setUseWebGL(Boolean(gl));
    } catch {
      setUseWebGL(false);
    }
  }, []);

  if (!useWebGL) {
    return <MobileMonumentFallback />;
  }

  return (
    <div className="h-full w-full">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.85, 9.8], fov: 38 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <MuseumStage
          scrollProgressRef={scrollProgressRef}
          isDark={theme === "dark"}
        />
      </Canvas>
    </div>
  );
}
