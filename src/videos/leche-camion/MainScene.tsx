import { loadFont } from "@remotion/google-fonts/Montserrat";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { NoToneMapping, type PerspectiveCamera } from "three";
import { useSec } from "../../shared/timing";
import { Captions } from "./Captions";
import type { V3 } from "./kit";
import { Title } from "./overlays";
import { SFX } from "./sfx";
import { SHOTS, type Frame, type Light, type Shot } from "./shots";

const { fontFamily } = loadFont("normal", { weights: ["800", "900"], subsets: ["latin", "latin-ext"] });

export const shotAt = (sec: number): { shot: Shot; index: number; end: number } => {
  let index = 0;
  for (let i = 0; i < SHOTS.length; i++) if (sec >= SHOTS[i].at) index = i;
  const end = index + 1 < SHOTS.length ? SHOTS[index + 1].at : SHOTS[index].at + 4;
  return { shot: SHOTS[index], index, end };
};

const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const toWorld = (v: V3, f?: Frame): V3 => {
  if (!f) return v;
  const c = Math.cos(f.ry);
  const s = Math.sin(f.ry);
  return [f.p[0] + v[0] * c + v[2] * s, f.p[1] + v[1], f.p[2] - v[0] * s + v[2] * c];
};

const Rig: React.FC<{ sec: number }> = ({ sec }) => {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    gl.toneMapping = NoToneMapping;
    const { shot, end } = shotAt(sec);
    const k = interpolate(sec, [shot.at, end], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.3, 0.05, 0.3, 1),
    });
    const punch = interpolate(sec - shot.at, [0, 0.3], [1.07, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    const [p0, t0] = shot.cam;
    const [p1, t1] = shot.cam2 ?? shot.cam;
    const f = shot.follow ? shot.follow(sec) : undefined;
    const p = toWorld(lerp3(p0, p1, k), f);
    const t = toWorld(lerp3(t0, t1, k), f);
    const pp = lerp3(t, p, punch);
    const shake = shot.shake ? shot.shake(sec) : 0;
    camera.position.set(pp[0] + Math.sin(sec * 41) * shake, pp[1] + Math.sin(sec * 37 + 1) * shake, pp[2]);
    camera.fov = shot.fov ?? 40;
    camera.near = shot.near ?? 0.1;
    camera.updateProjectionMatrix();
    camera.lookAt(t[0], t[1], t[2]);
    camera.updateMatrixWorld();
  }, [camera, gl, sec]);
  return null;
};

const Lights: React.FC<{ light: Light }> = ({ light }) => {
  if (light === "inside")
    return (
      <>
        <ambientLight intensity={1.1} color="#fff4e6" />
        <pointLight position={[0, 1.0, 0]} intensity={8} distance={14} color="#fff6dc" />
        <directionalLight position={[2, 5, 3]} intensity={0.8} color="#ffffff" />
      </>
    );
  return (
    <>
      <ambientLight intensity={light === "ice" ? 1.15 : 1.0} color={light === "ice" ? "#e4f0ff" : "#ffe9d6"} />
      <directionalLight
        position={[-30, 45, -22]}
        intensity={1.9}
        color={light === "ice" ? "#f2f6ff" : "#fff0d8"}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-45}
        shadow-camera-right={45}
        shadow-camera-top={45}
        shadow-camera-bottom={-45}
        shadow-camera-far={150}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[25, 12, 30]} intensity={0.45} color="#b8d8ff" />
    </>
  );
};

export const SKY = "linear-gradient(#a8ddd2 0%, #cfeadc 30%, #ffe6c8 62%, #ffd7b0 100%)";

export const MainScene: React.FC = () => {
  const { width, height, fps } = useVideoConfig();
  const sec = useSec();
  const { shot } = shotAt(sec);
  const sinceCut = sec - shot.at;
  const fog = shot.fog === undefined ? ["#ffe3c6", 70, 260] : shot.fog;
  return (
    <AbsoluteFill style={{ background: shot.bg ?? SKY, fontFamily }}>
      <Audio src={staticFile("leche-camion/audio.mp3")} />
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * fps))} durationInFrames={Math.round((s.dur ?? 3) * fps)} layout="none">
          <Audio src={staticFile(s.src)} volume={s.vol} loop={s.loop} />
        </Sequence>
      ))}
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 40, near: 0.1, far: 600 }}>
        <Rig sec={sec} />
        <Lights light={shot.light} />
        {fog ? <fog attach="fog" args={[fog[0] as string, fog[1] as number, fog[2] as number]} /> : null}
        {shot.render(sec)}
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(60,30,20,0.28) 100%)" }} />
      {sinceCut < 0.05 && sec > 0.1 ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.10)" }} /> : null}
      {shot.overlay ? shot.overlay(sec, fps) : null}
      <Title sec={sec} from={0} until={2.15} />
      <Title sec={sec} from={143.05} until={999} />
      <Captions sec={sec} />
    </AbsoluteFill>
  );
};
