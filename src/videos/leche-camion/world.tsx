import { useMemo } from "react";
import { random } from "remotion";
import { BackSide, DoubleSide, RingGeometry } from "three";
import { Ball, Box, Cyl, P, Sign, textTexture, Toon, type V3 } from "./kit";

// Calle del pueblo a lo largo de X. Carriles hacia +X en z = 1.9 y 5.5; crucero en x = 14..26.
export const LANE_A = 1.9;
export const LANE_B = 5.6;
export const STOP_X = 10.5; // línea de alto

export const Tree: React.FC<{ p: V3; s?: number; c?: string }> = ({ p, s = 1, c = P.leaf }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.9, 0]} r1={0.16} r2={0.12} h={1.8} c={P.trunk} ink={0.02} />
    <Ball p={[0, 2.5, 0]} r={1.15} c={c} ink={0.035} />
    <Ball p={[0.55, 2.1, 0.35]} r={0.7} c={P.leaf2} ink={0.03} />
  </group>
);

const shopTex = (name: string, bg: string) =>
  textTexture(`shop-${name}`, { w: 1024, h: 200, bg, border: "#ffffff", lines: [{ text: name, color: "#ffffff", size: 110, y: 104 }] });

const Building: React.FC<{ p: V3; w: number; d: number; h: number; wall: string; trim: string; name?: string; ry?: number }> = ({
  p,
  w,
  d,
  h,
  wall,
  trim,
  name,
  ry = 0,
}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, h / 2, 0]} s={[w, h, d]} c={wall} ink={0.04} />
    <Box p={[0, h + 0.15, 0]} s={[w + 0.3, 0.3, d + 0.3]} c={trim} ink={0.03} />
    {/* ventanas hacia la calle (-Z local) */}
    {Array.from({ length: Math.max(1, Math.floor(w / 2.4)) }).map((_, i, arr) => {
      const x = -w / 2 + (w / arr.length) * (i + 0.5);
      return (
        <group key={i}>
          <Box p={[x, h * 0.62, -d / 2 - 0.03]} s={[1.2, 1.3, 0.08]} c="#5a6f9a" ink={0.02} />
          <Box p={[x, h * 0.62, -d / 2 - 0.06]} s={[1.3, 0.1, 0.06]} c={trim} ink={0} />
          {h > 6 ? <Box p={[x, h * 0.28, -d / 2 - 0.03]} s={[1.2, 1.2, 0.08]} c="#5a6f9a" ink={0.02} /> : null}
        </group>
      );
    })}
    {name ? <Sign p={[0, h * 0.88, -d / 2 - 0.08]} r={[0, Math.PI, 0]} w={Math.min(w - 0.6, 6)} h={1.1} tex={shopTex(name, trim)} /> : null}
  </group>
);

export const TrafficLight: React.FC<{ p: V3; ry?: number; red?: boolean }> = ({ p, ry = 0, red = true }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cyl p={[0, 2.6, 0]} r1={0.11} h={5.2} c="#3d3b45" ink={0.02} />
    <Box p={[0, 5.15, 2.6]} s={[0.14, 0.14, 5.2]} c="#3d3b45" ink={0.02} />
    <group position={[0.1, 4.55, 4.2]}>
      <Box s={[0.5, 1.4, 0.5]} c="#2e2c33" ink={0.025} />
      <Ball p={[-0.26, 0.42, 0]} r={0.15} c={red ? "#ff3b30" : "#5a2a2a"} glow={red ? 1.2 : 0} ink={0} />
      <Ball p={[-0.26, 0, 0]} r={0.15} c="#5a4a20" ink={0} />
      <Ball p={[-0.26, -0.42, 0]} r={0.15} c={red ? "#1f4a2a" : "#38e05a"} glow={red ? 0 : 1.2} ink={0} />
    </group>
  </group>
);

const Lamp: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cyl p={[0, 2.5, 0]} r1={0.08} h={5} c="#3d3b45" ink={0.015} />
    <Box p={[0, 5.0, -0.6]} s={[0.12, 0.12, 1.3]} c="#3d3b45" ink={0.015} />
    <Box p={[0, 4.92, -1.2]} s={[0.4, 0.12, 0.25]} c="#fff4c8" ink={0.015} />
  </group>
);

// Colinas lejanas
export const Hills: React.FC<{ z?: number; spread?: number }> = ({ z = -70, spread = 1 }) => (
  <group>
    {[-120, -70, -20, 30, 80, 130].map((x, i) => (
      <Ball key={x} p={[x * spread, -14, z - (i % 2) * 15]} r={30 + (i % 3) * 6} c={i % 2 ? P.hill : P.hill2} s={[1.6, 0.8, 1]} ink={0} />
    ))}
    {[-100, -45, 10, 60, 110].map((x, i) => (
      <Ball key={x} p={[x * spread, -16, -z + (i % 2) * 15]} r={30 + (i % 3) * 6} c={i % 2 ? P.hill : P.hill2} s={[1.6, 0.8, 1]} ink={0} />
    ))}
  </group>
);

const shops = ["ABARROTES", "TORTILLERÍA", "FERRETERÍA", "LA VAQUITA", "FARMACIA", "PAPELERÍA", "PANADERÍA", "ESTABLO"];
const walls = ["#f2c9a0", "#bfe0d0", "#f4d77f", "#e8b4a8", "#cfd9f0", "#f5e3c4", "#d7c4ec"];
const trims = ["#c0573f", "#2f8f7f", "#d2832c", "#8a4a6a", "#3f5f9f", "#7a8f3f", "#b0447a"];

// Calle completa: asfalto, rayas, banquetas, edificios, árboles y crucero
export const Street: React.FC<{ ice?: number; from?: number; to?: number; buildings?: boolean; lightRed?: boolean }> = ({
  ice = 0,
  from = -90,
  to = 90,
  buildings = true,
  lightRed = true,
}) => {
  const len = to - from;
  const cx = (from + to) / 2;
  const road = ice > 0.5 ? "#c9dde8" : P.road;
  const blocks = useMemo(() => {
    const out: { x: number; w: number; h: number; side: number; i: number }[] = [];
    [1, -1].forEach((side) => {
      let x = from;
      let i = side === 1 ? 0 : 3;
      while (x < to) {
        const w = 7 + random(`bw${side}${i}`) * 6;
        if (!(x + w > 13 && x < 27)) out.push({ x: x + w / 2, w, h: 4.5 + random(`bh${side}${i}`) * 4, side, i });
        x += w + 0.6;
        i++;
      }
    });
    return out;
  }, [from, to]);
  return (
    <group>
      {/* pasto de fondo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, -0.02, 0]} receiveShadow>
        <planeGeometry args={[len + 400, 400]} />
        <Toon color={ice > 0.5 ? P.snow : P.grass} />
      </mesh>
      {/* asfalto */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0, 0]} receiveShadow>
        <planeGeometry args={[len, 15]} />
        <Toon color={road} />
      </mesh>
      {/* calle transversal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[20, 0.004, 0]} receiveShadow>
        <planeGeometry args={[12, 140]} />
        <Toon color={road} />
      </mesh>
      {/* raya central doble amarilla */}
      {[-0.15, 0.15].map((z) => (
        <Box key={z} p={[cx, 0.02, z]} s={[len, 0.02, 0.14]} c={P.roadLine} ink={0} shadow={false} />
      ))}
      {/* rayas blancas discontinuas */}
      {Array.from({ length: Math.floor(len / 6) }).map((_, i) => {
        const x = from + i * 6 + 1.5;
        if (x > 12 && x < 28) return null;
        return [3.75, -3.75].map((z) => <Box key={`${i}${z}`} p={[x, 0.02, z]} s={[3, 0.02, 0.14]} c="#ffffff" ink={0} shadow={false} />);
      })}
      {/* línea de alto y cebra */}
      <Box p={[STOP_X, 0.025, 3.7]} s={[0.5, 0.02, 7.2]} c="#ffffff" ink={0} shadow={false} />
      {Array.from({ length: 12 }).map((_, i) => (
        <Box key={i} p={[12.4, 0.025, -6.6 + i * 1.2]} s={[2.2, 0.02, 0.6]} c="#ffffff" ink={0} shadow={false} />
      ))}
      {Array.from({ length: 12 }).map((_, i) => (
        <Box key={`b${i}`} p={[27.6, 0.025, -6.6 + i * 1.2]} s={[2.2, 0.02, 0.6]} c="#ffffff" ink={0} shadow={false} />
      ))}
      {/* banquetas */}
      {[1, -1].map((side) => (
        <group key={side}>
          <Box p={[(from + 13) / 2, 0.12, side * 9.5]} s={[13 - from, 0.24, 4]} c={ice > 0.5 ? P.snow : P.walk} ink={0.02} />
          <Box p={[(27 + to) / 2, 0.12, side * 9.5]} s={[to - 27, 0.24, 4]} c={ice > 0.5 ? P.snow : P.walk} ink={0.02} />
          <Box p={[(from + 13) / 2, 0.13, side * 7.55]} s={[13 - from, 0.26, 0.15]} c={P.curb} ink={0.01} />
          <Box p={[(27 + to) / 2, 0.13, side * 7.55]} s={[to - 27, 0.26, 0.15]} c={P.curb} ink={0.01} />
        </group>
      ))}
      {/* árboles y postes */}
      {Array.from({ length: Math.floor(len / 9) }).map((_, i) => {
        const x = from + 4 + i * 9;
        if (x > 11 && x < 29) return null;
        return (
          <group key={i}>
            <Tree p={[x, 0.24, 9.3]} s={0.9 + random(`t${i}`) * 0.3} c={ice > 0.5 ? "#e6f2f8" : P.leaf} />
            <Tree p={[x + 4.5, 0.24, -9.3]} s={0.9 + random(`u${i}`) * 0.3} c={ice > 0.5 ? "#e6f2f8" : P.leaf} />
            {i % 3 === 0 ? <Lamp p={[x + 2.2, 0.24, 8.2]} /> : null}
          </group>
        );
      })}
      {buildings
        ? blocks.map((b) => (
            <Building
              key={`${b.side}${b.i}`}
              p={[b.x, 0.24, b.side * 15]}
              ry={b.side === 1 ? 0 : Math.PI}
              w={b.w}
              d={6}
              h={b.h}
              wall={walls[b.i % walls.length]}
              trim={trims[b.i % trims.length]}
              name={random(`n${b.side}${b.i}`) > 0.45 ? shops[b.i % shops.length] : undefined}
            />
          ))
        : null}
      {/* semáforos */}
      <TrafficLight p={[13.8, 0.24, 8.0]} ry={0} red={lightRed} />
      <TrafficLight p={[26.2, 0.24, -8.0]} ry={Math.PI} red={lightRed} />
      <Hills />
    </group>
  );
};

// Granja: establo rojo, silo y vacas
const barnTex = () => textTexture("granja", { w: 1024, h: 220, bg: "#fff6e4", border: "#b23a2e", lines: [{ text: "ESTABLO LA PRADERA", color: "#b23a2e", size: 88, y: 112 }] });

export const Cow: React.FC<{ p: V3; ry?: number; sec: number; seed?: number }> = ({ p, ry = 0, sec, seed = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 1.0, 0]} s={[1.6, 0.8, 0.8]} c="#ffffff" ink={0.03} />
    <Box p={[0.3, 1.25, 0.41]} s={[0.5, 0.35, 0.02]} c={P.ink} ink={0} />
    <Box p={[-0.4, 0.9, -0.41]} s={[0.45, 0.4, 0.02]} c={P.ink} ink={0} />
    <group position={[0.95, 1.3, 0]} rotation={[0, 0, Math.sin(sec * 2 + seed) * 0.15 - 0.2]}>
      <Box s={[0.55, 0.5, 0.55]} c="#ffffff" ink={0.025} />
      <Box p={[0.3, -0.1, 0]} s={[0.12, 0.28, 0.45]} c="#f4b3b3" ink={0.015} />
      <Box p={[0.05, 0.3, 0.22]} s={[0.08, 0.15, 0.08]} c="#e8d8b0" ink={0} />
      <Box p={[0.05, 0.3, -0.22]} s={[0.08, 0.15, 0.08]} c="#e8d8b0" ink={0} />
    </group>
    {[0.55, -0.55].map((x) => [0.28, -0.28].map((z) => <Box key={`${x}${z}`} p={[x, 0.35, z]} s={[0.18, 0.7, 0.18]} c="#ffffff" ink={0.015} />))}
  </group>
);

export const Farm: React.FC<{ sec: number }> = ({ sec }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
      <planeGeometry args={[500, 500]} />
      <Toon color={P.grass} />
    </mesh>
    {/* camino de tierra */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow>
      <planeGeometry args={[200, 8]} />
      <Toon color="#d9b98a" />
    </mesh>
    {/* establo */}
    <group position={[2, 0, -14]}>
      <Box p={[0, 3.5, 0]} s={[14, 7, 10]} c="#c8483a" ink={0.05} />
      <mesh position={[0, 8.2, 0]} rotation={[0, 0, 0]} scale={[14.6 / 10.4, 1, 1]} castShadow>
        <cylinderGeometry args={[0.01, 7.6, 2.6, 4, 1, false, Math.PI / 4]} />
        <Toon color="#5a4f5f" />
      </mesh>
      <Box p={[0, 2.5, 5.05]} s={[4.4, 5, 0.12]} c="#f6efe0" ink={0.03} />
      <Box p={[0, 2.5, 5.12]} s={[0.25, 5, 0.06]} c="#c8483a" ink={0} r={[0, 0, 0.72]} />
      <Box p={[0, 2.5, 5.12]} s={[0.25, 5, 0.06]} c="#c8483a" ink={0} r={[0, 0, -0.72]} />
      <Sign p={[0, 6.0, 5.1]} w={7.5} h={1.6} tex={barnTex()} />
      <Cyl p={[9.5, 6, 0]} r1={2.4} h={12} c="#d8dde4" ink={0.04} />
      <Ball p={[9.5, 12, 0]} r={2.4} c="#9fb0c4" s={[1, 0.6, 1]} ink={0.04} />
    </group>
    {/* cerca */}
    {Array.from({ length: 22 }).map((_, i) => (
      <Box key={i} p={[-30 + i * 3, 0.6, -5.5]} s={[0.15, 1.2, 0.15]} c="#a0704a" ink={0.015} />
    ))}
    <Box p={[2, 0.9, -5.5]} s={[64, 0.12, 0.08]} c="#a0704a" ink={0.012} />
    <Box p={[2, 0.5, -5.5]} s={[64, 0.12, 0.08]} c="#a0704a" ink={0.012} />
    <Cow p={[-12, 0, -9]} ry={0.4} sec={sec} />
    <Cow p={[-7, 0, -11]} ry={-0.6} sec={sec} seed={2} />
    <Cow p={[16, 0, -8]} ry={2.6} sec={sec} seed={4} />
    {[-40, -28, 28, 40, 55].map((x, i) => (
      <Tree key={x} p={[x, 0, -12 - (i % 2) * 6]} s={1.2} />
    ))}
    {[-35, -18, 12, 30].map((x, i) => (
      <Tree key={x} p={[x, 0, 9 + (i % 2) * 5]} s={1.1} />
    ))}
    <Hills spread={1.2} />
  </group>
);

const rampTex = () =>
  textTexture("rampa25", {
    w: 400,
    h: 520,
    bg: "#ffd23f",
    border: "#2a2433",
    lines: [
      { text: "RAMPA", color: "#2a2433", size: 74, y: 110 },
      { text: "25", color: "#2a2433", size: 200, y: 290 },
      { text: "km/h", color: "#2a2433", size: 80, y: 440 },
    ],
  });

// Rampa de autopista: arco de radio R alrededor del origen, con barandal
export const RAMP_R = 34;
export const Ramp: React.FC = () => {
  const ring = useMemo(() => new RingGeometry(RAMP_R - 5, RAMP_R + 5, 96, 1, 0, Math.PI * 1.2), []);
  const lineRing = useMemo(() => new RingGeometry(RAMP_R - 0.08, RAMP_R + 0.08, 96, 1, 0, Math.PI * 1.2), []);
  const posts = [];
  for (let i = 0; i <= 60; i++) {
    const a = (i / 60) * Math.PI * 1.2;
    posts.push(<Box key={i} p={[Math.cos(a) * (RAMP_R + 5.4), 0.45, -Math.sin(a) * (RAMP_R + 5.4)]} s={[0.15, 0.9, 0.15]} c="#8a8f9c" ink={0.01} />);
  }
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[600, 600]} />
        <Toon color={P.grass} />
      </mesh>
      <mesh geometry={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <Toon color={P.road} side={DoubleSide} />
      </mesh>
      <mesh geometry={lineRing} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <meshBasicMaterial color={P.roadLine} side={DoubleSide} />
      </mesh>
      {posts}
      {/* riel del barandal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.8, 0]}>
        <ringGeometry args={[RAMP_R + 5.3, RAMP_R + 5.55, 96, 1, 0, Math.PI * 1.2]} />
        <Toon color="#b4b9c4" side={DoubleSide} />
      </mesh>
      {/* letrero 25 */}
      <group position={[RAMP_R + 7, 0, -4]} rotation={[0, -Math.PI / 2 + 0.3, 0]}>
        <Cyl p={[0, 1.6, 0]} r1={0.07} h={3.2} c="#6a6f7c" ink={0.012} />
        <Sign p={[0, 3.4, 0.08]} w={1.4} h={1.82} tex={rampTex()} />
      </group>
      {[[-20, 25], [10, 40], [50, 10], [48, -30], [-30, -10], [5, -2], [-8, 8], [15, -15]].map(([x, z], i) => (
        <Tree key={i} p={[x, 0, z]} s={1.3} />
      ))}
      <Hills spread={1.4} />
    </group>
  );
};

// Pista de pruebas con conos
export const TestTrack: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
      <planeGeometry args={[400, 400]} />
      <Toon color="#c9d98f" />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow>
      <planeGeometry args={[140, 14]} />
      <Toon color={P.road2} />
    </mesh>
    {Array.from({ length: 16 }).map((_, i) => (
      <group key={i} position={[-30 + i * 4, 0, 7.5 * (i % 2 ? 1 : -1)]}>
        <Cyl p={[0, 0.4, 0]} r1={0.3} r2={0.04} h={0.8} c="#ff7a2a" ink={0.015} />
        <Cyl p={[0, 0.45, 0]} r1={0.2} h={0.12} c="#ffffff" ink={0} />
      </group>
    ))}
    <Hills spread={1.2} />
  </group>
);

// Interior de un tanque: túnel de acero pulido (cámara dentro). Eje X, radio r.
export const TankInside: React.FC<{ len?: number; r?: number; holes?: number; light?: number }> = ({ len = 14, r = 1.2, light = 1 }) => (
  <group>
    <mesh rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[r, r, len, 48, 1, true]} />
      <Toon color="#dde4ec" emissive="#ffffff" emissiveIntensity={0.08 * light} side={BackSide} />
    </mesh>
    {Array.from({ length: 8 }).map((_, i) => (
      <mesh key={i} position={[-len / 2 + 1 + i * (len / 8), 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[r - 0.005, 0.012, 6, 64]} />
        <meshBasicMaterial color="#6d7686" />
      </mesh>
    ))}
    {/* escotilla de luz arriba */}
    <mesh position={[0, r - 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.32, 32]} />
      <meshBasicMaterial color="#fffbe8" />
    </mesh>
    <mesh position={[-len / 2 + 0.01, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <circleGeometry args={[r, 48]} />
      <Toon color="#cfd7e1" side={DoubleSide} />
    </mesh>
    <mesh position={[len / 2 - 0.01, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <circleGeometry args={[r, 48]} />
      <Toon color="#cfd7e1" side={DoubleSide} />
    </mesh>
  </group>
);

// Gérmenes de caricatura
export const Germ: React.FC<{ p: V3; c: string; sec: number; seed: number; s?: number }> = ({ p, c, sec, seed, s = 1 }) => {
  const wob = 1 + Math.sin(sec * 5 + seed) * 0.08;
  return (
    <group position={[p[0], p[1] + Math.sin(sec * 3 + seed) * 0.02, p[2]]} scale={s}>
      <Ball r={0.09} c={c} s={[wob, 2 - wob, 1]} ink={0.012} />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <Ball key={i} p={[Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0]} r={0.022} c={c} ink={0} />;
      })}
      <Ball p={[-0.03, 0.02, 0.08]} r={0.022} c="#ffffff" ink={0} />
      <Ball p={[0.03, 0.02, 0.08]} r={0.022} c="#ffffff" ink={0} />
      <Ball p={[-0.03, 0.02, 0.098]} r={0.01} c={P.ink} ink={0} />
      <Ball p={[0.03, 0.02, 0.098]} r={0.01} c={P.ink} ink={0} />
    </group>
  );
};

// Plato hondo con sopa que se ladea
export const Bowl: React.FC<{ tilt: number; sec: number }> = ({ tilt, sec }) => (
  <group>
    <mesh rotation={[Math.PI, 0, 0]} position={[0, 0.6, 0]} castShadow>
      <sphereGeometry args={[1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2.2]} />
      <Toon color="#f6f1e6" side={DoubleSide} />
    </mesh>
    <mesh position={[0, 0.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.99, 0.04, 8, 48]} />
      <Toon color="#3f8fd0" />
    </mesh>
    <mesh position={[0, 0.54 + tilt * 0.05, 0]} rotation={[-Math.PI / 2, tilt * 0.12, Math.sin(sec * 2) * 0.01]}>
      <circleGeometry args={[0.96, 40]} />
      <Toon color="#f0a84a" emissive="#f0a84a" emissiveIntensity={0.15} />
    </mesh>
    {[[0.3, 0.2], [-0.25, -0.3], [-0.1, 0.4], [0.4, -0.25]].map(([x, z], i) => (
      <Ball key={i} p={[x, 0.57, z]} r={0.08} c={i % 2 ? "#5cb84f" : "#f06a3a"} s={[1, 0.4, 1]} ink={0.01} />
    ))}
    <Cyl p={[0, -0.3, 0]} r1={0.45} h={0.1} c="#f6f1e6" ink={0.02} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.36, 0]} receiveShadow>
      <circleGeometry args={[6, 40]} />
      <Toon color="#e8c99a" />
    </mesh>
  </group>
);

// Agua para la lancha
export const Water: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[300, 300]} />
      <Toon color="#6cc6d9" />
    </mesh>
    <Hills spread={1} z={-60} />
  </group>
);
