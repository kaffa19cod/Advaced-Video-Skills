import { interpolate } from "remotion";
import { ramp } from "../../shared/timing";
import { cue } from "./timing";

// Todo el video ocurre en un solo mundo que la cámara recorre, de izquierda a derecha
export const GROUND_Y = 2000;
export const POT = { x: 500, y: 1760 };
export const HOUSE = { left: 1100, right: 1860, roof: 1240, floor: 1620 };
export const TINACO = {
  left: 1220,
  right: 1460,
  top: 860,
  bottom: 1120,
  level: 900,
};
export const BOILER = { x: 1500, y: 1800 };
export const JARRO = { x: 1920, y: 1636, tall: 740, short: 1180 };
export const BREAK_X = 2260;
export const U = { x: 2960, top: 1040, bottom: 1880, tubeX: 3210 };
export const SHED = { x: 3900, roofY: 1700, boilerY: 1848 };

const clamped = (sec: number, input: number[], output: number[]) =>
  interpolate(sec, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

// Calor del boiler de 0 a 1: sube con la falla, baja con el alivio y se dispara con el tapón
export const boilerHeat = (sec: number): number =>
  clamped(
    sec,
    [
      cue("fail"),
      cue("boil"),
      cue("opens"),
      cue("reliefName"),
      cue("plug"),
      cue("plug") + 0.7,
      cue("final"),
      cue("final") + 1,
    ],
    [0.25, 1, 1, 0.3, 0.3, 1, 1, 0.25],
  );

export const jarroTop = (sec: number): number => {
  if (sec < cue("tube")) {
    return JARRO.y;
  }
  return clamped(
    sec,
    [
      cue("tube"),
      cue("sky"),
      cue("problem"),
      cue("problem") + 0.5,
      cue("why") - 0.3,
      cue("why") + 0.6,
    ],
    [JARRO.y, JARRO.tall, JARRO.tall, JARRO.short, JARRO.short, JARRO.tall],
  );
};

export const isCapped = (sec: number): boolean =>
  sec >= cue("plug") + 0.2 && sec < cue("final");

export const bendAmount = (sec: number): number =>
  ramp(sec, cue("bend"), 0.5) * (1 - ramp(sec, cue("final"), 0.6));
