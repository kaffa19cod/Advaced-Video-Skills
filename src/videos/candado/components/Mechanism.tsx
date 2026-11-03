import { useMemo } from "react";
import { interpolateColors, random } from "remotion";
import { CatmullRomCurve3, TubeGeometry, Vector3 } from "three";
import { useSec, windowed } from "../../../shared/timing";
import {
  BOLT_Y,
  boltRetraction,
  burstAmount,
  CAVITY_BOTTOM,
  drumTurn,
  DRUM_RADIUS,
  rustAmount,
  SPRING_X,
  springSqueeze,
} from "../lockState";
import { cue } from "../timing";

const STEEL = "#c3ccd5";
const RUST = "#a8481f";
const DRUM_SLICES = 6;
const SLICE_HEIGHT = 0.52;
const SPRING_HEIGHT = 2.95;
const SPRING_RADIUS = 0.27;
const SPRING_TURNS = 9;

const useSpringGeometry = () =>
  useMemo(() => {
    const points = [];
    const samples = SPRING_TURNS * 14;
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const angle = t * SPRING_TURNS * Math.PI * 2;
      points.push(
        new Vector3(
          Math.cos(angle) * SPRING_RADIUS,
          t * SPRING_HEIGHT,
          Math.sin(angle) * SPRING_RADIUS,
        ),
      );
    }
    return new TubeGeometry(
      new CatmullRomCurve3(points),
      samples * 2,
      0.045,
      8,
    );
  }, []);

const Drum: React.FC<{ sec: number }> = ({ sec }) => {
  const burst = burstAmount(sec);
  const rotation = drumTurn(sec) * Math.PI * 1.5;
  const rust = rustAmount(sec) * 0.5;
  const glow = windowed(sec, cue("turn"), cue("springs"));
  const color = interpolateColors(rust, [0, 1], ["#d8ad4a", RUST]);

  const slices = [];
  for (let i = 0; i < DRUM_SLICES; i++) {
    const angle = random(`angle${i}`) * Math.PI * 2;
    const reach = burst * (1.1 + random(`reach${i}`) * 1.2);
    slices.push(
      <mesh
        key={i}
        position={[
          Math.cos(angle) * reach,
          -1.95 + i * SLICE_HEIGHT + burst * (random(`rise${i}`) - 0.5) * 1.2,
          Math.sin(angle) * reach * 0.4,
        ]}
        rotation={[
          burst * random(`rx${i}`) * 3,
          rotation,
          burst * random(`rz${i}`) * 3,
        ]}
      >
        <cylinderGeometry
          args={[DRUM_RADIUS, DRUM_RADIUS, SLICE_HEIGHT - 0.04, 24]}
        />
        <meshStandardMaterial
          color={color}
          roughness={0.45}
          emissive="#ffd400"
          emissiveIntensity={glow * 0.4}
        />
      </mesh>,
    );
  }

  return <group>{slices}</group>;
};

const Bolts: React.FC<{ sec: number }> = ({ sec }) => {
  const retraction = boltRetraction(sec);
  const glow = windowed(sec, cue("bolts"), cue("push"));
  const color = interpolateColors(rustAmount(sec) * 0.6, [0, 1], [STEEL, RUST]);
  const hidden = burstAmount(sec) * 1.5;

  return (
    <group>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * (1.5 - retraction * 0.65 + hidden), BOLT_Y, 0]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.2, 0.2, 1.5, 20]} />
          <meshStandardMaterial
            color={color}
            roughness={0.35}
            emissive="#ffd400"
            emissiveIntensity={glow * 0.6}
          />
        </mesh>
      ))}
    </group>
  );
};

const Springs: React.FC<{ sec: number }> = ({ sec }) => {
  const geometry = useSpringGeometry();
  const rust = rustAmount(sec);
  const squeeze = springSqueeze(sec);
  const glow = windowed(sec, cue("springs"), cue("simpleWire"));
  // El óxido se come el alambre del resorte y lo deja más delgado
  const thickness = 1 - rust * 0.3;
  const color = interpolateColors(rust, [0, 1], [STEEL, RUST]);

  return (
    <group>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          geometry={geometry}
          position={[side * SPRING_X, CAVITY_BOTTOM, 0]}
          scale={[thickness, 1 - squeeze * 0.3 - rust * 0.08, thickness]}
        >
          <meshStandardMaterial
            color={color}
            roughness={rust > 0.3 ? 0.95 : 0.3}
            emissive="#ffd400"
            emissiveIntensity={glow * 0.55}
          />
        </mesh>
      ))}
    </group>
  );
};

export const Mechanism: React.FC = () => {
  const sec = useSec();

  return (
    <group>
      <Drum sec={sec} />
      <Bolts sec={sec} />
      <Springs sec={sec} />
    </group>
  );
};
