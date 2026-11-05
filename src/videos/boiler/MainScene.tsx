import { loadFont } from "@remotion/google-fonts/Archivo";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import { KeyTitles } from "../../shared/schematic/KeyTitle";
import { Stage } from "../../shared/schematic/Stage";
import { useSec } from "../../shared/timing";
import { getPose } from "./camera";
import { GROUND_Y } from "./layout";
import { BreakScene } from "./scenes/BreakScene";
import { HouseScene } from "./scenes/HouseScene";
import { PotScene } from "./scenes/PotScene";
import { ShedScene } from "./scenes/ShedScene";
import { UTubeScene } from "./scenes/UTubeScene";
import { TITLES } from "./titles";

const { fontFamily } = loadFont("normal", {
  weights: ["700", "800"],
  subsets: ["latin"],
});

export const MainScene: React.FC = () => {
  const sec = useSec();

  return (
    <AbsoluteFill style={{ backgroundColor: "#07080f", fontFamily }}>
      <Audio src={staticFile("boiler/audio.mp3")} />
      <Stage sec={sec} pose={getPose(sec)} groundY={GROUND_Y}>
        <PotScene />
        <HouseScene />
        <BreakScene />
        <UTubeScene />
        <ShedScene />
      </Stage>
      {/* Sombra superior para que los títulos se lean sobre los tubos */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(7,8,15,0.82) 0%, rgba(7,8,15,0.68) 19%, rgba(7,8,15,0) 30%)",
        }}
      />
      <KeyTitles titles={TITLES} sec={sec} />
    </AbsoluteFill>
  );
};
