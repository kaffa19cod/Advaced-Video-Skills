import { loadFont } from "@remotion/google-fonts/Montserrat";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import { SceneShell } from "../../shared/illustrated/SceneShell";
import { WordCaptions } from "../../shared/illustrated/WordCaptions";
import { useSec } from "../../shared/timing";
import { BackScene, PauseScene } from "./scenes/BreakScenes";
import { FinalScene, FlowScene, NailsScene, SealScene } from "./scenes/EndingScenes";
import { EffortScene, FloorScene, FlipScene, GlugScene, HookScene } from "./scenes/OpeningScenes";
import { CapScene, CrackScene, ProbeScene, PushPlugScene, TwoPathsScene } from "./scenes/PartsScenes";
import { BernoulliScene, EquilibriumScene, ShockScene, SnapScene } from "./scenes/PhysicsScenes";
import { AUDIO_DURATION_SEC, cue, WORDS } from "./timing";

const { fontFamily } = loadFont("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

const KEYWORDS = [
  "tapa",
  "garrafón",
  "doble",
  "veinte",
  "aire",
  "aguja",
  "hueca",
  "azul",
  "tapón",
  "empuje",
  "problema",
  "like",
  "seguirme",
  "equilibrio",
  "hidrostático",
  "amortiguación",
  "ariete",
  "cerámica",
  "sella",
  "silencio",
  "gravedad",
];

// Cada plano empieza justo antes de la palabra que lo introduce y dura hasta el siguiente
const SCENES: { from: number; Scene: React.FC<{ sec: number }> }[] = [
  { from: 0, Scene: HookScene },
  { from: cue("estas") - 0.15, Scene: EffortScene },
  { from: cue("cuando") - 0.15, Scene: FlipScene },
  { from: cue("liquido") - 0.15, Scene: GlugScene },
  { from: cue("creando") - 0.15, Scene: FloorScene },
  { from: cue("despachadores") - 0.25, Scene: ProbeScene },
  { from: cue("uno") - 0.15, Scene: TwoPathsScene },
  { from: cue("esa") - 0.15, Scene: CapScene },
  { from: cue("tapon") - 0.4, Scene: PushPlugScene },
  { from: cue("pero") - 0.15, Scene: CrackScene },
  { from: cue("pausa") - 0.15, Scene: PauseScene },
  { from: cue("ahora") - 0.15, Scene: BackScene },
  { from: cue("alQuitar") - 0.15, Scene: EquilibriumScene },
  { from: cue("columna") - 0.15, Scene: ShockScene },
  { from: cue("impacto") - 0.3, Scene: BernoulliScene },
  { from: cue("quebrar") - 0.2, Scene: SnapScene },
  { from: cue("conLaTapa") - 0.15, Scene: SealScene },
  { from: cue("laAguja") - 0.15, Scene: FlowScene },
  { from: cue("deja") - 0.15, Scene: NailsScene },
  { from: cue("dejaTapa") - 0.15, Scene: FinalScene },
];

export const MainScene: React.FC = () => {
  const sec = useSec();

  return (
    <AbsoluteFill style={{ backgroundColor: "#050a18", fontFamily }}>
      <Audio src={staticFile("garrafon/audio.mp3")} />
      {SCENES.map(({ from, Scene }, i) => (
        <SceneShell
          key={from}
          sec={sec}
          from={from}
          until={i + 1 < SCENES.length ? SCENES[i + 1].from : AUDIO_DURATION_SEC + 1}
        >
          <Scene sec={sec} />
        </SceneShell>
      ))}
      <WordCaptions words={WORDS} sec={sec} keywords={KEYWORDS} />
    </AbsoluteFill>
  );
};
