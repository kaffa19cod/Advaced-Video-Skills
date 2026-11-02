import { SHORTCUT } from "../network";
import { useSec, windowed } from "../../../shared/timing";
import { cue } from "../timing";
import { PieceRoad } from "../../../shared/components/PieceRoad";

export const Shortcut: React.FC = () => {
  const sec = useSec();
  const glow = Math.max(
    0.35,
    windowed(sec, cue("shortcut"), cue("nobodyAvenue")),
    windowed(sec, cue("takeShortcut"), cue("secondBridge")),
    windowed(sec, cue("sumZero"), cue("sumSecond")),
  );

  return (
    <PieceRoad
      segment={SHORTCUT}
      width={0.85}
      color="#d9b400"
      count={18}
      revealAt={cue("shortcut") - 0.5}
      revealDuration={1.3}
      glow={glow}
      lift={0.04}
    />
  );
};
