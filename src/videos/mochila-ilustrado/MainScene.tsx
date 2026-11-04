import { loadFont } from "@remotion/google-fonts/Montserrat";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import { SceneShell } from "../../shared/illustrated/SceneShell";
import { WordCaptions } from "../../shared/illustrated/WordCaptions";
import { useSec } from "../../shared/timing";
import { MysteryScene, PlantsScene } from "./scenes/BreakScenes";
import {
  CashScene,
  DoorScene,
  FinalScene,
  NoParanoiaScene,
  PanicScene,
} from "./scenes/EndingScenes";
import { FoilRevealScene, HypothermiaScene } from "./scenes/FoilScenes";
import { HairScene } from "./scenes/HairScene";
import { MirrorScene } from "./scenes/MirrorScene";
import { OvenScene } from "./scenes/OvenScene";
import {
  AtmScene,
  CityScene,
  GlobeScene,
  NoSignalScene,
  PackHeroScene,
  PipeScene,
} from "./scenes/ProblemScenes";
import { CrankScene, OutputsScene, RadioScene } from "./scenes/RadioScenes";
import {
  AloneScene,
  ClockScene,
  GapScene,
  OtherSideScene,
  RoadScene,
} from "./scenes/RescueScenes";
import {
  BottlesScene,
  CansScene,
  FilterScene,
  PuddleScene,
  RationsScene,
} from "./scenes/SupplyScenes";
import { WalletScene } from "./scenes/WalletScene";
import { WrapScene } from "./scenes/WrapScene";
import { AUDIO_DURATION_SEC, cue, WORDS } from "./timing";

const { fontFamily } = loadFont("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

const KEYWORDS = [
  "mochila",
  "72",
  "eléctrica",
  "internet",
  "cajeros",
  "agua",
  "rescatistas",
  "vacío",
  "filtro",
  "enlatada",
  "sal",
  "raciones",
  "radiodinamo",
  "manivela",
  "luz",
  "batería",
  "noticias",
  "aluminio",
  "plantas",
  "like",
  "manta",
  "nasa",
  "hipotermia",
  "cabello",
  "espejo",
  "térmico",
  "90",
  "calor",
  "cartera",
  "horno",
  "efectivo",
  "tarjetas",
  "paranoia",
  "puerta",
  "pánico",
  "control",
];

// Cada plano empieza justo antes de la palabra que lo introduce y dura hasta el siguiente
const SCENES: { from: number; Scene: React.FC<{ sec: number }> }[] = [
  { from: 0, Scene: GlobeScene },
  { from: cue("mochila") - 0.1, Scene: PackHeroScene },
  { from: cue("ifTomorrow") - 0.1, Scene: CityScene },
  { from: cue("internet") - 0.5, Scene: NoSignalScene },
  { from: cue("atm") - 0.24, Scene: AtmScene },
  { from: cue("waterCut") - 0.14, Scene: PipeScene },
  { from: cue("why") - 0.1, Scene: ClockScene },
  { from: cue("average") - 0.36, Scene: RoadScene },
  { from: cue("threeDays") - 0.7, Scene: AloneScene },
  { from: cue("cross") - 0.34, Scene: GapScene },
  { from: cue("water") - 0.14, Scene: BottlesScene },
  { from: cue("trick") - 0.9, Scene: FilterScene },
  { from: cue("drink") - 0.8, Scene: PuddleScene },
  { from: cue("cans") - 0.1, Scene: CansScene },
  { from: cue("rations") - 0.36, Scene: RationsScene },
  { from: cue("radio") - 0.72, Scene: RadioScene },
  { from: cue("crank") - 0.1, Scene: CrankScene },
  { from: cue("light") - 0.1, Scene: OutputsScene },
  { from: cue("butThen") - 0.1, Scene: MysteryScene },
  { from: cue("pause") - 0.1, Scene: PlantsScene },
  { from: cue("back") - 0.1, Scene: FoilRevealScene },
  { from: cue("noHeat") - 0.1, Scene: HypothermiaScene },
  { from: cue("thin") - 0.1, Scene: HairScene },
  { from: cue("pero") - 0.1, Scene: MirrorScene },
  { from: cue("around") - 0.1, Scene: WrapScene },
  { from: cue("smallPack") - 0.1, Scene: WalletScene },
  { from: cue("oven") - 1.4, Scene: OvenScene },
  { from: cue("ifThat") - 0.1, Scene: CashScene },
  { from: cue("otherSide") - 0.14, Scene: OtherSideScene },
  { from: cue("paranoia") - 0.9, Scene: NoParanoiaScene },
  { from: cue("door") - 1.24, Scene: DoorScene },
  { from: cue("panic") - 0.5, Scene: PanicScene },
  { from: cue("nextHours") - 0.45, Scene: FinalScene },
];

export const MainScene: React.FC = () => {
  const sec = useSec();

  return (
    <AbsoluteFill style={{ backgroundColor: "#050a18", fontFamily }}>
      <Audio src={staticFile("mochila/audio.mp3")} />
      {SCENES.map(({ from, Scene }, i) => (
        <SceneShell
          key={from}
          sec={sec}
          from={from}
          until={
            i + 1 < SCENES.length ? SCENES[i + 1].from : AUDIO_DURATION_SEC + 1
          }
        >
          <Scene sec={sec} />
        </SceneShell>
      ))}
      <WordCaptions words={WORDS} sec={sec} keywords={KEYWORDS} />
    </AbsoluteFill>
  );
};
