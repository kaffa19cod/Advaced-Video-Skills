import { interpolate } from "remotion";
import type { Segment } from "../../shared/segment";
import { cue } from "./timing";

// Centro de la escena de Seúl, lejos de la red para que la cámara viaje entre ambas
export const SEOUL_Z = -70;

// Rombo alto y estrecho: A y B a los lados, norte arriba y sur abajo en el video vertical
export const NODE_A: [number, number] = [-5.5, 0];
export const NODE_B: [number, number] = [5.5, 0];
const NODE_X: [number, number] = [-2, -8];
const NODE_Y: [number, number] = [2, 8];

export const BRIDGE_NORTH: Segment = { from: NODE_A, to: NODE_X, arch: 1 };
export const AVENUE_NORTH: Segment = { from: NODE_X, to: NODE_B, arch: 0 };
export const AVENUE_SOUTH: Segment = { from: NODE_A, to: NODE_Y, arch: 0 };
export const BRIDGE_SOUTH: Segment = { from: NODE_Y, to: NODE_B, arch: 1 };
export const SHORTCUT: Segment = { from: NODE_X, to: NODE_Y, arch: 0 };

// Altura en unidades 3D de cada minuto: tanques y torres comparten la misma escala
export const UNITS_PER_MIN = 0.06;

export const AVENUE_MIN = 45;
export const TANK_CAPACITY_MIN = 48;
export const TANK_MARKS_MIN = [20, 40];

// Minutos que marca cada puente: es el nivel del fluido en los tanques
export const bridgeMinutes = (sec: number): number =>
  interpolate(
    sec,
    [
      cue("bridgeDepends"),
      cue("bridgeDepends") + 0.8,
      cue("rate") - 0.1,
      cue("cars2000"),
      cue("bridge20"),
      cue("sameBridge"),
      cue("bridge40"),
    ],
    [0, 28, 4, 4, 20, 20, 40],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

// Tiempo de tráfico: corre igual que el reloj y se frena hasta cero cuando la red colapsa
export const trafficClock = (sec: number): number => {
  const start = cue("collapse");
  const stopDuration = cue("collapsed") + 0.4 - start;
  if (sec <= start) {
    return sec;
  }
  const dt = Math.min(sec - start, stopDuration);
  return start + dt - (dt * dt) / (2 * stopDuration);
};
