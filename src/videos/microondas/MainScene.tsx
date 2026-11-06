import { loadFont } from "@remotion/google-fonts/Montserrat";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import { SceneShell } from "../../shared/illustrated/SceneShell";
import { WordCaptions } from "../../shared/illustrated/WordCaptions";
import { useSec } from "../../shared/timing";
import {
  FinalScene,
  FreshScene,
  LayersScene,
  RestScene,
  SpencerScene,
  YearScene,
} from "./scenes/EndScenes";
import { MicrowaveScene, SectionScene } from "./scenes/HookScenes";
import {
  BackScene,
  BreakScene,
  ConductionScene,
  CoreScene,
  TurtleScene,
} from "./scenes/MiddleScenes";
import {
  BlindCoreScene,
  ChamberScene,
  CrashScene,
  DepthScene,
  FadeScene,
  FireScene,
  FrictionScene,
  NeverScene,
  SpinScene,
  WaterScene,
} from "./scenes/WaveScenes";
import { AUDIO_DURATION_SEC, cue, WORDS } from "./timing";

const { fontFamily } = loadFont("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

const KEYWORDS = [
  "burrito",
  "congelado",
  "microondas",
  "iceberg",
  "orilla",
  "magnetrón",
  "ondas",
  "imanes",
  "girar",
  "fricción",
  "calor",
  "sólida",
  "centímetros",
  "centro",
  "like",
  "núcleo",
  "conducción",
  "tortuga",
  "1945",
  "spencer",
  "radar",
  "chocolate",
  "externas",
  "hielo",
  "reposar",
  "minuto",
  "paciencia",
];

// Cada plano empieza justo antes de la palabra que lo introduce y dura hasta el siguiente
const SCENES: { from: number; Scene: React.FC<{ sec: number }> }[] = [
  { from: 0, Scene: MicrowaveScene },
  { from: cue("centro") - 0.1, Scene: SectionScene },
  { from: cue("pared") - 0.1, Scene: ChamberScene },
  { from: cue("dispara") - 0.1, Scene: FireScene },
  { from: cue("agua") - 0.1, Scene: WaterScene },
  { from: cue("girar") - 0.1, Scene: SpinScene },
  { from: cue("chocando") - 0.1, Scene: CrashScene },
  { from: cue("friccion") - 0.1, Scene: FrictionScene },
  { from: cue("pierden") - 0.1, Scene: FadeScene },
  { from: cue("densos") - 0.1, Scene: DepthScene },
  { from: cue("problema") - 0.1, Scene: BlindCoreScene },
  { from: cue("jamas") - 0.1, Scene: NeverScene },
  { from: cue("pausa") - 0.1, Scene: BreakScene },
  { from: cue("volvamos") - 0.1, Scene: BackScene },
  { from: cue("nucleo") - 0.1, Scene: CoreScene },
  { from: cue("conduccion") - 0.9, Scene: ConductionScene },
  { from: cue("superficie") - 0.1, Scene: TurtleScene },
  { from: cue("year") - 0.1, Scene: YearScene },
  { from: cue("spencer") - 0.1, Scene: SpencerScene },
  { from: cue("energia") - 0.1, Scene: LayersScene },
  { from: cue("recien") - 0.1, Scene: FreshScene },
  { from: cue("fisica") - 0.1, Scene: RestScene },
  { from: cue("cierre") - 0.1, Scene: FinalScene },
];

export const MainScene: React.FC = () => {
  const sec = useSec();

  return (
    <AbsoluteFill style={{ backgroundColor: "#050a18", fontFamily }}>
      <Audio src={staticFile("microondas/audio.mp3")} />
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
