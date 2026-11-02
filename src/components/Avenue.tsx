import { interpolateColors } from "remotion";
import { AVENUE_MIN, besideSegment, type Segment } from "../network";
import { cue, ramp, useSec, windowed } from "../timing";
import { FluidTank } from "./FluidTank";
import { PieceRoad } from "./PieceRoad";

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
        minutes={AVENUE_MIN}
        reveal={ramp(sec, cue("avenue45") - 0.5, 0.5)}
        fixedColor="#ffb020"
      />
    </group>
  );
};
