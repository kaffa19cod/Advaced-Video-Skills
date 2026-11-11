import { BackSide, ExtrudeGeometry, Path, Shape } from "three";
import { clamp01 } from "../../shared/diorama/math";
import type { Pose, V3 } from "../../shared/diorama/math";
import { M } from "../../shared/maqueta/palette";
import { Arc, Ball, Box, Cyl } from "../../shared/maqueta/toon";

// Medidas del ladrillo de juguete (metros de maqueta)
export const L = 1.2;
export const H = 0.4;
export const WD = 0.56;
export const R = 0.12;
export const HOLES = [-0.36, 0, 0.36];
export const J = 0.07;
export const WET = "#8a5236";
export const DRY = "#d49a6a";
export const FIRED = "#d9683a";
export const MORTAR = "#b4b8bd";
export const MORTAR_WET = "#8d9298";

const geometries = new Map<string, ExtrudeGeometry>();
const brickGeometry = (length: number, holes: number[]): ExtrudeGeometry => {
  const key = `${length}:${holes.join(",")}`;
  const cached = geometries.get(key);
  if (cached) {
    return cached;
  }
  const hx = length / 2;
  const hz = WD / 2;
  const r = 0.035;
  const s = new Shape();
  s.moveTo(-hx + r, -hz);
  s.lineTo(hx - r, -hz);
  s.quadraticCurveTo(hx, -hz, hx, -hz + r);
  s.lineTo(hx, hz - r);
  s.quadraticCurveTo(hx, hz, hx - r, hz);
  s.lineTo(-hx + r, hz);
  s.quadraticCurveTo(-hx, hz, -hx, hz - r);
  s.lineTo(-hx, -hz + r);
  s.quadraticCurveTo(-hx, -hz, -hx + r, -hz);
  holes.forEach((x) => {
    const p = new Path();
    p.absarc(x, 0, R, 0, Math.PI * 2, true);
    s.holes.push(p);
  });
  const g = new ExtrudeGeometry(s, {
    depth: H,
    bevelEnabled: false,
    curveSegments: 20,
  });
  g.translate(0, 0, -H / 2);
  g.rotateX(-Math.PI / 2);
  geometries.set(key, g);
  return g;
};

type BrickProps = {
  position?: V3;
  rotation?: V3;
  scale?: V3;
  color?: string;
  holes?: boolean;
  half?: boolean;
  opacity?: number;
  emissive?: string;
  glow?: number;
  // Mortero que sube por los huecos (0 a 1 de la altura)
  plug?: number;
  plugColor?: string;
  // Tapón que baja desde la capa de arriba
  cap?: number;
  // Mancha del centro (mojado o frío) en la cara de arriba y la de enfrente
  core?: number;
  coreColor?: string;
  rim?: number;
  // Corte: solo la mitad de atrás, para ver los tapones por dentro
  cut?: boolean;
};

export const Brick: React.FC<BrickProps> = ({
  position,
  rotation,
  scale,
  color = FIRED,
  holes = true,
  half = false,
  opacity = 1,
  emissive,
  glow = 0,
  plug = 0,
  plugColor = MORTAR,
  cap = 0,
  core = 0,
  coreColor = WET,
  rim = 0,
  cut = false,
}) => {
  const length = half ? 0.58 : L;
  const xs = holes ? (half ? [0] : HOLES) : [];
  const geometry = brickGeometry(length, xs);
  const ink = opacity < 1 ? 0 : 0.018;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {cut ? (
        <Box
          position={[0, 0, -WD / 4]}
          size={[length, H, WD / 2]}
          color={color}
          ink={0.014}
        />
      ) : null}
      <mesh
        geometry={geometry}
        visible={!cut}
        castShadow={opacity >= 1 && !cut}
        receiveShadow
        renderOrder={opacity < 1 ? 5 : 0}
      >
        <meshToonMaterial
          color={color}
          transparent={opacity < 1}
          opacity={opacity}
          depthWrite={opacity >= 1}
          emissive={emissive ?? "#000000"}
          emissiveIntensity={cut ? 0 : glow}
        />
      </mesh>
      {ink > 0 && !cut ? (
        <mesh
          geometry={geometry}
          scale={[
            1 + (ink * 2) / length,
            1 + (ink * 2) / H,
            1 + (ink * 2) / WD,
          ]}
        >
          <meshBasicMaterial color={M.line} side={BackSide} />
        </mesh>
      ) : null}
      {xs.map((x) => (
        <group key={x}>
          {opacity >= 1 && !cut ? (
            <Arc
              position={[x, H / 2 + 0.003, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              r={R + 0.011}
              from={0}
              length={Math.PI * 2}
              width={0.022}
              color={rim > 0 ? "#ffffff" : M.line}
            />
          ) : null}
          {rim > 0 ? (
            <Arc
              position={[x, H / 2 + 0.006, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              r={R + 0.03 + rim * 0.08}
              from={0}
              length={Math.PI * 2}
              width={0.03}
              opacity={rim}
            />
          ) : null}
          {plug > 0 ? (
            <Cyl
              position={[x, -H / 2 + (plug * H) / 2 - 0.02, 0]}
              r={R - 0.004}
              h={plug * H + 0.04}
              color={plugColor}
              ink={0}
              shadow={false}
              emissive="#ffffff"
              glow={cut ? glow : 0}
            />
          ) : null}
          {cap > 0 ? (
            <Cyl
              position={[x, H / 2 - (cap * H) / 2 + 0.02, 0]}
              r={R - 0.004}
              h={cap * H + 0.04}
              color={plugColor}
              ink={0}
              shadow={false}
              emissive="#ffffff"
              glow={cut ? glow : 0}
            />
          ) : null}
        </group>
      ))}
      {core > 0 ? (
        <>
          {holes ? null : (
            <mesh
              position={[0, H / 2 + 0.004, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[length * 0.4 * core, WD * 0.36 * core, 1]}
            >
              <circleGeometry args={[1, 40]} />
              <meshBasicMaterial color={coreColor} />
            </mesh>
          )}
          <mesh
            position={[0, 0, WD / 2 + 0.004]}
            scale={[length * 0.4 * core, H * 0.34 * core, 1]}
          >
            <circleGeometry args={[1, 40]} />
            <meshBasicMaterial color={coreColor} />
          </mesh>
        </>
      ) : null}
    </group>
  );
};

// Grieta en zigzag que crece con `progress`; puntos en el plano de la cara
export const Crack: React.FC<{
  points: [number, number][];
  progress: number;
  face: "top" | "front";
  position?: V3;
  width?: number;
}> = ({ points, progress, face, position, width = 0.028 }) => {
  const total = points.length - 1;
  const shown = clamp01(progress) * total;
  return (
    <group
      position={position}
      rotation={face === "top" ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}
    >
      {points.slice(0, -1).map((a, i) => {
        const k = clamp01(shown - i);
        if (k <= 0) {
          return null;
        }
        const b = points[i + 1];
        const ex = a[0] + (b[0] - a[0]) * k;
        const ey = a[1] + (b[1] - a[1]) * k;
        const len = Math.hypot(ex - a[0], ey - a[1]);
        return (
          <mesh
            key={i}
            position={[(a[0] + ex) / 2, (a[1] + ey) / 2, 0]}
            rotation={[0, 0, Math.atan2(ey - a[1], ex - a[0])]}
          >
            <planeGeometry args={[len + width * 0.6, width]} />
            <meshBasicMaterial color={M.line} />
          </mesh>
        );
      })}
    </group>
  );
};

// Molde: la caja de color liso de la que sale todo
export const Mold: React.FC<{
  position?: V3;
  rotation?: V3;
  board?: boolean;
}> = ({ position, rotation, board = false }) => {
  const t = 0.07;
  const ox = L + 0.06 + t * 2;
  const oz = WD + 0.06 + t * 2;
  const h = H + 0.06;
  return (
    <group position={position} rotation={rotation}>
      <Box
        position={[0, h / 2, oz / 2 - t / 2]}
        size={[ox, h, t]}
        color={M.body}
      />
      <Box
        position={[0, h / 2, -oz / 2 + t / 2]}
        size={[ox, h, t]}
        color={M.body}
      />
      <Box
        position={[ox / 2 - t / 2, h / 2, 0]}
        size={[t, h, oz - t * 2]}
        color={M.body}
      />
      <Box
        position={[-ox / 2 + t / 2, h / 2, 0]}
        size={[t, h, oz - t * 2]}
        color={M.body}
      />
      <Box
        position={[ox / 2 + 0.12, h - 0.08, 0]}
        size={[0.24, 0.07, 0.16]}
        color={M.wood}
      />
      <Box
        position={[-ox / 2 - 0.12, h - 0.08, 0]}
        size={[0.24, 0.07, 0.16]}
        color={M.wood}
      />
      {board ? (
        <Box
          position={[0, -0.03, 0]}
          size={[ox + 0.3, 0.06, oz + 0.25]}
          color={M.wood}
        />
      ) : null}
    </group>
  );
};

// Llama de juguete que parpadea de forma determinista
export const Flame: React.FC<{
  position: V3;
  size?: number;
  sec: number;
  phase?: number;
}> = ({ position, size = 1, sec, phase = 0 }) => {
  const f =
    1 +
    0.18 * Math.sin(sec * 19 + phase) +
    0.08 * Math.sin(sec * 31 + phase * 2);
  const lean = Math.sin(sec * 11 + phase) * 0.12;
  return (
    <group
      position={position}
      scale={[size, size * f, size]}
      rotation={[0, 0, lean]}
    >
      <mesh position={[0, 0.28, 0]}>
        <coneGeometry args={[0.16, 0.56, 12]} />
        <meshBasicMaterial color="#ff7a1a" />
      </mesh>
      <mesh position={[0, 0.2, 0.03]}>
        <coneGeometry args={[0.09, 0.36, 12]} />
        <meshBasicMaterial color="#ffd23f" />
      </mesh>
    </group>
  );
};

export const KILN = {
  w: 2.3,
  h: 1.55,
  front: 0.42,
  back: -1.0,
  open: 1.62,
  openH: 1.05,
};

// Horno de juguete: cuerpo de color vivo, boca abierta al frente, chimenea y aguja
export const Kiln: React.FC<{
  position?: V3;
  rotation?: V3;
  sec: number;
  fire: number;
  needle: number;
  scale?: V3;
}> = ({ position, rotation, sec, fire, needle, scale }) => {
  const { w, h, front, back, open, openH } = KILN;
  const depth = front - back;
  const zc = (front + back) / 2;
  const side = (w - open) / 2;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <Box
        position={[-w / 2 + side / 2, h / 2, zc]}
        size={[side, h, depth]}
        color={M.body}
        ink={0.025}
      />
      <Box
        position={[w / 2 - side / 2, h / 2, zc]}
        size={[side, h, depth]}
        color={M.body}
        ink={0.025}
      />
      <Box
        position={[0, (h + openH) / 2, zc]}
        size={[open, h - openH, depth]}
        color={M.body}
        ink={0.025}
      />
      <Box
        position={[0, openH / 2, back + 0.1]}
        size={[open, openH, 0.2]}
        color="#2a2420"
        ink={0}
      />
      <mesh position={[0, openH / 2, back + 0.205]}>
        <planeGeometry args={[open, openH]} />
        <meshBasicMaterial
          color={fire > 0.05 ? "#ff8a1e" : "#2a2420"}
          transparent
          opacity={fire > 0.05 ? 0.35 + fire * 0.5 : 1}
        />
      </mesh>
      <Box
        position={[0, h + 0.05, zc]}
        size={[w + 0.16, 0.1, depth + 0.16]}
        color={M.metalDark}
        ink={0.02}
      />
      <Box
        position={[0, openH + 0.045, front + 0.02]}
        size={[open + 0.2, 0.09, 0.08]}
        color={M.metalDark}
        ink={0.015}
      />
      <Cyl
        position={[0.62, h + 0.5, zc - 0.25]}
        r={0.2}
        h={0.9}
        color={M.metal}
        ink={0.022}
      />
      <Cyl
        position={[0.62, h + 0.98, zc - 0.25]}
        r={0.25}
        h={0.1}
        color={M.metalDark}
        ink={0.02}
      />
      {fire > 0.05
        ? [0, 1, 2].map((i) => {
            const t = (sec * 0.7 + i / 3) % 1;
            return (
              <Ball
                key={i}
                position={[
                  0.62 + Math.sin(t * 5 + i) * 0.12,
                  h + 1.1 + t * 1.3,
                  zc - 0.25,
                ]}
                r={0.1 + t * 0.14}
                color="#ffffff"
                ink={0.012}
                shadow={false}
                opacity={1 - t * 0.999 < 0.25 ? 0.5 : 1}
              />
            );
          })
        : null}
      {fire > 0.05
        ? [-0.62, -0.3, 0.3, 0.62, 0].map((x, i) => (
            <Flame
              key={i}
              position={[x, 0, i === 4 ? -0.55 : -0.42 + (i % 2) * 0.1]}
              size={(0.9 + (i % 3) * 0.25) * (0.5 + fire * 0.9)}
              sec={sec}
              phase={i * 1.7}
            />
          ))
        : null}
      <group position={[-0.78, openH + 0.27, front + 0.012]}>
        <Cyl
          rotation={[Math.PI / 2, 0, 0]}
          r={0.19}
          h={0.04}
          color="#ffffff"
          ink={0.02}
          shadow={false}
        />
        <Arc
          position={[0, 0, 0.024]}
          r={0.14}
          from={-0.6}
          length={1.3}
          width={0.05}
          color={M.fail}
        />
        <group position={[0, 0, 0.03]} rotation={[0, 0, 2.2 - needle * 3.0]}>
          <mesh position={[0, 0.07, 0]}>
            <planeGeometry args={[0.03, 0.16]} />
            <meshBasicMaterial color={M.line} />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.032]}>
          <circleGeometry args={[0.03, 16]} />
          <meshBasicMaterial color={M.line} />
        </mesh>
      </group>
    </group>
  );
};

// Horno de cocina, pequeño, para comparar
export const Stove: React.FC<{ position?: V3; scale?: V3; sec: number }> = ({
  position,
  scale,
  sec,
}) => (
  <group position={position} scale={scale}>
    <Box
      position={[0, 0.42, 0]}
      size={[0.8, 0.84, 0.7]}
      color="#f6f3ec"
      ink={0.022}
    />
    <Box
      position={[0, 0.36, 0.352]}
      size={[0.56, 0.42, 0.02]}
      color={M.metalDark}
      ink={0.012}
    />
    <mesh position={[0, 0.36, 0.366]}>
      <planeGeometry args={[0.46, 0.3]} />
      <meshBasicMaterial color="#ffb347" />
    </mesh>
    <Flame position={[0, 0.24, 0.37]} size={0.34} sec={sec} phase={2} />
    <Box
      position={[0, 0.63, 0.37]}
      size={[0.5, 0.04, 0.04]}
      color={M.metal}
      ink={0.01}
    />
    {[-0.2, 0.2].map((x) =>
      [-0.15, 0.15].map((z) => (
        <Cyl
          key={`${x}${z}`}
          position={[x, 0.85, z]}
          r={0.11}
          h={0.03}
          color={M.metalDark}
          ink={0.01}
          shadow={false}
        />
      )),
    )}
    {[-0.24, 0, 0.24].map((x) => (
      <Cyl
        key={x}
        position={[x, 0.76, 0.36]}
        rotation={[Math.PI / 2, 0, 0]}
        r={0.04}
        h={0.04}
        color={M.fail}
        ink={0.01}
        shadow={false}
      />
    ))}
  </group>
);

// Leño
export const Log: React.FC<{ position: V3; rotation?: V3 }> = ({
  position,
  rotation,
}) => (
  <group position={position} rotation={rotation}>
    <Cyl
      rotation={[0, 0, Math.PI / 2]}
      r={0.1}
      h={0.62}
      color="#9a6238"
      ink={0.016}
      seg={14}
    />
    <mesh position={[0.312, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <circleGeometry args={[0.075, 14]} />
      <meshBasicMaterial color="#e6bd88" />
    </mesh>
  </group>
);

// Mazo de albañil
export const Mallet: React.FC<{ position: V3; rotation?: V3 }> = ({
  position,
  rotation,
}) => (
  <group position={position} rotation={rotation}>
    <Cyl
      position={[0, 0.5, 0]}
      r={0.045}
      h={0.9}
      color={M.wood}
      ink={0.015}
      seg={12}
    />
    <Cyl
      position={[0, 0, 0]}
      rotation={[0, 0, Math.PI / 2]}
      r={0.15}
      h={0.46}
      color={M.metalDark}
      ink={0.02}
      seg={18}
    />
  </group>
);

// Ariete improvisado: un tronco que empuja de lado (apunta a +X)
export const Ram: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <Cyl
      rotation={[0, 0, Math.PI / 2]}
      r={0.2}
      h={1.7}
      color={M.wood}
      ink={0.022}
      seg={18}
    />
    <Cyl
      position={[0.86, 0, 0]}
      rotation={[0, 0, Math.PI / 2]}
      r={0.23}
      h={0.14}
      color={M.metal}
      ink={0.02}
      seg={18}
    />
    <Cyl
      position={[-0.5, 0, 0]}
      rotation={[0, 0, Math.PI / 2]}
      r={0.215}
      h={0.08}
      color={M.metalDark}
      ink={0.012}
      seg={18}
    />
  </group>
);

export const ROW_Y = (row: number): number => H / 2 + row * (H + J);
export const LAYER_Y = (row: number): number => H + row * (H + J) + J / 2;
export const WALL_W = 2.48;
const ROW_EVEN: { x: number; half?: boolean }[] = [{ x: -0.62 }, { x: 0.62 }];
const ROW_ODD: { x: number; half?: boolean }[] = [
  { x: -0.93, half: true },
  { x: 0 },
  { x: 0.93, half: true },
];
export const rowBricks = (row: number) => (row % 2 ? ROW_ODD : ROW_EVEN);

// Hilera de ladrillos del muro
export const Row: React.FC<{
  row: number;
  position?: V3;
  rotation?: V3;
  brick?: (index: number) => Partial<BrickProps> & { hidden?: boolean };
  common?: Partial<BrickProps>;
}> = ({ row, position = [0, 0, 0], rotation, brick, common }) => (
  <group
    position={[position[0], position[1] + ROW_Y(row), position[2]]}
    rotation={rotation}
  >
    {rowBricks(row).map((b, i) => {
      const extra = brick ? brick(i) : {};
      if (extra.hidden) {
        return null;
      }
      const base = extra.position ?? [0, 0, 0];
      return (
        <Brick
          key={i}
          half={b.half}
          {...common}
          {...extra}
          position={[b.x + base[0], base[1], base[2]]}
        />
      );
    })}
  </group>
);

// Capa de mezcla sobre la hilera `row`
export const Layer: React.FC<{
  row: number;
  position?: V3;
  thick?: number;
  color?: string;
  scale?: V3;
}> = ({ row, position = [0, 0, 0], thick = J, color = MORTAR, scale }) => (
  <group
    position={[
      position[0],
      position[1] + LAYER_Y(row) + (thick - J) / 2,
      position[2],
    ]}
    scale={scale}
  >
    <Box size={[WALL_W, thick, WD + 0.03]} color={color} ink={0.012} />
  </group>
);

// Caída con rebote corto: aterriza justo en `at`
export const fall = (
  sec: number,
  at: number,
  h = 3,
  dur = 0.3,
): { on: boolean; y: number; s: number } => {
  const t = (sec - (at - dur)) / dur;
  if (t < 0) {
    return { on: false, y: h, s: 1 };
  }
  if (t < 1) {
    return { on: true, y: h * (1 - t * t), s: 1 };
  }
  const u = sec - at;
  return {
    on: true,
    y: Math.abs(Math.sin(u * 13)) * 0.12 * Math.exp(-u * 7),
    s: 1 - 0.2 * Math.exp(-u * 9) * Math.cos(u * 26),
  };
};
export const squash = (s: number): V3 => [
  1 / Math.sqrt(s),
  s,
  1 / Math.sqrt(s),
];
export const shake = (sec: number, amp: number, k = 1): number =>
  Math.sin(sec * 71 * k + k) * amp;

const DEG = Math.PI / 180;
export type Cut = {
  at: number;
  t: V3;
  d: number;
  az?: number;
  el?: number;
  push?: number;
  drift?: number;
  fov?: number;
};

// Cámara tres cuartos desde arriba, por cortes; dentro de cada plano empuja y deriva un poco
export const cuts = (sec: number, list: Cut[]): Pose => {
  let c = list[0];
  list.forEach((k) => {
    if (sec >= k.at) {
      c = k;
    }
  });
  const t = Math.max(0, sec - c.at);
  const az = ((c.az ?? 24) + t * (c.drift ?? 1.6)) * DEG;
  const el = (c.el ?? 38) * DEG;
  const d = c.d * (1 - Math.min(0.14, t * (c.push ?? 0.022)));
  const p: V3 = [
    c.t[0] + Math.sin(az) * Math.cos(el) * d,
    c.t[1] + Math.sin(el) * d,
    c.t[2] + Math.cos(az) * Math.cos(el) * d,
  ];
  const rise = d * 0.07;
  return {
    p: [p[0], p[1] + rise, p[2]],
    l: [c.t[0], c.t[1] + rise, c.t[2]],
    fov: c.fov ?? 30,
  };
};
// Rayas blancas bajo algo que se levanta o cae
export const Whoosh: React.FC<{
  position: V3;
  opacity: number;
  spread?: number;
  length?: number;
}> = ({ position, opacity, spread = 0.3, length = 0.4 }) =>
  opacity > 0.02 ? (
    <group position={position}>
      {[-1, 0, 1].map((i) => (
        <mesh
          key={i}
          position={[i * spread, -length / 2 - (i === 0 ? 0.12 : 0), 0.1]}
        >
          <boxGeometry args={[0.03, length * (i === 0 ? 1.2 : 0.8), 0.03]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={opacity} />
        </mesh>
      ))}
    </group>
  ) : null;

// Rayitas de golpe alrededor de un punto
export const Impact: React.FC<{
  position: V3;
  amount: number;
  radius?: number;
}> = ({ position, amount, radius = 0.3 }) =>
  amount > 0.02 && amount < 1 ? (
    <group position={position}>
      {new Array(7).fill(0).map((_, i) => {
        const a = (i / 7) * Math.PI * 2 + 0.3;
        const r = radius * (0.6 + (1 - amount) * 0.9);
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * r, Math.sin(a) * r * 0.9 + 0.02, 0.05]}
            rotation={[0, 0, a + Math.PI / 2]}
          >
            <boxGeometry args={[0.026, 0.14 * amount + 0.04, 0.026]} />
            <meshBasicMaterial
              color="#ffffff"
              transparent
              opacity={Math.min(1, amount * 1.6)}
            />
          </mesh>
        );
      })}
    </group>
  ) : null;
