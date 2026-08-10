"use client";

import { useProgress } from "@react-three/drei";
import { useEffect } from "react";
import { useSceneStore } from "@/store/sceneStore";

export function LoadingScreen() {
  const { progress, active, item, loaded, total } = useProgress();
  const setLoadingProgress = useSceneStore((s) => s.setLoadingProgress);
  const hasEntered = useSceneStore((s) => s.hasEntered);

  useEffect(() => {
    setLoadingProgress(progress);
  }, [progress, setLoadingProgress]);

  // Hide once first shell assets are in; remaining modules stream quietly
  if (hasEntered && !active) return null;
  if (hasEntered && progress > 35 && loaded > 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-end justify-center bg-gradient-to-t from-black/70 via-transparent to-transparent p-10">
      <div className="w-full max-w-md">
        <div className="mb-2 flex items-center justify-between text-xs tracking-[0.2em] text-white/70">
          <span>LOADING HALL</span>
          <span>
            {Math.round(progress)}%
            {total > 0 ? ` · ${loaded}/${total}` : ""}
          </span>
        </div>
        <div className="h-[2px] w-full overflow-hidden bg-white/15">
          <div
            className="h-full bg-[#d4b06a] transition-[width] duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
        {item ? (
          <p className="mt-2 truncate text-[10px] text-white/40">
            {item.replace(/^.*\//, "")}
          </p>
        ) : null}
      </div>
    </div>
  );
}
