import { Easing, interpolate } from "remotion";
import { PerspectiveCamera, Vector3 } from "three";
import { SEOUL_Z, type Vec3 } from "./network";
import { cue } from "./timing";

export const CAMERA_FOV = 45;

type Shot = {
  at: number;
  position: Vec3;
  target: Vec3;
  move?: number;
};

const seoul = (x: number, y: number, z: number): Vec3 => [x, y, z + SEOUL_Z];

const OVERVIEW = { position: [-0.8, 35, 17.5] as Vec3, target: [-0.8, 0, 0.3] as Vec3 };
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

// Cada toma LLEGA a su encuadre en el instante `at`: el movimiento arranca `move` s antes
const SHOTS: Shot[] = [
  // La autopista corre hacia el fondo del cuadro vertical
  { at: 0, position: seoul(-21, 9, 3), target: seoul(2, 1, 0) },
  { at: 5.2, position: seoul(-18, 13, 5), target: seoul(3, 1, 0), move: 4 },
  { at: cue("cityTraffic"), position: seoul(0, 31, 9), target: seoul(0, 0, 0), move: 1.6 },
  { at: cue("buildMore"), position: seoul(5, 25, 15), target: seoul(0, 0, 0), move: 1 },
  { at: cue("cars4000"), position: [-1.5, 10, 11], target: [-7, 0.3, 0], move: 0.9 },
  { at: cue("pointB"), ...OVERVIEW, move: 0.9 },
  { at: cue("north"), position: [-0.8, 31, 10], target: [-0.8, 0, -3], move: 0.8 },
  { at: cue("south"), position: [-0.8, 31, 19], target: [-0.8, 0, 3], move: 0.9 },
  { at: cue("twoSegments"), ...OVERVIEW, move: 0.9 },
  { at: cue("avenue"), position: [10, 11, 8], target: [1.75, 1, -4], move: 0.9 },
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

const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

const moveEasing = Easing.bezier(0.65, 0, 0.35, 1);

export const getCameraPose = (sec: number): { position: Vec3; target: Vec3 } => {
  let index = 0;
  for (let i = 0; i < SHOTS.length; i++) {
    // La toma i manda desde que su movimiento empieza
    const previousAt = i === 0 ? 0 : SHOTS[i - 1].at;
    const start = Math.max(previousAt, SHOTS[i].at - (SHOTS[i].move ?? 0));
    if (sec >= start) {
      index = i;
    }
  }
  const shot = SHOTS[index];
  const previous = SHOTS[Math.max(0, index - 1)];
  const start = Math.max(previous.at, shot.at - (shot.move ?? 0));
  const t =
    shot.at > start
      ? interpolate(sec, [start, shot.at], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: moveEasing,
        })
      : 1;
  const position = mix(previous.position, shot.position, t);
  // Deriva lenta para que ninguna toma quede congelada
  position[0] += Math.sin(sec * 0.35) * 0.35;
  position[1] += Math.cos(sec * 0.27) * 0.2;
  return { position, target: mix(previous.target, shot.target, t) };
};

const projector = new PerspectiveCamera(CAMERA_FOV, 9 / 16, 1, 400);
const projected = new Vector3();

// Coordenadas de pantalla de un punto 3D, con la misma cámara que dibuja el canvas
export const projectToScreen = (
  point: Vec3,
  sec: number,
  width: number,
  height: number,
): { x: number; y: number } => {
  const { position, target } = getCameraPose(sec);
  projector.aspect = width / height;
  projector.position.set(position[0], position[1], position[2]);
  projector.lookAt(target[0], target[1], target[2]);
  projector.updateProjectionMatrix();
  projector.updateMatrixWorld();
  projected.set(point[0], point[1], point[2]).project(projector);
  return {
    x: ((projected.x + 1) / 2) * width,
    y: ((1 - projected.y) / 2) * height,
  };
};
