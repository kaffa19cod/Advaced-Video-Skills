import { ramp, useSec } from "../../../shared/timing";

type RouteNodeProps = {
  x: number;
  z: number;
  revealAt: number;
};

export const RouteNode: React.FC<RouteNodeProps> = ({ x, z, revealAt }) => {
  const sec = useSec();
  const p = ramp(sec, revealAt, 0.45);
  if (p <= 0) {
    return null;
  }

  return (
    <group position={[x, 0, z]} scale={[p, 1, p]}>
      <mesh position={[0, 0.09, 0]} receiveShadow>
        <cylinderGeometry args={[1.05, 1.15, 0.18, 48]} />
        <meshStandardMaterial color="#26313d" />
      </mesh>
      <mesh position={[0, 0.19, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.82, 1.02, 48]} />
        <meshStandardMaterial
          color="#ffd400"
          emissive="#ffd400"
          emissiveIntensity={0.5}
        />
      </mesh>
    </group>
  );
};
