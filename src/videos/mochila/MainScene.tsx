import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, staticFile, useVideoConfig } from "remotion";
import { CameraRig } from "../../shared/components/CameraRig";
import { TechTitle } from "../../shared/components/TechTitle";
import { YellowLabels } from "../../shared/components/YellowLabels";
import { CAMERA } from "./camera";
import { Backpack } from "./components/Backpack";
import { CityBlackout } from "./components/CityBlackout";
import { FilterStage } from "./components/FilterStage";
import { GlobeOpening } from "./components/GlobeOpening";
import { HomeDoor } from "./components/HomeDoor";
import { MochilaEnvironment } from "./components/MochilaEnvironment";
import { PackContents } from "./components/PackContents";
import { PlantBreak } from "./components/PlantBreak";
import { RescueRoad } from "./components/RescueRoad";
import { ThermalBlanket } from "./components/ThermalBlanket";
import { LABELS } from "./labels";
import { cue } from "./timing";

export const MainScene: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0b1118",
        fontFamily: '"Segoe UI", "Helvetica Neue", Arial, sans-serif',
      }}
    >
      <Audio src={staticFile("mochila/audio.mp3")} />
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ fov: CAMERA.fov, near: 1, far: 400 }}
      >
        <CameraRig camera={CAMERA} />
        <MochilaEnvironment />
        <GlobeOpening />
        <CityBlackout />
        <RescueRoad />
        <HomeDoor />
        <PackContents />
        <Backpack />
        <FilterStage />
        <PlantBreak />
        <ThermalBlanket />
      </ThreeCanvas>
      <AbsoluteFill>
        <YellowLabels labels={LABELS} camera={CAMERA} />
        <TechTitle
          lines={["KIT DE", "72 HORAS"]}
          at={cue("hours72") - 0.4}
          subtitle="Tus próximas 72 horas, bajo control"
          subtitleAt={cue("control") - 0.2}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
