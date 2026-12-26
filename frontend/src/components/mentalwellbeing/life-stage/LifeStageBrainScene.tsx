"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import gsap from "gsap";
import * as THREE from "three";
import {
  Brain,
  Moon,
  RotateCcw,
  Sparkles,
  User,
  Utensils,
  Zap,
  ZoomIn,
} from "lucide-react";
import {
  BRAIN_REGIONS,
  type BrainRegionKey,
  type LifeStageDefinition,
} from "@/lib/mentalwellbeing/lifeStageData";

interface LifeStageBrainSceneProps {
  stage: LifeStageDefinition;
  selectedRegion: BrainRegionKey;
  onSelectRegion: (key: BrainRegionKey) => void;
}

type SideTab = "brain" | "sleep" | "foods" | "focus";

function canUseWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

function CharacterModel({
  stage,
  visible,
}: {
  stage: LifeStageDefinition;
  visible: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current || !visible) return;
    groupRef.current.rotation.y =
      Math.sin(state.clock.elapsedTime * 0.45) * 0.16;
  });

  if (!visible) return null;

  const isPregnant = stage.slug === "pregnancy-postpartum";
  const isMature =
    stage.slug === "midlife-adulthood" || stage.slug === "menopause-older";
  const hairColor =
    stage.slug === "menopause-older" ? "#6D5B6E" : "#3E263D";
  const outfitColor =
    stage.slug === "adolescence"
      ? "#9BBFD9"
      : stage.slug === "pregnancy-postpartum"
        ? "#DF84AB"
        : "#A478BE";

  return (
    <group ref={groupRef} position={[0, -0.4, 0]}>
      {/* Torso */}
      <mesh position={[0, 0.35, 0]}>
        <capsuleGeometry args={[0.36, 0.72, 16, 24]} />
        <meshStandardMaterial color={outfitColor} roughness={0.55} />
      </mesh>

      {/* Respectful pregnancy silhouette */}
      {isPregnant && (
        <mesh position={[0, 0.18, 0.24]}>
          <sphereGeometry args={[0.3, 24, 24]} />
          <meshStandardMaterial color={outfitColor} roughness={0.55} />
        </mesh>
      )}

      {/* Neck */}
      <mesh position={[0, 0.92, 0]}>
        <cylinderGeometry args={[0.11, 0.13, 0.22, 16]} />
        <meshStandardMaterial color="#F2C8B6" roughness={0.6} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.24, 0]}>
        <sphereGeometry args={[0.32, 32, 32]} />
        <meshStandardMaterial color="#F2C8B6" roughness={0.58} />
      </mesh>

      {/* Hair */}
      <mesh position={[0, 1.32, -0.05]}>
        <sphereGeometry args={[0.335, 24, 24]} />
        <meshStandardMaterial color={hairColor} roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.48, -0.24]}>
        <sphereGeometry args={[isMature ? 0.14 : 0.12, 16, 16]} />
        <meshStandardMaterial color={hairColor} roughness={0.7} />
      </mesh>

      {/* Soft grounded base */}
      <mesh position={[0, -0.38, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.95, 32]} />
        <meshStandardMaterial color="#FCEAF2" roughness={0.9} />
      </mesh>
    </group>
  );
}

function InteractiveBrainModel({
  visible,
  selectedRegion,
  onSelectRegion,
  autoRotate,
}: {
  visible: boolean;
  selectedRegion: BrainRegionKey;
  onSelectRegion: (key: BrainRegionKey) => void;
  autoRotate: boolean;
}) {
  const brainRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!visible) return;
    if (brainRef.current && autoRotate) {
      brainRef.current.rotation.y += 0.004;
    }
    if (pulseRef.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.1;
      pulseRef.current.scale.set(s, s, s);
    }
  });

  if (!visible) return null;

  return (
    <group ref={brainRef} position={[0, 0.05, 0]}>
      {/* Left & Right Cerebral Hemispheres */}
      <mesh position={[-0.28, 0.1, 0]} scale={[0.82, 0.92, 1.18]}>
        <sphereGeometry args={[0.62, 36, 36]} />
        <meshStandardMaterial
          color="#F4B7D2"
          roughness={0.42}
          metalness={0.06}
          transparent
          opacity={0.86}
        />
      </mesh>
      <mesh position={[0.28, 0.1, 0]} scale={[0.82, 0.92, 1.18]}>
        <sphereGeometry args={[0.62, 36, 36]} />
        <meshStandardMaterial
          color="#DFC0EC"
          roughness={0.42}
          metalness={0.06}
          transparent
          opacity={0.86}
        />
      </mesh>

      {/* Cortical Gyri / Sulci Fold Accent */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.12, 0]}>
        <torusKnotGeometry args={[0.45, 0.055, 110, 16, 2, 3]} />
        <meshStandardMaterial
          color="#D583B0"
          roughness={0.5}
          transparent
          opacity={0.32}
        />
      </mesh>

      {/* Cerebellum & Brainstem */}
      <mesh position={[0, -0.45, -0.48]} scale={[1.1, 0.65, 0.75]}>
        <sphereGeometry args={[0.32, 24, 24]} />
        <meshStandardMaterial
          color="#9EC4B0"
          roughness={0.5}
          transparent
          opacity={0.88}
        />
      </mesh>
      <mesh position={[0, -0.68, -0.24]} rotation={[0.25, 0, 0]}>
        <cylinderGeometry args={[0.11, 0.09, 0.45, 16]} />
        <meshStandardMaterial color="#EBD6E3" roughness={0.55} />
      </mesh>

      {/* Clickable Brain Regions with 3D Floating Label */}
      {BRAIN_REGIONS.map((region) => {
        const isSelected = selectedRegion === region.key;
        return (
          <group key={region.key} position={region.position}>
            <mesh
              ref={isSelected ? pulseRef : undefined}
              onClick={(e) => {
                e.stopPropagation();
                onSelectRegion(region.key);
              }}
            >
              <sphereGeometry args={[isSelected ? 0.19 : 0.15, 24, 24]} />
              <meshStandardMaterial
                color={region.color}
                emissive={region.color}
                emissiveIntensity={isSelected ? 0.75 : 0.22}
                roughness={0.28}
              />
            </mesh>

            {isSelected && (
              <Html
                position={[0, 0.28, 0]}
                center
                distanceFactor={6}
                zIndexRange={[10, 0]}
              >
                <div className="pointer-events-none whitespace-nowrap rounded-full border border-[#E5CFE3] bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#3E2245] shadow-md">
                  {region.name}
                </div>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
}

function CameraRig({
  viewMode,
  onAutoZoomToBrain,
}: {
  viewMode: "woman" | "brain";
  onAutoZoomToBrain: () => void;
}) {
  const { camera } = useThree();

  useEffect(() => {
    const target =
      viewMode === "woman"
        ? { x: 0, y: 0.45, z: 3.8 }
        : { x: 0.3, y: 0.25, z: 2.55 };

    gsap.to(camera.position, {
      x: target.x,
      y: target.y,
      z: target.z,
      duration: 0.85,
      ease: "power2.inOut",
    });
  }, [viewMode, camera]);

  useFrame(() => {
    if (viewMode === "woman" && camera.position.z < 2.2) {
      onAutoZoomToBrain();
    }
  });

  return null;
}

export function LifeStageBrainScene({
  stage,
  selectedRegion,
  onSelectRegion,
}: LifeStageBrainSceneProps) {
  const [viewMode, setViewMode] = useState<"woman" | "brain">("woman");
  const [sideTab, setSideTab] = useState<SideTab>("brain");
  const [autoRotate, setAutoRotate] = useState(true);
  const [webglReady] = useState<boolean>(() => canUseWebGL());
  const [reduceMotion] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  const activeRegion =
    BRAIN_REGIONS.find((r) => r.key === selectedRegion) ?? BRAIN_REGIONS[0];

  return (
    <section
      aria-label="Interactive 3D Life-Stage Woman and Brain Experience"
      className="rounded-[2rem] border border-[#ECCEE0] bg-white/95 p-5 sm:p-7 shadow-[0_14px_36px_-20px_rgba(75,42,82,0.22)] space-y-5"
    >
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F3E2EC] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#9A68B0] flex items-center gap-1.5">
            <Brain className="h-3.5 w-3.5" aria-hidden="true" />
            {stage.cardTitle} ({stage.ageBadge})
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#3E2245] mt-0.5">
            {viewMode === "woman"
              ? `1. Meet ${stage.characterLabel} — Zoom Head for 3D Brain`
              : "2. Interactive 360° 3D Brain"}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setViewMode((prev) => (prev === "woman" ? "brain" : "woman"))
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D57AA8] to-[#9E6BB8] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-95 cursor-pointer"
          >
            {viewMode === "woman" ? (
              <>
                <ZoomIn className="h-3.5 w-3.5" />
                Zoom Into Head (3D Brain)
              </>
            ) : (
              <>
                <User className="h-3.5 w-3.5" />
                Back to {stage.cardTitle} Character
              </>
            )}
          </button>

          {viewMode === "brain" && (
            <button
              type="button"
              onClick={() => setAutoRotate((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E2CCE0] bg-[#FFFAFC] px-3.5 py-2 text-xs font-semibold text-[#5E3868] hover:bg-[#FCEFF5] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {autoRotate ? "Pause 360°" : "Resume 360°"}
            </button>
          )}
        </div>
      </div>

      {/* Main 3D Viewport + Side Information Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 relative min-h-[380px] sm:min-h-[440px] rounded-3xl border border-[#EFE0EA] bg-gradient-to-br from-[#FDF2F7] via-[#FFF9FC] to-[#F4ECF9] overflow-hidden">
          {webglReady && !reduceMotion ? (
            <Canvas
              camera={{ position: [0, 0.45, 3.8], fov: 45 }}
              dpr={[1, 1.5]}
            >
              <ambientLight intensity={0.9} />
              <directionalLight position={[3, 4, 4]} intensity={1.15} />
              <pointLight
                position={[-3, 2, -2]}
                intensity={0.55}
                color="#F7C7DE"
              />
              <CameraRig
                viewMode={viewMode}
                onAutoZoomToBrain={() => setViewMode("brain")}
              />
              <CharacterModel stage={stage} visible={viewMode === "woman"} />
              <InteractiveBrainModel
                visible={viewMode === "brain"}
                selectedRegion={selectedRegion}
                onSelectRegion={onSelectRegion}
                autoRotate={autoRotate}
              />
              <OrbitControls
                enablePan={false}
                enableZoom={true}
                minDistance={1.4}
                maxDistance={5.0}
              />
            </Canvas>
          ) : (
            <div className="h-full min-h-[380px] flex flex-col items-center justify-center p-6 text-center space-y-3">
              <span className="h-14 w-14 rounded-2xl bg-white border border-[#E7D0E4] flex items-center justify-center text-[#9E6BB8]">
                <Brain className="h-7 w-7" />
              </span>
              <p className="text-sm font-semibold text-[#3E2245]">
                Accessible 2D Brain Explorer
              </p>
              <p className="text-xs text-[#6E5673] max-w-sm">
                Use the tabs on the right to explore brain regions, sleep
                hours, foods, and focus tips for {stage.cardTitle}.
              </p>
            </div>
          )}

          <div className="pointer-events-none absolute left-3 bottom-3 rounded-full bg-white/90 border border-[#EBD6E4] px-3 py-1 text-[11px] font-medium text-[#64426D]">
            {viewMode === "woman"
              ? "Scroll to zoom into head or click 'Zoom Into Head'"
              : "Drag to rotate 360° · Scroll to zoom · Click glowing regions"}
          </div>
        </div>

        {/* Right Side Panel: Brain, Sleep Hours, Foods, Focus & Memory */}
        <div className="lg:col-span-5 flex flex-col rounded-3xl border border-[#EFE0EA] bg-[#FFFAFC] p-5 space-y-4">
          {/* Side Tabs */}
          <div className="grid grid-cols-4 gap-1 rounded-2xl border border-[#EAD6E5] bg-white p-1">
            {(
              [
                { id: "brain", label: "Brain", icon: Brain },
                { id: "sleep", label: "Sleep", icon: Moon },
                { id: "foods", label: "Foods", icon: Utensils },
                { id: "focus", label: "Focus", icon: Zap },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = sideTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSideTab(tab.id)}
                  className={`inline-flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#9E6BB8] text-white shadow-sm"
                      : "text-[#64426D] hover:bg-[#FCEFF5]"
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {sideTab === "brain" && (
            <div className="space-y-3 flex-1">
              <p className="text-xs text-[#5E4564] leading-relaxed">
                {stage.developmentSummary}
              </p>

              <div className="grid grid-cols-2 gap-2">
                {BRAIN_REGIONS.map((region) => {
                  const active = region.key === selectedRegion;
                  return (
                    <button
                      key={region.key}
                      type="button"
                      onClick={() => {
                        onSelectRegion(region.key);
                        setViewMode("brain");
                      }}
                      className={`rounded-xl border px-2.5 py-2 text-left text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? "border-[#9E6BB8] bg-[#F5EAF9] text-[#4E2866]"
                          : "border-[#E9D4E2] bg-white text-[#64426D] hover:bg-[#FCEFF5]"
                      }`}
                    >
                      <span
                        className="inline-block h-2 w-2 rounded-full mr-1.5"
                        style={{ backgroundColor: region.color }}
                      />
                      {region.name}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-[#E7D5EE] bg-white p-3.5 space-y-1.5">
                <h3 className="font-display text-base font-semibold text-[#3E2245]">
                  {activeRegion.name}
                </h3>
                <p className="text-xs text-[#5E4564] leading-relaxed">
                  {stage.regionRelevance[activeRegion.key]}
                </p>
              </div>
            </div>
          )}

          {sideTab === "sleep" && (
            <div className="space-y-3 flex-1">
              <div className="rounded-2xl border border-[#E4D1EE] bg-[#F5EAF9] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6D4180]">
                  Recommended Sleep ({stage.cardTitle})
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-[#3E2245]">
                  {stage.sleepHoursRecommended}
                </p>
              </div>
              <p className="text-xs text-[#5E4564] leading-relaxed">
                {stage.sleepAndMemoryNote}
              </p>
            </div>
          )}

          {sideTab === "foods" && (
            <div className="space-y-2.5 flex-1">
              <p className="text-xs font-semibold text-[#3E2245]">
                Key Brain-Supportive Foods ({stage.cardTitle})
              </p>
              <div className="space-y-2">
                {stage.foods.slice(0, 4).map((food) => (
                  <div
                    key={food.name}
                    className="flex items-center gap-2.5 rounded-2xl border border-[#EFE0EA] bg-white px-3 py-2"
                  >
                    <span className="text-lg">{food.emoji}</span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#3E2245]">
                        {food.name}
                      </p>
                      <p className="text-[11px] text-[#7A5E81] truncate">
                        {food.importantNutrient}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {sideTab === "focus" && (
            <div className="space-y-2.5 flex-1">
              <p className="text-xs font-semibold text-[#3E2245] flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#C26791]" />
                Supporting Focus &amp; Memory ({stage.cardTitle})
              </p>
              <ul className="space-y-2 text-xs text-[#5E4564] leading-relaxed">
                {stage.focusAndMemoryTips.map((tip) => (
                  <li
                    key={tip}
                    className="rounded-2xl border border-[#EFE0EA] bg-white p-3"
                  >
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
