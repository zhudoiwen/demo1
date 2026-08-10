"use client";

import { useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useState } from "react";
import { HallModelPart } from "@/components/HallModelPart";
import { DRACO_DECODER_PATH } from "@/lib/draco";
import { HALL_MODULES } from "@/lib/modelModules";

function DelayedModule({
  url,
  delayMs,
  castShadow,
}: {
  url: string;
  delayMs: number;
  castShadow?: boolean;
}) {
  const [ready, setReady] = useState(delayMs <= 0);

  useEffect(() => {
    if (delayMs <= 0) return;
    const preloadTimer = window.setTimeout(() => {
      void useGLTF.preload(url, DRACO_DECODER_PATH);
    }, Math.max(0, delayMs - 40));
    const mountTimer = window.setTimeout(() => setReady(true), delayMs);
    return () => {
      window.clearTimeout(preloadTimer);
      window.clearTimeout(mountTimer);
    };
  }, [url, delayMs]);

  if (!ready) return null;
  return <HallModelPart url={url} castShadow={castShadow} />;
}

/**
 * Progressive hall: shell → furniture → exhibits → decor.
 * Each module has its own Suspense boundary for streaming load.
 */
export function ExhibitionHall() {
  return (
    <group name="ExhibitionHallRoot" userData={{ isHallRoot: true }}>
      {HALL_MODULES.map((mod) => (
        <Suspense key={mod.id} fallback={null}>
          <DelayedModule
            url={mod.url}
            delayMs={mod.priority * 150}
            castShadow={mod.id !== "decor"}
          />
        </Suspense>
      ))}
    </group>
  );
}

// Critical path: warm shell immediately
useGLTF.preload(HALL_MODULES[0].url, DRACO_DECODER_PATH);
