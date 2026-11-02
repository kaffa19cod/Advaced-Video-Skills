import { createCameraPath, type Shot } from "../../shared/camera";
import type { Vec3 } from "../../shared/segment";
import { SEOUL_Z } from "./network";
import { cue } from "./timing";

const seoul = (x: number, y: number, z: number): Vec3 => [x, y, z + SEOUL_Z];

const OVERVIEW = {
  position: [-0.8, 35, 17.5] as Vec3,
  target: [-0.8, 0, 0.3] as Vec3,
};
// Los puentes se ven de costado para que el arco y su tanque queden completos
const BRIDGE_N = {
  position: [10, 7.5, 2] as Vec3,
  target: [-3.75, 1.6, -4] as Vec3,
};
const BRIDGE_S = {
  position: [-10, 7.5, -2] as Vec3,
  target: [3.75, 1.6, 4] as Vec3,
};
const SHORTCUT_VIEW = {
  position: [3, 27, 15] as Vec3,
  target: [0, 0, 0] as Vec3,
};
// Desde el este: el tanque de la avenida queda fuera de la línea de visión de las torres
const TOWERS = {
  position: [11, 8, 4] as Vec3,
  target: [4.6, 2.6, -7.6] as Vec3,
};

const SHOTS: Shot[] = [
  // La autopista corre hacia el fondo del cuadro vertical
  { at: 0, position: seoul(-21, 9, 3), target: seoul(2, 1, 0) },
  { at: 5.2, position: seoul(-18, 13, 5), target: seoul(3, 1, 0), move: 4 },
  {
    at: cue("cityTraffic"),
    position: seoul(0, 31, 9),
    target: seoul(0, 0, 0),
    move: 1.6,
  },
  {
    at: cue("buildMore"),
    position: seoul(5, 25, 15),
    target: seoul(0, 0, 0),
    move: 1,
  },
  {
    at: cue("cars4000"),
    position: [-1.5, 10, 11],
    target: [-7, 0.3, 0],
    move: 0.9,
  },
  { at: cue("pointB"), ...OVERVIEW, move: 0.9 },
  {
    at: cue("north"),
    position: [-0.8, 31, 10],
    target: [-0.8, 0, -3],
    move: 0.8,
  },
  {
    at: cue("south"),
    position: [-0.8, 31, 19],
    target: [-0.8, 0, 3],
    move: 0.9,
  },
  { at: cue("twoSegments"), ...OVERVIEW, move: 0.9 },
  {
    at: cue("avenue"),
    position: [10, 11, 8],
    target: [1.75, 1, -4],
    move: 0.9,
  },
  { at: cue("bridge"), ...BRIDGE_N, move: 1 },
  { at: cue("split"), ...OVERVIEW, move: 0.9 },
  { at: cue("sum45"), ...TOWERS, move: 1 },
  { at: cue("equilibrium"), ...OVERVIEW, move: 1 },
  { at: cue("shortcut"), ...SHORTCUT_VIEW, move: 0.9 },
  { at: cue("nobodyAvenue"), ...OVERVIEW, move: 0.9 },
  { at: cue("firstBridge"), ...BRIDGE_N, move: 1 },
  { at: cue("takeShortcut"), ...SHORTCUT_VIEW, move: 0.8 },
  { at: cue("secondBridge"), ...BRIDGE_S, move: 0.9 },
  { at: cue("sameBridge"), ...OVERVIEW, move: 0.9 },
  { at: cue("not20"), ...BRIDGE_N, move: 1 },
  { at: cue("sumZero"), ...SHORTCUT_VIEW, move: 0.7 },
  { at: cue("sumSecond"), ...BRIDGE_S, move: 0.7 },
  { at: cue("total80"), ...TOWERS, move: 0.8 },
  // Baja la red para dejar el tercio superior libre para el título
  { at: cue("braess"), position: [-1, 36, 11], target: [-1, 0, -6], move: 1.4 },
];

export const CAMERA = createCameraPath(SHOTS, 45);
