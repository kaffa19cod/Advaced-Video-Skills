import { useMemo } from "react";
import * as THREE from "three";
import { glowTexture } from "./materials";
import { seeded } from "./rand";

// Sol bajo detrás del sujeto: disco y halo aditivos, sin niebla
export const SunGlow: React.FC<{
  position: [number, number, number];
  size?: number;
  intensity?: number;
  color?: string;
}> = ({ position, size = 40, intensity = 1, color = "#ffb45c" }) => {
  const texture = glowTexture();
  return (
    <group position={position}>
      <sprite scale={[size, size, 1]}>
        <spriteMaterial
          map={texture}
          color={color}
          transparent
          opacity={0.9 * intensity}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
        />
      </sprite>
      <sprite scale={[size * 0.18, size * 0.18, 1]}>
        <spriteMaterial
          map={texture}
          color="#fff2c8"
          transparent
          opacity={intensity}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
        />
      </sprite>
    </group>
  );
};

// Motas de polvo en la luz: posiciones fijas por semilla, se mueven con el tiempo
export const Motes: React.FC<{
  sec: number;
  count?: number;
  seed?: number;
  center?: [number, number, number];
  spread?: [number, number, number];
  size?: number;
  color?: string;
  rise?: number;
}> = ({
  sec,
  count = 60,
  seed = 7,
  center = [0, 1.5, 0],
  spread = [8, 3, 6],
  size = 0.05,
  color = "#ffd79a",
  rise = 0.08,
}) => {
  const base = useMemo(() => {
    const r = seeded(seed);
    const out: number[][] = [];
    for (let i = 0; i < count; i++) {
      out.push([r() - 0.5, r(), r() - 0.5, r() * Math.PI * 2, 0.5 + r()]);
    }
    return out;
  }, [count, seed]);
  const texture = glowTexture();
  return (
    <group position={center}>
      {base.map((m, i) => {
        const y = ((m[1] + sec * rise * m[4]) % 1) * spread[1];
        const x = m[0] * spread[0] + Math.sin(sec * 0.6 + m[3]) * 0.15;
        const z = m[2] * spread[2];
        const twinkle = 0.55 + 0.45 * Math.sin(sec * 2 * m[4] + m[3]);
        return (
          <sprite key={i} position={[x, y, z]} scale={[size * m[4] * 2, size * m[4] * 2, 1]}>
            <spriteMaterial
              map={texture}
              color={color}
              transparent
              opacity={twinkle}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>
        );
      })}
    </group>
  );
};
