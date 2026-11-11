import { loadFont } from "@remotion/google-fonts/Montserrat";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, staticFile, useVideoConfig } from "remotion";
import { Backdrop } from "../../shared/diorama/Backdrop";
import type { BackdropKind } from "../../shared/diorama/Backdrop";
import { CounterPill } from "../../shared/diorama/CounterPill";
import { lin } from "../../shared/diorama/math";
import type { Pose, V3 } from "../../shared/diorama/math";
import { OneWord } from "../../shared/diorama/OneWord";
import { Overlays } from "../../shared/diorama/Overlays";
import { project, Rig } from "../../shared/diorama/Rig";
import { useSec } from "../../shared/timing";
import { HIGHLIGHTS, PILLS } from "./captions";
import * as K from "./kitchen";
import * as S from "./studies";
import * as W from "./worlds";
import { AUDIO_DURATION_SEC, cue, WORDS } from "./timing";
import type { CueName } from "./timing";

const { fontFamily } = loadFont("normal", {
  weights: ["700", "900"],
  subsets: ["latin"],
});

type Scene = {
  from: CueName;
  kind: BackdropKind;
  Component: React.FC<{ sec: number }>;
  pose: (sec: number) => Pose;
  sun?: (sec: number) => V3;
  night?: (sec: number) => number;
  boost?: (sec: number) => number;
  // Interiores: sin piedras desenfocadas en primer término
  indoor?: boolean;
};

const SUN: V3 = [26, 7, -120];
const kitchenSun = () => K.KITCHEN_SUN;

// Un plano de escenario o de estudio por idea; solo uno se monta a la vez
const SCENES: Scene[] = [
  { from: "open", kind: "sunset", Component: K.KitchenIntro, pose: K.kitchenIntroPose, sun: kitchenSun, boost: K.kitchenIntroBoost, indoor: true },
  { from: "three", kind: "study", Component: S.StudyThree, pose: S.studyThreePose },
  { from: "one", kind: "sunset", Component: W.PlantWash, pose: W.plantWashPose },
  { from: "shell", kind: "study", Component: S.StudyPores, pose: S.studyPoresPose },
  { from: "hen", kind: "sunset", Component: W.FarmHen, pose: W.farmHenPose },
  { from: "invisible", kind: "study", Component: S.StudyCuticle, pose: S.studyCuticlePose },
  { from: "washIt", kind: "study", Component: S.StudyRaincoat, pose: S.studyRaincoatPose },
  { from: "missing", kind: "study", Component: S.StudyNaked, pose: S.studyNakedPose },
  { from: "two", kind: "study", Component: S.StudyBacteria, pose: S.studyBacteriaPose },
  { from: "salmonella", kind: "study", Component: S.StudySalmonella, pose: S.studySalmonellaPose },
  { from: "estimate", kind: "sunset", Component: W.EggField, pose: W.eggFieldPose, indoor: true },
  { from: "perCartons", kind: "sunset", Component: W.CartonStack, pose: W.cartonStackPose },
  { from: "soIn", kind: "study", Component: S.StudyStamp, pose: S.studyStampPose },
  { from: "seven", kind: "study", Component: S.StudyThermo, pose: S.studyThermoPose },
  { from: "atMost", kind: "sunset", Component: W.FarmClock, pose: W.farmClockPose, sun: W.farmClockSun, night: W.farmClockNight },
  { from: "coldRoad", kind: "sunset", Component: W.Truck, pose: W.truckPose },
  { from: "threeN", kind: "study", Component: S.StudySyringe, pose: S.studySyringePose },
  { from: "uk", kind: "sunset", Component: W.FarmVaccine, pose: W.farmVaccinePose },
  { from: "eu", kind: "sunset", Component: W.PlantDry, pose: W.plantDryPose },
  { from: "then", kind: "study", Component: S.StudyStays, pose: S.studyStaysPose },
  { from: "holds", kind: "sunset", Component: W.Shelf, pose: W.shelfPose },
  { from: "trap", kind: "sunset", Component: K.KitchenTrap, pose: K.kitchenTrapPose, sun: kitchenSun, indoor: true },
  { from: "ifCold", kind: "study", Component: S.StudySweat, pose: S.studySweatPose },
  { from: "drop", kind: "study", Component: S.MacroDrop, pose: S.macroDropPose },
  { from: "thats", kind: "sunset", Component: K.KitchenClose, pose: K.kitchenClosePose, sun: kitchenSun, indoor: true },
  { from: "recap", kind: "sunset", Component: K.KitchenWide, pose: K.kitchenWidePose, sun: kitchenSun, indoor: true },
  { from: "because", kind: "study", Component: S.StudyEggCoat, pose: S.studyEggCoatPose },
  { from: "andCold", kind: "sunset", Component: K.KitchenCoat, pose: K.kitchenCoatPose, sun: kitchenSun, indoor: true },
  { from: "send", kind: "sunset", Component: K.KitchenLoop, pose: K.kitchenLoopPose, sun: kitchenSun, indoor: true },
];

export const MainScene: React.FC = () => {
  const { width, height } = useVideoConfig();
  const sec = useSec();

  let scene = SCENES[0];
  SCENES.forEach((candidate) => {
    if (sec >= cue(candidate.from)) {
      scene = candidate;
    }
  });
  const pose = scene.pose(sec);
  const sunPoint = scene.sun ? scene.sun(sec) : SUN;
  const sun = project(sunPoint, pose, width, height);
  // Horizonte: un punto muy lejano a ras de suelo, en la dirección en que mira la cámara
  const dx = pose.l[0] - pose.p[0];
  const dz = pose.l[2] - pose.p[2];
  const reach = 4000 / Math.max(0.001, Math.hypot(dx, dz));
  const horizon = project([pose.p[0] + dx * reach, 0, pose.p[2] + dz * reach], pose, width, height);
  const Component = scene.Component;
  const signature = lin(sec, cue("keeps"), cue("keeps") + 0.4);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1f26" }}>
      <Audio src={staticFile("huevos/audio.mp3")} />
      <Backdrop
        kind={scene.kind}
        sec={sec}
        sunX={sun.x}
        sunY={sun.y}
        horizonY={horizon.y}
        night={scene.night ? scene.night(sec) : 0}
        boost={scene.boost ? scene.boost(sec) : 0}
      />
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: 34, near: 0.05, far: 600 }}
        gl={{ alpha: true, antialias: true }}
        style={{ position: "absolute", inset: 0 }}
      >
        <Rig pose={pose} />
        <Component sec={sec} />
      </ThreeCanvas>
      <Overlays sec={sec} foreground={scene.kind === "sunset" && !scene.indoor} />
      <CounterPill pills={PILLS} sec={sec} fontFamily={fontFamily} />
      <OneWord words={WORDS} sec={sec} highlights={HIGHLIGHTS} fontFamily={fontFamily} />
      {signature > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1920 * 0.8,
            textAlign: "center",
            fontFamily,
            fontWeight: 700,
            fontSize: 36,
            letterSpacing: "0.06em",
            color: "#d5e3e4",
            opacity: signature * 0.85,
            textShadow: "0 3px 16px rgba(3,10,13,0.9)",
          }}
        >
          @cerebroen70
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export { AUDIO_DURATION_SEC };
