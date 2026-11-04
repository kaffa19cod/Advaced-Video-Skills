import { ramp, useSec } from "../../../shared/timing";
import { cue } from "../timing";

const HEIGHT = 8.6;
const WIDTH = 5.4;

// Puerta de casa detrás de la mochila ya lista para salir
export const HomeDoor: React.FC = () => {
  const sec = useSec();
  const p = ramp(sec, cue("door") - 0.4, 0.5);
  if (p <= 0) {
    return null;
  }

  return (
    <group position={[-0.3, 0, -2.2]} scale={[1, p, 1]}>
      <mesh position={[0, HEIGHT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[WIDTH, HEIGHT, 0.3]} />
        <meshStandardMaterial color="#6a4a30" roughness={0.75} />
      </mesh>
      <mesh position={[0, HEIGHT / 2, -0.14]}>
        <boxGeometry args={[WIDTH + 1, HEIGHT + 0.6, 0.2]} />
        <meshStandardMaterial color="#39424e" roughness={0.8} />
      </mesh>
      <mesh position={[WIDTH / 2 - 0.45, 4.1, 0.25]}>
        <sphereGeometry args={[0.16, 16, 12]} />
        <meshStandardMaterial color="#d8ad4a" roughness={0.3} />
      </mesh>
    </group>
  );
};
