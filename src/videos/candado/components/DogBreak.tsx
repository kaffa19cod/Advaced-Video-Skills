import { Easing, random } from "remotion";
import { ramp, useSec } from "../../../shared/timing";
import { BREAK_X } from "../camera";
import { cue } from "../timing";

const KIBBLES = 90;
const FUR = "#c98a4b";
const FUR_DARK = "#8a5a2c";

const Bowl: React.FC<{ sec: number }> = ({ sec }) => {
  const kibbles = [];
  for (let i = 0; i < KIBBLES; i++) {
    const at = cue("kibble") + (i / KIBBLES) * (cue("okay") - cue("kibble"));
    const p = ramp(sec, at, 0.45, (t) => t * t);
    if (p <= 0) {
      continue;
    }
    const angle = random(`ka${i}`) * Math.PI * 2;
    const radius = Math.sqrt(random(`kr${i}`)) * 1.55;
    const layer = 0.42 + (i / KIBBLES) * 0.7 + random(`kl${i}`) * 0.14;
    kibbles.push(
      <mesh
        key={i}
        position={[
          Math.cos(angle) * radius,
          layer + (1 - p) * 8,
          Math.sin(angle) * radius,
        ]}
        rotation={[random(`kx${i}`) * 3, random(`ky${i}`) * 3, 0]}
      >
        <torusGeometry args={[0.13, 0.075, 8, 14]} />
        <meshStandardMaterial color="#9a5b28" roughness={0.8} />
      </mesh>,
    );
  }

  return (
    <group position={[1, 0, 0]}>
      <mesh position={[0, 0.65, 0]}>
        <cylinderGeometry args={[2.05, 1.75, 1.3, 48, 1, true]} />
        <meshStandardMaterial color="#2f6fd0" roughness={0.4} side={2} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[1.75, 1.75, 0.08, 48]} />
        <meshStandardMaterial color="#27599f" />
      </mesh>
      {kibbles}
    </group>
  );
};

const Dog: React.FC<{ sec: number }> = ({ sec }) => {
  const appear = ramp(
    sec,
    cue("dog") - 0.1,
    0.4,
    Easing.bezier(0.3, 1.4, 0.5, 1),
  );
  if (appear <= 0) {
    return null;
  }
  const wag = Math.sin(sec * 16) * 0.6;
  const bob = Math.sin(sec * 8) * 0.06;

  return (
    <group position={[-2.4, 0, 0.3]} scale={appear}>
      <mesh position={[-0.2, 1.5, 0]}>
        <boxGeometry args={[2, 1, 1]} />
        <meshStandardMaterial color={FUR} roughness={0.8} />
      </mesh>
      {[
        [-0.95, 0.38],
        [-0.95, -0.38],
        [0.55, 0.38],
        [0.55, -0.38],
      ].map(([x, z]) => (
        <mesh key={`${x}/${z}`} position={[x, 0.5, z]}>
          <boxGeometry args={[0.3, 1, 0.3]} />
          <meshStandardMaterial color={FUR} roughness={0.8} />
        </mesh>
      ))}
      <group position={[1, 2.2 + bob, 0]}>
        <mesh>
          <boxGeometry args={[0.9, 0.85, 0.85]} />
          <meshStandardMaterial color={FUR} roughness={0.8} />
        </mesh>
        <mesh position={[0.56, -0.12, 0]}>
          <boxGeometry args={[0.42, 0.34, 0.5]} />
          <meshStandardMaterial color={FUR_DARK} roughness={0.8} />
        </mesh>
        <mesh position={[0.8, 0, 0]}>
          <boxGeometry args={[0.1, 0.12, 0.14]} />
          <meshStandardMaterial color="#111" />
        </mesh>
        {[0.44, -0.44].map((z) => (
          <group key={z}>
            <mesh position={[0.3, 0.14, z]}>
              <boxGeometry args={[0.12, 0.14, 0.04]} />
              <meshStandardMaterial color="#111" />
            </mesh>
            <mesh position={[-0.2, 0.32, z * 1.2]}>
              <boxGeometry args={[0.32, 0.55, 0.12]} />
              <meshStandardMaterial color={FUR_DARK} roughness={0.8} />
            </mesh>
          </group>
        ))}
      </group>
      <group position={[-1.25, 1.85, 0]} rotation={[wag, 0, 0.7]}>
        <mesh position={[0, 0.4, 0]}>
          <boxGeometry args={[0.16, 0.85, 0.16]} />
          <meshStandardMaterial color={FUR_DARK} roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
};

// Pausa de la narración: el plato se llena de croquetas mientras pide like y seguir
export const DogBreak: React.FC = () => {
  const sec = useSec();
  if (sec < cue("pause") - 1 || sec > cue("back") + 0.3) {
    return null;
  }

  return (
    <group position={[BREAK_X, 0, 0]}>
      <Bowl sec={sec} />
      <Dog sec={sec} />
    </group>
  );
};
