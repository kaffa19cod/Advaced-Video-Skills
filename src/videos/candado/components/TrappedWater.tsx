import { interpolateColors } from "remotion";
import { useSec } from "../../../shared/timing";
import {
  BODY_DEPTH,
  BODY_WIDTH,
  CAVITY_BOTTOM,
  CAVITY_HEIGHT,
  iceAmount,
  waterLevel,
} from "../lockState";

const WIDTH = BODY_WIDTH - 0.5;
const DEPTH = BODY_DEPTH - 0.5;

export const TrappedWater: React.FC = () => {
  const sec = useSec();
  const level = waterLevel(sec);
  if (level <= 0) {
    return null;
  }
  const ice = iceAmount(sec);
  const height = level * CAVITY_HEIGHT;
  const color = interpolateColors(ice, [0, 1], ["#2f9be8", "#dff4ff"]);

  return (
    <mesh position={[0, CAVITY_BOTTOM + height / 2, 0]} renderOrder={1}>
      <boxGeometry args={[WIDTH, height, DEPTH]} />
      <meshStandardMaterial
        color={color}
        transparent
        opacity={0.42 + ice * 0.38}
        roughness={0.15 + ice * 0.4}
        emissive={color}
        emissiveIntensity={0.15 + ice * 0.1}
        depthWrite={false}
      />
    </mesh>
  );
};
