import { Composition } from "remotion";
import { MainScene as Braess } from "./videos/braess/MainScene";
import { AUDIO_DURATION_SEC as BRAESS_DURATION_SEC } from "./videos/braess/timing";
import { MainScene as Candado } from "./videos/candado/MainScene";
import { AUDIO_DURATION_SEC as CANDADO_DURATION_SEC } from "./videos/candado/timing";

import { MainScene as Mochila72 } from "./videos/mochila/MainScene";
import { AUDIO_DURATION_SEC as MOCHILA72_DURATION_SEC } from "./videos/mochila/timing";

import { MainScene as MochilaIlustrado } from "./videos/mochila-ilustrado/MainScene";
import { AUDIO_DURATION_SEC as ILUSTRADO_DURATION_SEC } from "./videos/mochila-ilustrado/timing";

import { MainScene as Microondas } from "./videos/microondas/MainScene";
import { AUDIO_DURATION_SEC as MICROONDAS_DURATION_SEC } from "./videos/microondas/timing";

import { MainScene as Boiler } from "./videos/boiler/MainScene";
import { AUDIO_DURATION_SEC as BOILER_DURATION_SEC } from "./videos/boiler/timing";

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
      <Composition
        id="Mochila72Horas"
        component={Mochila72}
        durationInFrames={Math.ceil(MOCHILA72_DURATION_SEC * FPS)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="MochilaIlustrada"
        component={MochilaIlustrado}
        durationInFrames={Math.ceil(ILUSTRADO_DURATION_SEC * FPS)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="JarroDeAire"
        component={Boiler}
        durationInFrames={Math.ceil(BOILER_DURATION_SEC * FPS)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="MicroondasNoCalientaAdentro"
        component={Microondas}
        durationInFrames={Math.ceil(MICROONDAS_DURATION_SEC * FPS)}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
