import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, staticFile, useVideoConfig } from "remotion";
import { CameraRig } from "../../shared/components/CameraRig";
import { Environment } from "../../shared/components/Environment";
import { TechTitle } from "../../shared/components/TechTitle";
import { YellowLabels } from "../../shared/components/YellowLabels";
import { CAMERA } from "./camera";
import { DogBreak } from "./components/DogBreak";
import { DrainChannel } from "./components/DrainChannel";
import { LockBody } from "./components/LockBody";
import { Mechanism } from "./components/Mechanism";
import { Precipitation } from "./components/Precipitation";
import { Shackle } from "./components/Shackle";
import { SodaCan } from "./components/SodaCan";
import { TrappedWater } from "./components/TrappedWater";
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
      <Audio src={staticFile("candado/audio.mp3")} />
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: CAMERA.fov, near: 0.5, far: 400 }}
      >
        <CameraRig camera={CAMERA} />
        <Environment ground={false} />
        {/* La base del candado se ve desde abajo: necesita luz propia */}
        <directionalLight position={[3, -14, 8]} intensity={1.6} />
        <directionalLight position={[0, 4, 16]} intensity={0.9} />
        <Mechanism />
        <TrappedWater />
        <DrainChannel />
        <Shackle />
        <LockBody />
        <Precipitation />
        <SodaCan />
        <DogBreak />
      </ThreeCanvas>
      <AbsoluteFill>
        <YellowLabels labels={LABELS} camera={CAMERA} />
        <TechTitle
          lines={["ORIFICIO", "DE DRENAJE"]}
          at={cue("shield")}
          subtitle="El escudo invisible de tu candado"
          subtitleAt={cue("shield") + 0.5}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
