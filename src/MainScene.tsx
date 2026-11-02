import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, staticFile, useVideoConfig } from "remotion";
import { CAMERA_FOV } from "./camera";
import { CameraRig } from "./components/CameraRig";
import { Environment } from "./components/Environment";
import { RoadNetwork } from "./components/RoadNetwork";
import { SeoulHook } from "./components/SeoulHook";
import { TechTitle } from "./components/TechTitle";
import { YellowLabels } from "./components/YellowLabels";

export const MainScene: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0b1118",
        fontFamily: '"Segoe UI", "Helvetica Neue", Arial, sans-serif',
      }}
    >
      <Audio src={staticFile("audio.mp3")} />
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ fov: CAMERA_FOV, near: 1, far: 400 }}
      >
        <CameraRig />
        <Environment />
        <SeoulHook />
        <RoadNetwork />
      </ThreeCanvas>
      <AbsoluteFill>
        <YellowLabels />
        <TechTitle />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
