import { Environment } from "../../../shared/components/Environment";
import { useSec } from "../../../shared/timing";
import { SEOUL_Z } from "../network";
import { cue } from "../timing";

export const BraessEnvironment: React.FC = () => {
  const sec = useSec();

  return (
    <Environment
      shadowCenterZ={sec < cue("cars4000") - 0.5 ? SEOUL_Z : 0}
      groundCenterZ={SEOUL_Z / 2}
    />
  );
};
