import { Composition } from "remotion";
import { MainScene } from "./MainScene";
import { AUDIO_DURATION_SEC } from "./timing";

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ParadojaBraess"
      component={MainScene}
      durationInFrames={Math.ceil(AUDIO_DURATION_SEC * FPS)}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
