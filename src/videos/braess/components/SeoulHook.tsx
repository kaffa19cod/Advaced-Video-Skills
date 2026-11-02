import { interpolateColors, random } from "remotion";
import { ROAD_Y, type Segment, type Vec3 } from "../../../shared/segment";
import { SEOUL_Z } from "../network";
import { ramp, useSec } from "../../../shared/timing";
import { cue } from "../timing";
import { CarModel } from "./CarModel";
import { PieceRoad } from "../../../shared/components/PieceRoad";

const HALF_SPAN = 14;
const DECK_PIECES = 14;
const DECK_Y = 1.7;
const DECK_WIDTH = 3;
const LANES = 6;
const HIGHWAY_CARS = 36;
const STREET_CARS = 30;
const NEW_STREET_CARS = 22;

const pieceLength = (HALF_SPAN * 2) / DECK_PIECES;
const pieceFallsAt = (index: number) =>
  cue("demolish") +
  (index / DECK_PIECES) * (cue("resultado") - cue("demolish") - 0.8);

// Recorrido de un auto de superficie: lento antes de la demolición, rápido después,
// y atascado cuando se construyen más calles
const streetDistance = (sec: number): number => {
  const fastFrom = cue("cityTraffic");
  const slowFrom = cue("worsen");
  return (
    0.9 * Math.min(sec, fastFrom) +
    5.5 * Math.max(0, Math.min(sec, slowFrom) - fastFrom) +
    0.5 * Math.max(0, sec - slowFrom)
  );
};

const wrap = (value: number, size: number) => ((value % size) + size) % size;

type Building = { x: number; z: number; height: number; shade: string };

const buildBlocks = (): Building[] => {
  const blocks: Building[] = [];
  for (let gx = -13; gx <= 13; gx += 2.6) {
    for (const gz of [5.6, 8, 10.4, -5.6, -8, -10.4]) {
      if (Math.abs(gx) < 1.4 || Math.abs(Math.abs(gx) - 6.5) < 1) {
        continue;
      }
      const seed = `${gx}-${gz}`;
      blocks.push({
        x: gx,
        z: gz,
        // El lado sur es bajo para no tapar la autopista desde la cámara
        height:
          gz > 0
            ? 0.6 + random(`h${seed}`) * 1.2
            : 1.2 + random(`h${seed}`) * 3.4,
        shade: interpolateColors(
          random(`c${seed}`),
          [0, 1],
          ["#2a3542", "#46566a"],
        ),
      });
    }
  }
  return blocks;
};

const BUILDINGS = buildBlocks();

const NEW_STREETS: Segment[] = [
  { from: [0, -13], to: [0, 13], arch: 0 },
  { from: [-14, 12.8], to: [14, 12.8], arch: 0 },
  { from: [-14, -12.8], to: [14, -12.8], arch: 0 },
];

const Highway: React.FC<{ sec: number }> = ({ sec }) => {
  const pieces = [];
  for (let i = 0; i < DECK_PIECES; i++) {
    const fall = ramp(sec, pieceFallsAt(i), 0.8, (t) => t * t);
    if (fall >= 1) {
      continue;
    }
    const x = -HALF_SPAN + (i + 0.5) * pieceLength;
    pieces.push(
      <group key={i}>
        <group
          position={[x, DECK_Y - fall * fall * 2.2, 0]}
          rotation={[fall * 0.5 * (i % 2 ? 1 : -1), 0, fall * 0.35]}
          scale={1 - fall * fall * 0.6}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[pieceLength * 0.99, 0.22, DECK_WIDTH]} />
            <meshStandardMaterial color="#6b7886" roughness={0.9} />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[0, 0.115, (side * DECK_WIDTH) / 6]}>
              <boxGeometry args={[pieceLength * 0.7, 0.01, 0.04]} />
              <meshStandardMaterial color="#d8dee6" />
            </mesh>
          ))}
        </group>
        <mesh position={[x, ((DECK_Y - 0.1) * (1 - fall)) / 2, 0]} castShadow>
          <boxGeometry
            args={[0.35, Math.max(0.001, (DECK_Y - 0.1) * (1 - fall)), 1.6]}
          />
          <meshStandardMaterial color="#4a5664" />
        </mesh>
      </group>,
    );
  }
  return <group>{pieces}</group>;
};

const HighwayCars: React.FC<{ sec: number }> = ({ sec }) => {
  const cars = [];
  for (let i = 0; i < HIGHWAY_CARS; i++) {
    const lane = i % LANES;
    const direction = lane < LANES / 2 ? 1 : -1;
    const travelled = wrap(
      random(`car${i}`) * HALF_SPAN * 2 + direction * sec * 2.4,
      HALF_SPAN * 2,
    );
    const x = -HALF_SPAN + travelled;
    const pieceIndex = Math.floor(travelled / pieceLength);
    if (sec >= pieceFallsAt(pieceIndex)) {
      continue;
    }
    const z = (lane - (LANES - 1) / 2) * (DECK_WIDTH / LANES);
    cars.push(
      <CarModel
        key={i}
        position={[x, DECK_Y + 0.11, z]}
        heading={direction > 0 ? 0 : Math.PI}
        color="#ffb74d"
        scale={1.1}
      />,
    );
  }
  return <group>{cars}</group>;
};

const streetPosition = (
  i: number,
  distance: number,
  newStreets: boolean,
): { position: Vec3; heading: number } => {
  const offset = random(`street${i}${newStreets}`) * 28;
  const along = wrap(offset + distance, 28) - 14;
  if (newStreets) {
    const line = i % 3;
    if (line === 0) {
      return { position: [0, ROAD_Y, along * 0.92], heading: Math.PI / 2 };
    }
    return { position: [along, ROAD_Y, line === 1 ? 12.8 : -12.8], heading: 0 };
  }
  const line = i % 4;
  if (line < 2) {
    return { position: [along, ROAD_Y, line === 0 ? 3.6 : -3.6], heading: 0 };
  }
  return {
    position: [line === 2 ? 6.5 : -6.5, ROAD_Y, along * 0.92],
    heading: Math.PI / 2,
  };
};

const StreetCars: React.FC<{ sec: number }> = ({ sec }) => {
  const distance = streetDistance(sec);
  const color = interpolateColors(
    sec,
    [
      cue("cityTraffic") - 0.5,
      cue("cityTraffic") + 0.5,
      cue("worsen"),
      cue("worsen") + 0.6,
    ],
    ["#ffb74d", "#34d399", "#34d399", "#ff3b30"],
  );
  const cars = [];
  for (let i = 0; i < STREET_CARS; i++) {
    const { position, heading } = streetPosition(i, distance, false);
    cars.push(
      <CarModel
        key={i}
        position={position}
        heading={heading}
        color={color}
        scale={1.1}
      />,
    );
  }
  const appear = ramp(sec, cue("buildMore") + 0.9, 0.5);
  if (appear > 0) {
    for (let i = 0; i < NEW_STREET_CARS; i++) {
      const { position, heading } = streetPosition(i, distance, true);
      cars.push(
        <CarModel
          key={`new${i}`}
          position={position}
          heading={heading}
          color={color}
          scale={1.1 * appear}
        />,
      );
    }
  }
  return <group>{cars}</group>;
};

const SURFACE_STREETS: Segment[] = [
  { from: [-14, 3.6], to: [14, 3.6], arch: 0 },
  { from: [-14, -3.6], to: [14, -3.6], arch: 0 },
  { from: [6.5, -13], to: [6.5, 13], arch: 0 },
  { from: [-6.5, -13], to: [-6.5, 13], arch: 0 },
];

export const SeoulHook: React.FC = () => {
  const sec = useSec();
  if (sec > cue("cars4000") + 0.2) {
    return null;
  }

  return (
    <group position={[0, 0, SEOUL_Z]}>
      {BUILDINGS.map((block) => (
        <mesh
          key={`${block.x}/${block.z}`}
          position={[block.x, block.height / 2, block.z]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[1.9, block.height, 1.9]} />
          <meshStandardMaterial color={block.shade} roughness={0.8} />
        </mesh>
      ))}
      {SURFACE_STREETS.map((segment, i) => (
        <PieceRoad
          key={i}
          segment={segment}
          width={1.1}
          color="#3a4653"
          count={8}
          revealAt={-1}
          revealDuration={0}
        />
      ))}
      {NEW_STREETS.map((segment, i) => (
        <PieceRoad
          key={i}
          segment={segment}
          width={1.1}
          color="#7f6a00"
          count={14}
          revealAt={cue("buildMore") + i * 0.2}
          revealDuration={0.9}
          glow={0.5}
        />
      ))}
      <Highway sec={sec} />
      <HighwayCars sec={sec} />
      <StreetCars sec={sec} />
    </group>
  );
};
