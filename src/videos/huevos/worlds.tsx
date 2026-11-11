import { useMemo } from "react";
import { C } from "../../shared/diorama/palette";
import { BlobShadow, Ground, SunsetLights } from "../../shared/diorama/Stage";
import {
  clamp01,
  io,
  lerp,
  lin,
  pop,
  pulse,
  rng,
  sm,
  track,
} from "../../shared/diorama/math";
import type { Pose, V3 } from "../../shared/diorama/math";
import { Bacterium, Carton, Egg, EGG_LOW, Hen, Instances, Nest } from "./kit";
import { cue } from "./timing";

// ---------- Planta de lavado: banda, regadera de agua tibia y empaque ----------

const BELT_FROM = -4;
const BELT_LENGTH = 7.5;
const BELT_SPEED = 0.6;
const EGG_GAP = 0.75;
const BELT_Y = 1.0;
// Desfase para que un huevo entre a la regadera justo en «pero ese baño tiene un costo»
const beltPhase = (anchor: number, x: number): number =>
  x - BELT_FROM - (2 * EGG_GAP + BELT_SPEED * anchor);

const sprayRandom = rng(14);
const SPRAY = new Array(64).fill(0).map(() => ({
  x: (sprayRandom() - 0.5) * 0.9,
  z: (sprayRandom() - 0.5) * 0.5,
  phase: sprayRandom(),
  speed: 1.6 + sprayRandom() * 0.8,
}));
const STEAM = new Array(9).fill(0).map(() => ({
  x: (sprayRandom() - 0.5) * 1.2,
  phase: sprayRandom(),
  s: 0.25 + sprayRandom() * 0.25,
}));

type PlantProps = {
  sec: number;
  phase: number;
  // 1 la regadera lava, 0 está cerrada
  water: number;
  // Con el agua cerrada la cutícula se queda
  keepCoat: boolean;
  packFrom: number;
};

const Plant: React.FC<PlantProps> = ({ sec, phase, water, keepCoat, packFrom }) => {
  const eggs = new Array(10).fill(0).map((_, i) => {
    const travel = (((i * EGG_GAP + BELT_SPEED * sec + phase) % BELT_LENGTH) + BELT_LENGTH) % BELT_LENGTH;
    return { x: BELT_FROM + travel, travel };
  });
  const packed = Math.max(0, Math.floor(((sec - packFrom) * BELT_SPEED) / EGG_GAP) + 5);
  return (
    <>
      <SunsetLights center={[0, 1, 0]} />
      <fog attach="fog" args={["#3a6468", 18, 120]} />
      <Ground color="#24403d" seed={9} />
      {/* Siluetas de la planta al fondo */}
      {[
        { p: [-9, 3, -16], s: [7, 6, 5] },
        { p: [2, 4.5, -22], s: [9, 9, 6] },
        { p: [12, 2.5, -18], s: [8, 5, 5] },
      ].map((block, i) => (
        <mesh key={i} position={block.p as V3}>
          <boxGeometry args={block.s as V3} />
          <meshStandardMaterial color="#17414b" roughness={1} />
        </mesh>
      ))}
      {[-11, 5].map((x) => (
        <mesh key={x} position={[x, 7, -20]}>
          <cylinderGeometry args={[1.6, 2, 14, 20]} />
          <meshStandardMaterial color="#17414b" roughness={1} />
        </mesh>
      ))}

      {/* Banda */}
      <mesh position={[-0.2, BELT_Y - 0.72 * 0.2 - 0.08, 0]}>
        <boxGeometry args={[8.2, 0.16, 0.9]} />
        <meshStandardMaterial color="#1f4a54" roughness={0.6} />
      </mesh>
      <mesh position={[-0.2, BELT_Y - 0.135, 0]}>
        <boxGeometry args={[8.2, 0.03, 0.7]} />
        <meshStandardMaterial color="#0f2a31" roughness={0.9} />
      </mesh>
      {new Array(17).fill(0).map((_, i) => {
        const x = -4.2 + ((i * 0.5 + sec * BELT_SPEED) % 8.2);
        return (
          <mesh key={i} position={[x, BELT_Y - 0.118, 0]}>
            <boxGeometry args={[0.05, 0.01, 0.7]} />
            <meshStandardMaterial color="#2c6672" />
          </mesh>
        );
      })}
      {[-3.8, -1.3, 1.2, 3.6].map((x) => (
        <group key={x}>
          {[-0.36, 0.36].map((z) => (
            <mesh key={z} position={[x, (BELT_Y - 0.3) / 2, z]}>
              <cylinderGeometry args={[0.05, 0.05, BELT_Y - 0.3, 10]} />
              <meshStandardMaterial color="#1f4a54" />
            </mesh>
          ))}
        </group>
      ))}

      {/* Arco de la regadera */}
      <mesh position={[0, 1.35, -0.62]}>
        <cylinderGeometry args={[0.05, 0.05, 2.7, 12]} />
        <meshStandardMaterial color="#c9a36a" roughness={0.35} metalness={0.3} />
      </mesh>
      <mesh position={[0, 2.7, -0.3]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.7, 12]} />
        <meshStandardMaterial color="#c9a36a" roughness={0.35} metalness={0.3} />
      </mesh>
      <group position={[0, 2.58 + (1 - water) * 0.0, 0]}>
        <mesh position={[0, -0.06, 0]}>
          <cylinderGeometry args={[0.1, 0.42, 0.24, 24]} />
          <meshStandardMaterial color="#d8b379" roughness={0.3} metalness={0.3} />
        </mesh>
        {/* Llave de paso */}
        <group position={[0, 0.2, 0.25]} rotation={[0, 0, (1 - water) * 4]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.16, 0.03, 8, 20]} />
            <meshStandardMaterial color={C.danger} roughness={0.4} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.32, 0.03, 0.03]} />
            <meshStandardMaterial color={C.danger} />
          </mesh>
        </group>
      </group>
      {SPRAY.map((drop, i) => {
        if (i / SPRAY.length >= water) {
          return null;
        }
        const fall = (sec * drop.speed + drop.phase) % 1;
        return (
          <mesh
            key={i}
            position={[drop.x * (0.35 + fall * 0.9), 2.45 - fall * 1.5, drop.z * (0.35 + fall * 0.9)]}
            scale={[1, 4.5, 1]}
          >
            <sphereGeometry args={[0.016, 6, 6]} />
            <meshBasicMaterial color="#c9f4f6" transparent opacity={0.85} />
          </mesh>
        );
      })}
      {STEAM.map((puff, i) => {
        const rise = (sec * 0.32 + puff.phase) % 1;
        return (
          <mesh key={i} position={[puff.x, 1.25 + rise * 1.7, -0.25]} scale={puff.s * (0.6 + rise)}>
            <sphereGeometry args={[1, 14, 10]} />
            <meshBasicMaterial color="#ffe2b0" transparent opacity={0.16 * (1 - rise) * water} depthWrite={false} />
          </mesh>
        );
      })}

      {/* Huevos en la banda: salen con su capa y la pierden bajo el agua */}
      {eggs.map((egg, i) => {
        const end = BELT_LENGTH - 0.35;
        const drop = clamp01((egg.travel - end) / 0.35);
        const washed = keepCoat ? 0 : sm(egg.x, -0.45, 0.5) * 1;
        return (
          <Egg
            key={i}
            position={[egg.x, BELT_Y + 0.07 - drop * drop * 0.6, 0]}
            scale={0.3 * (1 - drop * 0.3)}
            coat={0.62}
            coatTop={1 - washed}
            coatGlow={keepCoat ? 0.7 : 0.45}
          />
        );
      })}
      {/* Gotas doradas: la capa que el agua se lleva */}
      {keepCoat
        ? null
        : eggs.map((egg, i) =>
            egg.x > -0.45 && egg.x < 0.75
              ? [0, 1, 2].map((k) => {
                  const fall = (sec * 1.7 + k / 3 + i * 0.37) % 1;
                  return (
                    <mesh key={`${i}-${k}`} position={[egg.x - 0.1 + k * 0.1, BELT_Y - 0.05 - fall * 0.7, 0.33]} scale={[1, 1.8, 1]}>
                      <sphereGeometry args={[0.022, 8, 6]} />
                      <meshBasicMaterial color={C.key} transparent opacity={0.9 * (1 - fall)} />
                    </mesh>
                  );
                })
              : null,
          )}

      {/* Empaque al final de la banda */}
      <Carton position={[BELT_FROM + BELT_LENGTH + 0.25, 0.42, 0]} rotation={[0, Math.PI / 2, 0]} scale={0.85} eggs={Math.min(12, packed)} />
      <mesh position={[BELT_FROM + BELT_LENGTH + 0.25, 0.21, 0]}>
        <boxGeometry args={[0.6, 0.42, 1.1]} />
        <meshStandardMaterial color={C.earth} roughness={0.9} />
      </mesh>
      <BlobShadow position={[-0.2, 0.01, 0.2]} radius={3.6} opacity={0.6} />
    </>
  );
};

const washPhase = (): number => beltPhase(cue("cost"), -0.55);

export const PlantWash: React.FC<{ sec: number }> = ({ sec }) => (
  <Plant sec={sec} phase={washPhase()} water={1} keepCoat={false} packFrom={cue("pack") - 2} />
);
export const plantWashPose = (sec: number): Pose => {
  // El huevo que la cámara sigue mientras pierde su capa
  const tracked = -0.55 + (sec - cue("cost")) * BELT_SPEED;
  return track(sec, [
    { at: cue("one"), p: [0.9, 2.1, 5.2], l: [0, 1.8, 0] },
    { at: cue("since") + 0.4, p: [-6.2, 2.9, 5.6], l: [0.6, 1.3, 0], move: 0.55 },
    { at: cue("pack"), p: [5.9, 2.3, 4.8], l: [3.7, 0.55, 0], move: 0.5 },
    { at: cue("cost") + 0.35, p: [tracked + 0.35, 1.32, 1.5], l: [tracked, 1.1, 0], move: 0.5 },
  ], 0);
};

export const PlantDry: React.FC<{ sec: number }> = ({ sec }) => (
  <Plant
    sec={sec}
    phase={washPhase()}
    water={1 - io(sec, cue("forbidden") - 0.1, cue("forbidden") + 0.5)}
    keepCoat={sec > cue("forbidden") + 0.2}
    packFrom={cue("eu") - 6}
  />
);
export const plantDryPose = (sec: number): Pose =>
  track(sec, [
    { at: cue("eu"), p: [-1.4, 2.3, 5.6], l: [0, 1.8, 0] },
    { at: cue("washEggs") + 0.3, p: [0.9, 1.5, 2.6], l: [0.35, 1.12, 0], move: 0.5 },
  ]);

// ---------- Granja ----------

const Farm: React.FC<{ dim?: number; children: React.ReactNode }> = ({ dim = 0, children }) => (
  <>
    <SunsetLights dim={dim} center={[0, 0.6, 0]} />
    <fog attach="fog" args={["#3a6468", 16, 110]} />
    <Ground color="#2b4a3c" seed={4} />
    {/* Gallinero y cerca, en silueta */}
    <group position={[-4.2, 0, -7]}>
      <mesh position={[0, 1.4, 0]}>
        <boxGeometry args={[4, 2.8, 3]} />
        <meshStandardMaterial color="#1c4650" roughness={1} />
      </mesh>
      <mesh position={[0, 3.35, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[3.3, 1.6, 4]} />
        <meshStandardMaterial color="#143842" roughness={1} />
      </mesh>
    </group>
    {new Array(14).fill(0).map((_, i) => (
      <mesh key={i} position={[-1 + i * 1.1, 0.5, -5.5]}>
        <boxGeometry args={[0.12, 1, 0.08]} />
        <meshStandardMaterial color="#1c4650" roughness={1} />
      </mesh>
    ))}
    <mesh position={[6.1, 0.72, -5.5]}>
      <boxGeometry args={[14.5, 0.09, 0.06]} />
      <meshStandardMaterial color="#1c4650" roughness={1} />
    </mesh>
    <mesh position={[7.5, 2.2, -11]} scale={[2.4, 2.8, 2.4]}>
      <sphereGeometry args={[1, 20, 14]} />
      <meshStandardMaterial color="#17414b" roughness={1} />
    </mesh>
    <mesh position={[7.5, 0.7, -11]}>
      <cylinderGeometry args={[0.25, 0.3, 1.6, 10]} />
      <meshStandardMaterial color="#143842" />
    </mesh>
    {children}
  </>
);

// «Sale de la gallina con una capa fina»
export const FarmHen: React.FC<{ sec: number }> = ({ sec }) => {
  const lay = io(sec, cue("hen") + 0.35, cue("hen") + 1.05);
  const roll = sm(sec, cue("hen") + 0.9, cue("layer") + 0.3);
  return (
    <Farm>
      <Nest position={[0, 0, 0]} scale={1.2} />
      <Hen
        position={[0, 0.2 + pulse(sec, cue("hen") + 0.35, 0.7) * 0.25, 0]}
        rotation={[0, 0.9, 0]}
        scale={1.15}
        squash={pulse(sec, cue("hen") + 0.2, 0.5)}
      />
      <Egg
        position={[lerp(0.1, 1.35, roll), lerp(0.55, 0.3, lay), lerp(-0.1, 1.15, roll)]}
        rotation={[0, 0, lerp(0, -1.45, roll)]}
        scale={0.44 * lay}
        coat={0.4 + pulse(sec, cue("layer"), 0.8) * 0.35}
        coatGlow={0.3 + pulse(sec, cue("layer"), 0.8) * 1.1}
      />
      <BlobShadow radius={1.2} />
    </Farm>
  );
};
export const farmHenPose = (sec: number): Pose =>
  track(sec, [
    { at: cue("hen"), p: [1.4, 1.6, 5.8], l: [-0.1, 0.95, 0] },
    { at: cue("layer") + 0.1, p: [2.1, 1.25, 3.9], l: [1.35, 0.5, 1.15], move: 0.5 },
  ]);

// «A más tardar 36 horas después de la puesta»: día y medio en cámara rápida
const cycles = (sec: number): number => lin(sec, cue("atMost") + 0.3, cue("laying") + 0.3) * 1.5;
export const farmClockNight = (sec: number): number => {
  const c = cycles(sec);
  return clamp01(Math.sin(c * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5) * (c < 1.5 ? 1 : 0);
};
export const farmClockSun = (sec: number): V3 => {
  const c = cycles(sec);
  return [10 - Math.sin(c * Math.PI * 2) * 30, 7 + Math.cos(c * Math.PI * 2) * 9 - 9, -120];
};
export const FarmClock: React.FC<{ sec: number }> = ({ sec }) => (
  <Farm dim={farmClockNight(sec)}>
    <Nest position={[0, 0, 0]} scale={1.2} />
    <Egg position={[0, 0.5, 0]} scale={0.6} rotation={[0, 0, 0.25]} cold={sm(sec, cue("h36"), cue("laying")) * 0.9} glow={pulse(sec, cue("laying"), 0.6) * 0.5} glowColor={C.cold} />
    <Hen position={[0.9, 0, -2.4]} rotation={[0, -0.6, 0]} peck={clamp01(Math.sin(sec * 5)) * 0.8} />
    <BlobShadow radius={1.1} />
  </Farm>
);
export const farmClockPose = (sec: number): Pose =>
  track(sec, [{ at: cue("atMost"), p: [-0.2, 1.3, 6.2], l: [0, 0.85, 0] }], 0.04);

const HENS: { p: V3; r: number; color: string }[] = [
  { p: [-1.15, 0, 0.1], r: 0.7, color: "#c9783a" },
  { p: [0, 0, 0.5], r: 0.2, color: "#e8d8bf" },
  { p: [1.15, 0, 0], r: -0.5, color: "#c9783a" },
  { p: [-0.6, 0, -1.6], r: 0.4, color: "#a85f2c" },
  { p: [0.65, 0, -1.8], r: -0.2, color: "#e8d8bf" },
];

// «La mayoría de las gallinas se vacuna contra la salmonela»
export const FarmVaccine: React.FC<{ sec: number }> = ({ sec }) => (
  <Farm>
    {HENS.map((hen, i) => {
      const shot = cue("vaccinated") - 0.25 + i * 0.13;
      const shield = sm(sec, shot, shot + 0.4);
      // Una de cada cinco se queda sin vacunar: es «la mayoría», no todas
      const vaccinated = i !== 3;
      const attack = lin(sec, cue("against") + 0.1 + i * 0.05, cue("against") + 0.55 + i * 0.05);
      const bounce = attack < 0.6 ? attack / 0.6 : 1 - (attack - 0.6) * 1.6;
      return (
        <group key={i} position={hen.p}>
          <Hen
            rotation={[0, hen.r, 0]}
            peck={clamp01(Math.sin(sec * 4 + i * 1.7)) * (sec < shot ? 0.9 : 0.2)}
            color={hen.color}
            position={[0, pulse(sec, shot, 0.35) * 0.18, 0]}
          />
          {vaccinated ? (
            <mesh position={[0, 0.75, 0.1]} scale={1.05 * shield * (1 + pulse(sec, shot + 0.1, 0.5) * 0.12)}>
              <sphereGeometry args={[1, 28, 20]} />
              <meshStandardMaterial
                color={C.cold}
                emissive={C.cold}
                emissiveIntensity={0.6 + pulse(sec, cue("against") + 0.4, 0.5)}
                transparent
                opacity={0.16 + pulse(sec, shot + 0.1, 0.5) * 0.25 + pulse(sec, cue("against") + 0.4, 0.5) * 0.2}
                depthWrite={false}
                roughness={0.1}
              />
            </mesh>
          ) : null}
          {vaccinated && attack > 0 && attack < 1 ? (
            <Bacterium
              sec={sec}
              phase={i}
              position={[(i % 2 ? 1 : -1) * (1.6 - bounce * 0.5), 3.4 - bounce * 2.3, 1.2 - bounce * 0.5]}
              rotation={[0, 0, i % 2 ? 2.4 : 0.7]}
              scale={0.55}
              opacity={1 - clamp01((attack - 0.75) * 4)}
            />
          ) : null}
        </group>
      );
    })}
    <BlobShadow radius={3} opacity={0.4} />
  </Farm>
);
export const farmVaccinePose = (sec: number): Pose =>
  track(sec, [
    { at: cue("uk"), p: [-2.6, 3.8, 13.5], l: [0, 0.9, -0.8], fov: 36 },
    { at: cue("hens"), p: [0.6, 1.9, 7.6], l: [0, 0.95, -0.5], move: 0.55 },
  ], 0.02);

// ---------- Uno de cada 10.000 huevos ----------

const FIELD = 100;
const FIELD_GAP = 0.62;
const fieldRandom = rng(101);
const FIELD_ITEMS = new Array(FIELD * FIELD).fill(0).map((_, i) => {
  const col = i % FIELD;
  const row = Math.floor(i / FIELD);
  return {
    p: [(col - FIELD / 2 + 0.5) * FIELD_GAP, 0.26, (row - 70 + 0.5) * FIELD_GAP] as V3,
    s: 0.4,
    r: [0, fieldRandom() * 6, 0] as V3,
  };
});
// El huevo señalado queda cerca de la cámara al empezar
const MARKED = FIELD_ITEMS[70 * FIELD + 50].p;

export const EggField: React.FC<{ sec: number }> = ({ sec }) => {
  const items = useMemo(() => FIELD_ITEMS, []);
  const found = sm(sec, cue("carries") - 0.25, cue("carries") + 0.3);
  return (
    <>
      <SunsetLights center={[0, 0, -10]} />
      <fog attach="fog" args={["#3a6468", 40, 190]} />
      <Ground color="#1f3a3a" hills stones={0} seed={6} />
      <Instances items={items}>
        <primitive object={EGG_LOW} attach="geometry" />
        <meshStandardMaterial color="#f3e3c8" roughness={0.62} />
      </Instances>
      <Egg position={MARKED} scale={0.41} glow={0.3 + found * 1.4} glowColor={C.danger} shell="#f0b6a4" />
      <mesh position={[MARKED[0], MARKED[1] + 0.2, MARKED[2]]} scale={found * (3.2 + pulse(sec, cue("carries"), 0.8) * 3)}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshBasicMaterial color={C.danger} transparent opacity={0.22} depthWrite={false} />
      </mesh>
    </>
  );
};
export const eggFieldPose = (sec: number): Pose => {
  const out = io(sec, cue("oneIn") - 0.2, cue("tenK") + 0.5);
  const l: V3 = [MARKED[0], 0.3, MARKED[2] - out * 9];
  return {
    p: [MARKED[0] + 0.6 + Math.sin(sec * 0.5) * 0.2, lerp(1.3, 21, out), MARKED[2] + lerp(3.4, 21, out)],
    l,
    fov: lerp(34, 44, out),
  };
};

// ---------- Uno por cada 300 cartones ----------

const STACK = new Array(300).fill(0).map((_, i) => {
  const col = i % 5;
  const row = Math.floor(i / 5) % 12;
  const depth = Math.floor(i / 60);
  return {
    p: [(col - 2) * 1.08, 0.16 + row * 0.31, -depth * 0.44] as V3,
    order: depth * 0.25 + row * 0.1 + col * 0.02,
  };
});
const STACK_MARK = STACK[7 * 5 + 3].p;

export const CartonStack: React.FC<{ sec: number }> = ({ sec }) => {
  const build = lin(sec, cue("perCartons"), cue("threeHundred") + 0.35);
  const items = STACK.map((box) => ({
    p: box.p,
    s: [1.02, 0.28, 0.4].map((v) => v * clamp01((build * 2.4 - box.order) * 3)) as V3,
  }));
  return (
    <>
      <SunsetLights center={[0, 1, 0]} />
      <fog attach="fog" args={["#3a6468", 18, 120]} />
      <Ground color="#24403d" seed={12} />
      <Instances items={items}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#9a8262" roughness={1} />
      </Instances>
      <mesh position={[STACK_MARK[0], STACK_MARK[1], STACK_MARK[2] + 0.01]} scale={build >= 1 ? 1 : 0}>
        <boxGeometry args={[1.04, 0.3, 0.42]} />
        <meshStandardMaterial color="#d98a6a" emissive={C.danger} emissiveIntensity={0.7 + pulse(sec, cue("threeHundred") + 0.45, 0.6) * 1.5} />
      </mesh>
      <BlobShadow position={[0, 0.01, 0]} radius={3.2} opacity={0.5} />
    </>
  );
};
export const cartonStackPose = (sec: number): Pose =>
  track(sec, [{ at: cue("perCartons"), p: [4, 3.2, 16.5], l: [0, 2.05, -0.8], fov: 36 }], 0.035);

// ---------- Frío todo el camino ----------

const mistRandom = rng(64);
const MIST = new Array(10).fill(0).map(() => ({ phase: mistRandom(), y: mistRandom() * 0.5, s: 0.2 + mistRandom() * 0.25 }));

export const Truck: React.FC<{ sec: number }> = ({ sec }) => {
  const x = (sec - cue("coldRoad")) * 2.6 - 2.6;
  return (
    <>
      <SunsetLights center={[x, 1, 0]} />
      <fog attach="fog" args={["#3a6468", 16, 110]} />
      <Ground color="#28413d" seed={17} />
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[200, 3.4]} />
        <meshStandardMaterial color="#132a30" roughness={0.9} />
      </mesh>
      {new Array(30).fill(0).map((_, i) => (
        <mesh key={i} position={[-30 + i * 2, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.9, 0.08]} />
          <meshBasicMaterial color={C.warm2} transparent opacity={0.7} />
        </mesh>
      ))}
      <group position={[x, 0, 0]}>
        {/* Caja refrigerada */}
        <mesh position={[-0.5, 1.45, 0]}>
          <boxGeometry args={[3.2, 1.9, 1.5]} />
          <meshStandardMaterial color="#d9f1f2" roughness={0.4} emissive={C.cold} emissiveIntensity={0.18 + pulse(sec, cue("coldWord"), 0.6) * 0.5} />
        </mesh>
        <mesh position={[-0.5, 1.45, 0.76]}>
          <boxGeometry args={[3.0, 0.08, 0.02]} />
          <meshBasicMaterial color={C.cold} />
        </mesh>
        <mesh position={[0.9, 2.5, 0]}>
          <boxGeometry args={[0.7, 0.24, 1.1]} />
          <meshStandardMaterial color="#8fb9bd" />
        </mesh>
        {/* Cabina */}
        <mesh position={[1.75, 1.05, 0]}>
          <boxGeometry args={[1.1, 1.3, 1.4]} />
          <meshStandardMaterial color="#2c6672" roughness={0.5} />
        </mesh>
        <mesh position={[2.0, 1.35, 0]}>
          <boxGeometry args={[0.62, 0.5, 1.42]} />
          <meshStandardMaterial color="#0b1f26" roughness={0.2} />
        </mesh>
        <mesh position={[0.2, 0.42, 0]}>
          <boxGeometry args={[4.4, 0.16, 1.2]} />
          <meshStandardMaterial color="#0f2a31" />
        </mesh>
        {[-1.5, -0.7, 1.75].map((wx) =>
          [-0.68, 0.68].map((wz) => (
            <group key={`${wx}-${wz}`} position={[wx, 0.36, wz]} rotation={[0, 0, -x / 0.36]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.36, 0.36, 0.22, 20]} />
                <meshStandardMaterial color="#071318" roughness={0.9} />
              </mesh>
              <mesh position={[0.16, 0, wz > 0 ? 0.115 : -0.115]}>
                <sphereGeometry args={[0.06, 8, 6]} />
                <meshStandardMaterial color="#8fb9bd" />
              </mesh>
            </group>
          )),
        )}
        {/* Vaho frío que deja atrás */}
        {MIST.map((puff, i) => {
          const life = (sec * 0.9 + puff.phase) % 1;
          return (
            <mesh key={i} position={[-2.2 - life * 2.6, 2.3 + puff.y + life * 0.5, 0]} scale={puff.s * (0.8 + life * 2)}>
              <sphereGeometry args={[1, 12, 10]} />
              <meshBasicMaterial color="#bff1f4" transparent opacity={0.3 * (1 - life)} depthWrite={false} />
            </mesh>
          );
        })}
        <BlobShadow position={[0.2, 0.04, 0.2]} radius={2.6} opacity={0.6} />
      </group>
    </>
  );
};
export const truckPose = (sec: number): Pose => {
  const x = (sec - cue("coldRoad")) * 2.6 - 2.6;
  return { p: [x * 0.8 - 0.6, 2.4, 15], l: [x * 0.92 + 0.2, 1.6, 0], fov: 34 };
};

// ---------- El huevo aguanta en el estante ----------

export const Shelf: React.FC<{ sec: number }> = ({ sec }) => (
  <>
    <SunsetLights center={[0, 1.4, 0]} />
    <fog attach="fog" args={["#3a6468", 16, 110]} />
    <Ground color="#28413d" seed={23} />
    {[-1.25, 1.25].map((x) => (
      <mesh key={x} position={[x, 1.5, 0]}>
        <boxGeometry args={[0.12, 3, 0.7]} />
        <meshStandardMaterial color={C.earth} roughness={0.8} />
      </mesh>
    ))}
    {[0.55, 1.4, 2.25].map((y, row) => (
      <group key={y}>
        <mesh position={[0, y, 0]}>
          <boxGeometry args={[2.5, 0.09, 0.75]} />
          <meshStandardMaterial color={C.wood} roughness={0.7} />
        </mesh>
        {[-0.6, 0.6].map((x, col) => {
          const land = pop(sec, cue("holds") + 0.1 + (row * 3 + col) * 0.05, 0.5);
          const main = row === 1 && col === 0;
          return (
            <Carton
              key={x}
              position={[x, y + 0.05 + (1 - Math.min(1, land)) * 0.5, 0.05]}
              scale={0.95 * Math.min(1, land * 1.2)}
              glow={0}
              eggs={12}
              rotation={[main ? -pulse(sec, cue("shelf"), 0.7) * 0.12 : 0, 0, 0]}
            />
          );
        })}
      </group>
    ))}
    <BlobShadow radius={2.4} opacity={0.5} />
  </>
);
export const shelfPose = (sec: number): Pose =>
  track(sec, [
    { at: cue("holds"), p: [1.4, 2.3, 9.2], l: [0, 1.5, 0] },
    { at: cue("shelf"), p: [0.1, 1.95, 4.2], l: [-0.6, 1.6, 0], move: 0.6 },
  ]);
