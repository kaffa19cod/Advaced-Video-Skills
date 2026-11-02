import {
  AVENUE_NORTH,
  AVENUE_SOUTH,
  BRIDGE_NORTH,
  BRIDGE_SOUTH,
  NODE_A,
  NODE_B,
} from "../network";
import { useSec } from "../../../shared/timing";
import { cue } from "../timing";
import { Avenue } from "./Avenue";
import { Bridge } from "./Bridge";
import { RouteNode } from "./RouteNode";
import { Shortcut } from "./Shortcut";
import { TimeTowers } from "./TimeTowers";
import { Traffic } from "./Traffic";

export const RoadNetwork: React.FC = () => {
  const sec = useSec();
  if (sec < cue("cars4000") - 1.2) {
    return null;
  }

  return (
    <group>
      <RouteNode x={NODE_A[0]} z={NODE_A[1]} revealAt={cue("pointA") - 0.2} />
      <RouteNode x={NODE_B[0]} z={NODE_B[1]} revealAt={cue("pointB") - 0.2} />
      <Bridge
        segment={BRIDGE_NORTH}
        revealAt={cue("north") - 0.3}
        tankOffset={1.25}
        highlightAt={cue("firstBridge")}
      />
      <Avenue
        segment={AVENUE_NORTH}
        revealAt={cue("north") - 0.3}
        tankOffset={1.5}
      />
      <Avenue
        segment={AVENUE_SOUTH}
        revealAt={cue("south") - 0.35}
        tankOffset={-1.5}
      />
      <Bridge
        segment={BRIDGE_SOUTH}
        revealAt={cue("south") - 0.35}
        tankOffset={-1.25}
        highlightAt={cue("secondBridge")}
      />
      <Shortcut />
      <Traffic />
      <TimeTowers />
    </group>
  );
};
