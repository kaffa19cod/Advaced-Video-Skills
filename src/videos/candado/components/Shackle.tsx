import { useSec, windowed } from "../../../shared/timing";
import { LEG_BOTTOM, LEG_X, shackleLift } from "../lockState";
import { cue } from "../timing";

const TUBE_RADIUS = 0.38;
const ARC_Y = 3.4;
const LEG_LENGTH = ARC_Y - LEG_BOTTOM;
const LIFT = 0.9;

// Arco de acero; su pata derecha es el muro contra el que choca la aguja
export const Shackle: React.FC = () => {
  const sec = useSec();
  const glow = windowed(sec, cue("wall"), cue("free"));

  return (
    <group position={[0, shackleLift(sec) * LIFT, 0]}>
      <mesh position={[0, ARC_Y, 0]}>
        <torusGeometry args={[LEG_X, TUBE_RADIUS, 24, 64, Math.PI]} />
        <meshStandardMaterial color="#aeb9c4" roughness={0.3} metalness={0.3} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * LEG_X, LEG_BOTTOM + LEG_LENGTH / 2, 0]}
        >
          <cylinderGeometry args={[TUBE_RADIUS, TUBE_RADIUS, LEG_LENGTH, 28]} />
          <meshStandardMaterial
            color="#aeb9c4"
            roughness={0.3}
            metalness={0.3}
            emissive="#ff5a1f"
            emissiveIntensity={side > 0 ? glow * 0.9 : 0}
          />
        </mesh>
      ))}
    </group>
  );
};
