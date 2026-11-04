import { Easing, interpolateColors } from "remotion";
import { ramp, useSec } from "../../../shared/timing";
import { PLANTS_X } from "../layout";
import { cue } from "../timing";

const PLANT_X = [-3.2, 0, 3.2];

const Plant: React.FC<{ x: number; index: number; sec: number }> = ({
  x,
  index,
  sec,
}) => {
  const wilt =
    ramp(sec, cue("survive") + index * 0.12, 0.8) *
    (1 -
      ramp(
        sec,
        cue("like") + index * 0.2,
        0.7,
        Easing.bezier(0.3, 1.4, 0.5, 1),
      ));
  const green = interpolateColors(wilt, [0, 1], ["#49b35c", "#8d6b35"]);
  const droop = wilt * 1.15 * (index === 1 ? -1 : 1);

  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, 0.65, 0]} castShadow>
        <cylinderGeometry args={[0.95, 0.68, 1.3, 28]} />
        <meshStandardMaterial color="#b4603a" roughness={0.85} />
      </mesh>
      <group position={[0, 1.25, 0]} rotation={[0, 0, droop]}>
        <mesh position={[0, 1.05, 0]}>
          <cylinderGeometry args={[0.07, 0.1, 2.1, 10]} />
          <meshStandardMaterial color={green} />
        </mesh>
        {[0.8, 1.35, 1.9].map((y, leaf) => (
          <mesh
            key={y}
            position={[leaf % 2 === 0 ? 0.42 : -0.42, y, 0]}
            rotation={[0, 0, (leaf % 2 === 0 ? -0.5 : 0.5) - droop * 0.35]}
            scale={[1, 0.45, 0.6]}
          >
            <sphereGeometry args={[0.55, 14, 10]} />
            <meshStandardMaterial color={green} roughness={0.7} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// Pausa de la narración: las plantas se marchitan y reviven con el like
export const PlantBreak: React.FC = () => {
  const sec = useSec();
  if (sec < cue("pause") - 1 || sec > cue("back") + 0.2) {
    return null;
  }

  return (
    <group position={[PLANTS_X, 0, 0]}>
      {PLANT_X.map((x, index) => (
        <Plant key={x} x={x} index={index} sec={sec} />
      ))}
    </group>
  );
};
