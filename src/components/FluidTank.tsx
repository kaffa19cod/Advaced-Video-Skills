import { interpolateColors } from "remotion";
import { UNITS_PER_MIN } from "../network";

type FluidTankProps = {
  x: number;
  z: number;
  minutes: number;
  // 0-1: entrada del tanque
  reveal: number;
  fixedColor?: string;
};

const RADIUS = 0.52;
const TANK_MIN = 48;
const MARKS = [20, 40];

// Tanque de vidrio: la altura del fluido son los minutos que cuesta cruzar el tramo
export const FluidTank: React.FC<FluidTankProps> = ({
  x,
  z,
  minutes,
  reveal,
  fixedColor,
}) => {
  if (reveal <= 0) {
    return null;
  }
  const tankHeight = TANK_MIN * UNITS_PER_MIN;
  const level = Math.max(0.001, minutes * UNITS_PER_MIN);
  const fluidColor =
    fixedColor ??
    interpolateColors(minutes, [0, 20, 40], ["#22d3ee", "#22d3ee", "#ff3b30"]);

  return (
    <group position={[x, 0, z]} scale={[reveal, reveal, reveal]}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[RADIUS + 0.14, RADIUS + 0.18, 0.12, 32]} />
        <meshStandardMaterial color="#3a4755" />
      </mesh>
      <mesh position={[0, 0.12 + level / 2, 0]}>
        <cylinderGeometry args={[RADIUS - 0.04, RADIUS - 0.04, level, 32]} />
        <meshStandardMaterial
          color={fluidColor}
          emissive={fluidColor}
          emissiveIntensity={0.35}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, 0.12 + tankHeight / 2, 0]}>
        <cylinderGeometry args={[RADIUS, RADIUS, tankHeight, 32, 1, true]} />
        <meshStandardMaterial
          color="#cfe6ff"
          transparent
          opacity={0.22}
          depthWrite={false}
          side={2}
        />
      </mesh>
      {MARKS.map((mark) => (
        <mesh
          key={mark}
          position={[0, 0.12 + mark * UNITS_PER_MIN, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[RADIUS + 0.01, 0.018, 8, 40]} />
          <meshStandardMaterial color="#ffd400" />
        </mesh>
      ))}
    </group>
  );
};
