import { useThree } from "@react-three/fiber";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect } from "react";
import { AbsoluteFill, interpolate, staticFile, useVideoConfig } from "remotion";
import * as THREE from "three";
import { SkyBackdrop, StudioBackdrop, Vignette } from "../../shared/diorama/Backdrop";
import { DataCapsule } from "../../shared/diorama/DataCapsule";
import { OneWordCaption } from "../../shared/diorama/OneWordCaption";
import { useSec } from "../../shared/timing";
import { CAPSULES, HIGHLIGHT } from "./overlays";
import { CorralSet } from "./sets/Corral";
import { IslandSet } from "./sets/Island";
import { SlopeSet } from "./sets/Slope";
import { StudioSet } from "./sets/Studio";
import { activeShotIndex, cameraPose, SHOTS } from "./shots";
import { AUDIO_DURATION_SEC, cue, WORDS } from "./timing";

const { fontFamily } = loadFont("normal", {
  weights: ["700", "900"],
  subsets: ["latin"],
});

const Rig: React.FC<{ sec: number }> = ({ sec }) => {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    const pose = cameraPose(sec);
    camera.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(pose.look[0], pose.look[1], pose.look[2]);
    camera.updateMatrixWorld();
  }, [camera, sec]);
  return null;
};

export const MainScene: React.FC = () => {
  const { width, height, fps } = useVideoConfig();
  const sec = useSec();
  const shot = SHOTS[activeShotIndex(sec)];
  const horizon = shot.set === "island" ? 0.5 : 0.47;
  const channel = interpolate(sec, [cue("porque") - 0.2, cue("porque") + 0.3], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1f26" }}>
      <Audio src={staticFile("tortuga/audio.mp3")} />
      {shot.set === "studio" ? <StudioBackdrop /> : <SkyBackdrop horizon={horizon} drift={sec * 6} />}
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 38, near: 0.1, far: 400 }}>
        <Rig sec={sec} />
        {shot.set === "slope" ? <SlopeSet sec={sec} shot={shot.id} /> : null}
        {shot.set === "island" ? <IslandSet sec={sec} shot={shot.id} /> : null}
        {shot.set === "studio" ? <StudioSet sec={sec} shot={shot.id} /> : null}
        {shot.set === "corral" ? <CorralSet sec={sec} /> : null}
      </ThreeCanvas>
      <Vignette />
      <DataCapsule capsules={CAPSULES} sec={sec} fontFamily={fontFamily} height={height} />
      <OneWordCaption
        words={WORDS}
        sec={sec}
        fps={fps}
        highlight={HIGHLIGHT}
        fontFamily={fontFamily}
        width={width}
        height={height}
      />
      {channel > 0 && sec < AUDIO_DURATION_SEC ? (
        <div
          style={{
            position: "absolute",
            bottom: 120,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily,
            fontWeight: 700,
            fontSize: 30,
            letterSpacing: "0.08em",
            color: "rgba(255,255,255,0.7)",
            opacity: channel,
          }}
        >
          @cerebroen70
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
