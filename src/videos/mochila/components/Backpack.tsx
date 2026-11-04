import { RoundedBox } from "@react-three/drei";
import { ramp, useSec } from "../../../shared/timing";
import { PACK_DEPTH, PACK_HEIGHT, PACK_WIDTH } from "../layout";
import { cue } from "../timing";

const FABRIC = "#c7552b";
const FABRIC_DARK = "#7f3519";

// Mochila que se vuelve transparente mientras se llena y queda cerrada al final
export const Backpack: React.FC = () => {
  const sec = useSec();
  const see =
    ramp(sec, cue("levelOne"), 0.9) * (1 - ramp(sec, cue("paranoia"), 0.7));
  const opacity = 1 - see * 0.84;
  const solid = opacity > 0.97;
  const squash =
    ramp(sec, cue("heavy"), 0.3) * (1 - ramp(sec, cue("rations") - 0.5, 0.4));

  return (
    <group scale={[1 + squash * 0.05, 1 - squash * 0.06, 1 + squash * 0.05]}>
      <RoundedBox
        args={[PACK_WIDTH, PACK_HEIGHT, PACK_DEPTH]}
        radius={0.5}
        smoothness={4}
        position={[0, PACK_HEIGHT / 2, 0]}
        castShadow
      >
        <meshStandardMaterial
          color={FABRIC}
          roughness={0.85}
          transparent
          opacity={opacity}
          depthWrite={solid}
        />
      </RoundedBox>
      <RoundedBox
        args={[3.4, 2, 0.5]}
        radius={0.2}
        smoothness={3}
        position={[0, 1.4, PACK_DEPTH / 2 + 0.15]}
      >
        <meshStandardMaterial
          color={FABRIC_DARK}
          roughness={0.85}
          transparent
          opacity={opacity * 0.9}
          depthWrite={solid}
        />
      </RoundedBox>
      <mesh position={[0, PACK_HEIGHT + 0.28, 0]}>
        <torusGeometry args={[0.55, 0.09, 10, 30, Math.PI]} />
        <meshStandardMaterial color={FABRIC_DARK} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 1.3, 3.2, -PACK_DEPTH / 2 - 0.14]}
          rotation={[0, 0, side * 0.04]}
        >
          <boxGeometry args={[0.5, 4.4, 0.16]} />
          <meshStandardMaterial
            color={FABRIC_DARK}
            transparent
            opacity={opacity}
          />
        </mesh>
      ))}
    </group>
  );
};
