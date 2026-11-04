import { interpolate } from "remotion";
import { cue } from "./timing";

// Cada escena vive lejos de las demás y solo existe mientras la cámara está en ella
export const GLOBE_X = -60;
export const PLANTS_X = -120;
export const CITY_X = 60;
export const ROAD_X = 120;
export const PERSON_Z = -50;
export const STAGE_X = 6;
export const COMPARE_X = 9;

export const PACK_WIDTH = 4.4;
export const PACK_HEIGHT = 6;
export const PACK_DEPTH = 2.4;

export const HOUSE_Z = 13.5;
export const DAY_MARKERS_Z = [-8, -2, 4];

export const HEAT_UNIT = 0.09;
export const TANK_CAPACITY = 46;

const clamped = (sec: number, input: number[], output: number[]) =>
  interpolate(sec, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

// El camión avanza por los tres días, se detiene y solo llega al final de la historia
export const truckZ = (sec: number): number =>
  clamped(
    sec,
    [cue("army"), cue("disaster"), cue("otherSide"), cue("otherSide") + 1.2],
    [-13, 2, 2, 9],
  );

// Calor del cuerpo: se pierde sin refugio y se recupera con la manta
export const bodyHeat = (sec: number): number =>
  clamped(
    sec,
    [cue("noHeat"), cue("thirst"), cue("bounce"), cue("skin"), cue("oven")],
    [40, 12, 12, 34, 40],
  );

export const waterInPipe = (sec: number): number =>
  clamped(sec, [cue("waterCut"), cue("building")], [1, 0.04]);
