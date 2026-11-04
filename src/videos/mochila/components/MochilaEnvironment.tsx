import { Environment } from "../../../shared/components/Environment";
import { useSec } from "../../../shared/timing";
import { CITY_X, GLOBE_X, PERSON_Z, PLANTS_X, ROAD_X } from "../layout";
import { cue } from "../timing";

// El sol acompaña a la escena activa para que sus sombras caigan dentro de la cámara
export const MochilaEnvironment: React.FC = () => {
  const sec = useSec();
  let x = 0;
  let z = 0;
  if (sec < cue("mochila") - 0.5) {
    x = GLOBE_X;
  } else if (sec >= cue("collapse") - 0.5 && sec < cue("why") - 0.4) {
    x = CITY_X;
  } else if (
    (sec >= cue("why") - 0.4 && sec < cue("water") - 0.8) ||
    (sec >= cue("otherSide") - 0.4 && sec < cue("paranoia") - 0.4)
  ) {
    x = ROAD_X;
  } else if (sec >= cue("pause") - 0.4 && sec < cue("back") - 0.4) {
    x = PLANTS_X;
  } else if (sec >= cue("back") - 0.4 && sec < cue("bills") - 0.5) {
    z = PERSON_Z;
  }

  return (
    <Environment
      shadowCenterX={x}
      shadowCenterZ={z}
      groundCenterZ={PERSON_Z / 2}
    />
  );
};
