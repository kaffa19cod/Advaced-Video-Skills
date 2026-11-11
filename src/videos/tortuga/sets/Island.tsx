import { interpolate } from "remotion";
import * as THREE from "three";
import { SunGlow } from "../../../shared/diorama/Atmosphere";
import { dioramaMat, glowTexture } from "../../../shared/diorama/materials";
import { PALETTE } from "../../../shared/diorama/palette";
import { ramp } from "../../../shared/timing";
import { Tortoise } from "../props/Tortoise";
import { cue } from "../timing";
import { SunsetLights } from "./Lights";

const ISLAND_H = 12;

// Chorros de lava del cráter: arcos balísticos con tiempos fijos
const Spurts: React.FC<{ sec: number; strength: number }> = ({ sec, strength }) => {
  const tex = glowTexture();
  if (strength <= 0) {
    return null;
  }
  const items = [];
  for (let i = 0; i < 46; i++) {
    const period = 1.6 + (i % 7) * 0.13;
    const t = (sec + i * 0.37) % period;
    const ang = i * 2.39;
    const v = 2.5 + (i % 5) * 0.6;
    const x = Math.cos(ang) * v * 0.55 * t;
    const z = Math.sin(ang) * v * 0.55 * t;
    const y = ISLAND_H + 0.2 + v * 2.4 * t - 4.9 * t * t;
    if (y < ISLAND_H - 2) {
      continue;
    }
    const fade = 1 - t / period;
    items.push(
      <sprite key={i} position={[x, y, z]} scale={[0.7, 0.7, 1]}>
        <spriteMaterial
          map={tex}
          color={i % 3 === 0 ? "#ffd27a" : "#ff6a1a"}
          transparent
          opacity={fade * strength}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>,
    );
  }
  return <group>{items}</group>;
};

const Island: React.FC<{ position: [number, number, number]; radius: number; height: number; crater?: number }> = ({
  position,
  radius,
  height,
  crater = 0,
}) => {
  const rock = dioramaMat("#2a2826", { rim: 0.5 });
  const shore = dioramaMat("#3a3a30", { rim: 0.3 });
  const lava = dioramaMat("#000000", { rim: 0, emissive: "#ff6a1a", emissiveIntensity: 1.5 });
  return (
    <group position={position}>
      <mesh position={[0, 0.3, 0]} material={shore}>
        <cylinderGeometry args={[radius * 1.08, radius * 1.15, 0.8, 40]} />
      </mesh>
      <mesh position={[0, height / 2, 0]} material={rock}>
        <cylinderGeometry args={[radius * 0.16, radius, height, 40, 1]} />
      </mesh>
      {crater > 0 ? (
        <>
          <mesh position={[0, height + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={lava}>
            <circleGeometry args={[radius * 0.14, 24]} />
          </mesh>
        </>
      ) : null}
    </group>
  );
};

export const IslandSet: React.FC<{ sec: number; shot: string }> = ({ sec, shot }) => {
  const sea = dioramaMat("#123540", { rim: 0, roughness: 0.35 });
  const tex = glowTexture();
  const spurt =
    shot === "crater"
      ? 0.4 + ramp(sec, cue("lava"), 0.4) * 0.6
      : shot === "island"
        ? 0.5
        : 0.25;
  const pulse =
    shot === "volcano"
      ? interpolate(sec - cue("algo"), [0, 0.25, 1.0], [0, 1, 0.25], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  // tortuga a la deriva entre islas: aparece al decir «flotando» y se hunde al decir «muchos»
  const floatIn = ramp(sec, cue("flotando") - 0.4, 0.5);
  const sink = ramp(sec, cue("muchos"), 0.9);
  const drift = sec - cue("flotando");

  return (
    <group>
      <fog attach="fog" args={[PALETTE.fog, 40, 220]} />
      <SunsetLights sun={[-30, 25, -120]} target={[0, 0, 0]} shadowSize={40} />
      <SunGlow position={[-14, 7, -170]} size={110} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={sea}>
        <circleGeometry args={[400, 64]} />
      </mesh>
      {/* reflejo del sol en el agua */}
      <mesh position={[-10, 0.05, -100]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 140]} />
        <meshBasicMaterial
          map={tex}
          color="#ffb45c"
          transparent
          opacity={0.45}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
        />
      </mesh>
      <Island position={[0, 0, 0]} radius={22} height={ISLAND_H} crater={1} />
      <Island position={[52, 0, -24]} radius={13} height={6} />
      <Island position={[-70, 0, -80]} radius={18} height={7} />
      <Spurts sec={sec} strength={spurt} />
      <sprite position={[0, ISLAND_H + 1.5, 0]} scale={[14, 10, 1]}>
        <spriteMaterial
          map={tex}
          color="#ff7a2a"
          transparent
          opacity={0.35 + spurt * 0.4}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
      {pulse > 0 ? (
        <sprite position={[3, 4.2, 16.5]} scale={[5 * pulse + 1, 5 * pulse + 1, 1]}>
          <spriteMaterial
            map={tex}
            color="#ffd27a"
            transparent
            opacity={pulse}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ) : null}
      {shot === "sea" && floatIn > 0 ? (
        <group position={[35 - drift * 1.2, -0.5 - sink * 3 + Math.sin(sec * 2) * 0.12, 18]}>
          <Tortoise rotationY={-Math.PI / 2} scale={1.6 * floatIn} neck={0.4} />
        </group>
      ) : null}
    </group>
  );
};
