"use client";

import { useSceneStore } from "@/store/sceneStore";

export function ExhibitPanel() {
  const selected = useSceneStore((s) => s.selectedExhibit);
  const cameraMode = useSceneStore((s) => s.cameraMode);
  const setCameraMode = useSceneStore((s) => s.setCameraMode);
  const resetSelection = useSceneStore((s) => s.resetSelection);

  if (!selected) return null;

  return (
    <aside className="absolute bottom-6 right-4 z-20 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-white/10 bg-[#121417]/88 text-white shadow-2xl backdrop-blur-xl md:right-6 max-md:bottom-[auto] max-md:top-28 max-md:max-h-[42vh] max-md:overflow-y-auto">
      <div className="border-b border-white/10 px-5 py-4">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#d4b06a]">
          {selected.category}
        </p>
        <h2 className="mt-1 text-xl font-medium tracking-tight">
          {selected.title}
        </h2>
      </div>

      <div className="space-y-4 px-5 py-4 text-sm leading-relaxed text-white/80">
        <p>{selected.description}</p>

        {selected.videoUrl && (
          <video
            className="aspect-video w-full rounded-lg bg-black object-cover"
            src={selected.videoUrl}
            controls
            playsInline
            preload="metadata"
          />
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCameraMode("productFocus")}
            className={`rounded-full px-3 py-1.5 text-xs transition ${
              cameraMode === "productFocus"
                ? "bg-[#d4b06a] text-black"
                : "bg-white/10 hover:bg-white/15"
            }`}
          >
            Product Focus
          </button>
          <button
            type="button"
            onClick={() => setCameraMode("inspection")}
            className={`rounded-full px-3 py-1.5 text-xs transition ${
              cameraMode === "inspection"
                ? "bg-[#d4b06a] text-black"
                : "bg-white/10 hover:bg-white/15"
            }`}
          >
            Inspection
          </button>
          <button
            type="button"
            onClick={resetSelection}
            className="rounded-full bg-white/10 px-3 py-1.5 text-xs hover:bg-white/15"
          >
            关闭
          </button>
        </div>
      </div>
    </aside>
  );
}
