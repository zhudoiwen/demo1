"use client";

import { useCallback, useEffect, useRef } from "react";
import { useSceneStore } from "@/store/sceneStore";

type Dir = "forward" | "back" | "left" | "right";

function HoldButton({
  label,
  ariaLabel,
  className,
  onPress,
  onRelease,
}: {
  label: string;
  ariaLabel: string;
  className?: string;
  onPress: () => void;
  onRelease: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      className={`select-none touch-none rounded-2xl bg-black/55 text-white shadow-lg backdrop-blur-md active:bg-[#d4b06a] active:text-black ${className ?? ""}`}
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        onPress();
      }}
      onPointerUp={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onRelease();
      }}
      onPointerCancel={(e) => {
        e.preventDefault();
        onRelease();
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {label}
    </button>
  );
}

/**
 * Mobile-first on-screen roam controls:
 * - Left D-pad: move
 * - Right buttons: look / auto-tour shortcut
 */
export function MobileRoamPad() {
  const hasEntered = useSceneStore((s) => s.hasEntered);
  const cameraMode = useSceneStore((s) => s.cameraMode);
  const setCameraMode = useSceneStore((s) => s.setCameraMode);
  const tourState = useSceneStore((s) => s.tourState);
  const startTour = useSceneStore((s) => s.startTour);
  const stopTour = useSceneStore((s) => s.stopTour);
  const resetSelection = useSceneStore((s) => s.resetSelection);
  const setWalkInput = useSceneStore((s) => s.setWalkInput);
  const resetWalkInput = useSceneStore((s) => s.resetWalkInput);
  const held = useRef<Set<Dir>>(new Set());
  const lookHeld = useRef<-1 | 0 | 1>(0);

  const syncMove = useCallback(() => {
    const h = held.current;
    let moveX = 0;
    let moveY = 0;
    if (h.has("forward")) moveY += 1;
    if (h.has("back")) moveY -= 1;
    if (h.has("left")) moveX -= 1;
    if (h.has("right")) moveX += 1;
    setWalkInput({ moveX, moveY, lookX: lookHeld.current });
  }, [setWalkInput]);

  const press = (dir: Dir) => {
    held.current.add(dir);
    syncMove();
  };

  const release = (dir: Dir) => {
    held.current.delete(dir);
    syncMove();
  };

  const pressLook = (dir: -1 | 1) => {
    lookHeld.current = dir;
    syncMove();
  };

  const releaseLook = () => {
    lookHeld.current = 0;
    syncMove();
  };

  useEffect(() => {
    return () => resetWalkInput();
  }, [resetWalkInput]);

  useEffect(() => {
    if (cameraMode !== "walk") {
      held.current.clear();
      lookHeld.current = 0;
      resetWalkInput();
    }
  }, [cameraMode, resetWalkInput]);

  if (!hasEntered) return null;

  const inWalk = cameraMode === "walk";

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 md:hidden">
      {/* Always-visible mobile roam entry */}
      <div className="pointer-events-auto absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 flex -translate-x-1/2 gap-2">
        <button
          type="button"
          onClick={() => {
            stopTour();
            resetSelection();
            setCameraMode(inWalk ? "overview" : "walk");
          }}
          className={`rounded-full px-5 py-3 text-sm font-medium shadow-xl backdrop-blur-md ${
            inWalk
              ? "bg-[#d4b06a] text-black"
              : "bg-black/55 text-white"
          }`}
        >
          {inWalk ? "退出漫游" : "开始漫游"}
        </button>
        <button
          type="button"
          onClick={() => {
            if (tourState === "playing" || tourState === "paused") stopTour();
            else startTour();
          }}
          className={`rounded-full px-4 py-3 text-sm shadow-xl backdrop-blur-md ${
            tourState === "playing" || tourState === "paused"
              ? "bg-white text-black"
              : "bg-black/55 text-white"
          }`}
        >
          {tourState === "playing" || tourState === "paused"
            ? "停导览"
            : "自动导览"}
        </button>
      </div>

      {inWalk && (
        <>
          {/* Move pad */}
          <div className="pointer-events-auto absolute bottom-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.5rem))] left-4 grid w-[148px] grid-cols-3 grid-rows-3 gap-1.5">
            <div />
            <HoldButton
              label="▲"
              ariaLabel="前进"
              className="flex h-12 items-center justify-center text-lg"
              onPress={() => press("forward")}
              onRelease={() => release("forward")}
            />
            <div />
            <HoldButton
              label="◀"
              ariaLabel="左移"
              className="flex h-12 items-center justify-center text-lg"
              onPress={() => press("left")}
              onRelease={() => release("left")}
            />
            <HoldButton
              label="▼"
              ariaLabel="后退"
              className="flex h-12 items-center justify-center text-lg"
              onPress={() => press("back")}
              onRelease={() => release("back")}
            />
            <HoldButton
              label="▶"
              ariaLabel="右移"
              className="flex h-12 items-center justify-center text-lg"
              onPress={() => press("right")}
              onRelease={() => release("right")}
            />
          </div>

          {/* Look pad */}
          <div className="pointer-events-auto absolute bottom-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.5rem))] right-4 flex flex-col items-end gap-2">
            <p className="mb-1 text-[10px] tracking-wide text-white/55">转向</p>
            <div className="flex gap-2">
              <HoldButton
                label="↺"
                ariaLabel="左转"
                className="flex h-14 w-14 items-center justify-center text-xl"
                onPress={() => pressLook(-1)}
                onRelease={releaseLook}
              />
              <HoldButton
                label="↻"
                ariaLabel="右转"
                className="flex h-14 w-14 items-center justify-center text-xl"
                onPress={() => pressLook(1)}
                onRelease={releaseLook}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
