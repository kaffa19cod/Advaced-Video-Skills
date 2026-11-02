import { interpolateColors } from "remotion";
import {
  besideSegment,
  headingOf,
  pointOn,
  type Segment,
} from "../../../shared/segment";
import {
  bridgeMinutes,
  TANK_CAPACITY_MIN,
  TANK_MARKS_MIN,
  UNITS_PER_MIN,
} from "../network";
import { ramp, useSec, windowed } from "../../../shared/timing";
import { cue } from "../timing";
import { FluidTank } from "../../../shared/components/FluidTank";
import { PieceRoad } from "../../../shared/components/PieceRoad";

type BridgeProps = {
  segment: Segment;
  revealAt: number;
  tankOffset: number;
  // Instante en que la narración señala este puente en particular
  highlightAt: number;
};

const PIER_POSITIONS = [0.25, 0.5, 0.75];

export const Bridge: React.FC<BridgeProps> = ({
  segment,
  revealAt,
  tankOffset,
  highlightAt,
}) => {
  const sec = useSec();
  const minutes = bridgeMinutes(sec);
  const [tankX, tankZ] = besideSegment(segment, 0.5, tankOffset);
  const heading = headingOf(segment);
  const piers = ramp(sec, revealAt + 0.3, 0.4);
  const glow = Math.max(
    windowed(sec, cue("bridge"), cue("split")),
    windowed(sec, highlightAt, highlightAt + 1.3),
    windowed(sec, cue("sameBridge"), cue("not20")),
  );

  return (
    <group>
      <PieceRoad
        segment={segment}
        width={0.6}
        color="#7c8fa3"
        count={16}
        revealAt={revealAt}
        revealDuration={0.7}
        glow={glow}
        glowColor="#22d3ee"
      />
      {PIER_POSITIONS.map((s) => {
        if (piers <= 0) {
          return null;
        }
        const [x, y, z] = pointOn(segment, s);
        return (
          <mesh
            key={s}
            position={[x, ((y - 0.12) * piers) / 2, z]}
            rotation={[0, -heading, 0]}
            scale={[1, Math.max(0.001, piers), 1]}
            castShadow
          >
            <boxGeometry args={[0.16, y - 0.12, 0.42]} />
            <meshStandardMaterial color="#465566" />
          </mesh>
        );
      })}
      <FluidTank
        x={tankX}
        z={tankZ}
        value={minutes}
        capacity={TANK_CAPACITY_MIN}
        unitHeight={UNITS_PER_MIN}
        marks={TANK_MARKS_MIN}
        color={interpolateColors(
          minutes,
          [0, 20, 40],
          ["#22d3ee", "#22d3ee", "#ff3b30"],
        )}
        reveal={ramp(sec, cue("bridge"), 0.5)}
      />
    </group>
  );
};
