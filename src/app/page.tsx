"use client";

import dynamic from "next/dynamic";
import { ExhibitPanel } from "@/components/UI/ExhibitPanel";
import { HUD } from "@/components/UI/HUD";
import { LoadingScreen } from "@/components/UI/LoadingScreen";
import { MobileRoamPad } from "@/components/UI/MobileRoamPad";
import { TourOverlay } from "@/components/UI/TourOverlay";

const Experience = dynamic(
  () =>
    import("@/components/Experience").then((mod) => mod.Experience),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#0e0f12] text-sm text-white/60">
        初始化 WebGL…
      </div>
    ),
  }
);

export default function HomePage() {
  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#0e0f12]">
      <Experience />
      <LoadingScreen />
      <HUD />
      <TourOverlay />
      <MobileRoamPad />
      <ExhibitPanel />
    </main>
  );
}
