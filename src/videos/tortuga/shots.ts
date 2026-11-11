import { Easing, interpolate } from "remotion";
import { AUDIO_DURATION_SEC, cue, CueName } from "./timing";

export type SetName = "slope" | "island" | "studio" | "corral";

type Vec = [number, number, number];

export type Shot = {
  id: string;
  start: CueName;
  set: SetName;
  pos: Vec;
  look: Vec;
  // deriva de la cámara por segundo
  drift?: Vec;
  fov?: number;
  // true: la cámara viaja sin corte desde el plano anterior
  travel?: boolean;
  // el plano de cierre cuenta su tiempo desde el final, para enlazar con el primero
  loop?: boolean;
};

const OPEN_POS: Vec = [2.4, 1.8, 9.0];
const OPEN_LOOK: Vec = [0.4, 1.05, 0];
const OPEN_DRIFT: Vec = [-0.05, 0.0, -0.06];

export const SHOTS: Shot[] = [
  { id: "open", start: "open", set: "slope", pos: OPEN_POS, look: OPEN_LOOK, drift: OPEN_DRIFT },
  { id: "rock", start: "roca", set: "slope", pos: [-3.5, 2.6, 11], look: [0, 1.1, 0], drift: [0.18, 0, 0], travel: true },
  { id: "island", start: "isla", set: "island", pos: [0, 16, 62], look: [0, 6, 0], drift: [0.3, -0.1, -0.6], fov: 36 },
  { id: "crater", start: "volcan", set: "island", pos: [6, 14.5, 17], look: [0, 10.5, 0], drift: [-0.15, 0, -0.1], travel: true },
  { id: "y1906", start: "y1906", set: "slope", pos: [4.5, 2.4, 13], look: [-1.2, 1.2, 0], drift: [-0.12, 0, -0.1] },
  { id: "male", start: "encuentra", set: "slope", pos: [1.6, 2.1, 8.6], look: [-0.7, 1.0, 1.0], drift: [0.06, 0, -0.05], travel: true },
  { id: "shell", start: "caparazon", set: "slope", pos: [2.6, 3.0, 3.8], look: [0, 0.9, 0], drift: [-0.08, -0.02, 0], travel: true },
  { id: "museum", start: "llevan", set: "studio", pos: [0, 1.3, 6.2], look: [0, 1.0, 0], drift: [0, 0, -0.12] },
  { id: "ship", start: "seis", set: "studio", pos: [0.4, 1.2, 6.2], look: [0, 0.8, 0], drift: [-0.08, 0, -0.1] },
  { id: "empty", start: "despues", set: "slope", pos: [-2, 2.2, 10], look: [0, 1.0, 0], drift: [0.1, 0, -0.08] },
  { id: "lava", start: "lavaCubre", set: "slope", pos: [3.5, 4.2, 13], look: [0, 0.4, -2], drift: [-0.15, 0, 0], travel: true },
  { id: "book", start: "libros", set: "studio", pos: [0, 2.0, 5.6], look: [0, 0.75, 0], drift: [0, -0.03, -0.1] },
  { id: "volcano", start: "pero", set: "island", pos: [-4, 7, 40], look: [0, 6, 0], drift: [0.2, 0, -0.5] },
  { id: "rangers", start: "y2019", set: "slope", pos: [-1.5, 1.9, 8.5], look: [0.8, 1.2, -0.6], drift: [0.1, 0, -0.06] },
  { id: "bushes", start: "arbustos", set: "slope", pos: [5.6, 1.7, 4.6], look: [2.4, 0.6, -1.0], drift: [-0.04, 0, -0.04], travel: true },
  { id: "female", start: "hembra", set: "slope", pos: [5.0, 2.0, 6.4], look: [1.8, 0.6, -0.2], drift: [-0.06, 0, -0.06], travel: true },
  { id: "face", start: "fernanda", set: "slope", pos: [1.9, 1.05, 2.75], look: [1.05, 0.8, 1.1], drift: [-0.02, 0, -0.03], travel: true },
  { id: "sea", start: "yNo", set: "island", pos: [22, 5, 46], look: [30, 1.5, 14], drift: [-0.25, 0, -0.3] },
  { id: "blood", start: "sangre", set: "studio", pos: [0, 1.2, 5.6], look: [0, 1.0, 0], drift: [0, 0, -0.1] },
  { id: "dna", start: "genoma", set: "studio", pos: [0, 1.2, 6.4], look: [0, 1.1, 0], drift: [0, 0, -0.1] },
  { id: "lock", start: "llave", set: "studio", pos: [0.2, 1.3, 5.6], look: [0, 1.05, 0], drift: [-0.03, 0, -0.08] },
  { id: "lineage", start: "linaje", set: "studio", pos: [0, 3.4, 5.2], look: [0, -0.35, -0.2], drift: [0, 0, -0.1] },
  { id: "corral", start: "hoy", set: "corral", pos: [3.2, 2.2, 7.5], look: [0, 0.8, 0], drift: [-0.1, 0, -0.08] },
  { id: "unique", start: "unica", set: "studio", pos: [0, 1.4, 6.0], look: [0, 0.7, 0], drift: [0, 0, -0.12] },
  { id: "tracks", start: "peroVolcan", set: "slope", pos: [0.2, 4.4, 6.8], look: [0, 0, 0.3], drift: [0.08, -0.05, -0.1] },
  { id: "above", start: "entonces", set: "slope", pos: [-1.2, 0.3, 9.5], look: [0.4, 1.7, 0], drift: [0.05, 0.02, -0.06], travel: true },
  { id: "close", start: "siglo", set: "slope", pos: OPEN_POS, look: OPEN_LOOK, drift: OPEN_DRIFT, travel: true, loop: true },
];

export const shotStart = (shot: Shot) => (shot.start === "open" ? 0 : cue(shot.start));

export const activeShotIndex = (sec: number) => {
  let index = 0;
  for (let i = 0; i < SHOTS.length; i++) {
    if (sec >= shotStart(SHOTS[i])) {
      index = i;
    }
  }
  return index;
};

const add = (a: Vec, b: Vec, k: number): Vec => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const lerp = (a: Vec, b: Vec, t: number): Vec => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

const basePose = (shot: Shot, sec: number) => {
  const local = shot.loop ? sec - AUDIO_DURATION_SEC : sec - shotStart(shot);
  const drift = shot.drift ?? [0, 0, 0];
  return { pos: add(shot.pos, drift, local), look: shot.look, fov: shot.fov ?? 38 };
};

const TRAVEL_SEC = 0.55;

export const cameraPose = (sec: number) => {
  const index = activeShotIndex(sec);
  const shot = SHOTS[index];
  const pose = basePose(shot, sec);
  if (shot.travel && index > 0) {
    const start = shotStart(shot);
    const t = interpolate(sec, [start, start + TRAVEL_SEC], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.5, 0, 0.15, 1),
    });
    if (t < 1) {
      const from = basePose(SHOTS[index - 1], start);
      return {
        pos: lerp(from.pos, pose.pos, t),
        look: lerp(from.look, pose.look, t),
        fov: from.fov + (pose.fov - from.fov) * t,
      };
    }
  }
  return pose;
};
