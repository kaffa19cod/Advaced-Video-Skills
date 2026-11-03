import { Easing } from "remotion";
import type { Vec3 } from "../../../shared/segment";
import { ramp, useSec } from "../../../shared/timing";
import { cue } from "../timing";

export const SODA_POSITION: Vec3 = [-1.5, -3.5, 1];

// Lata de la comparación: se hincha con el hielo y desaparece al reventar los cilindros
export const SodaCan: React.FC = () => {
  const sec = useSec();
  const appear = ramp(
    sec,
    cue("soda") - 0.1,
    0.35,
    Easing.bezier(0.3, 1.4, 0.5, 1),
  );
  const gone = ramp(sec, cue("bursts"), 0.25);
  if (appear <= 0 || gone >= 1) {
    return null;
  }
  const swell = ramp(sec, cue("soda") + 0.3, 1.6);
  const width = appear * (1 + swell * 0.42 + gone * 0.5);
  const height = appear * (1 + swell * 0.12);

  return (
    <group position={SODA_POSITION} scale={[width, height, width]}>
      <mesh>
        <cylinderGeometry args={[0.5, 0.5, 1.5, 32]} />
        <meshStandardMaterial
          color="#d7263d"
          roughness={0.3}
          transparent
          opacity={1 - gone}
        />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <cylinderGeometry args={[0.42, 0.5, 0.08, 32]} />
        <meshStandardMaterial color="#c6ced6" transparent opacity={1 - gone} />
      </mesh>
      <mesh position={[0, -0.78, 0]}>
        <cylinderGeometry args={[0.5, 0.42, 0.08, 32]} />
        <meshStandardMaterial color="#c6ced6" transparent opacity={1 - gone} />
      </mesh>
    </group>
  );
};
