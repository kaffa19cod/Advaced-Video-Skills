import { random } from "remotion";
import { useSec, windowed } from "../../../shared/timing";
import {
  BODY_BOTTOM,
  BODY_TOP,
  CAVITY_BOTTOM,
  CAVITY_HEIGHT,
  HOLE,
  LEG_X,
  waterLevel,
} from "../lockState";
import { cue } from "../timing";

const RAIN_DROPS = 90;
const SNOW_FLAKES = 70;
const SKY_TOP = 12;
const SKY_HEIGHT = 20;

const wrap = (value: number, size: number) => ((value % size) + size) % size;

const Rain: React.FC<{ sec: number; intensity: number }> = ({
  sec,
  intensity,
}) => {
  const drops = [];
  for (let i = 0; i < RAIN_DROPS; i++) {
    const fall = wrap(random(`ry${i}`) * SKY_HEIGHT + sec * 13, SKY_HEIGHT);
    drops.push(
      <mesh
        key={i}
        position={[
          (random(`rx${i}`) - 0.5) * 15,
          SKY_TOP - fall,
          (random(`rz${i}`) - 0.5) * 7,
        ]}
      >
        <boxGeometry args={[0.03, 0.6, 0.03]} />
        <meshStandardMaterial
          color="#9fd2ff"
          emissive="#9fd2ff"
          emissiveIntensity={0.5}
          transparent
          opacity={intensity * 0.75}
        />
      </mesh>,
    );
  }
  return <group>{drops}</group>;
};

const Snow: React.FC<{ sec: number; intensity: number }> = ({
  sec,
  intensity,
}) => {
  const flakes = [];
  for (let i = 0; i < SNOW_FLAKES; i++) {
    const fall = wrap(random(`sy${i}`) * SKY_HEIGHT + sec * 1.6, SKY_HEIGHT);
    flakes.push(
      <mesh
        key={i}
        position={[
          (random(`sx${i}`) - 0.5) * 15 + Math.sin(sec + i) * 0.3,
          SKY_TOP - fall,
          (random(`sz${i}`) - 0.5) * 7,
        ]}
      >
        <sphereGeometry args={[0.07, 10, 8]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={0.5}
          transparent
          opacity={intensity}
        />
      </mesh>,
    );
  }
  return <group>{flakes}</group>;
};

// Gotas que entran por las patas del arco y caen hasta el nivel del agua
const Seepage: React.FC<{ sec: number; intensity: number }> = ({
  sec,
  intensity,
}) => {
  const surface = CAVITY_BOTTOM + waterLevel(sec) * CAVITY_HEIGHT;
  const span = Math.max(0.2, BODY_TOP - surface);
  const drops = [];
  for (let i = 0; i < 10; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    drops.push(
      <mesh
        key={i}
        position={[
          side * (LEG_X + 0.48),
          BODY_TOP - wrap(i * 0.53 + sec * 2.6, span),
          0.3,
        ]}
      >
        <sphereGeometry args={[0.09, 12, 10]} />
        <meshStandardMaterial
          color="#3aa8f5"
          emissive="#3aa8f5"
          emissiveIntensity={0.5}
          transparent
          opacity={intensity}
        />
      </mesh>,
    );
  }
  return <group>{drops}</group>;
};

// Gotas que salen por el agujero de la base
const Drip: React.FC<{ sec: number; intensity: number }> = ({
  sec,
  intensity,
}) => {
  const drops = [];
  for (let i = 0; i < 8; i++) {
    const fall = wrap(i * 0.5 + sec * 3.2, 4);
    drops.push(
      <mesh key={i} position={[HOLE[0], BODY_BOTTOM - fall, HOLE[2]]}>
        <sphereGeometry args={[0.08, 12, 10]} />
        <meshStandardMaterial
          color="#3aa8f5"
          emissive="#3aa8f5"
          emissiveIntensity={0.5}
          transparent
          opacity={intensity * (1 - fall / 4)}
        />
      </mesh>,
    );
  }
  return <group>{drops}</group>;
};

export const Precipitation: React.FC = () => {
  const sec = useSec();
  const rain = Math.max(
    windowed(sec, cue("rainStart"), cue("weeks"), 0.6),
    windowed(sec, cue("shield"), cue("alive") + 3, 0.6),
  );
  const snow = windowed(sec, cue("winter"), cue("bursts"), 0.5);
  const seepage = windowed(sec, cue("filters"), cue("weeks"), 0.3);
  const drip = Math.max(
    windowed(sec, cue("runsOff"), cue("inject"), 0.25),
    windowed(sec, cue("shield"), cue("alive") + 3, 0.5),
  );

  return (
    <group>
      {rain > 0 ? <Rain sec={sec} intensity={rain} /> : null}
      {snow > 0 ? <Snow sec={sec} intensity={snow} /> : null}
      {seepage > 0 ? <Seepage sec={sec} intensity={seepage} /> : null}
      {drip > 0 ? <Drip sec={sec} intensity={drip} /> : null}
    </group>
  );
};
