import { Composition } from "remotion";
import { MainScene as Braess } from "./videos/braess/MainScene";
import { AUDIO_DURATION_SEC as BRAESS_DURATION_SEC } from "./videos/braess/timing";
import { MainScene as Candado } from "./videos/candado/MainScene";
import { AUDIO_DURATION_SEC as CANDADO_DURATION_SEC } from "./videos/candado/timing";

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ParadojaBraess"
        component={Braess}
        durationInFrames={Math.ceil(BRAESS_DURATION_SEC * FPS)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="AgujeroCandado"
        component={Candado}
        durationInFrames={Math.ceil(CANDADO_DURATION_SEC * FPS)}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
