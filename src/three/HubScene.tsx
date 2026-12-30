"use client";

import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import { MathUtils, Vector3, type Group } from "three";
import { WORLDS, type World } from "@/config/worlds";
import { gamesIn } from "@/games/registry";
import { Building, Lights, Mascot, Tree } from "./models";

const RING = 8.2;
export const SLICE = (Math.PI * 2) / WORLDS.length;

export type HubControls = {
  /** Camera angle the view is easing toward */
  angle: number;
  /** World being flown to */
  focus: string | null;
};

type Props = {
  controls: RefObject<HubControls>;
  calm: boolean;
  onChoose: (id: string) => void;
};

const labelPoint = new Vector3();

export default function HubScene({ controls, calm, onChoose }: Props) {
  // Labels are ordinary DOM buttons that each plot moves to follow its building.
  const labels = useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <>
    <Canvas flat shadows="percentage" dpr={[1, 1.5]} camera={{ fov: 42, position: [0, 10, 20] }} gl={{ powerPreference: "high-performance" }}>
      <Lights />
      <CameraRig controls={controls} calm={calm} />
      <Island calm={calm} />
      {WORLDS.map((w, i) => (
        <Plot key={w.id} world={w} angle={i * SLICE} controls={controls} calm={calm} onChoose={onChoose} label={() => labels.current[i]} />
      ))}
    </Canvas>
    <div className="labels">
      {WORLDS.map((w, i) => (
        <button
          key={w.id}
          ref={(el) => {
            labels.current[i] = el;
          }}
          className="world-label"
          onClick={() => onChoose(w.id)}
          aria-label={w.name}
        >
          <span>{w.icon}</span>
          <b>{w.name}</b>
          {!gamesIn(w.id).length && <i>🚧</i>}
        </button>
      ))}
    </div>
    </>
  );
}

const lookTarget = new Vector3();
const camTarget = new Vector3();

function CameraRig({ controls, calm }: { controls: RefObject<HubControls>; calm: boolean }) {
  const current = useRef(controls.current.angle);
  const look = useRef(new Vector3(0, 0.6, 0));
  useFrame(({ camera, size }, dt) => {
    const { angle, focus } = controls.current;
    const k = calm ? 1 : 1 - Math.exp(-dt * 4);
    current.current = MathUtils.lerp(current.current, angle, k);
    const a = current.current;
    // Narrow (portrait) screens need to stand further back.
    const fit = Math.max(1, 1.25 / Math.max(0.45, size.width / size.height));
    const index = WORLDS.findIndex((w) => w.id === focus);
    if (index >= 0) {
      const b = index * SLICE;
      camTarget.set(Math.sin(b) * (RING + 7), 4, Math.cos(b) * (RING + 7));
      lookTarget.set(Math.sin(b) * RING, 1.2, Math.cos(b) * RING);
    } else {
      const r = 19 * Math.min(fit, 1.8);
      camTarget.set(Math.sin(a) * r, 11 * Math.min(fit, 1.8), Math.cos(a) * r);
      lookTarget.set(Math.sin(a) * 2.5, 0.8, Math.cos(a) * 2.5);
    }
    camera.position.lerp(camTarget, k);
    look.current.lerp(lookTarget, k);
    camera.lookAt(look.current);
  });
  return null;
}

function Island({ calm }: { calm: boolean }) {
  const balloons = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (balloons.current && !calm) {
      balloons.current.rotation.y = clock.elapsedTime * 0.06;
      balloons.current.position.y = Math.sin(clock.elapsedTime) * 0.25;
    }
  });
  return (
    <>
      <mesh position={[0, -0.5, 0]} receiveShadow>
        <cylinderGeometry args={[11.5, 10.8, 1, 48]} />
        <meshStandardMaterial color="#a9e59b" />
      </mesh>
      <mesh position={[0, -2, 0]}>
        <cylinderGeometry args={[10.8, 5, 2, 32]} />
        <meshStandardMaterial color="#d6a878" flatShading />
      </mesh>
      {/* ring path */}
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[5, 6.3, 64]} />
        <meshStandardMaterial color="#ffe9b8" />
      </mesh>
      {/* plaza and Kiko */}
      <mesh position={[0, 0.15, 0]} receiveShadow>
        <cylinderGeometry args={[2.4, 2.6, 0.3, 40]} />
        <meshStandardMaterial color="#ffc9dc" />
      </mesh>
      <group position={[0, 0.3, 0]}>
        <FacingCamera>
          <Mascot calm={calm} scale={1.5} />
        </FacingCamera>
      </group>
      {WORLDS.map((w, i) => {
        const a = (i + 0.5) * SLICE;
        return <Tree key={w.id} position={[Math.sin(a) * 9.9, 0, Math.cos(a) * 9.9]} scale={i % 2 ? 0.85 : 1.1} />;
      })}
      {[0, 1, 2, 3].map((i) => (
        <Tree key={i} position={[Math.sin(i * 1.57 + 0.8) * 3.7, 0, Math.cos(i * 1.57 + 0.8) * 3.7]} scale={0.7} />
      ))}
      <group ref={balloons}>
        {["#ff6b8b", "#3aa8e8", "#ffd23f", "#b255e0"].map((c, i) => {
          const a = i * 1.57;
          return (
            <group key={c} position={[Math.sin(a) * 11, 4.5 + (i % 2), Math.cos(a) * 11]}>
              <mesh scale={[1, 1.2, 1]}>
                <sphereGeometry args={[0.45, 16, 16]} />
                <meshStandardMaterial color={c} roughness={0.3} />
              </mesh>
              <mesh position={[0, -0.95, 0]}>
                <cylinderGeometry args={[0.01, 0.01, 0.9, 4]} />
                <meshStandardMaterial color="#8a7ca8" />
              </mesh>
            </group>
          );
        })}
      </group>
    </>
  );
}

function FacingCamera({ children }: { children: React.ReactNode }) {
  const ref = useRef<Group>(null);
  useFrame(({ camera }) => {
    if (ref.current) ref.current.rotation.y = Math.atan2(camera.position.x, camera.position.z);
  });
  return <group ref={ref}>{children}</group>;
}

function Plot({
  world,
  angle,
  controls,
  calm,
  onChoose,
  label,
}: {
  label: () => HTMLButtonElement | null;
  world: World;
  angle: number;
  controls: RefObject<HubControls>;
  calm: boolean;
  onChoose: (id: string) => void;
}) {
  const ref = useRef<Group>(null);

  useFrame(({ camera, clock, size }) => {
    const facing = Math.cos(angle - Math.atan2(camera.position.x, camera.position.z));
    const el = label();
    if (el) {
      labelPoint.set(Math.sin(angle) * RING, 3.6, Math.cos(angle) * RING).project(camera);
      const x = ((labelPoint.x + 1) / 2) * size.width;
      // Keep labels clear of the title bar.
      const y = Math.max(96, ((1 - labelPoint.y) / 2) * size.height);
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      el.style.zIndex = String(Math.round(facing * 100) + 100);
      el.style.visibility = labelPoint.z < 1 ? "visible" : "hidden";
      el.dataset.near = String(facing > 0.75);
    }
    if (ref.current) {
      const picked = controls.current.focus === world.id;
      ref.current.position.y = picked && !calm ? Math.abs(Math.sin(clock.elapsedTime * 8)) * 0.4 : 0;
    }
  });

  useEffect(() => () => void (document.body.style.cursor = ""), []);

  return (
    <group position={[Math.sin(angle) * RING, 0, Math.cos(angle) * RING]} rotation={[0, angle, 0]}>
      <group
        ref={ref}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          if (e.delta < 10) onChoose(world.id); // a drag is for turning, not choosing
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <Building world={world} />
      </group>
    </group>
  );
}
