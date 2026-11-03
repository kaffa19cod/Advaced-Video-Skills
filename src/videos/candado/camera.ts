import { createCameraPath, type Shot } from "../../shared/camera";
import type { Vec3 } from "../../shared/segment";
import { cue } from "./timing";

export const BREAK_X = 34;

const shot = (position: Vec3, target: Vec3) => ({ position, target });

const FRONT = shot([0, 1.5, 17], [0, 1.2, 0]);
const BASE_CLOSE = shot([1.8, -6.6, 2.6], [0.55, -2.5, 0]);
const HOLE_FROM_BELOW = shot([3, -3.4, 9], [1.1, -3, 0]);

const SHOTS: Shot[] = [
  { at: 0, ...shot([7, -12, 13], [0, -0.5, 0]) },
  { at: cue("hole"), ...BASE_CLOSE, move: 1.4 },
  { at: cue("rain"), ...shot([3, 2, 18], [0, 1.2, 0]), move: 1.3 },
  { at: cue("filters"), ...shot([1.5, 5, 13], [0, 2.2, 0]), move: 0.8 },
  { at: cue("trapped"), ...shot([0, 1, 15], [0, -0.4, 0]), move: 0.8 },
  { at: cue("springsEaten"), ...shot([6, -0.6, 7], [2.45, -0.7, 0]), move: 1 },
  { at: cue("winter"), ...shot([0, 0.6, 17], [0, 0.5, 0]), move: 0.9 },
  { at: cue("bursts"), ...shot([0, -0.5, 9], [0, -0.5, 0]), move: 0.7 },
  { at: cue("emergency"), ...shot([2.5, -4.5, 7], [1.1, -2.4, 0]), move: 1 },
  { at: cue("runsOff"), ...shot([0, -1.5, 13], [0.5, -2, 0]), move: 0.7 },
  { at: cue("inject"), ...shot([3, -3, 8], [1.1, -1.9, 0]), move: 0.8 },
  { at: cue("mechanism"), ...shot([0, 0, 12], [0.6, -0.3, 0]), move: 0.8 },
  { at: cue("thieves"), ...HOLE_FROM_BELOW, move: 0.9 },
  {
    at: cue("pause"),
    ...shot([BREAK_X - 0.5, 5, 19], [BREAK_X - 0.5, 1.6, 0]),
    move: 0.7,
  },
  { at: cue("back"), ...HOLE_FROM_BELOW, move: 1 },
  { at: cue("duct"), ...shot([1.4, -1.4, 5.5], [1.35, -1.5, 0]), move: 0.8 },
  { at: cue("chamber"), ...shot([1.5, -0.5, 6.5], [1.4, -0.9, 0]), move: 0.7 },
  { at: cue("bolts"), ...shot([0, 0.6, 8], [0.7, 0.6, 0]), move: 0.6 },
  { at: cue("push"), ...shot([2.2, -1, 5.5], [1.5, -0.9, 0]), move: 0.7 },
  { at: cue("free"), ...FRONT, move: 0.8 },
  { at: cue("drum"), ...shot([0, -0.4, 11], [0, -0.3, 0]), move: 0.6 },
  { at: cue("springs"), ...shot([0, 0, 15], [0, 0, 0]), move: 0.5 },
  { at: cue("simpleWire"), ...shot([3, -4.5, 11], [1.1, -4.3, 0]), move: 0.7 },
  { at: cue("tinyAgain"), ...BASE_CLOSE, move: 0.9 },
  // Sube el encuadre para dejar el tercio superior libre para el título
  { at: cue("shield"), ...shot([4, 3, 24], [0, 3.2, 0]), move: 1 },
];

export const CAMERA = createCameraPath(SHOTS, 40);
