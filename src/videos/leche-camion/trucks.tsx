import { useMemo } from "react";
import { DoubleSide, Shape, Path } from "three";
import { Ball, Box, Cyl, Ink, P, Sign, TankDecal, textTexture, Toon, type V3 } from "./kit";
import { Liquid, waveSurf } from "./liquid";
import { levelFor } from "./motion";
import { ANITA, Driver, NOVATO, Wheel, type Mood } from "./people";

// Medidas (metros). El camión mira a +X; el origen está en el suelo, en la defensa delantera.
export const TANK = { x0: -6.3, x1: -18.3, r: 1.2, y: 2.55 };
export const TANK_CX = (TANK.x0 + TANK.x1) / 2;
export const TANK_LEN = TANK.x0 - TANK.x1;

export const Tire: React.FC<{ p: V3; r?: number; w?: number; spin?: number; dual?: boolean }> = ({
  p,
  r = 0.52,
  w = 0.34,
  spin = 0,
  dual,
}) => (
  <group position={p} rotation={[Math.PI / 2, 0, 0]}>
    <group rotation={[0, spin, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[r, r, w, 24]} />
        <Toon color={P.tire} />
        <Ink t={0.025} />
      </mesh>
      <Cyl p={[0, w / 2 + 0.01, 0]} r1={r * 0.55} h={0.04} c={P.hub} ink={0.015} />
      <Box p={[0, w / 2 + 0.035, 0]} s={[r * 0.5, 0.02, 0.06]} c="#9aa1ad" ink={0} />
      <Cyl p={[0, w / 2 + 0.03, 0]} r1={r * 0.18} h={0.05} c="#9aa1ad" ink={0} />
      {dual ? <Cyl p={[0, -w / 2 - 0.01, 0]} r1={r * 0.55} h={0.04} c={P.hub} ink={0} /> : null}
    </group>
  </group>
);

const Axle: React.FC<{ x: number; half: number; spin: number; dual?: boolean }> = ({ x, half, spin, dual }) => (
  <>
    <Tire p={[x, 0.52, half]} spin={spin} dual={dual} w={dual ? 0.55 : 0.34} />
    <Tire p={[x, 0.52, -half]} spin={-spin} dual={dual} w={dual ? 0.55 : 0.34} />
  </>
);

export type CabProps = {
  color: string;
  trim: string;
  sec: number;
  spin: number;
  people?: { left?: Mood; right?: Mood; leftLook?: "anita" | "novato"; rightLook?: "anita" | "novato"; wheel?: number; noGlass?: boolean; leftGaze?: [number, number]; rightGaze?: [number, number] };
  lights?: boolean;
};

// Tractocamión de nariz larga
export const Tractor: React.FC<CabProps> = ({ color, trim, sec, spin, people, lights }) => {
  const glass = P.glass;
  const look = (k?: "anita" | "novato") => (k === "anita" ? ANITA : NOVATO);
  return (
    <group>
      {/* chasis */}
      <Box p={[-3.6, 0.95, 0.55]} s={[7.4, 0.25, 0.18]} c="#3a3842" ink={0.015} />
      <Box p={[-3.6, 0.95, -0.55]} s={[7.4, 0.25, 0.18]} c="#3a3842" ink={0.015} />
      {/* defensa y parrilla */}
      <Box p={[-0.05, 0.75, 0]} s={[0.3, 0.4, 2.55]} c={P.chrome} ink={0.025} />
      <Box p={[-0.35, 1.6, 0]} s={[0.12, 1.25, 1.2]} c={P.chrome} ink={0.025} />
      {[-0.4, -0.2, 0, 0.2, 0.4].map((z) => (
        <Box key={z} p={[-0.28, 1.6, z]} s={[0.04, 1.1, 0.05]} c="#9aa1ad" ink={0} />
      ))}
      {/* cofre */}
      <Box p={[-1.35, 1.55, 0]} s={[1.95, 1.2, 1.55]} c={color} ink={0.03} />
      <Box p={[-1.35, 2.2, 0]} s={[1.9, 0.12, 1.45]} c={color} ink={0.02} />
      {/* salpicaderas */}
      <Box p={[-1.1, 1.18, 1.0]} s={[1.6, 0.18, 0.55]} c={color} ink={0.025} />
      <Box p={[-1.1, 1.18, -1.0]} s={[1.6, 0.18, 0.55]} c={color} ink={0.025} />
      {/* faros */}
      <Box p={[-0.32, 1.2, 1.0]} s={[0.12, 0.28, 0.42]} c="#fff7d6" glow={lights ? 0.8 : 0.3} ink={0.02} />
      <Box p={[-0.32, 1.2, -1.0]} s={[0.12, 0.28, 0.42]} c="#fff7d6" glow={lights ? 0.8 : 0.3} ink={0.02} />
      {/* cabina: parte baja */}
      <Box p={[-3.35, 1.85, 0]} s={[2.3, 1.0, 2.45]} c={color} ink={0.03} />
      <Box p={[-3.35, 1.42, 0]} s={[2.35, 0.14, 2.5]} c={trim} ink={0.02} />
      {/* franja turquesa */}
      <Box p={[-3.35, 2.18, 1.23]} s={[2.32, 0.12, 0.02]} c={P.teal} ink={0} />
      <Box p={[-3.35, 2.18, -1.23]} s={[2.32, 0.12, 0.02]} c={P.teal} ink={0} />
      {/* postes de ventanas */}
      <Box p={[-2.27, 2.95, 1.17]} s={[0.14, 1.2, 0.14]} c={trim} ink={0.02} />
      <Box p={[-2.27, 2.95, -1.17]} s={[0.14, 1.2, 0.14]} c={trim} ink={0.02} />
      <Box p={[-2.27, 2.95, 0]} s={[0.1, 1.2, 0.1]} c={trim} ink={0.015} />
      <Box p={[-4.42, 2.95, 1.17]} s={[0.14, 1.2, 0.14]} c={trim} ink={0.02} />
      <Box p={[-4.42, 2.95, -1.17]} s={[0.14, 1.2, 0.14]} c={trim} ink={0.02} />
      <Box p={[-3.35, 2.95, 1.17]} s={[0.1, 1.2, 0.1]} c={trim} ink={0.015} />
      <Box p={[-3.35, 2.95, -1.17]} s={[0.1, 1.2, 0.1]} c={trim} ink={0.015} />
      {/* pared trasera */}
      <Box p={[-4.45, 2.95, 0]} s={[0.12, 1.2, 2.3]} c={color} ink={0.02} />
      {/* techo y visera con luces */}
      <Box p={[-3.35, 3.62, 0]} s={[2.35, 0.16, 2.5]} c={trim} ink={0.025} />
      <Box p={[-2.15, 3.5, 0]} s={[0.3, 0.12, 2.5]} c={trim} ink={0.02} />
      {[-0.8, -0.3, 0.3, 0.8].map((z) => (
        <Box key={z} p={[-2.0, 3.48, z]} s={[0.06, 0.07, 0.18]} c="#ffcc33" glow={0.9} ink={0} />
      ))}
      {/* deflector de aire */}
      <mesh position={[-3.9, 4.0, 0]} rotation={[0, 0, 0.35]} castShadow>
        <boxGeometry args={[1.2, 0.7, 2.3]} />
        <Toon color={trim} />
        <Ink t={0.025} />
      </mesh>
      {/* vidrios */}
      {people?.noGlass ? null : (
        <mesh position={[-2.26, 2.95, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[2.3, 1.15]} />
          <Toon color={glass} opacity={0.22} side={DoubleSide} />
        </mesh>
      )}
      {[1.19, -1.19].map((z) => (
        <mesh key={z} position={[-3.35, 2.95, z]}>
          <planeGeometry args={[2.1, 1.15]} />
          <Toon color={glass} opacity={0.25} side={DoubleSide} />
        </mesh>
      ))}
      {/* interior: tablero, asientos, volante */}
      <Box p={[-2.55, 2.35, 0]} s={[0.4, 0.25, 2.2]} c="#3b3f5c" ink={0.015} />
      <Box p={[-4.1, 2.25, 0.55]} s={[0.25, 1.1, 0.75]} c="#2f3552" ink={0.015} />
      <Box p={[-4.1, 2.25, -0.55]} s={[0.25, 1.1, 0.75]} c="#2f3552" ink={0.015} />
      <Wheel p={[-2.95, 2.55, -0.55]} r={[0, Math.PI / 2, 0.55]} turn={people?.wheel ?? 0} />
      {people ? (
        <>
          <Driver
            p={[-3.65, 1.62, -0.55]}
            look={look(people.leftLook ?? "novato")}
            mood={people.left ?? "calm"}
            sec={sec}
            seed={1}
            arms="wheel"
            gaze={people.leftGaze}
          />
          <Driver
            p={[-3.65, 1.62, 0.55]}
            look={look(people.rightLook ?? "anita")}
            mood={people.right ?? "sleep"}
            sec={sec}
            seed={2}
            arms="fold"
            gaze={people.rightGaze}
          />
        </>
      ) : null}
      {/* escalón y tanque de diésel */}
      <Cyl p={[-3.4, 1.05, 1.1]} rot={[0, 0, Math.PI / 2]} r1={0.32} h={1.4} c={P.chrome} ink={0.02} />
      <Cyl p={[-3.4, 1.05, -1.1]} rot={[0, 0, Math.PI / 2]} r1={0.32} h={1.4} c={P.chrome} ink={0.02} />
      {/* escapes */}
      <Cyl p={[-4.62, 3.3, 1.12]} r1={0.09} h={3.2} c={P.chrome} ink={0.015} />
      <Cyl p={[-4.62, 3.3, -1.12]} r1={0.09} h={3.2} c={P.chrome} ink={0.015} />
      {/* quinta rueda */}
      <Box p={[-5.8, 1.15, 0]} s={[1.4, 0.15, 1.6]} c="#3a3842" ink={0.015} />
      <Box p={[-5.5, 1.0, 1.05]} s={[2.4, 0.08, 0.6]} c="#3a3842" ink={0.01} />
      <Box p={[-5.5, 1.0, -1.05]} s={[2.4, 0.08, 0.6]} c="#3a3842" ink={0.01} />
      <Axle x={-1.25} half={1.0} spin={spin} />
      <Axle x={-5.15} half={0.95} spin={spin} dual />
      <Axle x={-6.45} half={0.95} spin={spin} dual />
    </group>
  );
};

// Pared con agujeros (rompeolas)
export const Baffle: React.FC<{ x: number; r: number; color?: string; opacity?: number }> = ({ x, r, color = "#aeb8c6", opacity = 1 }) => {
  const shape = useMemo(() => {
    const s = new Shape();
    s.absarc(0, 0, r, 0, Math.PI * 2, false);
    const holes: [number, number, number][] = [[0, 0, r * 0.28]];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      holes.push([Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.12]);
    }
    holes.forEach(([hx, hy, hr]) => {
      const h = new Path();
      h.absarc(hx, hy, hr, 0, Math.PI * 2, true);
      s.holes.push(h);
    });
    return s;
  }, [r]);
  return (
    <mesh position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <extrudeGeometry args={[shape, { depth: 0.05, bevelEnabled: false, curveSegments: 24 }]} />
      <Toon color={color} side={DoubleSide} opacity={opacity} />
    </mesh>
  );
};

export type TankProps = {
  sec: number;
  spin: number;
  steel?: string;
  stripe?: string;
  label?: "leche" | "gasolina";
  cutaway?: number; // 0 opaco, 1 transparente con líquido
  fill?: number;
  wave?: number;
  roll?: number; // inclinación del líquido hacia un lado (curva)
  baffles?: number; // número de paredes internas
  liquid?: string;
  splash?: number;
  bed?: boolean;
};

const milkTex = () =>
  textTexture("tank-leche", {
    w: 1024,
    h: 256,
    lines: [{ text: "LECHE  FRESCA", color: "#1f4f9e", size: 120, y: 132 }],
  });
const gasTex = () =>
  textTexture("tank-gas", {
    w: 1024,
    h: 256,
    lines: [{ text: "GASOLINA", color: "#c2331f", size: 140, y: 132 }],
  });
const placard = () =>
  textTexture("placa-1203", {
    w: 256,
    h: 256,
    bg: "#ff5a2a",
    border: "#ffffff",
    lines: [
      { text: "🔥", color: "#ffffff", size: 90, y: 100 },
      { text: "1203", color: "#ffffff", size: 64, y: 196 },
    ],
  });

// Semirremolque con tanque cilíndrico, pasarela y barandal
export const Tanker: React.FC<TankProps> = ({
  sec,
  spin,
  steel = P.steel,
  stripe = P.teal,
  label = "leche",
  cutaway = 0,
  fill = 0.25,
  wave = 0,
  roll = 0,
  baffles = 0,
  liquid = P.milk,
  bed = true,
}) => {
  const { r, y } = TANK;
  const cx = TANK_CX;
  const len = TANK_LEN;
  const shellOpacity = 1 - cutaway * 0.7;
  const level = levelFor(fill, r * 0.96);
  const bafflesX: number[] = [];
  for (let i = 1; i <= baffles; i++) bafflesX.push(-len / 2 + (i * len) / (baffles + 1));
  const surf = baffles
    ? (x: number, z: number) => {
        // con paredes cada compartimento solo se ladea un poco
        let seg = 0;
        for (let i = 0; i < bafflesX.length; i++) if (x > bafflesX[i]) seg = i + 1;
        const a = seg === 0 ? -len / 2 : bafflesX[seg - 1];
        const b = seg === bafflesX.length ? len / 2 : bafflesX[seg];
        const mid = (a + b) / 2;
        const ripple = 0.04 * Math.sin(x * 4 - sec * 9 + seg) * Math.abs(wave);
        return level + wave * 0.12 * (x - mid) + ripple + roll * z * 0.3;
      }
    : waveSurf(level, wave, len, r * 0.96, roll, sec);
  return (
    <group>
      {/* bastidor */}
      <Box p={[cx, 1.2, 0.5]} s={[len - 0.5, 0.2, 0.16]} c="#3a3842" ink={0.015} />
      <Box p={[cx, 1.2, -0.5]} s={[len - 0.5, 0.2, 0.16]} c="#3a3842" ink={0.015} />
      {[TANK.x0 - 1.2, cx, TANK.x1 + 2.5].map((x) => (
        <Box key={x} p={[x, 1.4, 0]} s={[0.3, 0.4, 1.4]} c="#4a4752" ink={0.015} />
      ))}
      {/* patas de apoyo */}
      <Box p={[TANK.x0 - 1.4, 0.75, 0.75]} s={[0.12, 0.8, 0.12]} c="#4a4752" ink={0.012} />
      <Box p={[TANK.x0 - 1.4, 0.75, -0.75]} s={[0.12, 0.8, 0.12]} c="#4a4752" ink={0.012} />
      {/* tanque */}
      <group position={[cx, y, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow={cutaway < 0.5} receiveShadow>
          <cylinderGeometry args={[r, r, len, 40, 1, true]} />
          <Toon color={cutaway > 0.5 ? "#b9d6ec" : steel} emissive="#ffffff" emissiveIntensity={0.06} opacity={shellOpacity} side={DoubleSide} />
          {cutaway < 0.5 ? <Ink t={0.035} /> : null}
        </mesh>
        {/* tapas redondeadas */}
        {[len / 2, -len / 2].map((x) => (
          <mesh key={x} position={[x, 0, 0]} scale={[0.32, 1, 1]} castShadow={cutaway < 0.5}>
            <sphereGeometry args={[r, 32, 20, x > 0 ? 0 : Math.PI, Math.PI]} />
            <Toon color={cutaway > 0.5 ? "#b9d6ec" : steel} opacity={shellOpacity} side={DoubleSide} />
            {cutaway < 0.5 ? <Ink t={0.03} /> : null}
          </mesh>
        ))}
        {/* anillos de refuerzo */}
        {[-len / 2 + 0.3, -len / 4, 0, len / 4, len / 2 - 0.3].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[r + 0.01, 0.035, 8, 40]} />
            <Toon color={cutaway > 0.5 ? "#5d7a96" : P.steel2} opacity={cutaway > 0.5 ? 0.9 : 1} />
          </mesh>
        ))}
        {/* franja */}
        {cutaway < 0.5 ? (
          <>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[r + 0.012, r + 0.012, len - 0.8, 40, 1, true, Math.PI * 0.42, Math.PI * 0.16]} />
              <Toon color={stripe} side={DoubleSide} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[r + 0.012, r + 0.012, len - 0.8, 40, 1, true, Math.PI * 1.42, Math.PI * 0.16]} />
              <Toon color={stripe} side={DoubleSide} />
            </mesh>
            <TankDecal x={0.6} len={6} r={r + 0.02} y={0} side={1} arc={0.8} tex={label === "leche" ? milkTex() : gasTex()} />
            <TankDecal x={0.6} len={6} r={r + 0.02} y={0} side={-1} arc={0.8} tex={label === "leche" ? milkTex() : gasTex()} />
          </>
        ) : null}
        {label === "gasolina" && cutaway < 0.5 ? (
          <>
            <Sign p={[-len / 2 - 0.42, -0.2, 0]} r={[0, -Math.PI / 2, Math.PI / 4]} w={0.6} h={0.6} tex={placard()} />
            <Sign p={[-3.6, -0.5, r * 0.92]} r={[0, 0, Math.PI / 4]} w={0.55} h={0.55} tex={placard()} />
          </>
        ) : null}
        {/* líquido */}
        {cutaway > 0.01 ? <Liquid len={len - 0.1} r={r * 0.96} surf={surf} color={liquid} glow={0.02} opacity={liquid === P.gas ? 0.92 : 1} /> : null}
        {bafflesX.map((x) => (
          <Baffle key={x} x={x - 0.025} r={r * 0.97} opacity={cutaway > 0.5 ? 0.92 : 1} />
        ))}
        {/* domos de las escotillas */}
        {(cutaway > 0.5 ? [] : [-3.5, 0, 3.5]).map((x) => (
          <group key={x} position={[x, r, 0]}>
            <Cyl p={[0, 0.06, 0]} r1={0.36} h={0.16} c={P.steel2} ink={0.02} />
            <Cyl p={[0, 0.17, 0]} r1={0.3} r2={0.22} h={0.08} c={P.steel} ink={0.015} />
          </group>
        ))}
        {/* pasarela y barandal (se quitan en el corte para ver la leche) */}
        {cutaway > 0.5 ? null : <Box p={[0, r + 0.2, 0]} s={[len - 1, 0.06, 0.7]} c="#8c95a3" ink={0.015} />}
        {(cutaway > 0.5 ? [] : [-0.42, 0.42]).map((z) => (
          <group key={z}>
            <Box p={[0, r + 0.82, z]} s={[len - 1.2, 0.05, 0.05]} c="#5d6573" ink={0.01} />
            <Box p={[0, r + 0.52, z]} s={[len - 1.2, 0.04, 0.04]} c="#5d6573" ink={0} />
            {[-5, -3.75, -2.5, -1.25, 0, 1.25, 2.5, 3.75, 5].map((x) => (
              <Box key={x} p={[x, r + 0.52, z]} s={[0.05, 0.62, 0.05]} c="#5d6573" ink={0} />
            ))}
          </group>
        ))}
        {/* escalera trasera */}
        {[-0.3, 0.3].map((z) => (
          <Box key={z} p={[-len / 2 - 0.45, 0.2, z]} s={[0.05, 2.6, 0.05]} c="#5d6573" ink={0} />
        ))}
        {[-0.8, -0.3, 0.2, 0.7, 1.2].map((yy) => (
          <Box key={yy} p={[-len / 2 - 0.45, yy, 0]} s={[0.05, 0.04, 0.6]} c="#5d6573" ink={0} />
        ))}
      </group>
      {/* defensa trasera con franjas */}
      {bed ? (
        <>
          <Box p={[TANK.x1 + 0.2, 0.75, 0]} s={[0.15, 0.22, 2.4]} c="#ffffff" ink={0.02} />
          {[-1.0, -0.6, -0.2, 0.2, 0.6, 1.0].map((z) => (
            <Box key={z} p={[TANK.x1 + 0.12, 0.75, z]} s={[0.02, 0.2, 0.2]} c={P.red} ink={0} />
          ))}
          <Box p={[TANK.x1 + 0.2, 1.15, 0.95]} s={[0.1, 0.18, 0.35]} c={P.red} glow={0.6} ink={0.015} />
          <Box p={[TANK.x1 + 0.2, 1.15, -0.95]} s={[0.1, 0.18, 0.35]} c={P.red} glow={0.6} ink={0.015} />
          {/* loderas */}
          <Box p={[TANK.x1 + 0.7, 0.75, 1.0]} s={[0.05, 0.7, 0.6]} c="#2e2c33" ink={0} />
          <Box p={[TANK.x1 + 0.7, 0.75, -1.0]} s={[0.05, 0.7, 0.6]} c="#2e2c33" ink={0} />
        </>
      ) : null}
      <Axle x={TANK.x1 + 2.6} half={0.95} spin={spin} dual />
      <Axle x={TANK.x1 + 1.3} half={0.95} spin={spin} dual />
    </group>
  );
};

export type TruckProps = {
  p?: V3;
  ry?: number;
  sec: number;
  x?: number; // avance a lo largo de su eje
  pitch?: number;
  bodyRoll?: number;
  cab?: "milk" | "gas" | "test";
  tank?: Omit<TankProps, "sec" | "spin">;
  people?: CabProps["people"];
  hideCab?: boolean;
};

// Camión completo. El tanque cabecea con la ola (pivote en la quinta rueda).
export const Truck: React.FC<TruckProps> = ({ p = [0, 0, 0], ry = 0, sec, x = 0, pitch = 0, bodyRoll = 0, cab = "milk", tank, people, hideCab }) => {
  const spin = -x / 0.52;
  const color = cab === "milk" ? P.blue : cab === "gas" ? P.gasCab : "#f08a24";
  const trim = cab === "milk" ? P.cream : cab === "gas" ? "#f3f0ea" : "#f6e0b4";
  const steel = cab === "test" ? "#f39a2b" : cab === "gas" ? "#c9d1db" : P.steel;
  const stripe = cab === "milk" ? P.teal : cab === "gas" ? "#ff8a2a" : "#ffd23f";
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <group position={[x, 0, 0]}>
        <group position={[-5.8, 1.2, 0]} rotation={[bodyRoll, 0, pitch]}>
          <group position={[5.8, -1.2, 0]}>
            {hideCab ? null : <Tractor color={color} trim={trim} sec={sec} spin={spin} people={people} />}
          </group>
        </group>
        <group position={[-12, 0.6, 0]} rotation={[bodyRoll * 1.4, 0, pitch * 0.7]}>
          <group position={[12, -0.6, 0]}>
            <Tanker
              sec={sec}
              spin={spin}
              steel={steel}
              stripe={stripe}
              label={cab === "gas" ? "gasolina" : "leche"}
              liquid={cab === "gas" ? P.gas : P.milk}
              {...tank}
            />
          </group>
        </group>
      </group>
    </group>
  );
};

const stickerTex = () =>
  textTexture("sticker-vacas", {
    w: 1024,
    h: 256,
    bg: "#fffdf4",
    border: "#1f4f9e",
    lines: [
      { text: "YO FRENO", color: "#1f4f9e", size: 92, y: 82 },
      { text: "POR LAS VACAS 🐄", color: "#e8453c", size: 80, y: 180 },
    ],
  });

// Coche compacto (hatchback) amarillo con calcomanía en la defensa
export const Hatchback: React.FC<{ p?: V3; ry?: number; color?: string; sticker?: boolean; spin?: number }> = ({
  p = [0, 0, 0],
  ry = 0,
  color = "#ffcf2e",
  sticker = true,
  spin = 0,
}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0.72, 0]} s={[3.9, 0.75, 1.8]} c={color} ink={0.03} />
    <Box p={[-0.35, 1.38, 0]} s={[2.5, 0.62, 1.6]} c={color} ink={0.03} />
    <Box p={[0.95, 1.36, 0]} s={[0.05, 0.5, 1.4]} r={[0, 0, -0.5]} c={P.glass} ink={0} />
    <Box p={[-1.62, 1.36, 0]} s={[0.05, 0.5, 1.4]} r={[0, 0, 0.25]} c={P.glass} ink={0.012} />
    <Box p={[-0.35, 1.38, 0.81]} s={[2.2, 0.45, 0.02]} c={P.glass} ink={0} />
    <Box p={[-0.35, 1.38, -0.81]} s={[2.2, 0.45, 0.02]} c={P.glass} ink={0} />
    <Box p={[-1.98, 0.55, 0]} s={[0.12, 0.3, 1.85]} c="#4a4752" ink={0.015} />
    <Box p={[1.98, 0.55, 0]} s={[0.12, 0.3, 1.85]} c="#4a4752" ink={0.015} />
    <Box p={[-1.96, 0.95, 0.7]} s={[0.06, 0.18, 0.3]} c={P.red} glow={0.5} ink={0.01} />
    <Box p={[-1.96, 0.95, -0.7]} s={[0.06, 0.18, 0.3]} c={P.red} glow={0.5} ink={0.01} />
    <Box p={[1.96, 0.9, 0.62]} s={[0.06, 0.16, 0.35]} c="#fff7d6" glow={0.5} ink={0.01} />
    <Box p={[1.96, 0.9, -0.62]} s={[0.06, 0.16, 0.35]} c="#fff7d6" glow={0.5} ink={0.01} />
    {sticker ? <Sign p={[-2.05, 0.6, 0]} r={[0, -Math.PI / 2, 0]} w={1.2} h={0.3} tex={stickerTex()} /> : null}
    {[1.25, -1.25].map((x) =>
      [0.85, -0.85].map((z) => <Tire key={`${x}${z}`} p={[x, 0.36, z]} r={0.36} w={0.24} spin={spin} />),
    )}
  </group>
);

// Lancha de remos sobre agua
export const Rowboat: React.FC<{ sec: number; rock: number }> = ({ sec, rock }) => (
  <group rotation={[Math.sin(sec * 3) * 0.12 * rock, 0, Math.sin(sec * 2.2) * 0.06 * rock]} position={[0, 0.35 + Math.sin(sec * 3) * 0.05, 0]}>
    <Driver p={[0.75, 0.0, 0]} look={NOVATO} mood="worried" sec={sec} seed={1} scale={0.8} />
    <Driver p={[-0.75, 0.0, 0]} ry={-Math.PI / 2} look={ANITA} mood="sleep" sec={sec} seed={2} scale={0.8} />
    <mesh scale={[1.8, 0.5, 0.75]} position={[0, 0.15, 0]} castShadow>
      <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      <Toon color="#c8743f" side={DoubleSide} />
      <Ink t={0.03} />
    </mesh>
    <Box p={[0, 0.12, 0]} s={[0.25, 0.06, 1.3]} c="#e8b07a" ink={0.012} />
    <Box p={[0, 0.16, 0.75]} r={[0.3, 0.4, 0.2]} s={[1.9, 0.05, 0.06]} c="#e8b07a" ink={0.012} />
    <Box p={[0, 0.16, -0.75]} r={[-0.3, -0.4, 0.2]} s={[1.9, 0.05, 0.06]} c="#e8b07a" ink={0.012} />
    <Ball p={[0, 0.1, 0]} r={0.01} c="#fff" ink={0} />
  </group>
);
