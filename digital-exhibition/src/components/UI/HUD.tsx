"use client";

import { useSceneStore, CameraMode } from "@/store/sceneStore";

const MODES: { id: CameraMode; label: string; mobileLabel: string }[] = [
  { id: "overview", label: "Overview", mobileLabel: "总览" },
  { id: "productFocus", label: "Focus", mobileLabel: "聚焦" },
  { id: "inspection", label: "Inspect", mobileLabel: "细看" },
  { id: "walk", label: "漫游", mobileLabel: "漫游" },
];

export function HUD() {
  const hasEntered = useSceneStore((s) => s.hasEntered);
  const setHasEntered = useSceneStore((s) => s.setHasEntered);
  const cameraMode = useSceneStore((s) => s.cameraMode);
  const setCameraMode = useSceneStore((s) => s.setCameraMode);
  const tourState = useSceneStore((s) => s.tourState);
  const startTour = useSceneStore((s) => s.startTour);
  const stopTour = useSceneStore((s) => s.stopTour);
  const resetSelection = useSceneStore((s) => s.resetSelection);
  const fps = useSceneStore((s) => s.fps);

  if (!hasEntered) {
    return (
      <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/35 backdrop-blur-[2px]">
        <div className="mx-6 max-w-lg text-center text-white">
          <p className="text-xs uppercase tracking-[0.35em] text-[#d4b06a]">
            Digital Exhibition
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
            高写实数字展厅
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/75">
            支持自动导览、自由旋转、屏幕漫游 / WASD，以及展品点击介绍。
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setHasEntered(true);
                setCameraMode("overview");
              }}
              className="rounded-full bg-[#d4b06a] px-8 py-3 text-sm font-medium text-black transition hover:bg-[#e0c285]"
            >
              点击进入展厅
            </button>
            <button
              type="button"
              onClick={() => startTour()}
              className="rounded-full border border-white/25 bg-white/10 px-8 py-3 text-sm font-medium text-white backdrop-blur transition hover:bg-white/15"
            >
              开始自动导览
            </button>
          </div>
        </div>
      </div>
    );
  }

  const touring = tourState === "playing" || tourState === "paused";

  return (
    <>
      <header className="absolute left-4 top-4 z-20 max-w-[220px] text-white md:left-6 md:top-6 md:max-w-sm">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#d4b06a]">
          Enterprise WebGL Demo
        </p>
        <h1 className="mt-1 text-xl font-medium tracking-tight md:text-2xl">
          数字展厅
        </h1>
        <p className="mt-2 hidden text-xs text-white/60 md:block">
          拖拽旋转 · 自动导览 · 点击展品 · WASD / 屏幕漫游
        </p>
      </header>

      <div className="absolute left-4 top-24 z-20 hidden flex-col gap-2 md:left-6 md:top-28 md:flex">
        {MODES.map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => {
              stopTour();
              if (mode.id === "overview") resetSelection();
              setCameraMode(mode.id);
            }}
            className={`rounded-full px-4 py-2 text-left text-xs tracking-wide transition ${
              cameraMode === mode.id && !touring
                ? "bg-[#d4b06a] text-black"
                : "bg-black/45 text-white/85 backdrop-blur hover:bg-black/60"
            }`}
          >
            {mode.label}
          </button>
        ))}

        <button
          type="button"
          onClick={() => {
            if (touring) stopTour();
            else startTour();
          }}
          className={`rounded-full px-4 py-2 text-left text-xs tracking-wide transition ${
            touring
              ? "bg-white text-black"
              : "bg-black/45 text-white/85 backdrop-blur hover:bg-black/60"
          }`}
        >
          {touring ? "停止导览" : "自动导览"}
        </button>
      </div>

      <div className="absolute left-4 top-20 z-20 flex max-w-[70vw] flex-wrap gap-1.5 md:hidden">
        {MODES.filter((m) => m.id !== "walk").map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => {
              stopTour();
              if (mode.id === "overview") resetSelection();
              setCameraMode(mode.id);
            }}
            className={`rounded-full px-3 py-1.5 text-[11px] ${
              cameraMode === mode.id && !touring
                ? "bg-[#d4b06a] text-black"
                : "bg-black/45 text-white/85 backdrop-blur"
            }`}
          >
            {mode.mobileLabel}
          </button>
        ))}
      </div>

      <div className="absolute bottom-6 left-6 z-20 hidden rounded-full bg-black/45 px-3 py-1.5 text-[11px] text-white/70 backdrop-blur md:block">
        {fps > 0 ? `${fps} FPS` : "Measuring…"}
        {cameraMode === "walk" ? " · 点击画面锁定鼠标 · Q/E 转向" : ""}
        {touring ? " · 导览进行中" : ""}
      </div>
    </>
  );
}
