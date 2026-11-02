import type { Vec3 } from "../../../shared/segment";

type CarModelProps = {
  position: Vec3;
  heading: number;
  color: string;
  scale?: number;
};

// El eje largo del auto es X; `heading` es el ángulo en el plano XZ
export const CarModel: React.FC<CarModelProps> = ({
  position,
  heading,
  color,
  scale = 1,
}) => (
  <group position={position} rotation={[0, -heading, 0]} scale={scale}>
    <mesh position={[0, 0.07, 0]} castShadow>
      <boxGeometry args={[0.34, 0.1, 0.17]} />
      <meshStandardMaterial color={color} roughness={0.4} />
    </mesh>
    <mesh position={[-0.02, 0.15, 0]}>
      <boxGeometry args={[0.17, 0.07, 0.14]} />
      <meshStandardMaterial color={color} roughness={0.2} />
    </mesh>
  </group>
);
