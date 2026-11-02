import { Easing, interpolate } from "remotion";
import { PerspectiveCamera, Vector3 } from "three";
import type { Vec3 } from "./segment";

// Cada toma LLEGA a su encuadre en el instante `at`: el movimiento arranca `move` s antes
export type Shot = {
  at: number;
  position: Vec3;
  target: Vec3;
  move?: number;
};

export type CameraPath = {
  fov: number;
  getPose: (sec: number) => { position: Vec3; target: Vec3 };
  // Coordenadas de pantalla de un punto 3D, con la misma cámara que dibuja el canvas
  project: (
    point: Vec3,
    sec: number,
    width: number,
    height: number,
  ) => { x: number; y: number };
};

const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

const moveEasing = Easing.bezier(0.65, 0, 0.35, 1);

export const createCameraPath = (shots: Shot[], fov: number): CameraPath => {
  const getPose: CameraPath["getPose"] = (sec) => {
    let index = 0;
    for (let i = 0; i < shots.length; i++) {
      // La toma i manda desde que su movimiento empieza
      const previousAt = i === 0 ? 0 : shots[i - 1].at;
      const start = Math.max(previousAt, shots[i].at - (shots[i].move ?? 0));
      if (sec >= start) {
        index = i;
      }
    }
    const shot = shots[index];
    const previous = shots[Math.max(0, index - 1)];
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

  const projector = new PerspectiveCamera(fov, 9 / 16, 1, 400);
  const projected = new Vector3();

  return {
    fov,
    getPose,
    project: (point, sec, width, height) => {
      const { position, target } = getPose(sec);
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
    },
  };
};
