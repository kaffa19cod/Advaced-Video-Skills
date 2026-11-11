import { Composition } from "remotion";
import { MainScene as Braess } from "./videos/braess/MainScene";
import { AUDIO_DURATION_SEC as BRAESS_DURATION_SEC } from "./videos/braess/timing";
import { MainScene as Candado } from "./videos/candado/MainScene";
import { AUDIO_DURATION_SEC as CANDADO_DURATION_SEC } from "./videos/candado/timing";

import { MainScene as Mochila72 } from "./videos/mochila/MainScene";
import { AUDIO_DURATION_SEC as MOCHILA72_DURATION_SEC } from "./videos/mochila/timing";

import { MainScene as MochilaIlustrado } from "./videos/mochila-ilustrado/MainScene";
import { AUDIO_DURATION_SEC as ILUSTRADO_DURATION_SEC } from "./videos/mochila-ilustrado/timing";

import { MainScene as Boiler } from "./videos/boiler/MainScene";
import { AUDIO_DURATION_SEC as BOILER_DURATION_SEC } from "./videos/boiler/timing";

import { MainScene as Garrafon } from "./videos/garrafon/MainScene";
import { AUDIO_DURATION_SEC as GARRAFON_DURATION_SEC } from "./videos/garrafon/timing";

import { MainScene as Tortuga } from "./videos/tortuga/MainScene";
import { AUDIO_DURATION_SEC as TORTUGA_DURATION_SEC } from "./videos/tortuga/timing";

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
        id="PestanaGarrafon"
        component={Garrafon}
        durationInFrames={Math.ceil(GARRAFON_DURATION_SEC * FPS)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="TortugaFernanda"
        component={Tortuga}
        durationInFrames={Math.ceil(TORTUGA_DURATION_SEC * FPS)}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
