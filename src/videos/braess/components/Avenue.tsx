import { interpolateColors } from "remotion";
import { besideSegment, type Segment } from "../../../shared/segment";
import {
  AVENUE_MIN,
  TANK_CAPACITY_MIN,
  TANK_MARKS_MIN,
  UNITS_PER_MIN,
} from "../network";
import { ramp, useSec, windowed } from "../../../shared/timing";
import { cue } from "../timing";
import { FluidTank } from "../../../shared/components/FluidTank";
import { PieceRoad } from "../../../shared/components/PieceRoad";

type AvenueProps = {
  segment: Segment;
  revealAt: number;
  tankOffset: number;
};

export const Avenue: React.FC<AvenueProps> = ({
  segment,
  revealAt,
  tankOffset,
}) => {
  const sec = useSec();
  const [tankX, tankZ] = besideSegment(segment, 0.5, tankOffset);
  // Cuando ya nadie la elige, la avenida se apaga
  const color = interpolateColors(
    ramp(sec, cue("nobodyAvenue"), 1.2),
    [0, 1],
    ["#55677a", "#2a3440"],
  );

  return (
    <group>
      <PieceRoad
        segment={segment}
        width={1.5}
        color={color}
        count={12}
        revealAt={revealAt}
        revealDuration={0.7}
        glow={windowed(sec, cue("avenue"), cue("bridge") - 0.2)}
        dashes
      />
      <FluidTank
        x={tankX}
        z={tankZ}
        value={AVENUE_MIN}
        capacity={TANK_CAPACITY_MIN}
        unitHeight={UNITS_PER_MIN}
        marks={TANK_MARKS_MIN}
        reveal={ramp(sec, cue("avenue45") - 0.5, 0.5)}
        color="#ffb020"
      />
    </group>
  );
};
