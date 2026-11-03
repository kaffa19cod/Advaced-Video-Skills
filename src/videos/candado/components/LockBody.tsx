import { RoundedBox } from "@react-three/drei";
import { useSec, windowed } from "../../../shared/timing";
import {
  BODY_BOTTOM,
  BODY_DEPTH,
  BODY_HEIGHT,
  BODY_WIDTH,
  cutaway,
  HOLE,
} from "../lockState";
import { cue } from "../timing";

const BAND_HEIGHT = 0.5;
const DOWN = Math.PI / 2;

// Carcasa que pasa de latón macizo a vidrio, con la cerradura y el agujero en la base
export const LockBody: React.FC = () => {
  const sec = useSec();
  const opacity = 1 - cutaway(sec) * 0.84;
  const solid = opacity > 0.97;
  const holeGlow = Math.max(
    windowed(sec, cue("tiny"), cue("rainStart")),
    windowed(sec, cue("tinyAgain"), cue("final") + 1),
  );

  return (
    <group>
      <RoundedBox
        args={[BODY_WIDTH, BODY_HEIGHT - BAND_HEIGHT * 2, BODY_DEPTH]}
        radius={0.12}
        smoothness={4}
      >
        <meshStandardMaterial
          color="#c99a35"
          roughness={0.5}
          metalness={0.15}
          transparent
          opacity={opacity}
          depthWrite={solid}
        />
      </RoundedBox>
      {[1, -1].map((side) => (
        <RoundedBox
          key={side}
          args={[BODY_WIDTH + 0.06, BAND_HEIGHT, BODY_DEPTH + 0.06]}
          radius={0.1}
          smoothness={4}
          position={[0, side * (BODY_HEIGHT / 2 - BAND_HEIGHT / 2), 0]}
        >
          <meshStandardMaterial
            color="#8d99a6"
            roughness={0.4}
            metalness={0.2}
            transparent
            opacity={opacity}
            depthWrite={solid}
          />
        </RoundedBox>
      ))}
      <group position={[0, BODY_BOTTOM - 0.012, 0]}>
        <mesh rotation={[DOWN, 0, 0]}>
          <circleGeometry args={[0.42, 40]} />
          <meshStandardMaterial color="#b98f33" transparent opacity={opacity} />
        </mesh>
        <mesh position={[0, -0.004, 0]} rotation={[DOWN, 0, 0]}>
          <planeGeometry args={[0.12, 0.56]} />
          <meshStandardMaterial color="#080b0f" transparent opacity={opacity} />
        </mesh>
        <mesh position={[HOLE[0], -0.004, HOLE[2]]} rotation={[DOWN, 0, 0]}>
          <circleGeometry args={[0.085, 28]} />
          <meshStandardMaterial color="#05070a" />
        </mesh>
        {holeGlow > 0 ? (
          <mesh position={[HOLE[0], -0.006, HOLE[2]]} rotation={[DOWN, 0, 0]}>
            <ringGeometry args={[0.13, 0.17, 40]} />
            <meshStandardMaterial
              color="#ffd400"
              emissive="#ffd400"
              emissiveIntensity={0.8}
              transparent
              opacity={holeGlow}
            />
          </mesh>
        ) : null}
      </group>
    </group>
  );
};
