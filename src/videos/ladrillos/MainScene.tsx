import { loadFont } from "@remotion/google-fonts/Unbounded";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useEffect, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  staticFile,
  useVideoConfig,
} from "remotion";
import { CanvasTexture, SRGBColorSpace } from "three";
import { Rig } from "../../shared/diorama/Rig";
import {
  BackWall,
  BallTree,
  Fence,
  Lawn,
  Pennant,
  Sun,
} from "../../shared/maqueta/Garden";
import { Labels } from "../../shared/maqueta/Labels";
import { M } from "../../shared/maqueta/palette";
import { useSec } from "../../shared/timing";
import { NAMES, PHRASES } from "./labels";
import { paint, SCENES } from "./scenes";
import { AUDIO_DURATION_SEC } from "./timing";

const { fontFamily } = loadFont("normal", {
  weights: ["800"],
  subsets: ["latin"],
});

// El nombre del canal, pintado una sola vez en el costado del muro terminado
const paintChannel = (): CanvasTexture => {
  const canvas = document.createElement("canvas");
  canvas.width = 1320;
  canvas.height = 220;
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
  ctx.font = `800 128px ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = 16;
  ctx.strokeStyle = M.line;
  ctx.strokeText("@cerebroen70", 660, 112);
  ctx.fillStyle = "#ffffff";
  ctx.fillText("@cerebroen70", 660, 112);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
};

export const MainScene: React.FC = () => {
  const { width, height } = useVideoConfig();
  const sec = useSec();
  const [handle] = useState(() => delayRender("Tipografía del rótulo pintado"));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    document.fonts
      .load(`800 128px ${fontFamily}`, "@cerebroen70")
      .catch(() => null)
      .then(() => {
        paint.texture = paintChannel();
        setReady(true);
        continueRender(handle);
      });
  }, [handle]);

  let scene = SCENES[0];
  SCENES.forEach((candidate) => {
    if (sec >= candidate.from) {
      scene = candidate;
    }
  });
  const Component = scene.C;

  return (
    <AbsoluteFill style={{ backgroundColor: M.grass }}>
      <Audio src={staticFile("ladrillos/audio.mp3")} />
      <ThreeCanvas
        key={ready ? "listo" : "espera"}
        width={width}
        height={height}
        shadows
        camera={{ fov: 30, near: 0.05, far: 600 }}
        gl={{ antialias: true }}
        style={{ position: "absolute", inset: 0 }}
      >
        <Rig pose={scene.pose(sec)} />
        <Sun center={[0, 0, 0]} span={6.5} />
        <Lawn />
        <BackWall z={-4.4} length={18} />
        <BallTree position={[-3.3, 0, -2.9]} scale={1.15} />
        <BallTree position={[4.6, 0, -3.2]} scale={0.9} />
        <Pennant position={[2.9, 0, -2.4]} sec={sec} />
        <Fence
          position={[-5.2, 0, -0.6]}
          rotation={[0, Math.PI / 2, 0]}
          posts={7}
        />
        <Component sec={sec} />
      </ThreeCanvas>
      <Labels
        sec={sec}
        phrases={PHRASES}
        names={NAMES}
        fontFamily={fontFamily}
      />
    </AbsoluteFill>
  );
};

export { AUDIO_DURATION_SEC };
