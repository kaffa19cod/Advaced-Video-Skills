import { useLayoutEffect, useMemo, useRef } from "react";
import {
  Color,
  InstancedMesh,
  LatheGeometry,
  Object3D,
  Vector2,
} from "three";
import { C } from "../../shared/diorama/palette";
import { clamp01, rng } from "../../shared/diorama/math";
import type { V3 } from "../../shared/diorama/math";

// ---------- Huevo ----------

const profile = (t: number): { r: number; y: number } => {
  const a = Math.PI * t;
  return { r: 0.5 * Math.sin(a) * (1 + 0.18 * Math.cos(a)), y: -0.66 * Math.cos(a) };
};

// Punto sobre la cáscara: t de 0 (base) a 1 (punta), phi alrededor
export const eggPoint = (t: number, phi: number, grow = 1): V3 => {
  const { r, y } = profile(t);
  return [Math.sin(phi) * r * grow, y * grow, Math.cos(phi) * r * grow];
};

const lathe = (from: number, to: number, steps: number, grow: number, radial: number) => {
  const points: Vector2[] = [];
  for (let i = 0; i <= steps; i++) {
    const { r, y } = profile(from + ((to - from) * i) / steps);
    points.push(new Vector2(Math.max(0.0001, r * grow), y * grow));
  }
  return new LatheGeometry(points, radial);
};

const EGG_GEOMETRY = lathe(0, 1, 30, 1, 36);
export const EGG_LOW = lathe(0, 1, 6, 1, 8);
const BANDS = 16;
const COAT_BANDS = new Array(BANDS)
  .fill(0)
  .map((_, i) => lathe(i / BANDS, (i + 1) / BANDS, 3, 1.045, 36));

const poreRandom = rng(21);
const PORES = new Array(150).fill(0).map(() => ({
  t: 0.1 + poreRandom() * 0.8,
  phi: poreRandom() * Math.PI * 2,
  s: 0.7 + poreRandom() * 0.7,
}));

const SHELL = new Color("#f3e3c8");
const ICE = new Color("#a9dfe6");
const scratch = new Color();

type EggProps = {
  position?: V3;
  rotation?: V3;
  scale?: number;
  // Cutícula: opacidad general y hasta qué altura (0 base, 1 punta) cubre
  coat?: number;
  coatTop?: number;
  coatBottom?: number;
  coatColor?: string;
  coatGlow?: number;
  pores?: number;
  poreColor?: string;
  cold?: number;
  glow?: number;
  glowColor?: string;
  opacity?: number;
  shell?: string;
};

export const Egg: React.FC<EggProps> = ({
  position,
  rotation,
  scale = 1,
  coat = 0,
  coatTop = 1,
  coatBottom = 0,
  coatColor = C.key,
  coatGlow = 0,
  pores = 0,
  poreColor = "#3b2616",
  cold = 0,
  glow = 0,
  glowColor = C.warm,
  opacity = 1,
  shell,
}) => {
  const base = shell ? scratch.set(shell) : scratch.copy(SHELL);
  const color = `#${base.lerp(ICE, clamp01(cold) * 0.85).getHexString()}`;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={EGG_GEOMETRY}>
        <meshStandardMaterial
          color={color}
          roughness={0.62}
          emissive={cold > 0 && glow === 0 ? C.cold : glowColor}
          emissiveIntensity={glow > 0 ? glow : cold * 0.16}
          transparent={opacity < 1}
          opacity={opacity}
        />
      </mesh>
      {pores > 0
        ? PORES.map((pore, i) => {
            const p = eggPoint(pore.t, pore.phi, 1.002);
            const s = 0.014 * pore.s * clamp01(pores * 1.6 - (i / PORES.length) * 0.6);
            return s > 0 ? (
              <mesh key={i} position={p} scale={s}>
                <sphereGeometry args={[1, 8, 6]} />
                <meshBasicMaterial color={poreColor} />
              </mesh>
            ) : null;
          })
        : null}
      {coat > 0
        ? COAT_BANDS.map((geometry, i) => {
            const center = (i + 0.5) / BANDS;
            const visible =
              clamp01((coatTop - center) * BANDS + 0.5) *
              clamp01((center - coatBottom) * BANDS + 0.5);
            return visible > 0 ? (
              <mesh key={i} geometry={geometry}>
                <meshStandardMaterial
                  color={coatColor}
                  emissive={coatColor}
                  emissiveIntensity={0.25 + coatGlow}
                  roughness={0.15}
                  transparent
                  opacity={coat * visible}
                  depthWrite={false}
                />
              </mesh>
            ) : null;
          })
        : null}
    </group>
  );
};

// ---------- Cartón de huevos ----------

export const Carton: React.FC<{
  position?: V3;
  rotation?: V3;
  scale?: number;
  // Cuántos huevos lleva (hasta 12)
  eggs?: number;
  cold?: number;
  lid?: boolean;
  glow?: number;
}> = ({ position, rotation, scale = 1, eggs = 12, cold = 0, lid = false, glow = 0 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh position={[0, 0.07, 0]}>
      <boxGeometry args={[1.02, 0.14, 0.38]} />
      <meshStandardMaterial color="#8c7558" roughness={1} emissive={C.danger} emissiveIntensity={glow} />
    </mesh>
    {lid ? (
      <mesh position={[0, 0.21, 0]}>
        <boxGeometry args={[1.02, 0.14, 0.38]} />
        <meshStandardMaterial color="#9a8262" roughness={1} emissive={C.danger} emissiveIntensity={glow} />
      </mesh>
    ) : (
      new Array(12).fill(0).map((_, i) =>
        i < eggs ? (
          <Egg
            key={i}
            position={[-0.42 + (i % 6) * 0.168, 0.2, i < 6 ? -0.09 : 0.09]}
            scale={0.15}
            cold={cold}
          />
        ) : null,
      )
    )}
  </group>
);

// ---------- Gallina ----------

export const Hen: React.FC<{
  position?: V3;
  rotation?: V3;
  scale?: number;
  // 0 erguida, 1 picoteando
  peck?: number;
  squash?: number;
  color?: string;
}> = ({ position, rotation, scale = 1, peck = 0, squash = 0, color = "#c9783a" }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <group scale={[1 + squash * 0.08, 1 - squash * 0.1, 1 + squash * 0.08]}>
      <mesh position={[0, 0.62, 0]} scale={[0.46, 0.44, 0.62]}>
        <sphereGeometry args={[1, 28, 20]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
      {/* Ala */}
      <mesh position={[0.4, 0.62, -0.02]} scale={[0.12, 0.26, 0.4]} rotation={[0.25, 0, 0]}>
        <sphereGeometry args={[1, 18, 14]} />
        <meshStandardMaterial color="#a85f2c" roughness={0.9} />
      </mesh>
      <mesh position={[-0.4, 0.62, -0.02]} scale={[0.12, 0.26, 0.4]} rotation={[0.25, 0, 0]}>
        <sphereGeometry args={[1, 18, 14]} />
        <meshStandardMaterial color="#a85f2c" roughness={0.9} />
      </mesh>
      {/* Cola */}
      <mesh position={[0, 0.98, -0.6]} rotation={[-0.7, 0, 0]} scale={[0.22, 0.42, 0.14]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color="#8f4f25" roughness={0.9} />
      </mesh>
      {/* Cuello y cabeza */}
      <group position={[0, 0.85, 0.42]} rotation={[peck * 1.25, 0, 0]}>
        <mesh position={[0, 0.16, 0.04]} scale={[0.2, 0.3, 0.2]}>
          <sphereGeometry args={[1, 18, 14]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.42, 0.08]}>
          <sphereGeometry args={[0.19, 22, 16]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.4, 0.3]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.07, 0.18, 12]} />
          <meshStandardMaterial color={C.warm} roughness={0.6} />
        </mesh>
        {[-0.05, 0.03, 0.11].map((z, i) => (
          <mesh key={i} position={[0, 0.63 - i * 0.02, z]}>
            <sphereGeometry args={[0.065, 12, 10]} />
            <meshStandardMaterial color="#c2392b" roughness={0.7} />
          </mesh>
        ))}
        <mesh position={[0, 0.27, 0.24]}>
          <sphereGeometry args={[0.05, 10, 8]} />
          <meshStandardMaterial color="#c2392b" roughness={0.7} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.16, 0.46, 0.17]}>
            <sphereGeometry args={[0.028, 8, 8]} />
            <meshBasicMaterial color="#0b1418" />
          </mesh>
        ))}
      </group>
    </group>
    {[-0.15, 0.15].map((x) => (
      <mesh key={x} position={[x, 0.12, 0.02]}>
        <cylinderGeometry args={[0.025, 0.025, 0.26, 8]} />
        <meshStandardMaterial color={C.warm} />
      </mesh>
    ))}
  </group>
);

// Nido de paja
export const Nest: React.FC<{ position?: V3; scale?: number }> = ({ position, scale = 1 }) => (
  <group position={position} scale={scale}>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.12, 0]}>
      <torusGeometry args={[0.62, 0.2, 12, 30]} />
      <meshStandardMaterial color="#a8742f" roughness={1} />
    </mesh>
    <mesh position={[0, 0.06, 0]}>
      <cylinderGeometry args={[0.62, 0.55, 0.12, 24]} />
      <meshStandardMaterial color="#7d5524" roughness={1} />
    </mesh>
  </group>
);

// ---------- Persona sin rostro e impermeable ----------

export const Person: React.FC<{ position?: V3; scale?: number; shiver?: number }> = ({
  position,
  scale = 1,
  shiver = 0,
}) => (
  <group position={position} scale={scale} rotation={[0, 0, shiver]}>
    {[-0.13, 0.13].map((x) => (
      <mesh key={x} position={[x, 0.36, 0]}>
        <capsuleGeometry args={[0.1, 0.52, 6, 12]} />
        <meshStandardMaterial color="#1c4a55" roughness={0.9} />
      </mesh>
    ))}
    <mesh position={[0, 1.05, 0]}>
      <capsuleGeometry args={[0.27, 0.5, 8, 18]} />
      <meshStandardMaterial color="#2c6672" roughness={0.9} />
    </mesh>
    {[-1, 1].map((side) => (
      <mesh key={side} position={[side * 0.36, 1.0, 0]} rotation={[0, 0, side * 0.16]}>
        <capsuleGeometry args={[0.085, 0.55, 6, 12]} />
        <meshStandardMaterial color="#2c6672" roughness={0.9} />
      </mesh>
    ))}
    <mesh position={[0, 1.78, 0]}>
      <sphereGeometry args={[0.24, 24, 18]} />
      <meshStandardMaterial color="#d9b08a" roughness={0.8} />
    </mesh>
  </group>
);

export const Raincoat: React.FC<{
  position?: V3;
  rotation?: V3;
  scale?: number | V3;
  opacity?: number;
}> = ({ position, rotation, scale = 1, opacity = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh position={[0, 0.98, 0]}>
      <cylinderGeometry args={[0.34, 0.5, 1.15, 26, 1, true]} />
      <meshStandardMaterial color={C.key} roughness={0.35} side={2} transparent={opacity < 1} opacity={opacity} />
    </mesh>
    {[-1, 1].map((side) => (
      <mesh key={side} position={[side * 0.42, 1.08, 0]} rotation={[0, 0, side * 0.3]}>
        <capsuleGeometry args={[0.12, 0.5, 6, 12]} />
        <meshStandardMaterial color={C.key} roughness={0.35} transparent={opacity < 1} opacity={opacity} />
      </mesh>
    ))}
    <mesh position={[0, 1.8, -0.03]}>
      <sphereGeometry args={[0.31, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
      <meshStandardMaterial color={C.key} roughness={0.35} side={2} transparent={opacity < 1} opacity={opacity} />
    </mesh>
  </group>
);

// ---------- Bacteria ----------

export const Bacterium: React.FC<{
  position?: V3;
  rotation?: V3;
  scale?: number;
  sec: number;
  phase?: number;
  opacity?: number;
}> = ({ position, rotation, scale = 1, sec, phase = 0, opacity = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh rotation={[0, 0, Math.PI / 2 + Math.sin(sec * 7 + phase) * 0.12]}>
      <capsuleGeometry args={[0.14, 0.34, 8, 16]} />
      <meshStandardMaterial
        color={C.danger}
        emissive={C.danger}
        emissiveIntensity={0.75}
        roughness={0.4}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
    {[0, 1, 2].map((tail) =>
      [1, 2, 3, 4, 5].map((k) => (
        <mesh
          key={`${tail}-${k}`}
          position={[
            -0.3 - k * 0.09,
            (tail - 1) * 0.07 * k * 0.5 + Math.sin(sec * 11 + phase + k * 0.9 + tail) * 0.035 * k * 0.5,
            0,
          ]}
        >
          <sphereGeometry args={[0.028 - k * 0.003, 6, 6]} />
          <meshBasicMaterial color="#ff8d7a" transparent opacity={opacity} />
        </mesh>
      )),
    )}
  </group>
);

// ---------- Instancias ----------

const dummy = new Object3D();

type Instance = { p: V3; s: number | V3; r?: V3 };

// Muchas copias de una geometría con una sola llamada de dibujo
export const Instances: React.FC<{
  items: Instance[];
  children: React.ReactNode;
}> = ({ items, children }) => {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) {
      return;
    }
    items.forEach((item, i) => {
      dummy.position.set(item.p[0], item.p[1], item.p[2]);
      const r = item.r ?? [0, 0, 0];
      dummy.rotation.set(r[0], r[1], r[2]);
      if (typeof item.s === "number") {
        dummy.scale.setScalar(item.s);
      } else {
        dummy.scale.set(item.s[0], item.s[1], item.s[2]);
      }
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.count = items.length;
    mesh.instanceMatrix.needsUpdate = true;
  }, [items]);
  const capacity = useMemo(() => Math.max(1, items.length), [items.length]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, capacity]} frustumCulled={false}>
      {children}
    </instancedMesh>
  );
};
