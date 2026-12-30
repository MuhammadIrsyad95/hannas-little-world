"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import type { World } from "@/config/worlds";

export function Building({ world }: { world: World }) {
  const { wall, roof, roofShape } = world;
  return (
    <group>
      <RoundedBox args={[2, 1.6, 1.6]} radius={0.18} smoothness={3} position={[0, 0.8, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={wall} roughness={0.7} />
      </RoundedBox>

      {roofShape === "cone" && (
        <mesh position={[0, 2.25, 0]} castShadow>
          <coneGeometry args={[1.35, 1.3, 20]} />
          <meshStandardMaterial color={roof} />
        </mesh>
      )}
      {roofShape === "dome" && (
        <mesh position={[0, 1.55, 0]} castShadow>
          <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={roof} />
        </mesh>
      )}
      {roofShape === "pyramid" && (
        <mesh position={[0, 2.15, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[1.6, 1.15, 4]} />
          <meshStandardMaterial color={roof} flatShading />
        </mesh>
      )}
      {roofShape === "flat" && (
        <RoundedBox args={[2.3, 0.45, 1.9]} radius={0.2} position={[0, 1.8, 0]} castShadow>
          <meshStandardMaterial color={roof} />
        </RoundedBox>
      )}
      <mesh position={[0, roofShape === "cone" ? 3 : roofShape === "flat" ? 2.2 : 2.75, 0]}>
        <sphereGeometry args={[0.17, 12, 12]} />
        <meshStandardMaterial color="#ffd23f" emissive="#8a6a00" />
      </mesh>

      {/* door and windows */}
      <RoundedBox args={[0.55, 0.85, 0.1]} radius={0.05} position={[0, 0.43, 0.8]}>
        <meshStandardMaterial color={roof} />
      </RoundedBox>
      <mesh position={[0.14, 0.45, 0.87]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#fff3b0" />
      </mesh>
      {[-0.62, 0.62].map((x) => (
        <mesh key={x} position={[x, 0.98, 0.81]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.06, 20]} />
          <meshStandardMaterial color="#8fd3ff" emissive="#2a6f9c" emissiveIntensity={0.25} />
        </mesh>
      ))}
    </group>
  );
}

export function Tree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.17, 0.7, 8]} />
        <meshStandardMaterial color="#b07a4f" />
      </mesh>
      <mesh position={[0, 0.95, 0]} castShadow>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshStandardMaterial color="#6fcf6a" flatShading />
      </mesh>
    </group>
  );
}

/** Kiko, the original sprout buddy. */
export function Mascot({ calm, ...props }: { calm: boolean; position?: [number, number, number]; scale?: number }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current || calm) return;
    const t = clock.elapsedTime;
    ref.current.position.y = Math.abs(Math.sin(t * 2)) * 0.18;
    ref.current.rotation.z = Math.sin(t * 1.3) * 0.06;
  });
  return (
    <group {...props}>
      <group ref={ref}>
        <mesh position={[0, 0.75, 0]} scale={[1, 0.95, 0.95]} castShadow>
          <sphereGeometry args={[0.7, 28, 24]} />
          <meshStandardMaterial color="#7fe0c3" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.55, 0.42]} scale={[1, 0.8, 0.55]}>
          <sphereGeometry args={[0.42, 20, 16]} />
          <meshStandardMaterial color="#fff6dc" />
        </mesh>
        {[-0.24, 0.24].map((x) => (
          <group key={x} position={[x, 0.95, 0.6]}>
            <mesh>
              <sphereGeometry args={[0.11, 16, 16]} />
              <meshStandardMaterial color="#35254f" roughness={0.2} />
            </mesh>
            <mesh position={[0.035, 0.04, 0.095]}>
              <sphereGeometry args={[0.03, 8, 8]} />
              <meshBasicMaterial color="#fff" />
            </mesh>
          </group>
        ))}
        {[-0.45, 0.45].map((x) => (
          <mesh key={x} position={[x, 0.75, 0.53]} scale={[1, 0.6, 0.3]}>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial color="#ff9fb4" />
          </mesh>
        ))}
        <mesh position={[0, 0.76, 0.67]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.1, 0.025, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#35254f" />
        </mesh>
        <mesh position={[0, 1.52, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.28, 8]} />
          <meshStandardMaterial color="#3f9d4f" />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.18, 1.68, 0]} rotation={[0, 0, s * 0.5]} scale={[1, 0.45, 0.6]}>
            <sphereGeometry args={[0.2, 14, 10]} />
            <meshStandardMaterial color="#57c25f" />
          </mesh>
        ))}
        {[-0.3, 0.3].map((x) => (
          <mesh key={x} position={[x, 0.1, 0.15]} scale={[1, 0.6, 1.3]} castShadow>
            <sphereGeometry args={[0.18, 12, 10]} />
            <meshStandardMaterial color="#ff9d4d" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function Lights() {
  return (
    <>
      <hemisphereLight args={["#fff4fb", "#9fd6a0", 1.25]} />
      <directionalLight
        position={[8, 14, 8]}
        intensity={1.1}
        color="#fff2d6"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={13}
        shadow-camera-bottom={-13}
        shadow-bias={-0.0005}
      />
    </>
  );
}
