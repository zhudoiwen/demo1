"use client";

import { ContactShadows, SoftShadows } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * Web-side lighting without CDN HDRI fetches.
 * Uses Three.js RoomEnvironment (PMREM) for PBR reflections offline.
 */
export function Lighting() {
  const { gl, scene } = useThree();

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.05;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    scene.background = new THREE.Color("#0e0f12");

    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const room = new RoomEnvironment();
    const envMap = pmrem.fromScene(room as unknown as THREE.Scene, 0.04).texture;
    scene.environment = envMap;
    scene.environmentIntensity = 0.55;

    return () => {
      scene.environment = null;
      envMap.dispose();
      pmrem.dispose();
      room.dispose();
    };
  }, [gl, scene]);

  return (
    <>
      <SoftShadows size={12} samples={8} focus={0.65} />

      <ambientLight intensity={0.28} color="#f2f0ea" />
      <hemisphereLight intensity={0.35} color="#f7f3ea" groundColor="#2a241c" />

      <directionalLight
        castShadow
        position={[2.5, 6.5, 4]}
        intensity={1.15}
        color="#fff6e8"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={30}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0002}
      />

      <spotLight
        position={[0, 4.2, -2.8]}
        angle={0.55}
        penumbra={0.45}
        intensity={55}
        color="#fff4e6"
      />
      <spotLight
        position={[-4.5, 4.1, -2.5]}
        angle={0.5}
        penumbra={0.5}
        intensity={28}
        color="#fff1da"
      />
      <spotLight
        position={[4.5, 4.1, -2.5]}
        angle={0.5}
        penumbra={0.5}
        intensity={28}
        color="#fff1da"
      />

      <spotLight
        position={[0, 3.2, -4.6]}
        angle={0.85}
        penumbra={0.6}
        intensity={32}
        color="#fffaf0"
      />

      <ContactShadows
        position={[0, 0.01, 0]}
        opacity={0.45}
        scale={28}
        blur={2.4}
        far={12}
        resolution={1024}
        color="#1a1510"
      />
    </>
  );
}
