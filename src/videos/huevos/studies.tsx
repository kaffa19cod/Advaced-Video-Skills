import { C } from "../../shared/diorama/palette";
import { BlobShadow, StudyLights } from "../../shared/diorama/Stage";
import {
  clamp01,
  io,
  lerp,
  lin,
  mix3,
  pop,
  pulse,
  rng,
  sm,
  track,
} from "../../shared/diorama/math";
import type { Pose, V3 } from "../../shared/diorama/math";
import { Bacterium, Carton, Egg, eggPoint, Person, Raincoat } from "./kit";
import { cue } from "./timing";
import type { CueName } from "./timing";

// Encuadre de estudio: el objeto ocupa el centro, entre el 55 y el 70 % del ancho
const studyPose = (from: CueName, distance: number, height: number, look: number) =>
  (sec: number): Pose =>
    track(sec, [{ at: cue(from), p: [0.5, height, distance], l: [0, look, 0], fov: 30 }], 0.03);

const Floor: React.FC<{ radius?: number }> = ({ radius = 1 }) => (
  <>
    <StudyLights />
    <BlobShadow radius={radius} />
  </>
);

// «Depende de tres cosas»: caen tres huevos, uno por cosa
export const StudyThree: React.FC<{ sec: number }> = ({ sec }) => (
  <>
    <Floor radius={1.5} />
    {[0, 1, 2].map((i) => {
      const at = cue("three") + i * 0.22;
      const fall = pop(sec, at, 0.6);
      return (
        <Egg
          key={i}
          position={[(i - 1) * 0.68, 0.42 + (1 - Math.min(1, fall)) * 4 + Math.max(0, fall - 1) * 0.5, 0]}
          rotation={[0, 0, (1 - Math.min(1, fall)) * (i - 1) * 0.6]}
          scale={0.62}
          glow={pulse(sec, cue("threeWord") + i * 0.12, 0.5) * 0.8}
          glowColor={C.key}
        />
      );
    })}
  </>
);
export const studyThreePose = studyPose("three", 7.4, 1.3, 0.55);

// «La cáscara tiene miles de poros»
export const StudyPores: React.FC<{ sec: number }> = ({ sec }) => (
  <>
    <Floor radius={1.1} />
    <Egg
      position={[0, 1.3, 0]}
      rotation={[0, sec * 0.35, 0]}
      scale={2}
      pores={lin(sec, cue("shell") + 0.5, cue("pores") + 0.4)}
      glow={pulse(sec, cue("pores"), 0.6) * 0.25}
    />
  </>
);
export const studyPoresPose = (sec: number): Pose =>
  track(
    sec,
    [
      { at: cue("shell"), p: [0.6, 1.7, 11], l: [0, 1.3, 0], fov: 30 },
      { at: cue("pores"), p: [0.6, 1.9, 8.2], l: [0.1, 1.45, 0], fov: 30, move: 0.9 },
    ],
    0.03,
  );

// «Casi invisible, que los tapa. Se llama cutícula»
export const StudyCuticle: React.FC<{ sec: number }> = ({ sec }) => {
  const cover = lin(sec, cue("covers"), cue("coversWord") + 0.35);
  const name = pulse(sec, cue("cuticle"), 0.9);
  return (
    <>
      <Floor radius={1.1} />
      <Egg
        position={[0, 1.3, 0]}
        rotation={[0, 0.6 + sec * 0.3, 0]}
        scale={2}
        pores={1 - cover * 0.92}
        coat={0.1 + pulse(sec, cue("invisible"), 1.1) * 0.12 + cover * 0.2 + name * 0.35}
        coatTop={sec < cue("covers") ? 1 : cover}
        coatGlow={name * 1.2 + cover * 0.2}
      />
    </>
  );
};
export const studyCuticlePose = (sec: number): Pose =>
  track(
    sec,
    [
      { at: cue("invisible"), p: [-0.6, 1.9, 8.2], l: [0, 1.4, 0], fov: 30 },
      { at: cue("called"), p: [0.6, 1.6, 11], l: [0, 1.3, 0], fov: 30, move: 0.5 },
    ],
    0.03,
  );

const rainRandom = rng(8);
const RAIN = new Array(70).fill(0).map(() => ({
  x: (rainRandom() - 0.5) * 3.2,
  z: (rainRandom() - 0.5) * 2,
  phase: rainRandom(),
  speed: 5 + rainRandom() * 2,
}));

// Analogía: quitarle el impermeable a alguien y mandarlo a la lluvia
export const StudyRaincoat: React.FC<{ sec: number }> = ({ sec }) => {
  const off = io(sec, cue("takeOff"), cue("raincoat") + 0.45);
  const rain = lin(sec, cue("sendOut") + 0.25, cue("rain"));
  const coatAt: V3 = mix3([0, 0, 0], [1.9, 2.6, -0.6], off);
  return (
    <>
      <Floor radius={0.9} />
      <Person shiver={Math.sin(sec * 30) * 0.02 * rain} />
      {off < 1 ? (
        <Raincoat
          position={[coatAt[0], coatAt[1] + Math.sin(off * Math.PI) * 0.8, coatAt[2]]}
          rotation={[0, off * 2.4, off * -1.1]}
          opacity={1 - clamp01((off - 0.75) * 4)}
        />
      ) : null}
      {RAIN.map((drop, i) => {
        if (i / RAIN.length > rain) {
          return null;
        }
        const fall = (sec * drop.speed * 0.5 + drop.phase * 5) % 5;
        return (
          <mesh key={i} position={[drop.x, 4.6 - fall, drop.z]} scale={[1, 7, 1]}>
            <sphereGeometry args={[0.018, 6, 6]} />
            <meshBasicMaterial color="#a9eef2" transparent opacity={0.8} />
          </mesh>
        );
      })}
    </>
  );
};
export const studyRaincoatPose = studyPose("washIt", 5.8, 1.4, 1.1);

const lurkRandom = rng(31);
const LURKERS = new Array(7).fill(0).map((_, i) => ({
  a: (i / 7) * Math.PI * 2 + lurkRandom(),
  r: 1.7 + lurkRandom() * 0.7,
  y: 0.5 + lurkRandom() * 1.6,
  phase: lurkRandom() * 6,
}));

// «Pero falta lo que de verdad decide»: el huevo sin capa, y algo que se acerca
export const StudyNaked: React.FC<{ sec: number }> = ({ sec }) => {
  const near = lin(sec, cue("missing"), cue("two"));
  return (
    <>
      <Floor radius={0.9} />
      <Egg position={[0, 1.05, 0]} scale={1.6} pores={1} rotation={[0, sec * 0.2, 0]} />
      {LURKERS.map((lurker, i) => {
        const r = lurker.r * (1.5 - near * 0.75);
        return (
          <Bacterium
            key={i}
            sec={sec}
            phase={lurker.phase}
            position={[Math.cos(lurker.a + sec * 0.3) * r * 0.6, lurker.y, Math.sin(lurker.a + sec * 0.3) * r - 0.6]}
            rotation={[0, -lurker.a - sec * 0.3 + Math.PI, 0]}
            scale={0.5}
            opacity={clamp01(near * 1.6 - i * 0.12) * (0.4 + pulse(sec, cue("decides"), 0.6) * 0.6)}
          />
        );
      })}
    </>
  );
};
export const studyNakedPose = studyPose("missing", 9.2, 1.5, 1.05);

// «Dos, la bacteria»
export const StudyBacteria: React.FC<{ sec: number }> = ({ sec }) => {
  const enter = pop(sec, cue("two"), 0.6);
  return (
    <>
      <Floor radius={0.9 * Math.min(1, enter)} />
      <Bacterium
        sec={sec}
        position={[0.3, 1.2 + Math.sin(sec * 2) * 0.06, 0]}
        rotation={[0, -0.5, 0.25 + Math.sin(sec * 3) * 0.08]}
        scale={1.45 * enter * (1 + pulse(sec, cue("bacteria"), 0.5) * 0.12)}
      />
    </>
  );
};
export const studyBacteriaPose = studyPose("two", 7, 1.5, 1.15);

const crawlRandom = rng(54);
const CRAWLERS = new Array(6).fill(0).map(() => ({
  t: 0.25 + crawlRandom() * 0.5,
  phi: (crawlRandom() - 0.5) * 2,
  speed: 0.3 + crawlRandom() * 0.4,
  phase: crawlRandom() * 6,
}));

// «Puede ir en la cáscara o dentro del huevo»
export const StudySalmonella: React.FC<{ sec: number }> = ({ sec }) => {
  const outside = sm(sec, cue("salmonella"), cue("onShell"));
  const inside = io(sec, cue("inside") - 0.15, cue("inside") + 0.5);
  return (
    <>
      <Floor radius={1.1} />
      <group position={[0, 1.3, 0]} scale={2}>
        {/* Yema y bacterias de dentro: se ven cuando la cáscara se vuelve translúcida */}
        <mesh position={[0, -0.12, 0]} scale={inside}>
          <sphereGeometry args={[0.25, 24, 18]} />
          <meshStandardMaterial color={C.key} emissive={C.warm} emissiveIntensity={0.6} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <Bacterium
            key={i}
            sec={sec}
            phase={i * 2}
            position={[
              Math.cos(sec * 1.2 + i * 2.1) * 0.25,
              -0.05 + Math.sin(sec * 1.5 + i) * 0.18,
              0.12 + Math.sin(sec * 1.2 + i * 2.1) * 0.12,
            ]}
            rotation={[0, 0, sec + i]}
            scale={0.22 * inside}
          />
        ))}
        <Egg opacity={1 - inside * 0.55} pores={0.6 * (1 - inside)} rotation={[0, 0.4, 0]} />
        {CRAWLERS.map((crawler, i) => {
          const phi = crawler.phi + Math.sin(sec * crawler.speed + crawler.phase) * 0.5;
          const p = eggPoint(crawler.t + Math.sin(sec * 0.6 + i) * 0.05, phi, 1.1);
          return (
            <Bacterium
              key={i}
              sec={sec}
              phase={crawler.phase}
              position={p}
              rotation={[0, phi, crawler.phase + sec * 0.4]}
              scale={0.2 * clamp01(outside * 2 - i * 0.15) * (1 + pulse(sec, cue("onShell"), 0.5) * 0.3)}
            />
          );
        })}
      </group>
    </>
  );
};
export const studySalmonellaPose = (sec: number): Pose =>
  track(
    sec,
    [
      { at: cue("salmonella"), p: [0.6, 1.6, 11], l: [0, 1.3, 0], fov: 30 },
      { at: cue("inside") + 0.3, p: [-0.5, 1.5, 8.2], l: [0, 1.2, 0], fov: 30, move: 0.5 },
    ],
    0.03,
  );

// «En 2010 la FDA puso una regla»: el sello cae sobre el cartón
export const StudyStamp: React.FC<{ sec: number }> = ({ sec }) => {
  const down = io(sec, cue("fda") + 0.3, cue("rule") + 0.08);
  const up = io(sec, cue("rule") + 0.2, cue("rule") + 0.6);
  const y = lerp(3.4, 0.66, down) + up * 0.9;
  const mark = clamp01((sec - cue("rule") - 0.08) * 12);
  return (
    <>
      <Floor radius={1.5} />
      <Carton position={[0, 0.02, 0]} scale={1.6} lid rotation={[0, 0.25, 0]} />
      <group position={[0, 0.475, 0]} rotation={[-Math.PI / 2, 0, 0.25]}>
        <mesh>
          <ringGeometry args={[0.2, 0.27, 40]} />
          <meshBasicMaterial color={C.key} transparent opacity={mark} />
        </mesh>
        <mesh scale={1 + pulse(sec, cue("rule") + 0.08, 0.6) * 2.2}>
          <ringGeometry args={[0.28, 0.3, 40]} />
          <meshBasicMaterial color={C.key} transparent opacity={pulse(sec, cue("rule") + 0.08, 0.6)} />
        </mesh>
      </group>
      <group position={[0, y - 0.24 + pop(sec, cue("soIn"), 0.5) * 0 , 0]} rotation={[0, 0.25, (1 - down) * 0.25]}>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.34, 0.34, 0.16, 32]} />
          <meshStandardMaterial color={C.earth} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.1, 0.16, 0.6, 20]} />
          <meshStandardMaterial color={C.wood} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.9, 0]}>
          <sphereGeometry args={[0.22, 24, 18]} />
          <meshStandardMaterial color={C.wood} roughness={0.5} />
        </mesh>
      </group>
    </>
  );
};
export const studyStampPose = (sec: number): Pose => {
  const pose = studyPose("soIn", 7.6, 2.5, 0.8)(sec);
  const shake = pulse(sec, cue("rule") + 0.08, 0.3) * 0.05;
  return { ...pose, p: [pose.p[0], pose.p[1] - shake, pose.p[2]] };
};

// «Siete grados o menos»
export const StudyThermo: React.FC<{ sec: number }> = ({ sec }) => {
  const drop = lin(sec, cue("seven"), cue("degrees") + 0.15);
  const level = lerp(1.6, 0.7, 1 - Math.pow(1 - drop, 2.2));
  return (
    <>
      <Floor radius={1.3} />
      <Egg position={[-0.42, 0.68, 0]} scale={1.0} cold={drop} />
      <group position={[0.55, 0.25, 0]}>
        <mesh position={[0, 1, 0]}>
          <capsuleGeometry args={[0.13, 1.7, 8, 20]} />
          <meshStandardMaterial color="#e6f6f7" transparent opacity={0.35} roughness={0.1} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <sphereGeometry args={[0.24, 24, 18]} />
          <meshStandardMaterial color={C.cold} emissive={C.cold} emissiveIntensity={0.7} />
        </mesh>
        <mesh position={[0, level / 2 + 0.1, 0]}>
          <cylinderGeometry args={[0.07, 0.07, level, 16]} />
          <meshStandardMaterial
            color={drop > 0.6 ? C.cold : C.warm}
            emissive={drop > 0.6 ? C.cold : C.warm}
            emissiveIntensity={0.8}
          />
        </mesh>
      </group>
    </>
  );
};
export const studyThermoPose = studyPose("seven", 7.4, 1.3, 0.55);

// «Tres, la vacuna»
export const StudySyringe: React.FC<{ sec: number }> = ({ sec }) => {
  const enter = pop(sec, cue("threeN"), 0.6);
  const push = io(sec, cue("vaccine") - 0.25, cue("vaccine") + 0.2);
  return (
    <>
      <Floor radius={1.2} />
      <group position={[0, 1.35 + (1 - Math.min(1, enter)) * 3, 0]} rotation={[0, 0, 0.6]} scale={1}>
        <mesh>
          <cylinderGeometry args={[0.2, 0.2, 1.3, 24]} />
          <meshStandardMaterial color="#dff5f6" transparent opacity={0.4} roughness={0.1} depthWrite={false} />
        </mesh>
        <mesh position={[0, -0.25 - push * 0.1, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.75 - push * 0.2, 24]} />
          <meshStandardMaterial color={C.cold} emissive={C.cold} emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0, 0.75 - push * 0.2, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 1, 12]} />
          <meshStandardMaterial color="#b7cfd1" />
        </mesh>
        <mesh position={[0, 1.27 - push * 0.2, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.06, 24]} />
          <meshStandardMaterial color="#b7cfd1" />
        </mesh>
        <mesh position={[0, 0.67, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.05, 24]} />
          <meshStandardMaterial color="#b7cfd1" />
        </mesh>
        <mesh position={[0, -0.95, 0]}>
          <cylinderGeometry args={[0.012, 0.03, 0.6, 8]} />
          <meshStandardMaterial color="#f2f2f2" emissive={C.warm2} emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0, -1.3 - push * 0.08, 0]} scale={push * (1 + pulse(sec, cue("vaccine") + 0.2, 0.5) * 0.6)}>
          <sphereGeometry args={[0.07, 14, 12]} />
          <meshBasicMaterial color={C.cold} />
        </mesh>
      </group>
    </>
  );
};
export const studySyringePose = studyPose("threeN", 7.6, 1.4, 0.85);

// «Entonces la cutícula se queda»
export const StudyStays: React.FC<{ sec: number }> = ({ sec }) => {
  const stay = pulse(sec, cue("stays"), 0.9);
  return (
    <>
      <Floor radius={1.1} />
      <Egg
        position={[0, 1.3, 0]}
        rotation={[0, sec * 0.5, 0]}
        scale={2}
        coat={0.28 + stay * 0.3 + pulse(sec, cue("stayWord"), 0.5) * 0.15}
        coatGlow={0.3 + stay}
      />
    </>
  );
};
export const studyStaysPose = (sec: number): Pose =>
  track(sec, [{ at: cue("then"), p: [-0.9, 2.0, 8.6], l: [0, 1.35, 0], fov: 30 }], 0.04);

const sweatRandom = rng(77);
const SWEAT = new Array(46).fill(0).map(() => ({
  t: 0.3 + sweatRandom() * 0.55,
  phi: (sweatRandom() - 0.5) * 2.6,
  s: 0.5 + sweatRandom() * 0.8,
  delay: sweatRandom() * 0.5,
}));

// «Si un huevo frío se calienta, suda»
export const StudySweat: React.FC<{ sec: number }> = ({ sec }) => {
  const heat = io(sec, cue("heats"), cue("heats") + 0.6);
  const sweat = lin(sec, cue("sweats") - 0.05, cue("sweats") + 0.8);
  const scale = 2;
  return (
    <>
      <StudyLights warm={0.45 + heat * 0.75} />
      <BlobShadow radius={1.1} />
      <group position={[0, 1.3, 0]} scale={scale}>
        <Egg
          cold={1 - heat * 0.85}
          glow={pulse(sec, cue("coldEgg"), 0.5) * 0.4 + pulse(sec, cue("heats") + 0.1, 0.7) * 0.35}
          glowColor={sec < cue("heats") ? C.cold : C.warm}
        />
        {SWEAT.map((drop, i) => {
          const grow = clamp01((sweat - drop.delay) * 2.5);
          if (grow <= 0) {
            return null;
          }
          const slide = Math.max(0, sec - cue("sweats") - 0.7 - drop.delay) * 0.035 * drop.s;
          const p = eggPoint(Math.max(0.12, drop.t - slide), drop.phi, 1.01);
          return (
            <mesh key={i} position={p} scale={0.028 * drop.s * grow}>
              <sphereGeometry args={[1, 10, 8]} />
              <meshStandardMaterial color="#c9f4f6" emissive={C.cold} emissiveIntensity={0.5} roughness={0.05} transparent opacity={0.9} />
            </mesh>
          );
        })}
      </group>
    </>
  );
};
export const studySweatPose = (sec: number): Pose =>
  track(
    sec,
    [
      { at: cue("ifCold"), p: [0.6, 1.6, 11], l: [0, 1.3, 0], fov: 30 },
      { at: cue("sweats") + 0.25, p: [0.4, 1.8, 7.2], l: [0, 1.4, 0], fov: 30, move: 0.5 },
    ],
    0.03,
  );

const PORE_SPOTS: V3[] = [
  [0, 0, 0],
  [-0.9, 0, 0.5],
  [0.95, 0, 0.35],
  [-0.5, 0, -0.9],
  [0.6, 0, -0.8],
  [1.6, 0, -0.5],
  [-1.6, 0, -0.3],
];

// «Esa gota ayuda a las bacterias a entrar por los poros»: la cáscara vista muy de cerca
export const MacroDrop: React.FC<{ sec: number }> = ({ sec }) => {
  const enter = lin(sec, cue("enter") - 0.1, cue("poresIn") + 0.3);
  const R = 12;
  return (
    <>
      <StudyLights />
      <group position={[0, -R, 0]}>
        <mesh>
          <sphereGeometry args={[R, 72, 48]} />
          <meshStandardMaterial color="#f0dcbc" roughness={0.75} />
        </mesh>
      </group>
      {PORE_SPOTS.map((spot, i) => {
        const y = Math.sqrt(R * R - spot[0] * spot[0] - spot[2] * spot[2]) - R;
        return (
          <mesh key={i} position={[spot[0], y + 0.004, spot[2]]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[i === 0 ? 0.2 : 0.14, 28]} />
            <meshBasicMaterial color={i === 0 ? "#2a1509" : "#4a3020"} />
          </mesh>
        );
      })}
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={1 + pulse(sec, cue("poresIn"), 0.7) * 0.5}>
        <ringGeometry args={[0.2, 0.26, 32]} />
        <meshBasicMaterial color={C.danger} transparent opacity={enter * 0.9} />
      </mesh>
      {/* Bacterias dentro de la gota: nadan y bajan por el poro */}
      {[0, 1, 2, 3].map((i) => {
        const a = sec * 1.4 + i * 1.6;
        const sink = clamp01(enter * 1.5 - i * 0.16);
        const r = 0.42 * (1 - sink);
        return (
          <Bacterium
            key={i}
            sec={sec}
            phase={i}
            position={[Math.cos(a) * r, 0.3 * (1 - sink) + 0.03, Math.sin(a) * r * 0.7 + 0.1]}
            rotation={[sink * 1.4, -a + Math.PI / 2, 0]}
            scale={0.4 * (1 - sink * 0.85) * clamp01((sec - cue("drop")) * 2 - i * 0.2)}
          />
        );
      })}
      <mesh position={[0, -0.05, 0]} scale={[0.85, 0.55 + pulse(sec, cue("dropWord"), 0.6) * 0.06, 0.85]}>
        <sphereGeometry args={[1, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial
          color="#bff1f4"
          emissive={C.cold}
          emissiveIntensity={0.55 + pulse(sec, cue("dropWord"), 0.6) * 0.6}
          roughness={0.05}
          transparent
          opacity={0.5}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[-0.3, 0.33, 0.35]} scale={[0.14, 0.05, 0.08]}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.75} />
      </mesh>
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.8, 0.86, 48]} />
        <meshBasicMaterial color="#d9fbfc" transparent opacity={0.55} />
      </mesh>
    </>
  );
};
export const macroDropPose = (sec: number): Pose =>
  track(
    sec,
    [
      { at: cue("drop"), p: [0.4, 2.6, 6.2], l: [0, 0.25, 0], fov: 30 },
      { at: cue("enter") + 0.2, p: [0.25, 2.0, 3.9], l: [0, 0.1, 0], fov: 30, move: 0.5 },
    ],
    0.04,
  );

// «Porque les quitaron el impermeable»: el huevo con su impermeable, que sale volando
export const StudyEggCoat: React.FC<{ sec: number }> = ({ sec }) => {
  const off = io(sec, cue("tookOff"), cue("raincoat2") + 0.3);
  const coatAt: V3 = mix3([0, 0.2, 0], [1.8, 2.9, -0.5], off);
  return (
    <>
      <Floor radius={1} />
      <Egg position={[0, 1.1, 0]} scale={1.5} pores={off} />
      <Raincoat
        position={[coatAt[0], coatAt[1] + Math.sin(off * Math.PI) * 0.7, coatAt[2]]}
        rotation={[0, off * 2.2, off * -1]}
        scale={[1.5, 1.05, 1.5]}
        opacity={1 - clamp01((off - 0.75) * 4)}
      />
    </>
  );
};
export const studyEggCoatPose = studyPose("because", 8.4, 1.5, 1.2);
