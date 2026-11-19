import { useLayoutEffect, useMemo, useRef } from "react";
import { BufferAttribute, Color, CylinderGeometry, DoubleSide, type Mesh } from "three";
import { type V3 } from "./kit";

// Líquido dentro de un cilindro horizontal (eje X, centrado en `p`).
// La superficie es una función s(x, z) en coordenadas locales: todo lo que está encima se aplasta sobre ella.
export const Liquid: React.FC<{
  p?: V3;
  len: number;
  r: number;
  surf: (x: number, z: number) => number;
  color: string;
  glow?: number;
  opacity?: number;
}> = ({ p = [0, 0, 0], len, r, surf, color, glow = 0.15, opacity = 1 }) => {
  const ref = useRef<Mesh>(null);
  const base = useMemo(() => {
    const g = new CylinderGeometry(r, r, len, 48, 60, false);
    // eje Y -> eje X
    g.rotateZ(-Math.PI / 2);
    return g;
  }, [r, len]);
  const orig = useMemo(() => Float32Array.from((base.attributes.position as BufferAttribute).array as Float32Array), [base]);
  const geo = useMemo(() => {
    const g = base.clone();
    g.setAttribute("color", new BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
    return g;
  }, [base]);
  const top = useMemo(() => new Color(color).lerp(new Color("#ffffff"), 0.6), [color]);
  const body = useMemo(() => new Color(color).multiplyScalar(0.86), [color]);
  useLayoutEffect(() => {
    const pos = geo.attributes.position as BufferAttribute;
    const arr = pos.array as Float32Array;
    const col = (geo.attributes.color as BufferAttribute).array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      const x = orig[i];
      let y = orig[i + 1];
      let z = orig[i + 2];
      const s = Math.max(-r * 0.98, Math.min(r * 0.98, surf(x, z)));
      const c = y > s - 0.01 ? top : body;
      col[i] = c.r;
      col[i + 1] = c.g;
      col[i + 2] = c.b;
      if (y > s) {
        y = s;
        const chord = Math.sqrt(Math.max(0, r * r - s * s));
        if (Math.abs(z) > chord) z = Math.sign(z) * chord;
      }
      arr[i] = x;
      arr[i + 1] = y;
      arr[i + 2] = z;
    }
    pos.needsUpdate = true;
    (geo.attributes.color as BufferAttribute).needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
  });
  return (
    <mesh ref={ref} geometry={geo} position={p} castShadow={false}>
      <meshToonMaterial vertexColors color="#ffffff" emissive={color} emissiveIntensity={glow} transparent={opacity < 1} opacity={opacity} side={DoubleSide} />
    </mesh>
  );
};

// Superficie de ola: inclinación + joroba que se amontona contra la pared hacia donde va el líquido
export const waveSurf =
  (level: number, wave: number, len: number, r: number, roll = 0, t = 0) =>
  (x: number, z: number): number => {
    const half = len / 2;
    const tilt = wave * (r * 0.7) * (x / half);
    const k = wave > 0 ? (x - half) : (x + half);
    const hump = Math.abs(wave) * r * 1.4 * Math.exp(-(k * k) / (len * 0.05));
    const ripple = 0.03 * r * Math.sin(x * 2.2 - t * 6) * (0.4 + Math.abs(wave));
    return level + tilt + hump + ripple + roll * z;
  };
