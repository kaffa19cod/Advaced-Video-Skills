import { Easing, interpolate } from "remotion";

// Toma de la cámara 2D: (x, y) es el punto del mundo en el centro del cuadro
export type PanShot = {
  at: number;
  x: number;
  y: number;
  zoom: number;
  // La cámara LLEGA en `at`: el movimiento arranca `move` segundos antes
  move?: number;
};

export type PanPose = { x: number; y: number; zoom: number };

const moveEasing = Easing.bezier(0.65, 0, 0.35, 1);

export const createPanPath = (shots: PanShot[]) => {
  const startOf = (i: number) =>
    Math.max(i === 0 ? 0 : shots[i - 1].at, shots[i].at - (shots[i].move ?? 0));

  return (sec: number): PanPose => {
    let index = 0;
    for (let i = 0; i < shots.length; i++) {
      if (sec >= startOf(i)) {
        index = i;
      }
    }
    const shot = shots[index];
    const previous = shots[Math.max(0, index - 1)];
    const start = startOf(index);
    const t =
      shot.at > start
        ? interpolate(sec, [start, shot.at], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: moveEasing,
          })
        : 1;
    // El zoom se mezcla en escala logarítmica para que el acercamiento se sienta parejo
    const zoom = Math.exp(
      Math.log(previous.zoom) +
        (Math.log(shot.zoom) - Math.log(previous.zoom)) * t,
    );
    return {
      x: previous.x + (shot.x - previous.x) * t,
      y: previous.y + (shot.y - previous.y) * t,
      zoom: zoom * (1 + Math.sin(sec * 0.3) * 0.006),
    };
  };
};
