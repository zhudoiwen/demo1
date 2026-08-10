import { create } from "zustand";
import { TOUR_PATH } from "@/lib/cameraPaths";

export type CameraMode = "overview" | "productFocus" | "inspection" | "walk";

export type TourState = "idle" | "playing" | "paused";

export interface SelectedExhibit {
  id: string;
  name: string;
  title: string;
  description: string;
  category: string;
  videoUrl?: string;
  position: [number, number, number];
}

/** Normalized mobile/desktop walk pad: -1..1 */
export interface WalkInput {
  moveX: number;
  moveY: number;
  lookX: number;
}

interface SceneState {
  hasEntered: boolean;
  cameraMode: CameraMode;
  tourState: TourState;
  tourIndex: number;
  tourLabel: string;
  tourDescription: string;
  selectedExhibit: SelectedExhibit | null;
  highlightedId: string | null;
  loadingProgress: number;
  fps: number;
  walkInput: WalkInput;
  setHasEntered: (v: boolean) => void;
  setCameraMode: (mode: CameraMode) => void;
  setTourState: (state: TourState) => void;
  setTourIndex: (index: number) => void;
  startTour: () => void;
  pauseTour: () => void;
  resumeTour: () => void;
  stopTour: () => void;
  selectExhibit: (exhibit: SelectedExhibit | null) => void;
  setHighlightedId: (id: string | null) => void;
  setLoadingProgress: (v: number) => void;
  setFps: (v: number) => void;
  setWalkInput: (partial: Partial<WalkInput>) => void;
  resetWalkInput: () => void;
  resetSelection: () => void;
}

const ZERO_WALK: WalkInput = { moveX: 0, moveY: 0, lookX: 0 };

function tourMeta(index: number) {
  const pose = TOUR_PATH[index % TOUR_PATH.length];
  return {
    tourIndex: index % TOUR_PATH.length,
    tourLabel: pose.label,
    tourDescription: pose.description ?? "",
  };
}

export const useSceneStore = create<SceneState>((set) => ({
  hasEntered: false,
  cameraMode: "overview",
  tourState: "idle",
  tourIndex: 0,
  tourLabel: "",
  tourDescription: "",
  selectedExhibit: null,
  highlightedId: null,
  loadingProgress: 0,
  fps: 0,
  walkInput: ZERO_WALK,
  setHasEntered: (hasEntered) => set({ hasEntered }),
  setCameraMode: (cameraMode) =>
    set({
      cameraMode,
      walkInput: ZERO_WALK,
      ...(cameraMode === "walk"
        ? { tourState: "idle" as const, tourLabel: "", tourDescription: "" }
        : {}),
    }),
  setTourState: (tourState) => set({ tourState }),
  setTourIndex: (index) => set(tourMeta(index)),
  startTour: () =>
    set({
      hasEntered: true,
      cameraMode: "overview",
      selectedExhibit: null,
      highlightedId: null,
      walkInput: ZERO_WALK,
      tourState: "playing",
      ...tourMeta(0),
    }),
  pauseTour: () => set({ tourState: "paused" }),
  resumeTour: () => set({ tourState: "playing" }),
  stopTour: () =>
    set({
      tourState: "idle",
      tourIndex: 0,
      tourLabel: "",
      tourDescription: "",
      cameraMode: "overview",
    }),
  selectExhibit: (selectedExhibit) =>
    set({
      selectedExhibit,
      highlightedId: selectedExhibit?.id ?? null,
      cameraMode: selectedExhibit ? "productFocus" : "overview",
      tourState: "idle",
      tourLabel: "",
      tourDescription: "",
      walkInput: ZERO_WALK,
    }),
  setHighlightedId: (highlightedId) => set({ highlightedId }),
  setLoadingProgress: (loadingProgress) => set({ loadingProgress }),
  setFps: (fps) => set({ fps }),
  setWalkInput: (partial) =>
    set((state) => ({ walkInput: { ...state.walkInput, ...partial } })),
  resetWalkInput: () => set({ walkInput: ZERO_WALK }),
  resetSelection: () =>
    set({
      selectedExhibit: null,
      highlightedId: null,
      cameraMode: "overview",
      walkInput: ZERO_WALK,
    }),
}));
