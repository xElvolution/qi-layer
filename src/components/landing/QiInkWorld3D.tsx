"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MeshReflectorMaterial } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { QI_FRAGMENTS, QI_GLYPH_POLYGONS } from "@/lib/qiGlyphData";

export interface WorldScrollState {
  progress: number; // 0 -> 1 continuous scroll progress
  dark: boolean;
  reduced: boolean;
  mouseX: number;
  mouseY: number;
}

/* ============================================================================
   1. PROCEDURAL PBR TEXTURES (Weathered Basalt Stone + Aged Silk Ink Grain)
============================================================================ */
function useBasaltTexture() {
  return useMemo(() => {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#2c302e";
    ctx.fillRect(0, 0, size, size);

    // Organic stone grain + subtle jade-gold fracture veins
    let seed = 196;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 4500; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1 + rand() * 3.5;
      const v = 32 + Math.floor(rand() * 38);
      ctx.fillStyle = `rgba(${v},${v + 4},${v + 2},0.35)`;
      ctx.fillRect(x, y, r, r);
    }
    ctx.strokeStyle = "rgba(18, 22, 20, 0.7)";
    ctx.lineWidth = 1.4;
    for (let k = 0; k < 28; k++) {
      ctx.beginPath();
      let x = rand() * size;
      let y = rand() * size;
      ctx.moveTo(x, y);
      for (let s = 0; s < 6; s++) {
        x += (rand() - 0.5) * 34;
        y += (rand() - 0.5) * 34;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.6, 1.6);
    return tex;
  }, []);
}

/* ============================================================================
   2. CAMERA RIG & ATMOSPHERE CONTROLLER (CatmullRomCurve3 25,000px Fly-Through)
============================================================================ */
const CAMERA_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0, 2.7, 24.5),     // 0.00 Courtyard hero looking up at 气 + scholars
    new THREE.Vector3(0.4, 3.6, 12.0),   // 0.14 Approaching the shattering 气
    new THREE.Vector3(-2.8, 5.2, -8.0),  // 0.25 Entering sumi-e mountain valley
    new THREE.Vector3(3.4, 6.2, -34.0),  // 0.36 Weaving through layered ink peaks
    new THREE.Vector3(0.0, 5.5, -58.0),  // 0.48 Approaching ancient city gate
    new THREE.Vector3(-1.8, 5.8, -86.0), // 0.60 Gliding down pagoda vault canal
    new THREE.Vector3(1.6, 6.4, -116.0), // 0.72 Passing the vermilion seal gate & pulse beams
    new THREE.Vector3(0.0, 11.5, -148.0),// 0.85 Climbing above the walled city into storm
    new THREE.Vector3(0.0, 14.2, -168.0),// 1.00 Facing the colossal stone-and-gold 气 finale
  ],
  false,
  "catmullrom",
  0.45
);

const LOOKAT_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0, 6.5, 4.0),       // 0.00 Hero 气
    new THREE.Vector3(0, 5.6, -4.0),      // 0.14 Shattering 气
    new THREE.Vector3(1.2, 4.8, -32.0),   // 0.25 Through ink mountains
    new THREE.Vector3(-1.0, 5.0, -60.0),  // 0.36 Toward city gate
    new THREE.Vector3(0.0, 5.2, -88.0),   // 0.48 Through city gate
    new THREE.Vector3(0.6, 5.6, -118.0),  // 0.60 Down vault pagoda corridor
    new THREE.Vector3(0.0, 7.6, -148.0),  // 0.72 Toward rising storm
    new THREE.Vector3(0.0, 14.8, -188.0), // 0.85 Storm vortex
    new THREE.Vector3(0.0, 15.2, -196.0), // 1.00 Colossal 气 monument
  ],
  false,
  "catmullrom",
  0.45
);

function CameraAndAtmosphere({ stateRef }: { stateRef: React.MutableRefObject<WorldScrollState> }) {
  const { camera, scene } = useThree();
  const smoothT = useRef(0);
  const posTmp = useMemo(() => new THREE.Vector3(), []);
  const lookTmp = useMemo(() => new THREE.Vector3(), []);
  const bgCol = useMemo(() => new THREE.Color(), []);

  const colLightSilk = useMemo(() => new THREE.Color("#e5d7bc"), []);
  const colLightValley = useMemo(() => new THREE.Color("#d9ccb2"), []);
  const colLightCity = useMemo(() => new THREE.Color("#c9bca3"), []);
  const colDarkSilk = useMemo(() => new THREE.Color("#0d0c0b"), []);
  const colStormObsidian = useMemo(() => new THREE.Color("#050b09"), []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const st = stateRef.current;
    const targetT = THREE.MathUtils.clamp(st.progress, 0, 1);
    smoothT.current = THREE.MathUtils.lerp(smoothT.current, targetT, st.reduced ? 1 : 1 - Math.exp(-dt * 7.5));
    const raw = smoothT.current;
    const t = raw < 0.24 ? raw - 0.05 * Math.sin((Math.PI * raw) / 0.24) : raw;

    CAMERA_CURVE.getPointAt(t, posTmp);
    LOOKAT_CURVE.getPointAt(t, lookTmp);

    // Subtle breathing + cursor parallax
    const parallaxScale = st.reduced ? 0 : 0.75;
    posTmp.x += st.mouseX * parallaxScale;
    posTmp.y += st.mouseY * parallaxScale * 0.45;
    camera.position.copy(posTmp);
    camera.lookAt(lookTmp);

    // Continuous atmospheric colour grade:
    // Light mode: warm aged silk -> misty valley -> dusk city -> obsidian gold/jade storm finale
    // Dark mode: ink-black silk -> deep obsidian storm finale
    if (st.dark) {
      const stormMix = THREE.MathUtils.smoothstep(t, 0.68, 0.9);
      bgCol.copy(colDarkSilk).lerp(colStormObsidian, stormMix);
    } else {
      if (t < 0.42) {
        bgCol.copy(colLightSilk).lerp(colLightValley, THREE.MathUtils.smoothstep(t, 0.14, 0.42));
      } else if (t < 0.72) {
        bgCol.copy(colLightValley).lerp(colLightCity, THREE.MathUtils.smoothstep(t, 0.42, 0.72));
      } else {
        bgCol.copy(colLightCity).lerp(colStormObsidian, THREE.MathUtils.smoothstep(t, 0.70, 0.88));
      }
    }

    scene.background = bgCol;
    if (scene.fog && scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(bgCol);
      const baseDensity = st.dark ? 0.014 : 0.0165;
      const finaleDensity = 0.0105;
      scene.fog.density = THREE.MathUtils.lerp(
        baseDensity,
        finaleDensity,
        THREE.MathUtils.smoothstep(t, 0.72, 0.92)
      );
    }
  });

  return null;
}

/* ============================================================================
   3. INK-SILHOUETTE SCHOLARS (brush-painted planes, standing in mist, looking up)
============================================================================ */
function InkScholars({ stateRef, dark }: { stateRef: React.MutableRefObject<WorldScrollState>; dark: boolean }) {
  const suffix = dark ? "-dark" : "";
  const textures = useMemo(() => {
    const loader = new THREE.TextureLoader();
    return [0, 1, 2].map((v) => {
      const t = loader.load("/ink/scholar-" + v + suffix + ".webp");
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    });
  }, [suffix]);

  const figures = useMemo(
    () => [
      { pos: [-7.6, 0, 4.6], v: 1, h: 3.1, o: 0.62, flip: false },
      { pos: [-4.3, 0, 6.4], v: 0, h: 3.4, o: 0.74, flip: false },
      { pos: [-1.6, 0, 3.4], v: 2, h: 2.7, o: 0.5, flip: true },
      { pos: [2.4, 0, 5.6], v: 0, h: 3.2, o: 0.7, flip: true },
      { pos: [6.4, 0, 4.2], v: 1, h: 3.0, o: 0.6, flip: true },
    ],
    []
  );
  const group = useRef<THREE.Group>(null);
  const mats = useRef<THREE.MeshBasicMaterial[]>([]);

  useFrame((state) => {
    const t = stateRef.current.progress;
    const fade = 1 - THREE.MathUtils.smoothstep(t, 0.05, 0.16);
    if (group.current) group.current.visible = fade > 0.01;
    mats.current.forEach((m, i) => {
      if (m) m.opacity = figures[i].o * fade;
    });
    if (group.current) {
      group.current.children.forEach((c) => c.lookAt(state.camera.position.x, c.position.y, state.camera.position.z));
    }
  });

  return (
    <group ref={group}>
      {figures.map((f, i) => (
        <mesh key={i} position={[f.pos[0], f.h / 2, f.pos[2]]} scale={[f.flip ? -1 : 1, 1, 1]}>
          <planeGeometry args={[f.h * (420 / 900), f.h]} />
          <meshBasicMaterial
            ref={(m) => {
              if (m) mats.current[i] = m;
            }}
            map={textures[f.v]}
            transparent
            opacity={f.o}
            depthWrite={false}
            fog
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ============================================================================
   3b. HERO BRUSH 气 (canvas-rendered Ma Shan Zheng calligraphy, true U+6C14)
============================================================================ */
function HeroBrushGlyph({
  stateRef,
  dark,
  isMobile,
}: {
  stateRef: React.MutableRefObject<WorldScrollState>;
  dark: boolean;
  isMobile: boolean;
}) {
  const tex = useMemo(() => {
    const t = new THREE.TextureLoader().load(dark ? "/ink/qi-brush-dark.webp" : "/ink/qi-brush.webp");
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [dark]);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const aspect = 758 / 864;

  useFrame((state) => {
    const t = stateRef.current.progress;
    const dissolve = THREE.MathUtils.smoothstep(t, 0.028, 0.072);
    if (mat.current) mat.current.opacity = 1 - dissolve;
    if (mesh.current) {
      mesh.current.visible = dissolve < 0.995;
      const breathe = stateRef.current.reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.7) * 0.06;
      mesh.current.position.y = (isMobile ? 9.0 : 8.7) + breathe;
      const grow = 1 + dissolve * 0.06;
      mesh.current.scale.setScalar(grow);
    }
  });

  const h = isMobile ? 6.4 : 8.0;
  return (
    <mesh ref={mesh} position={[isMobile ? 0 : 0.4, isMobile ? 9.0 : 8.7, 3.6]}>
      <planeGeometry args={[h * aspect, h]} />
      <meshBasicMaterial ref={mat} map={tex} transparent depthWrite={false} toneMapped={false} fog />
    </mesh>
  );
}

/* ============================================================================
   3c. SHATTER SHARDS + DRIFTING INK PETALS (only after scroll begins)
============================================================================ */

const BRUSH_SHARD_UV: [number, number][] = [[0.3206, 0.6505], [0.9182, 0.0729], [0.496, 0.265], [0.5765, 0.8843], [0.2586, 0.9282], [0.1227, 0.4317], [0.5884, 0.5255], [0.9024, 0.331], [0.6596, 0.088], [0.0686, 0.6481], [0.5237, 0.7037], [0.1913, 0.7731], [0.4037, 0.8275], [0.2929, 0.4942], [0.7982, 0.1875], [0.4776, 0.4132], [0.6491, 0.2303], [0.4354, 0.5556], [0.9393, 0.1944], [0.7863, 0.0428], [0.5554, 0.162], [0.5726, 0.3461], [0.4063, 0.7234], [0.2889, 0.831], [0.5119, 0.809], [0.19, 0.5081], [0.3562, 0.9097], [0.1517, 0.6956], [0.7058, 0.1632], [0.5673, 0.441], [0.8668, 0.2477], [0.5237, 0.5856], [0.471, 0.8854], [0.496, 0.4931], [0.8377, 0.1123], [0.343, 0.559]];

function strokeAngle(nx: number, ny: number) {
  // Local stroke direction of the brush 气, so shards peel along the stroke.
  if (ny > 0.62) return -0.12;
  if (ny > 0.4) return 0.02;
  if (nx < -0.42 && ny > 0.05) return -0.85;
  if (nx > 0.42 && ny < 0.05) return 1.25;
  if (ny > 0.08) return 0.0;
  return 1.45;
}

function InkShatterAndPetals({
  stateRef,
  dark,
  isMobile,
}: {
  stateRef: React.MutableRefObject<WorldScrollState>;
  dark: boolean;
  isMobile: boolean;
}) {
  const shardTex = useMemo(() => {
    const t = new THREE.TextureLoader().load(dark ? "/ink/qi-brush-dark.webp" : "/ink/qi-brush.webp");
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [dark]);
  const shardMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uGlyph: { value: shardTex },
          uOpacity: { value: 0 },
          uSpan: { value: new THREE.Vector2(0.3, 0.24) },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader: `
          attribute vec2 aGlyphUv;
          varying vec2 vUv;
          varying vec2 vGlyph;
          void main() {
            vUv = uv;
            vGlyph = aGlyphUv;
            vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform sampler2D uGlyph;
          uniform float uOpacity;
          uniform vec2 uSpan;
          varying vec2 vUv;
          varying vec2 vGlyph;
          void main() {
            vec2 g = vGlyph + (vUv - 0.5) * uSpan;
            if (g.x < 0.0 || g.x > 1.0 || g.y < 0.0 || g.y > 1.0) discard;
            vec4 tex = texture2D(uGlyph, g);
            vec2 d = (vUv - 0.5) * 2.0;
            float mask = smoothstep(1.0, 0.42, length(d));
            float a = tex.a * mask * uOpacity;
            if (a < 0.012) discard;
            gl_FragColor = vec4(tex.rgb, a);
          }
        `,
      }),
    [shardTex]
  );
  const shardCount = isMobile ? 26 : 40;
  const petalCount = isMobile ? 26 : 44;
  const shardRef = useRef<THREE.InstancedMesh>(null);
  const petalRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const petalTex = useMemo(() => {
    const t = new THREE.TextureLoader().load(dark ? "/ink/ink-petal-dark.webp" : "/ink/ink-petal.webp");
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [dark]);

  const shards = useMemo(() => {
    let seed = 7719;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    return Array.from({ length: shardCount }, (_, i) => {
      const [u, v] = BRUSH_SHARD_UV[i % BRUSH_SHARD_UV.length];
      const gh = isMobile ? 6.4 : 8.0;
      const gw = gh * (758 / 864);
      return {
        u,
        v,
        x: (isMobile ? 0 : 0.4) + (u - 0.5) * gw,
        y: (isMobile ? 9.0 : 8.7) + (v - 0.5) * gh,
        z: 3.62,
        phase: rand() * Math.PI * 2,
        dx: (rand() - 0.5) * 13,
        dy: (rand() - 0.1) * 7,
        dz: -1.5 - rand() * 3,
        len: 0.3 + rand() * 0.28,
        spin: (rand() - 0.5) * 0.5,
        ang: 0,
      };
    });
  }, [shardCount, isMobile]);

  const shardGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1);
    const uv = new Float32Array(shardCount * 2);
    shards.forEach((p, i) => {
      uv[i * 2] = p.u;
      uv[i * 2 + 1] = p.v;
    });
    g.setAttribute("aGlyphUv", new THREE.InstancedBufferAttribute(uv, 2));
    return g;
  }, [shards, shardCount]);

  const petals = useMemo(() => {
    let seed = 3311;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    return Array.from({ length: petalCount }, () => ({
      x: (rand() - 0.5) * 30,
      y: 1 + rand() * 14,
      z: -18 - rand() * 130,
      phase: rand() * Math.PI * 2,
      speed: 0.25 + rand() * 0.35,
      size: 0.22 + rand() * 0.3,
      drift: (rand() - 0.5) * 0.6,
    }));
  }, [petalCount]);

  useFrame((state) => {
    const t = stateRef.current.progress;
    const elapsed = state.clock.elapsedTime;
    const shardsMesh = shardRef.current;
    if (shardsMesh) {
      const appear = THREE.MathUtils.smoothstep(t, 0.062, 0.085);
      const gone = THREE.MathUtils.smoothstep(t, 0.12, 0.2);
      const vis = appear * (1 - gone);
      shardsMesh.visible = vis > 0.01;
      const fly = THREE.MathUtils.smoothstep(t, 0.035, 0.2);
      for (let i = 0; i < shardCount; i++) {
        const p = shards[i];
        dummy.position.set(
          p.x + p.dx * fly + Math.sin(elapsed * 0.6 + p.phase) * 0.25 * fly,
          p.y + p.dy * fly + fly * fly * 1.5,
          p.z + p.dz * fly
        );
        dummy.rotation.set(0, 0, 0);
        const sc = vis * (1 - fly * 0.45);
        dummy.scale.set(2.15, 1.75, 1);
        dummy.updateMatrix();
        shardsMesh.setMatrixAt(i, dummy.matrix);
      }
      shardsMesh.instanceMatrix.needsUpdate = true;
      shardMat.uniforms.uOpacity.value = 0.95 * vis;
    }

    const petalMesh = petalRef.current;
    if (petalMesh) {
      const fadeIn = THREE.MathUtils.smoothstep(t, 0.2, 0.3);
      const fadeOut = 1 - THREE.MathUtils.smoothstep(t, 0.66, 0.74);
      const vis = fadeIn * fadeOut;
      petalMesh.visible = vis > 0.01;
      for (let i = 0; i < petalCount; i++) {
        const p = petals[i];
        const fall = ((elapsed * p.speed * 0.35 + p.phase) % 1) * 10;
        dummy.position.set(
          p.x + Math.sin(elapsed * 0.4 + p.phase) * 1.2 + p.drift * fall,
          p.y + 6 - fall,
          p.z
        );
        dummy.quaternion.copy(state.camera.quaternion);
        dummy.rotateZ(p.phase + Math.sin(elapsed * 0.5 + p.phase) * 0.8);
        dummy.scale.set(p.size * 1.8, p.size * 0.8, 1);
        dummy.updateMatrix();
        petalMesh.setMatrixAt(i, dummy.matrix);
      }
      petalMesh.instanceMatrix.needsUpdate = true;
      const m = petalMesh.material as THREE.MeshBasicMaterial;
      m.opacity = 0.55 * vis;
    }
  });

  return (
    <group>
      <instancedMesh ref={shardRef} args={[shardGeo, shardMat, shardCount]} frustumCulled={false} />
      <instancedMesh ref={petalRef} args={[undefined, undefined, petalCount]} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={petalTex} transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} fog toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

/* ============================================================================
   4. INSTANCED 1,072 INK FRAGMENTS OF 气 (Hero -> Shatter -> Stream -> Finale Reform)
============================================================================ */
function QiInkFragments({ stateRef, isMobile }: { stateRef: React.MutableRefObject<WorldScrollState>; isMobile: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = isMobile ? Math.floor(QI_FRAGMENTS.length * 0.65) : QI_FRAGMENTS.length;

  const { seeds, colors, dummy } = useMemo(() => {
    const s: {
      hx: number;
      hy: number;
      hz: number;
      fx: number;
      fy: number;
      fz: number;
      isEdge: number;
      phase: number;
      spreadX: number;
      spreadY: number;
      rotSpeed: number;
      scale: number;
      streamOffset: number;
    }[] = [];

    let seed = 42196;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const step = isMobile ? 1.53 : 1;
    for (let i = 0; i < count; i++) {
      const idx = Math.min(QI_FRAGMENTS.length - 1, Math.floor(i * step));
      const [nx, ny, isEdge] = QI_FRAGMENTS[idx];
      s.push({
        hx: nx * 3.9,
        hy: 8.2 + ny * 3.85,
        hz: 3.6 + (rand() - 0.5) * 0.75,
        fx: nx * 7.6,
        fy: 15.6 + ny * 7.6,
        fz: -195.0 + (rand() - 0.5) * 1.1,
        isEdge,
        phase: rand() * Math.PI * 2,
        spreadX: (rand() - 0.5) * 16.0,
        spreadY: (rand() - 0.5) * 9.0,
        rotSpeed: (rand() - 0.5) * 2.6,
        scale: 0.16 + rand() * 0.17,
        streamOffset: rand(),
      });
    }

    const cols = new Float32Array(count * 3);
    return { seeds: s, colors: cols, dummy: new THREE.Object3D() };
  }, [count, isMobile]);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const colInk = useMemo(() => new THREE.Color("#14110e"), []);
  const colInkDark = useMemo(() => new THREE.Color("#ded5c3"), []);
  const colVermilion = useMemo(() => new THREE.Color("#c92c21"), []);
  const colJade = useMemo(() => new THREE.Color("#19d49d"), []);
  const colGold = useMemo(() => new THREE.Color("#f5c24c"), []);
  const cTmp = useMemo(() => new THREE.Color(), []);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const st = stateRef.current;
    const t = st.progress;
    const elapsed = state.clock.getElapsedTime();

    const shatter = THREE.MathUtils.smoothstep(t, 0.07, 0.22);
    const reform = THREE.MathUtils.smoothstep(t, 0.74, 0.91);
    const finalePresence = THREE.MathUtils.smoothstep(t, 0.74, 0.80);
    mesh.visible = finalePresence > 0.002;
    const stormGlow = THREE.MathUtils.smoothstep(t, 0.68, 0.88);
    const baseInk = st.dark ? colInkDark : colInk;

    for (let i = 0; i < count; i++) {
      const p = seeds[i];

      if (t < 0.74) {
        // Hero -> Shatter into swirling camera stream
        const streamT = THREE.MathUtils.clamp(t + (p.streamOffset - 0.5) * 0.18, 0.05, 0.95);
        CAMERA_CURVE.getPointAt(streamT, tmpPos);
        const angle = p.phase + elapsed * 0.75 + t * 14.0;
        const radius = 6.8 + Math.abs(p.spreadX) * 0.75;
        const sx = tmpPos.x + Math.cos(angle) * radius;
        const sy = tmpPos.y + Math.sin(angle * 0.8) * (radius * 0.55) + p.spreadY * 0.25;
        const sz = tmpPos.z - 6.0 - p.streamOffset * 14.0;

        const floatY = Math.sin(elapsed * 1.4 + p.phase) * 0.08 * (1 - shatter);
        dummy.position.set(
          THREE.MathUtils.lerp(p.hx, sx, shatter),
          THREE.MathUtils.lerp(p.hy + floatY, sy, shatter),
          THREE.MathUtils.lerp(p.hz, sz, shatter)
        );
      } else {
        // Stream -> Swirl & lock around the colossal finale 气
        const streamT = THREE.MathUtils.clamp(0.74 + (p.streamOffset - 0.5) * 0.14, 0.55, 0.95);
        CAMERA_CURVE.getPointAt(streamT, tmpPos);
        const angle = p.phase + elapsed * 1.1;
        const radius = 6.0 + Math.abs(p.spreadX) * 0.5;
        const sx = tmpPos.x + Math.cos(angle) * radius;
        const sy = tmpPos.y + Math.sin(angle) * radius * 0.6;
        const sz = tmpPos.z - 18.0;

        dummy.position.set(
          THREE.MathUtils.lerp(sx, p.fx, reform),
          THREE.MathUtils.lerp(sy, p.fy + Math.sin(elapsed * 1.2 + p.phase) * 0.09, reform),
          THREE.MathUtils.lerp(sz, p.fz, reform)
        );
      }

      const rotAmt = shatter * (1 - reform * 0.85);
      dummy.rotation.set(
        p.phase + elapsed * p.rotSpeed * rotAmt,
        p.phase * 0.7 + elapsed * p.rotSpeed * 0.8 * rotAmt,
        p.phase * 0.4
      );
      const s = p.scale * (1 - shatter * 0.42 + reform * 0.75) * finalePresence;
      dummy.scale.set(s * 1.3, s * 0.95, s * 0.35);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      // Colour: sumi ink (with subtle vermilion ember edges) -> jade & molten gold storm fragments
      if (p.isEdge && i % 5 === 0) {
        cTmp.copy(colVermilion).lerp(colGold, stormGlow);
      } else if (p.isEdge) {
        cTmp.copy(baseInk).lerp(colGold, stormGlow);
      } else {
        cTmp.copy(baseInk).lerp(colJade, stormGlow * 0.85);
      }
      mesh.setColorAt(i, cTmp);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        roughness={0.45}
        metalness={0.35}
        emissive="#1a120a"
        emissiveIntensity={0.35}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

/* ============================================================================
   5. FLOATING VERMILION SEAL STAMP IN THE COURTYARD
============================================================================ */
function CourtyardVermilionSeal({ stateRef }: { stateRef: React.MutableRefObject<WorldScrollState> }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = stateRef.current.progress;
    const fade = 1 - THREE.MathUtils.smoothstep(t, 0.08, 0.20);
    ref.current.visible = fade > 0.01;
    ref.current.scale.setScalar(0.85 + fade * 0.15);
    ref.current.position.y = 2.9 + Math.sin(state.clock.elapsedTime * 1.4) * 0.12;
    ref.current.rotation.z = -0.09 + Math.sin(state.clock.elapsedTime * 0.8) * 0.03;
  });

  return (
    <group ref={ref} position={[4.1, 2.9, 4.4]}>
      <mesh>
        <boxGeometry args={[1.25, 1.25, 0.16]} />
        <meshStandardMaterial
          color="#b3271e"
          emissive="#c92c21"
          emissiveIntensity={0.85}
          roughness={0.4}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0, 0.09]}>
        <ringGeometry args={[0.42, 0.54, 4]} />
        <meshBasicMaterial color="#f8eedc" />
      </mesh>
    </group>
  );
}

/* ============================================================================
   6. LAYERED 3D SUMI-E INK-WASH MOUNTAINS (Custom GLSL Shader)
============================================================================ */
const MOUNTAIN_VERT = /* glsl */ `
  varying vec2 vUv;
  varying float vElev;
  uniform float uSeed;
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.04;
      a *= 0.5;
    }
    return v;
  }
  void main() {
    vUv = uv;
    vec3 pos = position;
    float ridge = sin(uv.x * 3.14159265) * (0.55 + 0.65 * fbm(vec2(uv.x * 4.2 + uSeed, uSeed * 0.7)));
    float peakMask = smoothstep(0.0, 0.85, uv.y);
    pos.y += ridge * 10.5 * peakMask;
    pos.z += (fbm(vec2(uv.x * 5.0 + uSeed, uv.y * 2.5)) - 0.5) * 3.2;
    vElev = uv.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const MOUNTAIN_FRAG = /* glsl */ `
  varying vec2 vUv;
  varying float vElev;
  uniform vec3 uInkColor;
  uniform vec3 uMistColor;
  uniform float uDepthTone;
  uniform float uTime;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(41.1, 289.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.,0.)), f.x), mix(hash(i + vec2(0.,1.)), hash(i + vec2(1.,1.)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0; float a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }

  void main() {
    // Soft layered ink wash: pale mist at the foot, gentle ink toward the ridge, brush grain
    float grain = fbm(vUv * vec2(26.0, 14.0));
    float wash = fbm(vec2(vUv.x * 3.0 + uTime * 0.015, vUv.y * 2.2));
    float ridgeDark = smoothstep(0.05, 1.05, vElev + (grain - 0.5) * 0.22);
    float inkAmt = ridgeDark * uDepthTone * (0.78 + 0.22 * wash);
    vec3 col = mix(uMistColor, uInkColor, inkAmt);

    float mistWave = fbm(vec2(vUv.x * 3.2 + uTime * 0.03, vUv.y * 2.4));
    float baseMist = smoothstep(-0.05, 0.55, vElev + (mistWave - 0.5) * 0.35);
    float sideFade = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
    float topFade = 1.0 - smoothstep(0.86, 1.0, vUv.y) * 0.35;
    float alpha = baseMist * sideFade * topFade;
    gl_FragColor = vec4(col, alpha * 0.86);
  }
`;

function SumiMountainRange({ stateRef }: { stateRef: React.MutableRefObject<WorldScrollState> }) {
  const mountains = useMemo(
    () => [
      { pos: [-19, 4.2, -16], rotY: 0.22, seed: 1.2, tone: 0.92, w: 34, h: 11 },
      { pos: [20, 4.4, -22], rotY: -0.24, seed: 2.7, tone: 0.88, w: 36, h: 12 },
      { pos: [-21, 4.6, -32], rotY: 0.20, seed: 4.1, tone: 0.82, w: 40, h: 13 },
      { pos: [22, 4.8, -40], rotY: -0.18, seed: 5.8, tone: 0.78, w: 42, h: 13 },
      { pos: [-24, 5.0, -52], rotY: 0.16, seed: 7.3, tone: 0.72, w: 46, h: 14 },
      { pos: [24, 5.0, -58], rotY: -0.16, seed: 8.9, tone: 0.70, w: 46, h: 14 },
      { pos: [-32, 5.5, -84], rotY: 0.12, seed: 10.4, tone: 0.64, w: 54, h: 16 },
      { pos: [32, 5.5, -90], rotY: -0.12, seed: 12.1, tone: 0.64, w: 54, h: 16 },
      { pos: [-36, 6.2, -128], rotY: 0.08, seed: 14.5, tone: 0.58, w: 62, h: 18 },
      { pos: [36, 6.2, -134], rotY: -0.08, seed: 16.2, tone: 0.58, w: 62, h: 18 },
    ],
    []
  );

  const mats = useMemo(
    () =>
      mountains.map(
        (m) =>
          new THREE.ShaderMaterial({
            vertexShader: MOUNTAIN_VERT,
            fragmentShader: MOUNTAIN_FRAG,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            uniforms: {
              uSeed: { value: m.seed },
              uInkColor: { value: new THREE.Color("#1a1917") },
              uMistColor: { value: new THREE.Color("#dfd2b8") },
              uDepthTone: { value: m.tone },
              uTime: { value: 0 },
            },
          })
      ),
    [mountains]
  );

  const lightInk = useMemo(() => new THREE.Color("#1c1a17"), []);
  const lightMist = useMemo(() => new THREE.Color("#dfd2b8"), []);
  const darkInk = useMemo(() => new THREE.Color("#26332e"), []);
  const darkMist = useMemo(() => new THREE.Color("#0d0c0b"), []);
  const stormInk = useMemo(() => new THREE.Color("#0a1713"), []);
  const stormMist = useMemo(() => new THREE.Color("#050b09"), []);

  useFrame((state) => {
    const st = stateRef.current;
    const stormMix = THREE.MathUtils.smoothstep(st.progress, 0.70, 0.88);
    for (const mat of mats) {
      mat.uniforms.uTime.value = state.clock.elapsedTime;
      const baseInk = st.dark ? darkInk : lightInk;
      const baseMist = st.dark ? darkMist : lightMist;
      mat.uniforms.uInkColor.value.copy(baseInk).lerp(stormInk, stormMix);
      mat.uniforms.uMistColor.value.copy(baseMist).lerp(stormMist, stormMix);
    }
  });

  return (
    <group>
      {mountains.map((m, i) => (
        <mesh
          key={i}
          position={m.pos as [number, number, number]}
          rotation={[0, m.rotY, 0]}
          material={mats[i]}
        >
          <planeGeometry args={[m.w, m.h, 40, 12]} />
        </mesh>
      ))}
    </group>
  );
}

/* ============================================================================
   7. ANCIENT WALLED CITY: PAGODA VAULTS (QI CORE) + VERMILION SEAL RINGS
      + PAPER CRANE / LANTERN AGENTS (QI MIND) + SEAL GATE + PULSE BEAMS
============================================================================ */

const paintedBuildingCache = new Map<string, THREE.CanvasTexture>();

function paintInkBuilding(kind: "pagoda" | "paifang", tiers = 3): THREE.CanvasTexture {
  const key = kind + "-" + tiers;
  const cached = paintedBuildingCache.get(key);
  if (cached) return cached;

  const W = kind === "pagoda" ? 640 : 1600;
  const H = kind === "pagoda" ? 1200 : 640;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  let seed = 1187 + tiers * 71 + (kind === "paifang" ? 313 : 0);
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // World-like coordinates: x centered, y upward.
  const unitsW = kind === "pagoda" ? 7.4 : 36;
  const unitsH = kind === "pagoda" ? 13.875 : 14.4;
  const X = (x: number) => (x / unitsW + 0.5) * W;
  const Y = (y: number) => H - (y / unitsH) * H;
  const sx = W / unitsW;
  const sy = H / unitsH;

  const paint = (hex: string, y0: number, y1: number) => {
    const g = ctx.createLinearGradient(0, Y(y0), 0, Y(y1));
    g.addColorStop(0, hex);
    g.addColorStop(1, kind === "pagoda" ? "#403930" : "#494034");
    return g;
  };

  const fill = (p: Path2D, color: string | CanvasGradient) => {
    ctx.fillStyle = color;
    ctx.fill(p);
  };

  const stroke = (pts: number[][], color: string, width: number) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(X(x), Y(y));
      else ctx.lineTo(X(x), Y(y));
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  };

  const lantern = (x: number, y: number, size = 1) => {
    stroke([[x, y + 0.38 * size], [x, y + 0.13 * size]], "rgba(30,25,20,.8)", 1.6);
    const g = ctx.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), 0.65 * size * sx);
    g.addColorStop(0, "rgba(255,190,105,.65)");
    g.addColorStop(0.3, "rgba(244,158,75,.28)");
    g.addColorStop(1, "rgba(240,145,65,0)");
    ctx.fillStyle = g;
    ctx.fillRect(X(x - 0.7 * size), Y(y + 0.7 * size), 1.4 * size * sx, 1.4 * size * sy);
    ctx.beginPath();
    ctx.ellipse(X(x), Y(y), 0.095 * size * sx, 0.14 * size * sy, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#f2c184";
    ctx.fill();
  };

  const roof = (cx: number, base: number, half: number, rise: number, ridge: number) => {
    const p = new Path2D();
    const drift = (rand() - 0.5) * 0.08;
    p.moveTo(X(cx - ridge), Y(base + rise));
    p.quadraticCurveTo(X(cx), Y(base + rise + 0.08), X(cx + ridge), Y(base + rise));
    p.bezierCurveTo(
      X(cx + half * 0.48), Y(base + rise * 0.96),
      X(cx + half * 0.66), Y(base + 0.12),
      X(cx + half), Y(base + 0.48 + drift)
    );
    p.quadraticCurveTo(X(cx + half * 0.94), Y(base - 0.02), X(cx + half * 0.73), Y(base - 0.08));
    p.quadraticCurveTo(X(cx), Y(base + 0.16), X(cx - half * 0.73), Y(base - 0.08));
    p.quadraticCurveTo(X(cx - half * 0.94), Y(base - 0.02), X(cx - half), Y(base + 0.48 - drift));
    p.bezierCurveTo(
      X(cx - half * 0.66), Y(base + 0.12),
      X(cx - half * 0.48), Y(base + rise * 0.96),
      X(cx - ridge), Y(base + rise)
    );
    p.closePath();
    fill(p, "#211e1a");

    ctx.save();
    ctx.clip(p);
    // Curving tile lines and dry-brush streaks within each roof.
    for (let i = -12; i <= 12; i++) {
      const u = i / 12;
      ctx.beginPath();
      ctx.moveTo(X(cx + u * ridge), Y(base + rise - 0.04));
      ctx.quadraticCurveTo(
        X(cx + u * half * 0.55), Y(base + rise * 0.72),
        X(cx + u * half * 0.96), Y(base + 0.02 + Math.pow(Math.abs(u), 4) * 0.38)
      );
      ctx.strokeStyle = "rgba(145,130,108," + (0.12 + rand() * 0.16).toFixed(2) + ")";
      ctx.lineWidth = 1 + rand() * 1.4;
      ctx.stroke();
    }
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(X(cx - half * 0.88), Y(base + 0.05));
    ctx.quadraticCurveTo(X(cx), Y(base - 0.01), X(cx + half * 0.88), Y(base + 0.05));
    ctx.strokeStyle = "#302a23";
    ctx.lineWidth = Math.max(3, 0.12 * sy);
    ctx.stroke();

    stroke([[cx - ridge - 0.12, base + rise + 0.16], [cx - ridge, base + rise + 0.02],
      [cx + ridge, base + rise + 0.02], [cx + ridge + 0.12, base + rise + 0.16]], "#211e1a", Math.max(3, 0.11 * sy));

    // Small wooden brackets beneath the eaves.
    for (let i = -3; i <= 3; i++) {
      const x = cx + (i / 3) * half * 0.53;
      stroke([[x, base - 0.02], [x, base - 0.34]], "#29241e", Math.max(2, 0.09 * sy));
      stroke([[x - 0.18, base - 0.16], [x + 0.18, base - 0.16]], "#29241e", Math.max(2, 0.07 * sy));
    }
  };

  if (kind === "pagoda") {
    const tierH = tiers === 4 ? 2.55 : 2.8;
    const top = 0.65 + tiers * tierH;

    // Spire with graduated rings.
    stroke([[0, top - 0.5], [0.025, top + 2.65]], "#211e1a", 9);
    for (let i = 0; i < 5; i++) {
      const y = top + 0.35 + i * 0.36;
      const w = 0.40 - i * 0.065;
      ctx.beginPath();
      ctx.ellipse(X(0), Y(y), w * sx, 0.095 * sy, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#25211c";
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(X(0), Y(top + 2.25), 0.10 * sx, 0.19 * sy, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#211e1a";
    ctx.fill();

    // Broad painted terrace.
    for (let i = 0; i < 3; i++) {
      const w = 2.65 - i * 0.28;
      const y = 0.1 + i * 0.23;
      const p = new Path2D();
      p.moveTo(X(-w), Y(y));
      p.quadraticCurveTo(X(0), Y(y - 0.08), X(w), Y(y));
      p.lineTo(X(w - 0.08), Y(y + 0.25));
      p.lineTo(X(-w + 0.08), Y(y + 0.25));
      p.closePath();
      fill(p, "#1d1b18");
    }

    for (let i = 0; i < tiers; i++) {
      const y = 0.65 + i * tierH;
      const shrink = 1 - i * (0.43 / (tiers - 1));
      const body = 1.65 * shrink;
      const half = 3.35 * shrink;
      const p = new Path2D();
      p.moveTo(X(-body), Y(y - 0.1));
      p.lineTo(X(body), Y(y - 0.1));
      p.lineTo(X(body * 0.95), Y(y + tierH - 0.45));
      p.lineTo(X(-body * 0.95), Y(y + tierH - 0.45));
      p.closePath();
      fill(p, i === 0 ? "#211e1a" : i === tiers - 1 ? "#383128" : "#2b2620");

      // Arched openings and delicate timber lattice.
      for (let k = -1; k <= 1; k++) {
        const cx = k * body * 0.62;
        const aw = body * 0.19;
        const a = new Path2D();
        a.moveTo(X(cx - aw), Y(y + 0.28));
        a.lineTo(X(cx - aw), Y(y + 1.13));
        a.quadraticCurveTo(X(cx - aw), Y(y + 1.62), X(cx), Y(y + 1.68));
        a.quadraticCurveTo(X(cx + aw), Y(y + 1.62), X(cx + aw), Y(y + 1.13));
        a.lineTo(X(cx + aw), Y(y + 0.28));
        a.closePath();
        fill(a, "rgba(91,77,59,.55)");
        stroke([[cx, y + 0.3], [cx, y + 1.64]], "rgba(33,29,24,.85)", 2);
        stroke([[cx - aw, y + 0.95], [cx + aw, y + 0.95]], "rgba(33,29,24,.85)", 2);
      }
      for (let k = -2; k <= 2; k++) {
        const x = (k / 2) * body * 0.94;
        stroke([[x, y], [x * 0.96, y + tierH - 0.5]], "#1d1a17", 5);
      }

      // Balcony railing.
      const rail = body * 1.18;
      stroke([[-rail, y + 0.38], [rail, y + 0.38]], "#24201b", 4);
      stroke([[-rail - 0.12, y + 0.08], [rail + 0.12, y + 0.08]], "#1e1b17", 8);
      for (let k = -5; k <= 5; k++) {
        const x = (k / 5) * rail;
        stroke([[x, y + 0.08], [x, y + 0.42]], "#29241e", 3);
      }

      roof(0, y + tierH - 0.65, half, 0.91, body * 0.62);

      if (i === 0 || i === 2) {
        lantern(-half * 0.73, y + tierH - 1.08, 1);
      }
      if (i === 1) {
        lantern(half * 0.73, y + tierH - 1.08, 0.9);
      }
    }
  } else {
    // A three-bay paifang with a taller central roof.
    const pillar = (x: number, bottom: number, top: number, w: number) => {
      const p = new Path2D();
      p.moveTo(X(x - w * 0.62), Y(bottom));
      p.lineTo(X(x + w * 0.62), Y(bottom));
      p.lineTo(X(x + w * 0.43), Y(top));
      p.lineTo(X(x - w * 0.43), Y(top));
      p.closePath();
      fill(p, paint("#24201b", 0, top));
      stroke([[x - w * 1.25, bottom + 0.22], [x + w * 1.25, bottom + 0.22]], "#24201b", 16);
      stroke([[x - w * 0.15, 0.5], [x - w * 0.1, top - 0.4]], "rgba(139,122,99,.35)", 2);
    };

    // Low walls washing away into the mist on both sides.
    for (const side of [-1, 1]) {
      const p = new Path2D();
      p.moveTo(X(side * 12), Y(0));
      p.lineTo(X(side * 18), Y(0));
      p.lineTo(X(side * 18), Y(3.7));
      p.quadraticCurveTo(X(side * 15), Y(4.0), X(side * 12), Y(4.5));
      p.closePath();
      fill(p, "rgba(54,47,38,.65)");
      stroke([[side * 12, 4.55], [side * 15, 4.12], [side * 18, 3.85]], "rgba(33,29,24,.8)", 9);
    }

    pillar(-11.7, 0, 8.5, 0.62);
    pillar(11.7, 0, 8.5, 0.62);
    pillar(-5.5, 0, 11.5, 0.78);
    pillar(5.5, 0, 11.5, 0.78);

    const beam = (cx: number, y: number, half: number, h: number) => {
      const p = new Path2D();
      p.moveTo(X(cx - half), Y(y + h));
      p.lineTo(X(cx + half), Y(y + h));
      p.lineTo(X(cx + half - 0.2), Y(y + h * 0.2));
      p.quadraticCurveTo(X(cx), Y(y - 0.22), X(cx - half + 0.2), Y(y + h * 0.2));
      p.closePath();
      fill(p, "#2a241e");
      stroke([[cx - half + 0.3, y + h * 0.5], [cx + half - 0.3, y + h * 0.5]], "rgba(151,132,105,.45)", 2);
    };

    beam(0, 9.0, 6.6, 0.65);
    beam(0, 10.8, 6.8, 0.65);
    beam(0, 9.65, 1.35, 1.15);
    stroke([[-0.85, 9.78], [-0.85, 10.65], [0.85, 10.65], [0.85, 9.78], [-0.85, 9.78]], "#9b4430", 3);

    for (const side of [-1, 1]) {
      beam(side * 8.6, 6.9, 3.9, 0.6);
      beam(side * 8.6, 8.0, 3.9, 0.5);
      roof(side * 8.6, 8.65, 4.65, 1.3, 2.25);
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(X(side * 5.5 + dir * 0.1), Y(7.3));
        ctx.quadraticCurveTo(X(side * 5.5 + dir * 0.3), Y(8.8), X(side * 5.5 + dir * 1.5), Y(9.05));
        ctx.strokeStyle = "#2a241e";
        ctx.lineWidth = 13;
        ctx.stroke();
      }
      lantern(side * 4.9, 8.25, 1.25);
    }
    roof(0, 11.55, 8.1, 1.65, 4.0);
  }

  // Uneven ink density and dry-brush grain, preserving the painted outline.
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  const smooth = (a: number, b: number, v: number) => {
    const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  for (let y = 0; y < H; y++) {
    const v = (H - y) / H;
    const bottom = smooth(0.005, kind === "pagoda" ? 0.17 : 0.27, v);
    for (let x = 0; x < W; x++) {
      const k = (y * W + x) * 4;
      if (d[k + 3] === 0) continue;
      const n = Math.sin(x * 0.071 + Math.sin(y * 0.018) * 3.0) *
        Math.sin(y * 0.043 + Math.sin(x * 0.023) * 2.0);
      const grain = rand();
      const warm = d[k] > 150 && d[k] > d[k + 2] + 40;
      if (!warm) {
        const lift = (n * 0.5 + 0.5) * 13 + grain * 7;
        d[k] = Math.min(255, d[k] + lift);
        d[k + 1] = Math.min(255, d[k + 1] + lift);
        d[k + 2] = Math.min(255, d[k + 2] + lift);
      }
      let alpha = 0.91 + n * 0.055 + grain * 0.035;
      if (!warm) alpha -= grain > 0.975 ? 0.12 : 0;
      const sideFade = kind === "paifang" ? 1 - smooth(0.72, 1, Math.abs(x / W * 2 - 1)) : 1;
      d[k + 3] *= Math.min(1, alpha) * bottom * sideFade;
    }
  }
  ctx.putImageData(img, 0, 0);

  // Soft ink bleed around the silhouette.
  const out = document.createElement("canvas");
  out.width = W;
  out.height = H;
  const oc = out.getContext("2d")!;
  oc.filter = "blur(5px)";
  oc.globalAlpha = 0.42;
  oc.drawImage(canvas, 0, 0);
  oc.filter = "blur(1px)";
  oc.globalAlpha = 0.55;
  oc.drawImage(canvas, 0, 0);
  oc.filter = "none";
  oc.globalAlpha = 0.86;
  oc.drawImage(canvas, 0, 0);

  const tex = new THREE.CanvasTexture(out);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  paintedBuildingCache.set(key, tex);
  return tex;
}

function PaintedPagodasBackdrop() {
  const group = useRef<THREE.Group>(null);
  const items = useMemo(() => [
    { x: -24, z: -91, h: 11.5, tiers: 3 },
    { x: 23, z: -94, h: 12.5, tiers: 4 },
    { x: -25, z: -123, h: 13, tiers: 4 },
    { x: 25, z: -132, h: 12, tiers: 3 },
    { x: -25, z: -157, h: 12, tiers: 3 },
    { x: 24, z: -160, h: 13, tiers: 4 },
  ], []);
  useFrame((state) => {
    group.current?.children.forEach((child, i) => {
      const dx = state.camera.position.x - child.position.x;
      const dz = state.camera.position.z - child.position.z;
      child.rotation.y = Math.atan2(dx, dz);
      const m = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      const dark = state.scene.background instanceof THREE.Color &&
        state.scene.background.r + state.scene.background.g + state.scene.background.b < 0.12;
      m.color.set(dark ? "#a59b88" : "#b3a891");
      if (items[i].z < -125) m.color.set(dark ? "#827c6e" : "#c6baa1");
    });
  });
  return (
    <group ref={group}>
      {items.map((p, i) => (
        <mesh key={i} position={[p.x, p.h / 2, p.z]}>
          <planeGeometry args={[p.h * (640 / 1200), p.h]} />
          <meshBasicMaterial map={paintInkBuilding("pagoda", p.tiers)} transparent
            opacity={p.z < -125 ? 0.38 : 0.52} depthWrite={false} fog toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function PaintedPagoda({ position, tiers }: { position: [number, number, number]; tiers: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => paintInkBuilding("pagoda", tiers), [tiers]);
  const world = useMemo(() => new THREE.Vector3(), []);
  const depth = position[2] > -88 ? 0 : position[2] > -112 ? 1 : 2;
  useFrame(({ camera, scene }) => {
    if (!mesh.current) return;
    mesh.current.getWorldPosition(world);
    const dx = camera.position.x - world.x;
    const dz = camera.position.z - world.z;
    mesh.current.rotation.set(0, Math.atan2(dx, dz), 0);
    const m = mesh.current.material as THREE.MeshBasicMaterial;
    const dark = scene.background instanceof THREE.Color &&
      scene.background.r + scene.background.g + scene.background.b < 0.12;
    m.color.set(dark ? "#c1b6a0" : depth === 0 ? "#ffffff" : depth === 1 ? "#d0c4ac" : "#ddd1b9");
    // Distance to camera softens the building as it passes, preserving depth layers.
    const dist = Math.hypot(dx, dz);
    const near = THREE.MathUtils.smoothstep(dist, 2.5, 7.5);
    const atmospheric = THREE.MathUtils.clamp((dist - 12) / 95, 0, 1);
    m.opacity = (0.96 - depth * 0.13) * (1 - atmospheric * 0.35) * near;
  });
  return (
    <mesh ref={mesh} position={[0, 13.875 / 2, 0]}>
      <planeGeometry args={[7.4, 13.875]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} fog toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

function PagodaVault({
  position,
  tiers = 3,
  scale = 1,
  hasPulse = false,
}: {
  position: [number, number, number];
  tiers?: number;
  scale?: number;
  hasPulse?: boolean;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ringRef.current) ringRef.current.rotation.z = t * 0.45;
    if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 0.32;
  });

  return (
    <group position={position} scale={scale}>
      <PaintedPagoda position={position} tiers={tiers} />

      {/* Glowing Vermilion Post-Quantum Seal Rings (ML-DSA-65 + SLH-DSA) */}
      <mesh ref={ringRef} position={[0, 3.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.9, 0.035, 8, 64]} />
        <meshStandardMaterial
          color="#b3271e"
          emissive="#c4342a"
          emissiveIntensity={1.15}
          transparent
          opacity={0.78}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 5.8, 0]} rotation={[Math.PI / 2 + 0.14, 0.1, 0]}>
        <torusGeometry args={[3.2, 0.022, 8, 64]} />
        <meshStandardMaterial
          color="#d8a84a"
          emissive="#e0b255"
          emissiveIntensity={0.9}
          transparent
          opacity={0.7}
          toneMapped={false}
        />
      </mesh>

      {/* QI Pulse: Molten gold profit beam firing skyward */}
      {hasPulse && (
        <PulseBeam />
      )}
    </group>
  );
}



function PulseBeam() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 } },
        vertexShader: `
          varying vec2 vUv;
          varying float vDist;
          void main() {
            vUv = uv;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vDist = -mv.z;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          varying vec2 vUv;
          varying float vDist;
          uniform float uTime;
          void main() {
            float rise = 0.65 + 0.35 * sin(vUv.y * 18.0 - uTime * 1.4);
            float ends = smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.45, vUv.y);
            float near = smoothstep(46.0, 26.0, vDist);
            gl_FragColor = vec4(vec3(0.93, 0.72, 0.32), 0.42 * rise * ends * near);
          }
        `,
      }),
    []
  );
  useFrame((state) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime;
  });
  return (
    <mesh position={[0, 20, 0]} material={mat}>
      <cylinderGeometry args={[0.035, 0.11, 34, 10, 1, true]} />
    </mesh>
  );
}

function GoldThreads() {
  const refs = useRef<THREE.ShaderMaterial[]>([]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 } },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec2 vUv;
          uniform float uTime;
          void main() {
            float flow = 0.55 + 0.45 * sin(vUv.y * 40.0 - uTime * 1.6);
            float ends = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
            gl_FragColor = vec4(vec3(0.96, 0.76, 0.36), 0.55 * flow * ends);
          }
        `,
      }),
    []
  );
  useFrame((state) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime;
  });
  const curves = useMemo(() => {
    const mk = (side: number, lift: number, phase: number) =>
      new THREE.CatmullRomCurve3(
        Array.from({ length: 9 }, (_, i) => {
          const z = -66 - i * 10;
          const x = side * (6.2 + Math.sin(i * 0.9 + phase) * 1.4);
          const y = 4.2 + lift + Math.sin(i * 0.7 + phase) * 0.8;
          return new THREE.Vector3(x, y, z);
        })
      );
    return [mk(-1, 0, 0), mk(1, 0.4, 1.3), mk(-1, 2.2, 2.1), mk(1, 2.6, 0.6)];
  }, []);
  return (
    <group>
      {curves.map((c, i) => (
        <mesh key={i} material={mat}>
          <tubeGeometry args={[c, 120, 0.012, 5, false]} />
        </mesh>
      ))}
    </group>
  );
}


function InkGatehouse() {
  const mats = useMemo(() => {
    const mk = () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uInk: { value: new THREE.Color("#2a2622") },
          uMist: { value: new THREE.Color("#ddd0b6") },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec2 vUv;
          uniform vec3 uInk;
          uniform vec3 uMist;
          void main() {
            float base = smoothstep(0.0, 0.42, vUv.y);
            float side = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);
            float grain = 0.9 + 0.1 * sin(vUv.x * 70.0) * sin(vUv.y * 50.0);
            vec3 col = mix(uMist, uInk * grain, 0.78);
            gl_FragColor = vec4(col, 0.82 * base * side);
          }
        `,
      });
    return mk();
  }, []);
  return (
    <group position={[0, 0, -64]}>
      <mesh position={[-11, 4.5, 0]} material={mats}>
        <planeGeometry args={[12, 9]} />
      </mesh>
      <mesh position={[11, 4.5, 0]} material={mats}>
        <planeGeometry args={[12, 9]} />
      </mesh>
      <mesh position={[0, 8.2, 0]} material={mats}>
        <planeGeometry args={[14, 2.2]} />
      </mesh>
      {/* curved ink roof */}
      <mesh position={[0, 10.1, 0]} material={mats}>
        <planeGeometry args={[20, 3.2]} />
      </mesh>
    </group>
  );
}


function GateRoof() {
  const tex = useMemo(() => paintInkBuilding("paifang"), []);
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ scene }) => {
    if (!ref.current) return;
    const dark = scene.background instanceof THREE.Color &&
      scene.background.r + scene.background.g + scene.background.b < 0.12;
    (ref.current.material as THREE.MeshBasicMaterial).color.set(dark ? "#b9ae99" : "#ffffff");
  });
  return (
    <mesh ref={ref} position={[0, 7.2, 0]}>
      <planeGeometry args={[36, 14.4]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} fog toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

function AncientWalledCity({ isMobile }: { isMobile: boolean }) {
  const pagodas = useMemo(
    () => [
      { pos: [-11.5, 0, -76], tiers: 3, scale: 1.05, hasPulse: true },
      { pos: [11.5, 0, -80], tiers: 4, scale: 1.12, hasPulse: false },
      { pos: [-12.5, 0, -96], tiers: 4, scale: 1.18, hasPulse: true },
      { pos: [12.0, 0, -100], tiers: 3, scale: 1.05, hasPulse: true },
      { pos: [-11.8, 0, -118], tiers: 3, scale: 1.1, hasPulse: false },
      { pos: [11.8, 0, -122], tiers: 4, scale: 1.22, hasPulse: true },
      { pos: [-16.0, 0, -138], tiers: 3, scale: 1.15, hasPulse: false },
      { pos: [16.0, 0, -140], tiers: 3, scale: 1.15, hasPulse: true },
    ],
    []
  );

  // QI Mind Agent Cranes / Sky Lanterns gliding along curved light rails between pagodas
  const agentCount = isMobile ? 16 : 28;
  const agentsRef = useRef<THREE.InstancedMesh>(null);
  const rogueRef = useRef<THREE.Group>(null);
  const rogueGlow = useMemo(() => {
    const t = new THREE.TextureLoader().load("/ink/lantern-glow.webp");
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  const gateFlashRef = useRef<THREE.MeshStandardMaterial>(null);
  const gateRef = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (gateRef.current) {
      const cz = state.camera.position.z;
      const farFade = 1 - THREE.MathUtils.smoothstep(cz, 8.0, 20.0);
      const nearFade = THREE.MathUtils.smoothstep(cz, -49.0, -35.0);
      const fade = farFade * nearFade;
      gateRef.current.visible = fade > 0.01;
      gateRef.current.traverse((obj) => {
        const m = (obj as THREE.Mesh).material as THREE.Material | undefined;
        if (m && "opacity" in m) {
          m.transparent = true;
          m.opacity = fade * ((m.userData.baseOpacity as number | undefined) ?? 1);
          if (m.userData.baseOpacity === undefined) m.userData.baseOpacity = 1;
        }
      });
    }
    const mesh = agentsRef.current;
    if (mesh) {
      for (let i = 0; i < agentCount; i++) {
        const lane = i % 2 === 0 ? -1 : 1;
        const progress = ((t * (0.08 + (i % 5) * 0.015) + i / agentCount) % 1);
        const z = THREE.MathUtils.lerp(-66, -144, progress);
        const x = Math.sin(progress * Math.PI * 3 + i) * 7.2 * lane;
        const y = 3.8 + Math.sin(progress * Math.PI * 2 + i * 0.7) * 2.4 + (i % 3) * 1.1;
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, lane > 0 ? 0.3 : -0.3, Math.sin(t * 5 + i) * 0.25);
        dummy.scale.set(0.42, 0.16, 0.62);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }

    // Rogue agent approaches the Vermilion Seal Gate at z = -108, gets blocked and rebounds!
    if (rogueRef.current && gateFlashRef.current) {
      const cycle = (t * 0.45) % 1;
      let z = -96;
      let flash = 1.8;
      if (cycle < 0.5) {
        // Approaching gate
        z = THREE.MathUtils.lerp(-94, -106.5, cycle / 0.5);
      } else if (cycle < 0.65) {
        // Blocked at seal gate!
        z = -106.5;
        flash = 5.5;
      } else {
        // Rebounding safely back
        z = THREE.MathUtils.lerp(-106.5, -94, (cycle - 0.65) / 0.35);
      }
      rogueRef.current.position.set(Math.sin(t * 3) * 0.6, 5.2, z);
      gateFlashRef.current.emissiveIntensity = flash;
    }
  });

  return (
    <group>
      {/* Grand Ancient City Entrance Gate (z = -64) */}
      <group ref={gateRef} position={[0, 0, -64]}>
        <GateRoof />
      </group>

      <PaintedPagodasBackdrop />

      {/* Pagoda Vault Towers */}
      {pagodas.map((p, i) => (
        <PagodaVault
          key={i}
          position={p.pos as [number, number, number]}
          tiers={p.tiers}
          scale={p.scale}
          hasPulse={p.hasPulse}
        />
      ))}

      {/* Thin animated gold threads connecting pagodas */}
      <GoldThreads />

      {/* Refined vermilion seal gate with engraved ticks (z = -108) */}
      <group position={[0, 5.6, -108]}>
        <mesh>
          <torusGeometry args={[5.2, 0.045, 10, 96]} />
          <meshStandardMaterial
            ref={gateFlashRef}
            color="#b3271e"
            emissive="#c4342a"
            emissiveIntensity={1.1}
            transparent
            opacity={0.82}
            toneMapped={false}
          />
        </mesh>
        <mesh>
          <torusGeometry args={[4.75, 0.014, 8, 96]} />
          <meshBasicMaterial color="#b3271e" transparent opacity={0.45} toneMapped={false} />
        </mesh>
        {Array.from({ length: 36 }).map((_, i) => {
          const a = (i / 36) * Math.PI * 2;
          const long = i % 3 === 0;
          const r = 4.98;
          return (
            <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0]} rotation={[0, 0, a]}>
              <planeGeometry args={[long ? 0.34 : 0.18, 0.035]} />
              <meshBasicMaterial color="#c4342a" transparent opacity={0.7} side={THREE.DoubleSide} toneMapped={false} />
            </mesh>
          );
        })}
      </group>

      {/* Rogue Agent blocked at the Seal Gate */}
      <group ref={rogueRef}>
        <sprite scale={[1.5, 1.2, 1]}>
          <spriteMaterial map={rogueGlow} color="#b3271e" transparent opacity={0.55} depthWrite={false} toneMapped={false} />
        </sprite>
        <sprite scale={[0.62, 0.82, 1]}>
          <spriteMaterial map={rogueGlow} color="#9c241c" transparent opacity={0.85} depthWrite={false} toneMapped={false} />
        </sprite>
      </group>

      {/* QI Mind Glowing Paper Cranes / Sky Lanterns */}
      <instancedMesh ref={agentsRef} args={[undefined, undefined, agentCount]}>
        <octahedronGeometry args={[0.6, 0]} />
        <meshStandardMaterial
          color="#ffe29a"
          emissive="#f5b83d"
          emissiveIntensity={2.1}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}

/* ============================================================================
   8. FINALE: GOLD & JADE QUANTUM STORM SKY + COLOSSAL 3D EXTRUDED STONE & GOLD 气
============================================================================ */
const STORM_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const STORM_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uIntensity;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = mat2(0.8, 0.6, -0.6, 0.8) * p * 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float ang = atan(p.y, p.x);

    // Swirling quantum storm vortex
    float swirl = ang + 2.4 / (r + 0.35) - uTime * 0.28;
    vec2 q = vec2(cos(swirl), sin(swirl)) * r * 2.2;
    float n1 = fbm(q + vec2(uTime * 0.08, -uTime * 0.06));
    float n2 = fbm(q * 1.9 - vec2(n1 * 1.8));

    // Volumetric god rays from center
    float rays = pow(max(0.0, sin(ang * 9.0 + uTime * 0.25) * 0.5 + 0.5), 3.0) * smoothstep(1.3, 0.1, r);

    vec3 obsidian = vec3(0.02, 0.04, 0.035);
    vec3 jade = vec3(0.08, 0.72, 0.54);
    vec3 gold = vec3(0.98, 0.76, 0.28);

    vec3 col = obsidian;
    col = mix(col, jade, smoothstep(0.32, 0.78, n1) * smoothstep(1.35, 0.15, r) * 0.85);
    col = mix(col, gold, smoothstep(0.45, 0.84, n2) * smoothstep(1.05, 0.05, r) * 0.95);
    col += gold * rays * 0.38;
    col += gold * exp(-r * 3.1) * 0.65;

    float edgeFade = smoothstep(1.08, 0.32, r);
    gl_FragColor = vec4(col * uIntensity, edgeFade * uIntensity);
  }
`;

function FinaleStormAndMonument({ stateRef }: { stateRef: React.MutableRefObject<WorldScrollState> }) {
  const monumentRef = useRef<THREE.Group>(null);
  const basaltTex = useBasaltTexture();

  // Build TRUE 3D Extruded 气 (U+6C14) directly from NotoSansCJK-Bold contours
  const extrudeGeos = useMemo(() => {
    return QI_GLYPH_POLYGONS.map((poly) => {
      const shape = new THREE.Shape();
      poly.forEach(([x, y], idx) => {
        if (idx === 0) shape.moveTo(x * 7.2, y * 7.2);
        else shape.lineTo(x * 7.2, y * 7.2);
      });
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 1.45,
        bevelEnabled: true,
        bevelThickness: 0.28,
        bevelSize: 0.22,
        bevelSegments: 3,
      });
      geo.center();
      return geo;
    });
  }, []);

  // Compute exact centroid offsets for each contour so all 3 contours align to the exact 气 character!
  const alignedGeos = useMemo(() => {
    return QI_GLYPH_POLYGONS.map((poly) => {
      const shape = new THREE.Shape();
      poly.forEach(([x, y], idx) => {
        if (idx === 0) shape.moveTo(x * 7.4, y * 7.4);
        else shape.lineTo(x * 7.4, y * 7.4);
      });
      shape.closePath();
      return new THREE.ExtrudeGeometry(shape, {
        depth: 1.35,
        bevelEnabled: true,
        bevelThickness: 0.26,
        bevelSize: 0.2,
        bevelSegments: 3,
      });
    });
  }, []);

  // Dispose unused extrudeGeos on unmount
  useEffect(() => {
    return () => {
      extrudeGeos.forEach((g) => g.dispose());
      alignedGeos.forEach((g) => g.dispose());
    };
  }, [extrudeGeos, alignedGeos]);

  const stormMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: STORM_VERT,
        fragmentShader: STORM_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uIntensity: { value: 0 },
        },
      }),
    []
  );

  const stoneMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: basaltTex,
        bumpMap: basaltTex,
        bumpScale: 0.14,
        color: "#383d3a",
        roughness: 0.82,
        metalness: 0.18,
      }),
    [basaltTex]
  );

  const goldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#f5c24c",
        emissive: "#d99b26",
        emissiveIntensity: 1.35,
        roughness: 0.22,
        metalness: 0.92,
        toneMapped: false,
      }),
    []
  );

  useFrame((state) => {
    const t = stateRef.current.progress;
    const storm = THREE.MathUtils.smoothstep(t, 0.72, 0.92);
    stormMat.uniforms.uTime.value = state.clock.elapsedTime;
    stormMat.uniforms.uIntensity.value = storm;

    if (monumentRef.current) {
      monumentRef.current.visible = storm > 0.02;
      monumentRef.current.position.y = THREE.MathUtils.lerp(4.0, 15.8, storm) + Math.sin(state.clock.elapsedTime * 0.9) * 0.22;
      monumentRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.45) * 0.12;
      const sc = 0.6 + storm * 0.4;
      monumentRef.current.scale.setScalar(sc);
    }
  });

  return (
    <group position={[0, 0, -195]}>
      {/* Gold & Jade Quantum Storm Sky Vortex */}
      <mesh position={[0, 18, -14]} material={stormMat}>
        <planeGeometry args={[92, 62]} />
      </mesh>

      {/* Colossal 3D Extruded Weathered-Stone & Hammered-Gold 气 (True U+6C14) */}
      <group ref={monumentRef} position={[0, 15.8, 0]}>
        {alignedGeos.map((geo, idx) => (
          <mesh key={idx} geometry={geo} material={[stoneMat, goldMat]} position={[0, 0, -0.68]} />
        ))}
        {/* Dedicated gold & jade dramatic rim lighting */}
        <pointLight position={[0, 2, 10]} intensity={110} distance={45} color="#f5c24c" />
        <pointLight position={[-12, 8, 6]} intensity={75} distance={42} color="#14b88a" />
        <pointLight position={[12, -4, 6]} intensity={65} distance={42} color="#f2be4c" />
      </group>
    </group>
  );
}

/* ============================================================================
   9. AMBIENT FLOATING INK DUST & GOLD STORM SPARKS
============================================================================ */
function AtmosphericParticles({ stateRef, isMobile }: { stateRef: React.MutableRefObject<WorldScrollState>; isMobile: boolean }) {
  const count = isMobile ? 160 : 340;
  const ptsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    let seed = 88196;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (rand() - 0.5) * 44;
      arr[i * 3 + 1] = 0.8 + rand() * 24;
      arr[i * 3 + 2] = 26 - rand() * 226;
    }
    return arr;
  }, [count]);

  const matRef = useRef<THREE.PointsMaterial>(null);
  const colDarkDust = useMemo(() => new THREE.Color("#2b241d"), []);
  const colLightDust = useMemo(() => new THREE.Color("#d9ccb2"), []);
  const colGoldSpark = useMemo(() => new THREE.Color("#f5c24c"), []);

  useFrame((state) => {
    if (ptsRef.current) {
      ptsRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.35) * 0.5;
    }
    if (matRef.current) {
      const st = stateRef.current;
      const stormMix = THREE.MathUtils.smoothstep(st.progress, 0.70, 0.90);
      const base = st.dark ? colLightDust : colDarkDust;
      matRef.current.color.copy(base).lerp(colGoldSpark, stormMix);
    }
  });

  return (
    <points ref={ptsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial ref={matRef} size={0.14} transparent opacity={0.68} depthWrite={false} />
    </points>
  );
}


/* ============================================================================
   INK-WASH FLOOR: blends into mist, fades out as the storm begins
============================================================================ */
function InkWashFloor({
  stateRef,
  dark,
  isMobile,
}: {
  stateRef: React.MutableRefObject<WorldScrollState>;
  dark: boolean;
  isMobile: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<(THREE.Material & { opacity: number; transparent: boolean; depthWrite: boolean }) | null>(null);

  useFrame(() => {
    const t = stateRef.current.progress;
    const storm = THREE.MathUtils.smoothstep(t, 0.72, 0.82);
    const opacity = 1 - storm;
    const m = matRef.current;
    if (m) {
      m.transparent = true;
      m.opacity = opacity;
      m.depthWrite = opacity > 0.98;
    }
    if (meshRef.current) meshRef.current.visible = opacity > 0.01;
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -86]}>
      <planeGeometry args={[120, 260]} />
      <MeshReflectorMaterial
        ref={matRef as never}
        blur={[400, 120]}
        resolution={isMobile ? 128 : 256}
        mixBlur={1}
        mixStrength={dark ? 0.22 : 0.12}
        roughness={0.92}
        depthScale={0.2}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color={dark ? "#12110f" : "#cfc1a6"}
        metalness={0.04}
        mirror={0.08}
        transparent
        opacity={1}
      />
    </mesh>
  );
}

/* ============================================================================
   10. MAIN EXPORTED CANVAS
============================================================================ */

function BottomMistVeil({
  stateRef,
  dark,
}: {
  stateRef: React.MutableRefObject<WorldScrollState>;
  dark: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      paint();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  });
  const paint = () => {
    if (!ref.current) return;
    const storm = THREE.MathUtils.smoothstep(stateRef.current.progress, 0.70, 0.86);
    const paper = dark ? [13, 12, 11] : [229, 215, 188];
    const stormCol = [5, 11, 9];
    const c = paper.map((v, i) => Math.round(v + (stormCol[i] - v) * storm)).join(",");
    ref.current.style.background =
      "linear-gradient(to top, rgba(" + c + ",0.94) 0%, rgba(" + c + ",0.55) 40%, rgba(" + c + ",0) 100%)";
  };
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[26vh]"
    />
  );
}

export function QiInkWorld3D({
  stateRef,
  dark,
  isMobile,
}: {
  stateRef: React.MutableRefObject<WorldScrollState>;
  dark: boolean;
  isMobile: boolean;
}) {
  return (
    <div className="fixed inset-0 z-0 h-screen w-screen overflow-hidden pointer-events-none">
      <BottomMistVeil stateRef={stateRef} dark={dark} />
      <Canvas
        dpr={isMobile ? [1, 1.25] : [1, 1.5]}
        camera={{ fov: 46, near: 0.1, far: 260, position: [0, 2.7, 24.5] }}
        gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
      >
        <color attach="background" args={[dark ? "#0d0c0b" : "#e5d7bc"]} />
        <fogExp2 attach="fog" args={[dark ? "#0d0c0b" : "#e5d7bc", dark ? 0.014 : 0.0165]} />

        {/* Soft studio-baked ancient courtyard & city lighting */}
        <ambientLight intensity={dark ? 0.55 : 0.95} color={dark ? "#c9d4ce" : "#f8eedc"} />
        <directionalLight position={[14, 28, 22]} intensity={dark ? 0.85 : 1.15} color="#fff3dc" />
        <directionalLight position={[-18, 24, -80]} intensity={0.55} color="#f5c24c" />

        <CameraAndAtmosphere stateRef={stateRef} />

        {/* Ink-wash courtyard floor that blends into the mist and fades before the storm */}
        <InkWashFloor stateRef={stateRef} dark={dark} isMobile={isMobile} />

        {/* Ink-silhouette scholars standing in mist, looking up at the brush glyph */}
        <InkScholars stateRef={stateRef} dark={dark} />
        <HeroBrushGlyph stateRef={stateRef} dark={dark} isMobile={isMobile} />
        <InkShatterAndPetals stateRef={stateRef} dark={dark} isMobile={isMobile} />

        {/* 1,072 Instanced Sumi-e Ink Fragments of 气 (Hero -> Shatter -> Stream -> Finale) */}

        {/* 3D Layered Sumi-e Ink-Wash Mountain Ranges */}
        <SumiMountainRange stateRef={stateRef} />

        {/* Ancient Walled City of Pagoda Vaults, Seal Rings, Crane Agents, Seal Gate & Pulse */}
        <AncientWalledCity isMobile={isMobile} />

        {/* Gold & Jade Quantum Storm Finale + Colossal Extruded Stone & Gold 气 */}
        <FinaleStormAndMonument stateRef={stateRef} />

        {/* Floating Ink Dust & Storm Embers */}

        {/* Selective Bloom + Subtle Cinema Vignette */}
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={1.12} intensity={0.72} radius={0.58} />
          <Vignette eskil={false} offset={0.22} darkness={0.45} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
