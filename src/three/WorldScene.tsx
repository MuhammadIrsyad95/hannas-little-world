"use client";

import { Canvas } from "@react-three/fiber";
import type { World } from "@/config/worlds";
import { Building, Lights, Mascot, Tree } from "./models";

export default function WorldScene({ world, calm }: { world: World; calm: boolean }) {
  return (
    <Canvas flat shadows="percentage" dpr={[1, 1.5]} camera={{ fov: 36, position: [0, 4.2, 10.5] }} onCreated={({ camera }) => camera.lookAt(0, 0.9, 0)}>
      <Lights />
      <mesh position={[0, -0.3, 0]} receiveShadow>
        <cylinderGeometry args={[4.6, 4.3, 0.6, 40]} />
        <meshStandardMaterial color="#a9e59b" />
      </mesh>
      <group position={[-0.7, 0, -0.5]} rotation={[0, 0.25, 0]}>
        <Building world={world} />
      </group>
      <Mascot calm={calm} position={[1.7, 0, 1]} />
      <Tree position={[-3.2, 0, 0.3]} />
      <Tree position={[2.8, 0, -1.6]} scale={1.2} />
    </Canvas>
  );
}
