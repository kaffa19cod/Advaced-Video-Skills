import { loadFont } from "@remotion/google-fonts/Montserrat";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import { SceneShell } from "../../shared/illustrated/SceneShell";
import { WordCaptions } from "../../shared/illustrated/WordCaptions";
import { useSec } from "../../shared/timing";
import {
  PanicScene,
  RigidScene,
  SnapScene,
  SteelBarScene,
  WindowScene,
} from "./scenes/OpeningScenes";
import {
  BruteScene,
  ImpossibleScene,
  RodScene,
  SparScene,
  XRayScene,
} from "./scenes/StructureScenes";
import {
  BreakScene,
  CabinScene,
  DanceScene,
  HangarScene,
  PercentScene,
  PullScene,
  RulerScene,
  SunsetScene,
} from "./scenes/TestScenes";
import { AUDIO_DURATION_SEC, cue, WORDS } from "./timing";

const { fontFamily } = loadFont("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

const KEYWORDS = [
  "tormenta",
  "pánico",
  "rígida",
  "acero",
  "toneladas",
  "galleta",
  "viga",
  "aluminio",
  "carbono",
  "ceder",
  "larguero",
  "elásticamente",
  "caña",
  "raro",
  "like",
  "flexión",
  "cables",
  "siete",
  "cincuenta",
  "bailara",
  "fuselaje",
  "relájate",
  "salvarte",
];

// Cada plano empieza justo antes de la palabra que lo introduce y dura hasta el siguiente
const SCENES: { from: number; Scene: React.FC<{ sec: number }> }[] = [
  { from: 0, Scene: WindowScene },
  { from: cue("dont") - 0.1, Scene: PanicScene },
  { from: cue("ifRigid") - 0.1, Scene: RigidScene },
  { from: cue("ifBuild") - 0.1, Scene: SteelBarScene },
  { from: cue("first") - 0.1, Scene: SnapScene },
  { from: cue("engineers") - 0.1, Scene: XRayScene },
  { from: cue("structure") - 0.1, Scene: SparScene },
  { from: cue("instead") - 0.2, Scene: BruteScene },
  { from: cue("dissipates") - 0.4, Scene: RodScene },
  { from: cue("but") - 0.1, Scene: ImpossibleScene },
  { from: cue("pause") - 0.1, Scene: BreakScene },
  { from: cue("factories") - 0.1, Scene: HangarScene },
  { from: cue("cables") - 0.1, Scene: PullScene },
  { from: cue("tests") - 0.1, Scene: RulerScene },
  { from: cue("surpass") - 0.1, Scene: PercentScene },
  { from: cue("ifNot") - 0.1, Scene: DanceScene },
  { from: cue("energy") - 0.1, Scene: CabinScene },
  { from: cue("relax") - 0.3, Scene: SunsetScene },
];

export const MainScene: React.FC = () => {
  const sec = useSec();

  return (
    <AbsoluteFill style={{ backgroundColor: "#050a18", fontFamily }}>
      <Audio src={staticFile("alas-avion/audio.mp3")} />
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
