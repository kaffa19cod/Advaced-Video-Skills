import { Composition } from "remotion";
import { MainScene as Braess } from "./videos/braess/MainScene";
import { AUDIO_DURATION_SEC as BRAESS_DURATION_SEC } from "./videos/braess/timing";

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ParadojaBraess"
      component={Braess}
      durationInFrames={Math.ceil(BRAESS_DURATION_SEC * FPS)}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
