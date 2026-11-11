import { useMemo } from "react";
import { dioramaMat } from "../../../shared/diorama/materials";
import { seeded } from "../../../shared/diorama/rand";

// Nopal de Galápagos: tronco y pencas ovaladas
export const Cactus: React.FC<{
  position: [number, number, number];
  scale?: number;
  seed?: number;
  sway?: number;
}> = ({ position, scale = 1, seed = 1, sway = 0 }) => {
  const pads = useMemo(() => {
    const r = seeded(seed);
    const out: { p: [number, number, number]; rot: [number, number, number]; s: number }[] = [];
    const n = 5 + Math.floor(r() * 4);
    for (let i = 0; i < n; i++) {
      const level = i < 2 ? 0 : i < 5 ? 1 : 2;
      out.push({
        p: [(r() - 0.5) * (0.5 + level * 0.3), 1.0 + level * 0.45 + r() * 0.2, (r() - 0.5) * 0.4],
        rot: [(r() - 0.5) * 0.5, r() * Math.PI, (r() - 0.5) * 1.1],
        s: 0.28 + r() * 0.1,
      });
    }
    return out;
  }, [seed]);
  const trunk = dioramaMat("#5a4636", { rim: 0.8 });
  const pad = dioramaMat("#3f6a4a", { rim: 1.1 });
  return (
    <group position={position} scale={scale} rotation={[0, 0, sway]}>
      <mesh position={[0, 0.5, 0]} material={trunk} castShadow>
        <cylinderGeometry args={[0.09, 0.14, 1.0, 10]} />
      </mesh>
      {pads.map((p, i) => (
        <mesh key={i} position={p.p} rotation={p.rot} scale={[p.s, p.s * 1.3, p.s * 0.28]} material={pad} castShadow>
          <sphereGeometry args={[1, 16, 12]} />
        </mesh>
      ))}
    </group>
  );
};

// Piedras redondeadas de lava
export const Rocks: React.FC<{
  seed: number;
  count: number;
  area: [number, number, number, number];
  size?: [number, number];
  color?: string;
}> = ({ seed, count, area, size = [0.15, 0.6], color = "#2c2a29" }) => {
  const rocks = useMemo(() => {
    const r = seeded(seed);
    const out: { p: [number, number, number]; s: [number, number, number]; rot: number }[] = [];
    for (let i = 0; i < count; i++) {
      const s = size[0] + r() * (size[1] - size[0]);
      out.push({
        p: [area[0] + r() * (area[1] - area[0]), s * 0.25, area[2] + r() * (area[3] - area[2])],
        s: [s * (0.8 + r() * 0.6), s * (0.5 + r() * 0.4), s * (0.8 + r() * 0.5)],
        rot: r() * Math.PI,
      });
    }
    return out;
  }, [seed, count, area, size]);
  const mat = dioramaMat(color, { rim: 0.9 });
  return (
    <group>
      {rocks.map((k, i) => (
        <mesh key={i} position={k.p} scale={k.s} rotation={[0, k.rot, 0]} material={mat} castShadow>
          <icosahedronGeometry args={[1, 1]} />
        </mesh>
      ))}
    </group>
  );
};

// Arbusto: racimo de esferas que puede agitarse
export const Bush: React.FC<{
  position: [number, number, number];
  scale?: number;
  seed?: number;
  shake?: number;
  sec?: number;
}> = ({ position, scale = 1, seed = 3, shake = 0, sec = 0 }) => {
  const blobs = useMemo(() => {
    const r = seeded(seed);
    const out: { p: [number, number, number]; s: number }[] = [];
    for (let i = 0; i < 9; i++) {
      out.push({ p: [(r() - 0.5) * 1.4, 0.3 + r() * 0.8, (r() - 0.5) * 1.0], s: 0.3 + r() * 0.3 });
    }
    return out;
  }, [seed]);
  const mat = dioramaMat("#2f4c38", { rim: 1.0 });
  const mat2 = dioramaMat("#3b5d40", { rim: 1.0 });
  const wobble = Math.sin(sec * 22) * 0.12 * shake;
  return (
    <group position={position} scale={scale} rotation={[wobble * 0.5, 0, wobble]}>
      {blobs.map((b, i) => (
        <mesh key={i} position={b.p} scale={b.s} material={i % 2 ? mat : mat2} castShadow>
          <icosahedronGeometry args={[1, 1]} />
        </mesh>
      ))}
    </group>
  );
};

// Montaña o volcán lejano, en silueta (la niebla lo enfría)
export const Peak: React.FC<{
  position: [number, number, number];
  radius: number;
  height: number;
  top?: number;
  color?: string;
}> = ({ position, radius, height, top = 0.12, color = "#1f2a2a" }) => {
  const mat = dioramaMat(color, { rim: 0 });
  return (
    <mesh position={[position[0], position[1] + height / 2, position[2]]} material={mat}>
      <cylinderGeometry args={[radius * top, radius, height, 28, 1]} />
    </mesh>
  );
};
