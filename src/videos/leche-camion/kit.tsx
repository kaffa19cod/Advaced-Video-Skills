import { useLayoutEffect, useMemo, useRef } from "react";
import {
  BackSide,
  type Box3,
  CanvasTexture,
  DataTexture,
  DoubleSide,
  type Group,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  NearestFilter,
  RedFormat,
  SRGBColorSpace,
  Vector3,
} from "three";

export type V3 = [number, number, number];

// Paleta propia: día cálido de durazno y menta; camión azul cerebro con crema y franja turquesa
export const P = {
  ink: "#2a2433",
  white: "#ffffff",
  yellow: "#ffd23f",
  red: "#e8453c",
  blue: "#2f6fd6",
  blueDark: "#1f4f9e",
  cream: "#f4e6c6",
  teal: "#22c3b4",
  steel: "#d9e1ea",
  steel2: "#b8c3d0",
  chrome: "#eef2f6",
  tire: "#2e2c33",
  hub: "#c9ced6",
  road: "#7d7f8c",
  road2: "#6f717e",
  roadLine: "#ffd23f",
  walk: "#e9dcc0",
  curb: "#d3c3a3",
  grass: "#8fcf6a",
  grass2: "#7cbf5c",
  leaf: "#5cb84f",
  leaf2: "#7fcf5e",
  trunk: "#8a5a3a",
  hill: "#b8dc95",
  hill2: "#a5d184",
  milk: "#fbf3df",
  gas: "#f2a93b",
  gasCab: "#d9442f",
  skin: "#e9c49b",
  skin2: "#d8ab7e",
  orange: "#ff8a2a",
  green: "#3fae5a",
  navy: "#2b3150",
  glass: "#bfe3ee",
  ice: "#d9f0fb",
  snow: "#f7fbff",
};

let gradient: DataTexture | null = null;
const getGradient = (): DataTexture => {
  if (!gradient) {
    gradient = new DataTexture(new Uint8Array([120, 195, 255]), 3, 1, RedFormat);
    gradient.minFilter = NearestFilter;
    gradient.magFilter = NearestFilter;
    gradient.needsUpdate = true;
  }
  return gradient;
};

export const Toon: React.FC<{
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  opacity?: number;
  side?: 0 | 1 | 2;
  depthWrite?: boolean;
}> = ({ color, emissive = "#000000", emissiveIntensity = 0, opacity = 1, side, depthWrite }) => (
  <meshToonMaterial
    color={color}
    gradientMap={getGradient()}
    emissive={emissive}
    emissiveIntensity={emissiveIntensity}
    transparent={opacity < 1}
    opacity={opacity}
    side={side}
    depthWrite={depthWrite ?? opacity >= 1}
  />
);

const inkMaterial = new MeshBasicMaterial({ color: P.ink, side: BackSide });

// Contorno fino por casco invertido
export const Ink: React.FC<{ t?: number }> = ({ t = 0.03 }) => {
  const ref = useRef<Group>(null);
  useLayoutEffect(() => {
    const group = ref.current;
    const parent = group?.parent as Mesh | null;
    if (!group || !parent || !parent.geometry) return;
    const geometry = parent.geometry;
    geometry.computeBoundingBox();
    const size = new Vector3();
    (geometry.boundingBox as Box3).getSize(size);
    const center = new Vector3();
    (geometry.boundingBox as Box3).getCenter(center);
    const hull = new Mesh(geometry, inkMaterial);
    const grow = (v: number) => 1 + (2 * t) / Math.max(v, 0.02);
    hull.scale.set(grow(size.x), grow(size.y), grow(size.z));
    hull.position.set(-center.x * (hull.scale.x - 1), -center.y * (hull.scale.y - 1), -center.z * (hull.scale.z - 1));
    group.add(hull);
    return () => {
      group.remove(hull);
    };
  }, [t]);
  return <group ref={ref} />;
};

export const Box: React.FC<{
  p?: V3;
  s: V3;
  c: string;
  r?: V3;
  ink?: number;
  glow?: number;
  opacity?: number;
  shadow?: boolean;
}> = ({ p = [0, 0, 0], s, c, r = [0, 0, 0], ink = 0.03, glow = 0, opacity = 1, shadow = true }) => (
  <mesh position={p} rotation={r} castShadow={shadow && opacity >= 1} receiveShadow>
    <boxGeometry args={s} />
    <Toon color={c} emissive={c} emissiveIntensity={glow} opacity={opacity} />
    {ink > 0 ? <Ink t={ink} /> : null}
  </mesh>
);

export const Cyl: React.FC<{
  p?: V3;
  r1: number;
  r2?: number;
  h: number;
  c: string;
  rot?: V3;
  ink?: number;
  seg?: number;
  glow?: number;
  opacity?: number;
}> = ({ p = [0, 0, 0], r1, r2, h, c, rot = [0, 0, 0], ink = 0.03, seg = 20, glow = 0, opacity = 1 }) => (
  <mesh position={p} rotation={rot} castShadow={opacity >= 1} receiveShadow>
    <cylinderGeometry args={[r2 ?? r1, r1, h, seg]} />
    <Toon color={c} emissive={c} emissiveIntensity={glow} opacity={opacity} />
    {ink > 0 ? <Ink t={ink} /> : null}
  </mesh>
);

export const Ball: React.FC<{ p?: V3; r: number; c: string; s?: V3; ink?: number; glow?: number; rot?: V3 }> = ({
  p = [0, 0, 0],
  r,
  c,
  s = [1, 1, 1],
  ink = 0.03,
  glow = 0,
  rot = [0, 0, 0],
}) => (
  <mesh position={p} scale={s} rotation={rot} castShadow>
    <sphereGeometry args={[r, 24, 18]} />
    <Toon color={c} emissive={c} emissiveIntensity={glow} />
    {ink > 0 ? <Ink t={ink} /> : null}
  </mesh>
);

// Texturas de texto dibujadas en canvas (letreros, calcomanías, insignias)
const texCache: Record<string, CanvasTexture> = {};
export type TexSpec = {
  w: number;
  h: number;
  bg?: string;
  border?: string;
  lines: { text: string; color: string; size: number; y: number }[];
  round?: boolean;
};
export const textTexture = (key: string, spec: TexSpec): CanvasTexture => {
  if (texCache[key]) return texCache[key];
  const canvas = document.createElement("canvas");
  canvas.width = spec.w;
  canvas.height = spec.h;
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
  if (spec.round) {
    ctx.beginPath();
    ctx.arc(spec.w / 2, spec.h / 2, spec.w / 2 - 4, 0, Math.PI * 2);
    ctx.fillStyle = spec.bg ?? "#fff";
    ctx.fill();
    if (spec.border) {
      ctx.lineWidth = 10;
      ctx.strokeStyle = spec.border;
      ctx.stroke();
    }
  } else if (spec.bg) {
    ctx.fillStyle = spec.bg;
    ctx.fillRect(0, 0, spec.w, spec.h);
    if (spec.border) {
      ctx.lineWidth = 14;
      ctx.strokeStyle = spec.border;
      ctx.strokeRect(7, 7, spec.w - 14, spec.h - 14);
    }
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const l of spec.lines) {
    ctx.font = `900 ${l.size}px "Arial Black", Arial, sans-serif`;
    ctx.fillStyle = l.color;
    ctx.fillText(l.text, spec.w / 2, l.y);
  }
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.minFilter = LinearFilter;
  tex.anisotropy = 8;
  texCache[key] = tex;
  return tex;
};

// Letrero plano con textura de texto
export const Sign: React.FC<{ p?: V3; r?: V3; w: number; h: number; tex: CanvasTexture; transparent?: boolean }> = ({
  p = [0, 0, 0],
  r = [0, 0, 0],
  w,
  h,
  tex,
  transparent,
}) => (
  <mesh position={p} rotation={r}>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial map={tex} transparent={transparent} side={DoubleSide} toneMapped={false} />
  </mesh>
);

// Banda curva sobre un cilindro horizontal (eje X): para rótulos en el tanque
export const TankDecal: React.FC<{
  x: number;
  len: number;
  r: number;
  y: number;
  side: 1 | -1;
  arc?: number;
  tex: CanvasTexture;
}> = ({ x, len, r, y, side, arc = 0.9, tex }) => {
  const geo = useMemo(() => {
    return { args: [r, r, len, 24, 1, true, -arc / 2, arc] as [number, number, number, number, number, boolean, number, number] };
  }, [r, len, arc]);
  // el texto corre a lo largo del tanque: se gira la textura 90°
  const rtex = useMemo(() => {
    const t = tex.clone();
    t.center.set(0.5, 0.5);
    t.rotation = -Math.PI / 2;
    t.flipY = false;
    t.needsUpdate = true;
    return t;
  }, [tex]);
  // el cilindro va a lo largo de X; theta 0 apunta a +Z en la geometría base (Y arriba)
  return (
    <mesh position={[x, y, 0]} rotation={[side === 1 ? 0 : Math.PI, 0, Math.PI / 2]} scale={[1, -1, 1]}>
      <cylinderGeometry args={geo.args} />
      <meshBasicMaterial map={rtex} transparent side={DoubleSide} toneMapped={false} />
    </mesh>
  );
};

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const smooth = (a: number, b: number, v: number) => {
  const k = clamp01((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};
