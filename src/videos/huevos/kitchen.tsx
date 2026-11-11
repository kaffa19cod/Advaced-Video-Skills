import { C } from "../../shared/diorama/palette";
import { io, lerp, lin, mix3, pulse, sm, track } from "../../shared/diorama/math";
import type { Pose, V3 } from "../../shared/diorama/math";
import { Carton, Egg } from "./kit";
import { AUDIO_DURATION_SEC, cue } from "./timing";

// Cocina: refrigerador a la izquierda, barra con ventana al atardecer a la derecha
export const KITCHEN_SUN: V3 = [14, 9, -120];

const CARTON_OUT: V3 = [-0.25, 1.02, -0.95];
const CARTON_MID: V3 = [-1.25, 1.42, -0.55];
const CARTON_IN: V3 = [-1.3, 1.31, -1.55];

type KitchenState = {
  door: number; // radianes, 0 cerrada
  slide: number; // 0 en la barra, 1 dentro del refrigerador
  wobble?: number;
  lift?: number; // un huevo sale del cartón frío hacia lo tibio
  coat?: number; // el frío envuelve al huevo
  seam?: number;
  doorGlint?: number;
  extraCarton?: boolean;
  // Plano dentro del refrigerador: baja la luz para que no se queme
  inside?: boolean;
};

const cartonPosition = (slide: number): V3 =>
  slide < 0.55
    ? mix3(CARTON_OUT, CARTON_MID, io(slide, 0, 0.55))
    : mix3(CARTON_MID, CARTON_IN, io(slide, 0.55, 1));

const Kitchen: React.FC<KitchenState & { sec: number }> = ({
  door,
  slide,
  wobble = 0,
  lift = 0,
  coat = 0,
  seam = 0,
  doorGlint = 0,
  extraCarton = false,
  inside = false,
  sec,
}) => {
  const open = Math.min(1, door / 0.5);
  return (
    <>
      <hemisphereLight args={["#58a9b5", "#16343c", 2.1]} />
      <directionalLight position={[6, 3.4, -9]} intensity={4.6} color={C.warm} />
      <directionalLight position={[-3, 4, 7]} intensity={1.3} color="#7fc4cc" />
      <pointLight position={[1.6, 1.9, -1.5]} intensity={9} distance={7} color={C.warm} />
      <pointLight position={[-1.3, 1.5, -0.9]} intensity={(inside ? 1.6 : 7) * open} distance={5} color={C.cold} />

      {/* Suelo y pared del fondo con ventana */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#1d3a3c" roughness={0.9} />
      </mesh>
      {[
        { p: [-9.6, 8, -2.05], s: [20, 16, 0.1] },
        { p: [12.2, 8, -2.05], s: [20, 16, 0.1] },
        { p: [1.3, 0.7, -2.05], s: [1.8, 1.4, 0.1] },
        { p: [1.3, 9.35, -2.05], s: [1.8, 13.3, 0.1] },
      ].map((wall, i) => (
        <mesh key={i} position={wall.p as V3}>
          <boxGeometry args={wall.s as V3} />
          <meshStandardMaterial color="#235560" roughness={1} />
        </mesh>
      ))}
      {/* Marco y travesaños de la ventana */}
      {[
        { p: [1.3, 2.05, -2], s: [1.9, 0.07, 0.14] },
        { p: [1.3, 1.4, -2], s: [1.9, 0.09, 0.2] },
        { p: [1.3, 2.7, -2], s: [1.9, 0.07, 0.14] },
        { p: [1.3, 2.05, -2], s: [0.06, 1.3, 0.14] },
        { p: [0.38, 2.05, -2], s: [0.07, 1.36, 0.14] },
        { p: [2.22, 2.05, -2], s: [0.07, 1.36, 0.14] },
      ].map((bar, i) => (
        <mesh key={i} position={bar.p as V3}>
          <boxGeometry args={bar.s as V3} />
          <meshStandardMaterial color={C.earth} roughness={0.8} />
        </mesh>
      ))}

      {/* Barra de madera */}
      <mesh position={[1.4, 0.45, -1.6]}>
        <boxGeometry args={[4, 0.9, 0.8]} />
        <meshStandardMaterial color="#27505a" roughness={0.9} />
      </mesh>
      <mesh position={[1.4, 0.93, -1.58]}>
        <boxGeometry args={[4.1, 0.07, 0.9]} />
        <meshStandardMaterial color={C.wood} roughness={0.6} />
      </mesh>
      {[0.1, 1.0, 1.9, 2.8].map((x) => (
        <mesh key={x} position={[x, 0.5, -1.19]}>
          <boxGeometry args={[0.8, 0.6, 0.02]} />
          <meshStandardMaterial color="#2f616c" roughness={0.9} />
        </mesh>
      ))}

      {/* Cuenco con huevos a temperatura ambiente */}
      <group position={[1.75, 0.97, -1.45]}>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.42, 0.26, 0.24, 28, 1, true]} />
          <meshStandardMaterial color={C.wood} roughness={0.7} side={2} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.04, 28]} />
          <meshStandardMaterial color={C.earth} roughness={0.7} />
        </mesh>
        {[
          [-0.16, 0.2, 0.05, 0.3],
          [0.14, 0.2, 0.08, -0.4],
          [0, 0.2, -0.14, 0.9],
          [0.02, 0.36, 0.02, 0.2],
          [-0.2, 0.22, -0.14, 1.4],
          [0.22, 0.22, -0.1, -1],
        ].map((egg, i) => (
          <Egg
            key={i}
            position={[egg[0], egg[1], egg[2]]}
            rotation={[1.2, egg[3], Math.sin(sec * 26 + i) * wobble * 0.3]}
            scale={0.2}
            shell={i % 2 ? "#e9c7a0" : "#f3e3c8"}
          />
        ))}
      </group>

      {/* Refrigerador */}
      <group position={[-1.3, 0, -1.6]}>
        {[
          { p: [0, 1.1, -0.38], s: [1.1, 2.2, 0.06] },
          { p: [-0.53, 1.1, 0], s: [0.06, 2.2, 0.8] },
          { p: [0.53, 1.1, 0], s: [0.06, 2.2, 0.8] },
          { p: [0, 2.17, 0], s: [1.1, 0.06, 0.8] },
          { p: [0, 0.06, 0], s: [1.1, 0.12, 0.8] },
        ].map((panel, i) => (
          <mesh key={i} position={panel.p as V3}>
            <boxGeometry args={panel.s as V3} />
            <meshStandardMaterial color="#3d7480" roughness={0.5} />
          </mesh>
        ))}
        {/* Interior frío */}
        <mesh position={[0, 1.1, -0.34]}>
          <planeGeometry args={[1, 2.05]} />
          <meshBasicMaterial color={inside ? "#2c7b88" : "#7fd0d8"} transparent opacity={0.25 + open * 0.75} />
        </mesh>
        {[0.62, 1.22, 1.72].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <boxGeometry args={[1, 0.035, 0.7]} />
            <meshStandardMaterial color="#d7f4f5" emissive={C.cold} emissiveIntensity={0.25} roughness={0.3} />
          </mesh>
        ))}
        <Carton position={[0, 0.66, 0.05]} scale={0.8} cold={0.9} />
        {/* Rendija de luz fría con la puerta cerrada */}
        <mesh position={[0.5, 1.1, 0.41]}>
          <boxGeometry args={[0.03, 2.1, 0.02]} />
          <meshBasicMaterial color={C.cold} transparent opacity={seam} />
        </mesh>
        {/* Puerta, con la bisagra a la izquierda */}
        <group position={[-0.55, 0, 0.4]} rotation={[0, -door, 0]}>
          <mesh position={[0.55, 1.1, 0.04]}>
            <boxGeometry args={[1.1, 2.2, 0.08]} />
            <meshStandardMaterial color="#4a8794" roughness={0.9} />
          </mesh>
          <mesh position={[0.98, 1.2, 0.12]}>
            <boxGeometry args={[0.05, 0.6, 0.06]} />
            <meshStandardMaterial color="#cfe9ea" roughness={0.3} />
          </mesh>
          {/* Repisa de la puerta con su fila de huevos */}
          <mesh position={[0.55, 1.5, -0.1]}>
            <boxGeometry args={[0.9, 0.05, 0.18]} />
            <meshStandardMaterial color="#d7f4f5" emissive={C.cold} emissiveIntensity={0.2} />
          </mesh>
          <mesh position={[0.55, 1.57, -0.19]}>
            <boxGeometry args={[0.9, 0.12, 0.02]} />
            <meshStandardMaterial color="#d7f4f5" transparent opacity={0.6} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Egg
              key={i}
              position={[0.2 + i * 0.14, 1.63, -0.1]}
              scale={0.13}
              cold={0.7}
              glow={doorGlint * 0.9}
              glowColor={C.key}
            />
          ))}
          <mesh position={[0.55, 0.7, -0.1]}>
            <boxGeometry args={[0.9, 0.05, 0.18]} />
            <meshStandardMaterial color="#d7f4f5" emissive={C.cold} emissiveIntensity={0.2} />
          </mesh>
        </group>
      </group>

      {/* Cartón que viaja de la barra al refrigerador */}
      <Carton position={cartonPosition(slide)} scale={0.8} cold={sm(slide, 0.7, 1) * 0.9} />
      {extraCarton ? <Carton position={CARTON_OUT} scale={0.8} /> : null}

      {/* Un huevo frío sale hacia lo tibio / el frío lo envuelve */}
      {lift > 0 || coat > 0 ? (
        <Egg
          position={mix3([-1.3, 1.5, -1.5], [-0.75, 1.6, -0.2], lift)}
          scale={0.3}
          cold={1 - lift * 0.5}
          coat={coat * 0.8}
          coatTop={coat}
          coatColor="#3fb6c4"
          coatGlow={0.9}
        />
      ) : null}
    </>
  );
};

// Encuadre y estado del primer fotograma: el último plano vuelve aquí
const DOOR_START = 0.95;
const START: Pose = { p: [-0.5, 1.6, 6.4], l: [-0.95, 1.2, -1.3], fov: 34 };

const introPose = (sec: number): Pose =>
  track(sec, [
    { at: 0, ...START },
    { at: cue("mexico") + 0.45, p: [1.55, 1.55, 3.0], l: [1.72, 1.3, -1.5], move: 0.5 },
    { at: cue("noHeat") + 0.5, p: [1.45, 1.9, 3.5], l: [1.4, 1.85, -2], move: 0.55 },
  ]);

export const KitchenIntro: React.FC<{ sec: number }> = ({ sec }) => (
  <Kitchen
    sec={sec}
    door={lerp(DOOR_START, 1.75, sm(sec, 0, 1.3))}
    slide={io(sec, 0.15, cue("mexico"))}
    wobble={pulse(sec, cue("noHeat") + 0.3, 0.5) + pulse(sec, cue("noShake"), 0.5)}
    extraCarton={false}
  />
);
export const kitchenIntroPose = introPose;
export const kitchenIntroBoost = (sec: number): number =>
  sm(sec, cue("noHeat"), cue("heat")) * (0.6 + 0.4 * Math.sin(sec * 9)) +
  pulse(sec, cue("heat"), 0.6);

// «Y aquí está la trampa»: un huevo frío sale del refrigerador
export const KitchenTrap: React.FC<{ sec: number }> = ({ sec }) => (
  <Kitchen sec={sec} door={1.75} slide={1} lift={io(sec, cue("trap") + 0.2, cue("ifCold"))} />
);
export const kitchenTrapPose = (sec: number): Pose =>
  track(sec, [{ at: cue("trap"), p: [-0.6, 1.75, 1.9], l: [-1.15, 1.5, -1.3] }], 0.05);

// «Si lo enfrías, ya no lo sacas»
export const KitchenClose: React.FC<{ sec: number }> = ({ sec }) => {
  const shut = io(sec, cue("neverOut"), cue("out") + 0.12);
  return (
    <Kitchen
      sec={sec}
      door={lerp(1.75, 0, shut)}
      slide={io(sec, cue("thats"), cue("chill") + 0.4)}
      seam={shut >= 1 ? 0.5 + pulse(sec, cue("out") + 0.12, 0.5) : 0}
    />
  );
};
export const kitchenClosePose = (sec: number): Pose => {
  const pose = track(sec, [
    { at: cue("thats"), p: [-0.3, 1.55, 5.6], l: [-1.0, 1.25, -1.3] },
  ]);
  // Golpe seco al cerrar la puerta
  const shake = pulse(sec, cue("out") + 0.1, 0.3) * 0.03;
  return { ...pose, p: [pose.p[0] + shake, pose.p[1] - shake, pose.p[2]] };
};

// Recapitulación: plano general de la cocina
export const KitchenWide: React.FC<{ sec: number }> = ({ sec }) => (
  <Kitchen
    sec={sec}
    door={0}
    slide={1}
    extraCarton
    seam={0.45 + pulse(sec, cue("recapFridge"), 0.7) * 0.55}
  />
);
export const kitchenWidePose = (sec: number): Pose =>
  track(sec, [{ at: cue("recap"), p: [0.9, 2.3, 9.6], l: [0.25, 1.45, -1.5], fov: 36 }], 0.035);

// «El frío es el único abrigo que les queda»
export const KitchenCoat: React.FC<{ sec: number }> = ({ sec }) => (
  <Kitchen sec={sec} inside door={1.75} slide={1} coat={lin(sec, cue("cold2"), cue("coat") + 0.5)} />
);
export const kitchenCoatPose = (sec: number): Pose =>
  track(sec, [{ at: cue("andCold"), p: [-0.9, 1.72, 0.9], l: [-1.3, 1.5, -1.5] }], 0.04);

// Cierre en bucle: la puerta se abre hasta el estado del primer fotograma
export const KitchenLoop: React.FC<{ sec: number }> = ({ sec }) => (
  <Kitchen
    sec={sec}
    door={DOOR_START * Math.pow(lin(sec, cue("send") + 0.2, AUDIO_DURATION_SEC), 1.7)}
    slide={0}
    doorGlint={pulse(sec, cue("door"), 0.7)}
  />
);
export const kitchenLoopPose = (sec: number): Pose => {
  const from: Pose = { p: [-1.7, 1.75, 4.4], l: [-1.1, 1.45, -1.2], fov: 34 };
  const t = io(sec, cue("send") - 0.2, AUDIO_DURATION_SEC);
  const first = introPose(0);
  return { p: mix3(from.p, first.p, t), l: mix3(from.l, first.l, t), fov: 34 };
};
