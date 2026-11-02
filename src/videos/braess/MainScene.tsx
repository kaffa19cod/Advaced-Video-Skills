import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, staticFile, useVideoConfig } from "remotion";
import { CameraRig } from "../../shared/components/CameraRig";
import { TechTitle } from "../../shared/components/TechTitle";
import { YellowLabels } from "../../shared/components/YellowLabels";
import { CAMERA } from "./camera";
import { BraessEnvironment } from "./components/BraessEnvironment";
import { RoadNetwork } from "./components/RoadNetwork";
import { SeoulHook } from "./components/SeoulHook";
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
      <Audio src={staticFile("braess/audio.mp3")} />
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ fov: CAMERA.fov, near: 1, far: 400 }}
      >
        <CameraRig camera={CAMERA} />
        <BraessEnvironment />
        <SeoulHook />
        <RoadNetwork />
      </ThreeCanvas>
      <AbsoluteFill>
        <YellowLabels labels={LABELS} camera={CAMERA} />
        <TechTitle
          lines={["PARADOJA", "DE BRAESS"]}
          at={cue("braess")}
          subtitle="Atajo egoísta → toda la red colapsa"
          subtitleAt={cue("selfish")}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
