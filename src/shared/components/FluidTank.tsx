type FluidTankProps = {
  x: number;
  z: number;
  value: number;
  // Valor con el que el tanque queda lleno
  capacity: number;
  // Altura 3D de cada unidad de `value`
  unitHeight: number;
  color: string;
  // 0-1: entrada del tanque
  reveal: number;
  marks?: number[];
};

const RADIUS = 0.52;

// Tanque de vidrio: la altura del fluido representa `value`
export const FluidTank: React.FC<FluidTankProps> = ({
  x,
  z,
  value,
  capacity,
  unitHeight,
  color,
  reveal,
  marks = [],
}) => {
  if (reveal <= 0) {
    return null;
  }
  const tankHeight = capacity * unitHeight;
  const level = Math.max(0.001, value * unitHeight);

  return (
    <group position={[x, 0, z]} scale={[reveal, reveal, reveal]}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[RADIUS + 0.14, RADIUS + 0.18, 0.12, 32]} />
        <meshStandardMaterial color="#3a4755" />
      </mesh>
      <mesh position={[0, 0.12 + level / 2, 0]}>
        <cylinderGeometry args={[RADIUS - 0.04, RADIUS - 0.04, level, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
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
      {marks.map((mark) => (
        <mesh
          key={mark}
          position={[0, 0.12 + mark * unitHeight, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[RADIUS + 0.01, 0.018, 8, 40]} />
          <meshStandardMaterial color="#ffd400" />
        </mesh>
      ))}
    </group>
  );
};
