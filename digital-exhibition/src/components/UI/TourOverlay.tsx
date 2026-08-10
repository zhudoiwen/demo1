"use client";

import { TOUR_PATH } from "@/lib/cameraPaths";
import { useSceneStore } from "@/store/sceneStore";

export function TourOverlay() {
  const tourState = useSceneStore((s) => s.tourState);
  const tourIndex = useSceneStore((s) => s.tourIndex);
  const tourLabel = useSceneStore((s) => s.tourLabel);
  const tourDescription = useSceneStore((s) => s.tourDescription);
  const pauseTour = useSceneStore((s) => s.pauseTour);
  const resumeTour = useSceneStore((s) => s.resumeTour);
  const stopTour = useSceneStore((s) => s.stopTour);

  if (tourState === "idle") return null;

  const total = TOUR_PATH.length;
  const step = tourIndex + 1;
  const progress = (step / total) * 100;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex justify-center px-4 pt-4 md:pt-5">
      <div className="pointer-events-auto w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#121417]/88 text-white shadow-2xl backdrop-blur-xl">
        <div className="flex items-start justify-between gap-3 px-4 py-3 md:px-5">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#d4b06a]">
              自动导览 · {step}/{total}
            </p>
            <h2 className="mt-1 truncate text-base font-medium md:text-lg">
              {tourLabel || "导览中"}
            </h2>
            {tourDescription ? (
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/70">
                {tourDescription}
              </p>
            ) : null}
          </div>

          <div className="flex shrink-0 gap-2">
            {tourState === "playing" ? (
              <button
                type="button"
                onClick={pauseTour}
                className="rounded-full bg-white/10 px-3 py-1.5 text-xs hover:bg-white/15"
              >
                暂停
              </button>
            ) : (
              <button
                type="button"
                onClick={resumeTour}
                className="rounded-full bg-[#d4b06a] px-3 py-1.5 text-xs text-black"
              >
                继续
              </button>
            )}
            <button
              type="button"
              onClick={stopTour}
              className="rounded-full bg-white/10 px-3 py-1.5 text-xs hover:bg-white/15"
            >
              结束
            </button>
          </div>
        </div>

        <div className="h-1 w-full bg-white/10">
          <div
            className="h-full bg-[#d4b06a] transition-[width] duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
