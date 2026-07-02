"use client";

import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  Grid,
  GizmoHelper,
  GizmoViewport,
  ContactShadows,
} from "@react-three/drei";
import MapleLeafModel from "@/components/renderer/MapleLeafModel";

function Toggle({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded px-3 py-1.5 text-xs tracking-wide transition-colors ${
        active
          ? "bg-[#4772b3] text-white"
          : "bg-[#2b2b2e] text-[#b8b8bc] hover:bg-[#3a3a3e] hover:text-white"
      }`}
    >
      {label}
    </button>
  );
}

export default function RendererViewport() {
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [showGrid, setShowGrid] = useState(true);

  return (
    <div className="relative h-[100svh] w-full bg-[#1d1d20]">
      <Canvas
        shadows
        camera={{ position: [2.2, 1.4, 3], fov: 40 }}
        dpr={[1, 2]}
      >
        <color attach="background" args={["#1d1d20"]} />

        <ambientLight intensity={0.55} />
        <directionalLight
          position={[3, 4, 5]}
          intensity={1.4}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight position={[-4, 2, -3]} intensity={0.35} />

        <group position={[0, 0.15, 0]}>
          <MapleLeafModel wireframe={wireframe} />
        </group>

        {showGrid && (
          <Grid
            position={[0, -1.2, 0]}
            args={[10, 10]}
            cellSize={0.25}
            cellColor="#333338"
            sectionSize={1}
            sectionColor="#45454c"
            fadeDistance={14}
            fadeStrength={1}
            infiniteGrid
          />
        )}

        <ContactShadows
          position={[0, -1.19, 0]}
          opacity={0.45}
          scale={6}
          blur={2.4}
          far={2.5}
        />

        <OrbitControls
          makeDefault
          autoRotate={autoRotate}
          autoRotateSpeed={1.2}
          minDistance={1.2}
          maxDistance={10}
        />

        <GizmoHelper alignment="top-right" margin={[72, 72]}>
          <GizmoViewport
            axisColors={["#e2503c", "#6ccb26", "#3b83bd"]}
            labelColor="white"
          />
        </GizmoHelper>
      </Canvas>

      {/* Blender-ish header strip */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-4 pt-20 sm:px-6">
        <p className="text-xs uppercase tracking-[0.3em] text-[#8f8f96]">
          renderer / maple-leaf.mark
        </p>
        <div className="pointer-events-auto flex gap-2">
          <Toggle
            label="Wireframe"
            active={wireframe}
            onClick={() => setWireframe((v) => !v)}
          />
          <Toggle
            label="Rotate"
            active={autoRotate}
            onClick={() => setAutoRotate((v) => !v)}
          />
          <Toggle
            label="Grid"
            active={showGrid}
            onClick={() => setShowGrid((v) => !v)}
          />
        </div>
      </div>

      <p className="pointer-events-none absolute bottom-4 left-4 text-[11px] text-[#6f6f76] sm:left-6">
        drag to orbit · scroll to zoom · right-drag to pan
      </p>
    </div>
  );
}
