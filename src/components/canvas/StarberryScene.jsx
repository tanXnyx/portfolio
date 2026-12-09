"use client";

import { Component, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Html, OrbitControls, Sparkles } from "@react-three/drei";
import { Flower2, Leaf, Snowflake, Sparkles as SparkleIcon } from "lucide-react";
import { useSeason } from "@/components/ui/MotionShell";

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function seededUnit(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createSeasonalParticles(count) {
  return Array.from({ length: count }, (_, i) => ({
    x: (seededUnit(i * 7 + 1) - 0.5) * 6.4,
    y: (seededUnit(i * 7 + 2) - 0.5) * 4.2,
    z: (seededUnit(i * 7 + 3) - 0.5) * 4.2,
    vx: -0.008 - seededUnit(i * 7 + 4) * 0.01,
    vy: -0.006 - seededUnit(i * 7 + 5) * 0.007,
    rot: seededUnit(i * 7 + 6) * Math.PI * 2,
    rotSpeed: (seededUnit(i * 7 + 7) - 0.5) * 0.03,
    scale: 0.034 + (i % 4) * 0.012,
  }));
}

function createCrescentMoonGeometry() {
  const outerR = 1.56;
  const innerR = 1.24;
  const dx = 0.48;
  const dy = 0.54;
  const dist = Math.hypot(dx, dy);
  const a = (outerR * outerR - innerR * innerR + dist * dist) / (2 * dist);
  const phi = Math.atan2(dy, dx);
  const alpha = Math.acos(THREE.MathUtils.clamp(a / outerR, -1, 1));

  const inset = 0.06;
  const outerStart = phi + alpha + inset;
  const outerEnd = phi - alpha + Math.PI * 2 - inset;

  const startX = outerR * Math.cos(outerStart);
  const startY = outerR * Math.sin(outerStart);
  const endX = outerR * Math.cos(outerEnd);
  const endY = outerR * Math.sin(outerEnd);

  const betaTop = Math.atan2(startY - dy, startX - dx);
  let betaBot = Math.atan2(endY - dy, endX - dx);
  if (betaBot < betaTop) betaBot += Math.PI * 2;
  const innerTargetTop = betaTop;
  const innerStartBot = betaBot - Math.PI * 2;

  const shape = new THREE.Shape();
  shape.moveTo(startX, startY);

  const outerSteps = 44;
  for (let i = 1; i <= outerSteps; i++) {
    const t = outerStart + ((outerEnd - outerStart) * i) / outerSteps;
    shape.lineTo(outerR * Math.cos(t), outerR * Math.sin(t));
  }

  const botInnerX = dx + (innerR - 0.02) * Math.cos(innerStartBot);
  const botInnerY = dy + (innerR - 0.02) * Math.sin(innerStartBot);
  shape.quadraticCurveTo(endX + 0.04, endY + 0.05, botInnerX, botInnerY);

  let targetAngle = innerTargetTop - Math.PI * 2;
  if (targetAngle > innerStartBot) targetAngle -= Math.PI * 2;
  const innerSteps = 36;
  for (let i = 1; i <= innerSteps; i++) {
    const t = innerStartBot + ((targetAngle - innerStartBot) * i) / innerSteps;
    shape.lineTo(dx + innerR * Math.cos(t), dy + innerR * Math.sin(t));
  }

  shape.quadraticCurveTo(startX + 0.03, startY + 0.04, startX, startY);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.4,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.11,
    bevelThickness: 0.13,
  });
  geometry.translate(0, 0, -0.2);
  geometry.computeVertexNormals();
  return geometry;
}

// Sleek celestial faceted 5-point star crystal (slim depth & slender arms)
function createStarCrystalGeometry(points = 5, outerR = 0.88, innerR = 0.34) {
  const shape = new THREE.Shape();
  const total = points * 2;
  for (let i = 0; i < total; i++) {
    const radius = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) {
      shape.moveTo(x, y);
    } else {
      shape.lineTo(x, y);
    }
  }
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelSegments: 1,
    steps: 1,
    bevelSize: 0.038,
    bevelThickness: 0.095,
  });
  geometry.center();
  geometry.computeVertexNormals();
  return geometry;
}

function subscribeReducedMotion(callback) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeEmpty() {
  return () => {};
}

function getWebglSnapshot() {
  try {
    const testCanvas = document.createElement("canvas");
    return Boolean(testCanvas.getContext("webgl2") || testCanvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function starPolygonPoints(cx, cy, outerR, innerR) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
  }
  return pts.join(" ");
}

function FallbackDiorama({ onSelectProject }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <svg
        viewBox="0 0 360 360"
        className="h-full max-h-[380px] w-full max-w-[380px] drop-shadow-2xl"
        aria-label="Starberry Dusk Crescent Moon Illustration"
      >
        <defs>
          <radialGradient id="duskMoonGlow" cx="50%" cy="48%" r="48%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.18" />
            <stop offset="65%" stopColor="#fb923c" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#17142e" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="180" cy="180" r="156" fill="url(#duskMoonGlow)" />
        <path
          d="M114 96 A102 102 0 1 0 264 236 A80 80 0 1 1 114 96 Z"
          fill="#f3ead8"
        />
        <circle cx="122" cy="196" r="12" fill="#d9cde3" opacity="0.7" />
        <circle cx="152" cy="242" r="8" fill="#d9cde3" opacity="0.65" />
        <g className="cursor-pointer" onClick={() => onSelectProject?.("logtriage-ai")}>
          <polygon points={starPolygonPoints(198, 148, 22, 9.5)} fill="#fbbf24" />
        </g>
        <g className="cursor-pointer" onClick={() => onSelectProject?.("campus-food-ieee")}>
          <polygon points={starPolygonPoints(246, 184, 15, 6.5)} fill="#86efac" />
        </g>
        <g className="cursor-pointer" onClick={() => onSelectProject?.("tcp-file-transfer")}>
          <polygon points={starPolygonPoints(168, 108, 16, 7)} fill="#c4b5fd" />
        </g>
        <g className="cursor-pointer" onClick={() => onSelectProject?.("cab-booking")}>
          <polygon points={starPolygonPoints(182, 198, 14, 6)} fill="#fb923c" />
        </g>
      </svg>
    </div>
  );
}

// All four stars cleanly float inside the open crescent sky pocket with zero mesh overlap
const CRYSTAL_STARS = [
  {
    id: "logtriage-ai",
    label: "LogTriage AI",
    color: "#fbbf24",
    emissive: "#b45309",
    pos: [0.46, 0.44, 0.54],
    scale: 0.25,
    speed: 1.5,
  },
  {
    id: "campus-food-ieee",
    label: "IEEE Sustainability ML",
    color: "#86efac",
    emissive: "#047857",
    pos: [1.02, 0.08, 0.62],
    scale: 0.19,
    speed: 1.85,
  },
  {
    id: "tcp-file-transfer",
    label: "C++20 Network Engine",
    color: "#c4b5fd",
    emissive: "#5b21b6",
    pos: [0.16, 0.92, 0.56],
    scale: 0.2,
    speed: 1.65,
  },
  {
    id: "cab-booking",
    label: "Cab Telemetry Portal",
    color: "#fb923c",
    emissive: "#c2410c",
    pos: [0.36, -0.24, 0.68],
    scale: 0.19,
    speed: 2.0,
  },
];

// Delicate ambient stars positioned clearly outside the moon surface (zero clipping)
const AMBIENT_MOON_STARS = [
  { pos: [0.76, 0.86, 0.34], scale: 0.075, color: "#fde68a", rot: 0.2 },
  { pos: [0.02, 0.26, 0.54], scale: 0.068, color: "#fdba74", rot: -0.28 },
  { pos: [0.84, -0.44, 0.42], scale: 0.065, color: "#fef3c7", rot: 0.4 },
  { pos: [-0.62, -0.52, 0.54], scale: 0.065, color: "#fde68a", rot: -0.15 },
];

function WaystoneStar({ item, starGeometry, hoveredId, setHoveredId, onSelect }) {
  const meshRef = useRef(null);
  const targetVecRef = useRef(new THREE.Vector3());
  const isHovered = hoveredId === item.id;

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y += delta * (isHovered ? 1.85 : 0.48);
    const targetScale = item.scale * (isHovered ? 1.2 : 1);
    targetVecRef.current.set(targetScale, targetScale, targetScale);
    meshRef.current.scale.lerp(targetVecRef.current, 0.12);
  });

  return (
    <Float speed={item.speed} rotationIntensity={0.22} floatIntensity={0.44}>
      <group position={item.pos}>
        <mesh
          ref={meshRef}
          geometry={starGeometry}
          scale={[item.scale, item.scale, item.scale]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredId(item.id);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHoveredId(null);
            document.body.style.cursor = "auto";
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelect?.(item.id);
          }}
        >
          <meshStandardMaterial
            color={item.color}
            emissive={item.emissive}
            emissiveIntensity={isHovered ? 0.72 : 0.28}
            roughness={0.26}
            metalness={0.14}
          />
        </mesh>

        {isHovered && (
          <Html center distanceFactor={8} position={[0, 0.5, 0]} style={{ pointerEvents: "none" }}>
            <div className="whitespace-nowrap rounded-md border border-[#fef9ef]/20 bg-[#17142e]/95 px-2.5 py-1 text-xs font-medium text-[#fef9ef] shadow-lg backdrop-blur-md">
              {item.label}
            </div>
          </Html>
        )}
      </group>
    </Float>
  );
}

const SWARM_SEASON_COLORS = {
  spring: ["#f9a8d4", "#fbcfe8"],
  summer: ["#fde68a", "#86efac"],
  autumn: ["#fb923c", "#f59e0b"],
  winter: ["#fef9ef", "#c7d2fe"],
};

function SeasonalParticleSwarm({ scrollRef, season }) {
  const meshRef = useRef(null);
  const count = 40;
  const dummyRef = useRef(new THREE.Object3D());
  const particlesRef = useRef(null);

  useEffect(() => {
    if (!meshRef.current) return;
    const [primaryHex, secondaryHex] = SWARM_SEASON_COLORS[season] || SWARM_SEASON_COLORS.autumn;
    const c1 = new THREE.Color(primaryHex);
    const c2 = new THREE.Color(secondaryHex);
    for (let i = 0; i < count; i++) {
      meshRef.current.setColorAt(i, i % 3 === 1 ? c2 : c1);
    }
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [count, season]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    if (!particlesRef.current) {
      particlesRef.current = createSeasonalParticles(count);
    }
    const scrollBoost = Math.min(3.2, Math.abs(scrollRef.current.velocity) * 0.08);
    const t = state.clock.elapsedTime;
    const dummy = dummyRef.current;
    const particles = particlesRef.current;

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      if (season === "summer") {
        p.x += Math.sin(t + i) * 0.004;
        p.y += 0.004 * (delta * 60);
      } else if (season === "winter") {
        p.x += Math.sin(t * 0.9 + i) * 0.003;
        p.y += p.vy * 0.85 * (1 + scrollBoost * 0.4) * (delta * 60);
        p.rot += p.rotSpeed * 0.5;
      } else {
        p.x += p.vx * (1 + scrollBoost) * (delta * 60);
        p.y += (p.vy + Math.sin(t + i) * 0.002) * (delta * 60);
        p.rot += p.rotSpeed * (1 + scrollBoost);
      }

      if (p.x < -3.4) p.x = 3.4;
      if (p.x > 3.4) p.x = -3.4;
      if (p.y < -2.3) p.y = 2.3;
      if (p.y > 2.3) p.y = -2.3;

      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rot, p.rot * 0.7, 0);
      if (season === "winter" || season === "summer") {
        dummy.scale.set(p.scale * 0.9, p.scale * 0.9, p.scale * 0.9);
      } else {
        dummy.scale.set(p.scale, p.scale * 0.38, p.scale * 1.45);
      }
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  const emissiveTone =
    season === "winter" ? "#4338ca" : season === "summer" ? "#854d0e" : "#9a3412";

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#ffffff" emissive={emissiveTone} emissiveIntensity={0.2} roughness={0.5} />
    </instancedMesh>
  );
}

function MoonSanctuaryGroup({ onSelectProject, scrollRef, season }) {
  const rootRef = useRef(null);
  const lanternRef = useRef(null);
  const [hoveredId, setHoveredId] = useState(null);

  const moonGeometry = useMemo(() => createCrescentMoonGeometry(), []);
  const starGeometry = useMemo(() => createStarCrystalGeometry(5, 0.88, 0.34), []);

  useEffect(() => {
    return () => {
      moonGeometry.dispose();
      starGeometry.dispose();
    };
  }, [moonGeometry, starGeometry]);

  useFrame((state, delta) => {
    if (!rootRef.current) return;
    const t = state.clock.elapsedTime;

    scrollRef.current.velocity *= 0.9;
    const progress = THREE.MathUtils.clamp(scrollRef.current.y / 800, 0, 1);

    const targetRotY = -0.18 + progress * 0.65 + Math.sin(t * 0.25) * 0.06;
    const targetPosY = -0.05 + progress * 0.38 + Math.sin(t * 0.8) * 0.05;

    rootRef.current.rotation.y = THREE.MathUtils.lerp(
      rootRef.current.rotation.y,
      targetRotY,
      Math.min(1, delta * 3)
    );
    rootRef.current.position.y = THREE.MathUtils.lerp(
      rootRef.current.position.y,
      targetPosY,
      Math.min(1, delta * 3)
    );

    if (lanternRef.current) {
      lanternRef.current.rotation.z = Math.sin(t * 1.55) * 0.09;
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.05, 0]}>
      <pointLight position={[0.3, 0.45, 0.7]} color="#fde68a" intensity={3.1} distance={6.5} />
      <pointLight position={[1.1, -0.5, 1.1]} color="#fb923c" intensity={1.9} distance={5.2} />

      <mesh geometry={moonGeometry} rotation={[0.06, 0.08, -0.12]} receiveShadow castShadow>
        <meshStandardMaterial
          color="#f3ead8"
          emissive="#4c1d95"
          emissiveIntensity={0.09}
          roughness={0.62}
          metalness={0.04}
        />
      </mesh>

      <mesh position={[-1.08, -0.18, 0.34]} rotation={[Math.PI / 2, 0.2, 0]}>
        <cylinderGeometry args={[0.19, 0.21, 0.03, 20]} />
        <meshStandardMaterial color="#ddd0ea" roughness={0.85} />
      </mesh>
      <mesh position={[-0.72, -0.82, 0.34]} rotation={[Math.PI / 2, -0.1, 0]}>
        <cylinderGeometry args={[0.14, 0.15, 0.03, 18]} />
        <meshStandardMaterial color="#d8cae6" roughness={0.85} />
      </mesh>
      <mesh position={[0.05, -1.16, 0.34]} rotation={[Math.PI / 2, 0.15, 0]}>
        <cylinderGeometry args={[0.11, 0.12, 0.03, 16]} />
        <meshStandardMaterial color="#ddd0ea" roughness={0.85} />
      </mesh>

      <group ref={lanternRef} position={[-0.42, 1.38, 0.25]}>
        <mesh position={[0, -0.18, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.36]} />
          <meshStandardMaterial color="#fbbf24" roughness={0.4} metalness={0.65} />
        </mesh>
        <mesh position={[0, -0.38, 0]} geometry={starGeometry} scale={[0.12, 0.12, 0.12]}>
          <meshStandardMaterial
            color="#fed7aa"
            emissive="#f97316"
            emissiveIntensity={1.25}
            roughness={0.25}
          />
        </mesh>
      </group>

      {AMBIENT_MOON_STARS.map((star, idx) => (
        <mesh
          key={idx}
          position={star.pos}
          rotation={[0.08, 0.12, star.rot]}
          geometry={starGeometry}
          scale={[star.scale, star.scale, star.scale]}
        >
          <meshStandardMaterial
            color={star.color}
            emissive="#c2410c"
            emissiveIntensity={0.45}
            roughness={0.35}
          />
        </mesh>
      ))}

      <group position={[-1.18, -1.18, -0.26]}>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.25, 16, 16]} />
          <meshStandardMaterial color="#58478a" roughness={0.86} />
        </mesh>
        <mesh position={[0.24, -0.04, 0.06]}>
          <sphereGeometry args={[0.19, 16, 16]} />
          <meshStandardMaterial color="#67559e" roughness={0.86} />
        </mesh>
      </group>

      <group position={[0.98, -0.98, -0.28]}>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.23, 16, 16]} />
          <meshStandardMaterial color="#58478a" roughness={0.86} />
        </mesh>
        <mesh position={[-0.22, -0.04, 0.08]}>
          <sphereGeometry args={[0.17, 16, 16]} />
          <meshStandardMaterial color="#67559e" roughness={0.86} />
        </mesh>
      </group>

      {CRYSTAL_STARS.map((item) => (
        <WaystoneStar
          key={item.id}
          item={item}
          starGeometry={starGeometry}
          hoveredId={hoveredId}
          setHoveredId={setHoveredId}
          onSelect={onSelectProject}
        />
      ))}

      <Sparkles count={36} scale={4.2} size={2.1} speed={0.35} opacity={0.68} color="#fde68a" />
      <SeasonalParticleSwarm scrollRef={scrollRef} season={season} />
    </group>
  );
}

function SeasonBadgeIcon({ season }) {
  if (season === "spring") return <Flower2 size={13} strokeWidth={1.75} className="text-rose-300" />;
  if (season === "summer") return <SparkleIcon size={13} strokeWidth={1.75} className="text-amber-300" />;
  if (season === "winter") return <Snowflake size={13} strokeWidth={1.75} className="text-indigo-200" />;
  return <Leaf size={13} strokeWidth={1.75} className="text-orange-400" />;
}

export default function StarberryScene({ onSelectProject }) {
  const { season, seasonMeta, cycleSeason } = useSeason();
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );
  const webglSupported = useSyncExternalStore(
    subscribeEmpty,
    getWebglSnapshot,
    () => true
  );
  const scrollRef = useRef({ y: 0, velocity: 0 });

  useEffect(() => {
    let lastY = window.scrollY;
    function handleScroll() {
      const curr = window.scrollY;
      scrollRef.current.velocity = curr - lastY;
      scrollRef.current.y = curr;
      lastY = curr;
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (reducedMotion || !webglSupported) {
    return (
      <div className="relative h-[360px] w-full min-w-0 sm:h-[440px]">
        <FallbackDiorama onSelectProject={onSelectProject} />
        <div className="absolute bottom-2 right-3 flex items-center gap-2">
          <button
            type="button"
            onClick={cycleSeason}
            title="Click to preview seasons"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#fef9ef]/15 bg-[#1e1a3a]/85 px-2.5 py-1 font-mono text-[11px] text-[#d4cde3] transition-colors hover:border-amber-300/40 hover:text-[#fef9ef]"
          >
            <SeasonBadgeIcon season={season} />
            <span>{seasonMeta.name}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[360px] w-full min-w-0 overflow-hidden sm:h-[440px]">
      <CanvasErrorBoundary fallback={<FallbackDiorama onSelectProject={onSelectProject} />}>
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0.2, 0.35, 4.75], fov: 42 }}
          gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
          style={{ width: "100%", height: "100%" }}
          className="block h-full w-full"
        >
          <ambientLight intensity={0.78} color="#e0d7ff" />
          <directionalLight position={[4, 6, 4]} intensity={1.35} color="#fef3c7" />
          <directionalLight position={[-4, 2, -3]} intensity={0.75} color="#c4b5fd" />
          <directionalLight position={[3, -3, 2]} intensity={0.55} color="#fb923c" />

          <MoonSanctuaryGroup onSelectProject={onSelectProject} scrollRef={scrollRef} season={season} />

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            minPolarAngle={Math.PI / 3.2}
            maxPolarAngle={Math.PI / 1.9}
            autoRotate={false}
          />
        </Canvas>
      </CanvasErrorBoundary>

      <div className="absolute bottom-2 right-3 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={cycleSeason}
          title="Click to preview seasonal effects"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#fef9ef]/15 bg-[#1e1a3a]/85 px-2.5 py-1 font-mono text-[11px] text-[#d4cde3] transition-colors hover:border-amber-300/40 hover:text-[#fef9ef]"
        >
          <SeasonBadgeIcon season={season} />
          <span>{seasonMeta.name} · {seasonMeta.particleLabel}</span>
        </button>

        <span className="pointer-events-none font-mono text-[11px] text-[#cfc7df]/60">
          Drag to orbit · Click star
        </span>
      </div>
    </div>
  );
}
