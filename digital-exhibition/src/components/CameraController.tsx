"use client";

import { CameraControls, PointerLockControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import CameraControlsImpl from "camera-controls";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  ENTRANCE_POSE,
  OVERVIEW_POSE,
  TOUR_PATH,
  focusPoseFromPoint,
  inspectionPoseFromPoint,
} from "@/lib/cameraPaths";
import {
  ROOM_BOUNDS,
  clampInsideRoom,
  collideWalkMove,
  getRoomBox3,
  resolveOccludedCamera,
} from "@/lib/cameraCollision";
import { EXHIBITS } from "@/data/exhibits";
import { useSceneStore } from "@/store/sceneStore";

const MOVE_SPEED = 3.4;
const LOOK_SPEED = 1.75;
const TOUR_MOVE_TIME = 2.4;

function isTouchDevice() {
  if (typeof window === "undefined") return false;
  return (
    "ontouchstart" in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia("(pointer: coarse)").matches
  );
}

export function CameraController() {
  const controlsRef = useRef<CameraControls>(null);
  const keys = useRef<Record<string, boolean>>({});
  const dwellLeft = useRef(0);
  const moveLeft = useRef(0);
  const lookTarget = useRef(new THREE.Vector3(0, 1.35, -2.5));
  const touch = useMemo(() => isTouchDevice(), []);

  const { camera, scene } = useThree();
  const hasEntered = useSceneStore((s) => s.hasEntered);
  const cameraMode = useSceneStore((s) => s.cameraMode);
  const tourState = useSceneStore((s) => s.tourState);
  const tourIndex = useSceneStore((s) => s.tourIndex);
  const setTourIndex = useSceneStore((s) => s.setTourIndex);
  const stopTour = useSceneStore((s) => s.stopTour);
  const selectedExhibit = useSceneStore((s) => s.selectedExhibit);
  const walkInput = useSceneStore((s) => s.walkInput);

  const touring = tourState === "playing" || tourState === "paused";

  const flyTo = (
    position: [number, number, number] | THREE.Vector3,
    target: [number, number, number] | THREE.Vector3,
    enableTransition = true
  ) => {
    const controls = controlsRef.current;
    if (!controls) return false;
    const pos = clampInsideRoom(
      position instanceof THREE.Vector3
        ? position.clone()
        : new THREE.Vector3(...position),
      0.15
    );
    const tgt =
      target instanceof THREE.Vector3
        ? target.clone()
        : new THREE.Vector3(...target);
    const cleared = resolveOccludedCamera(scene, pos, tgt, 1.0);
    lookTarget.current.copy(tgt);

    // Ensure controls can animate this frame
    controls.enabled = true;
    void controls.setLookAt(
      cleared.x,
      cleared.y,
      cleared.z,
      tgt.x,
      tgt.y,
      tgt.z,
      enableTransition
    );
    return true;
  };

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.setBoundary(getRoomBox3());
    controls.boundaryEnclosesCamera = true;
  }, []);

  useEffect(() => {
    camera.near = 0.15;
    camera.updateProjectionMatrix();
  }, [camera]);

  // Lock / unlock user input while touring (but keep controls.enabled for update())
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const ACTION = CameraControlsImpl.ACTION;

    if (touring) {
      controls.mouseButtons.left = ACTION.NONE;
      controls.mouseButtons.right = ACTION.NONE;
      controls.mouseButtons.middle = ACTION.NONE;
      controls.mouseButtons.wheel = ACTION.NONE;
      controls.touches.one = ACTION.NONE;
      controls.touches.two = ACTION.NONE;
      controls.touches.three = ACTION.NONE;
    } else {
      controls.mouseButtons.left = ACTION.ROTATE;
      controls.mouseButtons.right = ACTION.TRUCK;
      controls.mouseButtons.middle = ACTION.DOLLY;
      controls.mouseButtons.wheel = ACTION.DOLLY;
      controls.touches.one = ACTION.TOUCH_ROTATE;
      controls.touches.two = ACTION.TOUCH_DOLLY_TRUCK;
      controls.touches.three = ACTION.TOUCH_TRUCK;
    }
  }, [touring]);

  // Enter hall / idle overview (skip while touring)
  useEffect(() => {
    if (touring) return;
    if (!controlsRef.current) return;

    if (!hasEntered) {
      flyTo(ENTRANCE_POSE.position, ENTRANCE_POSE.target, false);
      return;
    }

    if (cameraMode === "overview" && !selectedExhibit) {
      flyTo(OVERVIEW_POSE.position, OVERVIEW_POSE.target, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasEntered, cameraMode, selectedExhibit, touring, scene]);

  // Product focus / inspection
  useEffect(() => {
    if (touring) return;
    if (!hasEntered || cameraMode === "walk" || !selectedExhibit) return;

    const meta = EXHIBITS.find((e) => e.id === selectedExhibit.id);
    const pose =
      cameraMode === "inspection"
        ? inspectionPoseFromPoint(selectedExhibit.position)
        : focusPoseFromPoint(
            selectedExhibit.position,
            meta?.focusDistance ?? 3.2,
            selectedExhibit.position[1] + 0.35
          );
    flyTo(pose.position, pose.target, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraMode, selectedExhibit, hasEntered, touring, scene]);

  // Auto-tour: fly to waypoint when index / play state changes
  useEffect(() => {
    if (!touring || cameraMode === "walk") return;

    const pose = TOUR_PATH[tourIndex % TOUR_PATH.length];
    moveLeft.current = TOUR_MOVE_TIME;
    dwellLeft.current = pose.dwell ?? 4.5;
    flyTo(pose.position, pose.target, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tourState, tourIndex, cameraMode, scene]);

  useEffect(() => {
    if (!hasEntered || cameraMode !== "walk") return;
    const start = clampInsideRoom(
      new THREE.Vector3(0, ROOM_BOUNDS.eyeY, 1.2),
      0.2
    );
    camera.position.copy(start);
    camera.rotation.order = "YXZ";
    camera.rotation.set(0, 0, 0);
  }, [cameraMode, hasEntered, camera]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
    };
    const up = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!hasEntered) return;

    // Keep CameraControls updating during tour (drei skips update when enabled=false)
    if (touring && controls && cameraMode !== "walk") {
      controls.enabled = true;
      controls.update(delta);

      if (tourState === "playing") {
        if (moveLeft.current > 0) {
          moveLeft.current -= delta;
        } else {
          dwellLeft.current -= delta;
          if (dwellLeft.current <= 0) {
            const next = tourIndex + 1;
            if (next >= TOUR_PATH.length) {
              stopTour();
              flyTo(OVERVIEW_POSE.position, OVERVIEW_POSE.target, true);
            } else {
              setTourIndex(next);
            }
          }
        }
      }
      return;
    }

    if (cameraMode !== "walk") {
      if (controls) {
        const enclosed = clampInsideRoom(camera.position.clone(), 0.2);
        if (enclosed.distanceToSquared(camera.position) > 1e-6) {
          camera.position.copy(enclosed);
          controls.setPosition(enclosed.x, enclosed.y, enclosed.z, false);
        }
      }
      return;
    }

    // ---- Walk mode ----
    let lookX = walkInput.lookX;
    if (keys.current.KeyQ) lookX -= 1;
    if (keys.current.KeyE) lookX += 1;
    if (Math.abs(lookX) > 0) {
      camera.rotation.order = "YXZ";
      camera.rotation.y -=
        THREE.MathUtils.clamp(lookX, -1, 1) * LOOK_SPEED * delta;
    }

    const wish = new THREE.Vector3();
    const front = new THREE.Vector3();
    camera.getWorldDirection(front);
    front.y = 0;
    if (front.lengthSq() < 1e-6) front.set(0, 0, -1);
    else front.normalize();
    const right = new THREE.Vector3()
      .crossVectors(front, new THREE.Vector3(0, 1, 0))
      .normalize();

    let moveX = walkInput.moveX;
    let moveY = walkInput.moveY;
    if (keys.current.KeyW || keys.current.ArrowUp) moveY += 1;
    if (keys.current.KeyS || keys.current.ArrowDown) moveY -= 1;
    if (keys.current.KeyA || keys.current.ArrowLeft) moveX -= 1;
    if (keys.current.KeyD || keys.current.ArrowRight) moveX += 1;
    moveX = THREE.MathUtils.clamp(moveX, -1, 1);
    moveY = THREE.MathUtils.clamp(moveY, -1, 1);

    if (moveY !== 0 || moveX !== 0) {
      wish.addScaledVector(front, moveY);
      wish.addScaledVector(right, moveX);
      if (wish.lengthSq() > 0) {
        wish.normalize().multiplyScalar(MOVE_SPEED * Math.min(delta, 0.05));
        camera.position.copy(collideWalkMove(scene, camera.position, wish));
      }
    } else {
      camera.position.y = ROOM_BOUNDS.eyeY;
      clampInsideRoom(camera.position, 0.2);
    }
  });

  // IMPORTANT: keep enabled=true during tour so controls.update() runs
  const controlsEnabled = hasEntered && cameraMode !== "walk";

  return (
    <>
      <CameraControls
        ref={controlsRef}
        makeDefault={cameraMode !== "walk"}
        enabled={controlsEnabled}
        dollySpeed={0.65}
        smoothTime={0.85}
        draggingSmoothTime={0.22}
        maxDistance={14}
        minDistance={1.8}
        maxPolarAngle={Math.PI * 0.48}
        minPolarAngle={0.2}
      />
      {hasEntered && cameraMode === "walk" && !touch && <PointerLockControls />}
    </>
  );
}
