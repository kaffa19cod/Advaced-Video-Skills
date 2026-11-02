import { Easing } from "remotion";
import { UNITS_PER_MIN } from "../network";
import { ramp, useSec, windowed } from "../../../shared/timing";
import { cue } from "../timing";

export const TOWER_EQUILIBRIUM_X = 3.6;
export const TOWER_SHORTCUT_X = 5.6;
export const TOWER_Z = -7.6;
const TOWER_WIDTH = 1.5;
const ZERO_SLAB_MIN = 1.2;

type BlockProps = {
  x: number;
  baseMin: number;
  minutes: number;
  color: string;
  at: number;
};

// Pieza de tiempo: cae desde arriba al instante que la narración la suma
const Block: React.FC<BlockProps> = ({ x, baseMin, minutes, color, at }) => {
  const sec = useSec();
  const p = ramp(sec, at, 0.45, Easing.bezier(0.3, 1.25, 0.5, 1));
  if (p <= 0) {
    return null;
  }
  const height = minutes * UNITS_PER_MIN;
  const y = baseMin * UNITS_PER_MIN + height / 2 + (1 - p) * 4;

  return (
    <mesh position={[x, y, TOWER_Z]} castShadow receiveShadow>
      <boxGeometry args={[TOWER_WIDTH, height - 0.03, TOWER_WIDTH]} />
      <meshStandardMaterial color={color} roughness={0.5} />
    </mesh>
  );
};

export const TimeTowers: React.FC = () => {
  const sec = useSec();
  const excess = ramp(sec, cue("plus15"), 0.45);
  const glow = 0.5 + windowed(sec, cue("plus15"), cue("braess")) * 0.5;

  return (
    <group>
      <Block
        x={TOWER_EQUILIBRIUM_X}
        baseMin={0}
        minutes={20}
        color="#22d3ee"
        at={cue("sum45") - 0.35}
      />
      <Block
        x={TOWER_EQUILIBRIUM_X}
        baseMin={20}
        minutes={45}
        color="#ffb020"
        at={cue("sum45")}
      />
      <Block
        x={TOWER_SHORTCUT_X}
        baseMin={0}
        minutes={40}
        color="#ff5a4f"
        at={cue("sumFirst")}
      />
      <Block
        x={TOWER_SHORTCUT_X}
        baseMin={40}
        minutes={ZERO_SLAB_MIN}
        color="#ffd400"
        at={cue("sumZero")}
      />
      <Block
        x={TOWER_SHORTCUT_X}
        baseMin={40 + ZERO_SLAB_MIN}
        minutes={40 - ZERO_SLAB_MIN}
        color="#ff5a4f"
        at={cue("sumSecond")}
      />
      {excess > 0 ? (
        <mesh
          position={[TOWER_SHORTCUT_X, 72.5 * UNITS_PER_MIN, TOWER_Z]}
          scale={[1, Math.max(0.001, excess), 1]}
        >
          <boxGeometry
            args={[TOWER_WIDTH + 0.14, 15 * UNITS_PER_MIN, TOWER_WIDTH + 0.14]}
          />
          <meshStandardMaterial
            color="#ff1f1f"
            emissive="#ff1f1f"
            emissiveIntensity={glow}
            transparent
            opacity={0.65}
          />
        </mesh>
      ) : null}
    </group>
  );
};
