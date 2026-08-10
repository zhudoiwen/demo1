"use client";

import { Canvas } from "@react-three/fiber";
import {
  AdaptiveDpr,
  AdaptiveEvents,
  BakeShadows,
  PerformanceMonitor,
  StatsGl,
} from "@react-three/drei";
import { Suspense, useState } from "react";
import { CameraController } from "@/components/CameraController";
import { ExhibitionHall } from "@/components/ExhibitionHall";
import { Lighting } from "@/components/Lighting";
import "@/lib/draco";
import { useSceneStore } from "@/store/sceneStore";

function SceneContent() {
  return (
    <>
      <Lighting />
      {/* Modules stream via nested Suspense inside ExhibitionHall */}
      <ExhibitionHall />
      <CameraController />
      <BakeShadows />
    </>
  );
}

export function Experience() {
  const setFps = useSceneStore((s) => s.setFps);
  const [dpr, setDpr] = useState(1.25);

  return (
    <Canvas
      className="h-full w-full touch-none"
      shadows
      dpr={dpr}
      camera={{ position: [0, 2.0, 5.2], fov: 48, near: 0.18, far: 80 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        stencil: false,
      }}
      onCreated={({ gl }) => {
        gl.setClearColor("#0e0f12");
      }}
    >
      <Suspense fallback={null}>
        <SceneContent />
      </Suspense>

      <AdaptiveDpr pixelated />
      <AdaptiveEvents />
      <PerformanceMonitor
        onIncline={() => setDpr(1.5)}
        onDecline={() => setDpr(1)}
        onChange={({ fps }) => setFps(Math.round(fps))}
      />
      {process.env.NODE_ENV === "development" && <StatsGl className="!left-auto !right-3 !top-3" />}
    </Canvas>
  );
}
