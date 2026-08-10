"use client";

import { useGLTF } from "@react-three/drei";
import { ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { EXHIBITS, resolveExhibit } from "@/data/exhibits";
import { invalidateColliderCache } from "@/lib/cameraCollision";
import { DRACO_DECODER_PATH } from "@/lib/draco";
import { useSceneStore } from "@/store/sceneStore";

function shouldSkipCollision(name: string) {
  const n = name.toLowerCase();
  return (
    n.includes("glass") ||
    n.includes("leaves") ||
    n.includes("dirt") ||
    n.includes("arch_floor") ||
    n.includes("hall_floor") ||
    n.includes("arch_ceiling") ||
    n.includes("hall_ceiling") ||
    n.includes("cove_")
  );
}

function worldCenter(object: THREE.Object3D): [number, number, number] {
  const box = new THREE.Box3().setFromObject(object);
  const center = new THREE.Vector3();
  box.getCenter(center);
  return [center.x, center.y, center.z];
}

export function HallModelPart({
  url,
  castShadow = true,
}: {
  url: string;
  castShadow?: boolean;
}) {
  const { scene } = useGLTF(url, DRACO_DECODER_PATH);
  const highlightedId = useSceneStore((s) => s.highlightedId);
  const selectExhibit = useSceneStore((s) => s.selectExhibit);

  const cloned = useMemo(() => scene.clone(true), [scene]);

  const exhibitMeshes = useMemo(() => {
    const map = new Map<string, THREE.Mesh[]>();
    cloned.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      mesh.castShadow = castShadow;
      mesh.receiveShadow = true;
      mesh.userData.skipCollision = shouldSkipCollision(mesh.name);

      if (mesh.material) {
        const mats = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];
        mats.forEach((mat) => {
          const std = mat as THREE.MeshStandardMaterial;
          if ("envMapIntensity" in std) std.envMapIntensity = 0.85;
          if ("roughness" in std && std.roughness < 0.08) std.roughness = 0.12;
        });
      }

      const info = resolveExhibit(mesh.name);
      if (!info) return;
      mesh.userData.exhibitId = info.id;
      const list = map.get(info.id) ?? [];
      list.push(mesh);
      map.set(info.id, list);
    });
    invalidateColliderCache();
    return map;
  }, [cloned, castShadow]);

  useEffect(() => {
    exhibitMeshes.forEach((meshes, id) => {
      const active = highlightedId === id;
      meshes.forEach((mesh) => {
        const mats = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];
        mats.forEach((mat) => {
          const m = mat as THREE.MeshStandardMaterial;
          if (!m || !("emissive" in m)) return;
          if (!m.userData._baseEmissive) {
            m.userData._baseEmissive = m.emissive.clone();
            m.userData._baseEmissiveIntensity = m.emissiveIntensity ?? 1;
          }
          if (active) {
            m.emissive = new THREE.Color("#c9a45c");
            m.emissiveIntensity = 0.55;
          } else {
            m.emissive = m.userData._baseEmissive;
            m.emissiveIntensity = m.userData._baseEmissiveIntensity;
          }
          m.needsUpdate = true;
        });
      });
    });
  }, [highlightedId, exhibitMeshes]);

  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    let obj: THREE.Object3D | null = event.object;
    while (obj) {
      const taggedId = obj.userData.exhibitId as string | undefined;
      const info =
        (taggedId ? EXHIBITS.find((e) => e.id === taggedId) : null) ??
        resolveExhibit(obj.name);
      if (info) {
        selectExhibit({
          id: info.id,
          name: obj.name,
          title: info.title,
          description: info.description,
          category: info.category,
          videoUrl: info.videoUrl,
          position: worldCenter(obj),
        });
        return;
      }
      obj = obj.parent;
    }
  };

  return (
    <group onPointerDown={onPointerDown}>
      <primitive object={cloned} />
    </group>
  );
}
