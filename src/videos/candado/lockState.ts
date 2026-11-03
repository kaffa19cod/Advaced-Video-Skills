import { interpolate } from "remotion";
import { CatmullRomCurve3, Vector3 } from "three";
import type { Vec3 } from "../../shared/segment";
import { ramp } from "../../shared/timing";
import { cue } from "./timing";

// Medidas del candado: el cuerpo está centrado en el origen
export const BODY_WIDTH = 6;
export const BODY_HEIGHT = 5;
export const BODY_DEPTH = 2.6;
export const BODY_TOP = BODY_HEIGHT / 2;
export const BODY_BOTTOM = -BODY_HEIGHT / 2;
export const CAVITY_BOTTOM = -2.2;
export const CAVITY_HEIGHT = 4.4;
export const LEG_X = 1.7;
export const LEG_BOTTOM = -0.28;
export const SPRING_X = 2.45;
export const BOLT_Y = 1;
export const DRUM_RADIUS = 0.75;
export const CHANNEL_Z = 0.35;
export const HOLE: Vec3 = [1.1, BODY_BOTTOM, CHANNEL_Z];

// El conducto sube desde el agujero con un quiebre y termina bajo la pata del arco
export const CHANNEL = new CatmullRomCurve3([
  new Vector3(HOLE[0], BODY_BOTTOM, CHANNEL_Z),
  new Vector3(HOLE[0], -1.95, CHANNEL_Z),
  new Vector3(1.22, -1.55, CHANNEL_Z),
  new Vector3(LEG_X, -1.25, CHANNEL_Z),
  new Vector3(LEG_X, -0.8, CHANNEL_Z),
  new Vector3(LEG_X, -0.48, CHANNEL_Z),
]);

const interpolateClamped = (
  sec: number,
  input: number[],
  output: number[],
): number =>
  interpolate(sec, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

// 0 = cuerpo macizo; 1 = cuerpo de vidrio que deja ver el mecanismo
export const cutaway = (sec: number): number =>
  ramp(sec, cue("rainStart"), 1.4) *
  (1 - ramp(sec, cue("tinyAgain") - 0.6, 0.6));

// Hielo: aparece al congelarse y se derrite cuando la narración pasa al desagüe
export const iceAmount = (sec: number): number =>
  ramp(sec, cue("freezes"), 0.7) * (1 - ramp(sec, cue("drain"), 0.8));

export const burstAmount = (sec: number): number =>
  ramp(sec, cue("bursts"), 0.45) * (1 - ramp(sec, cue("drain"), 0.8));

// El aceite limpia el óxido al llegar al mecanismo
export const rustAmount = (sec: number): number =>
  ramp(sec, cue("rust"), 1.5) * (1 - ramp(sec, cue("mechanism"), 1.1));

// Nivel del agua, de 0 a 1 respecto a la cavidad
export const waterLevel = (sec: number): number =>
  interpolateClamped(
    sec,
    [
      cue("filters"),
      cue("trapped"),
      cue("swells"),
      cue("swells") + 1.2,
      cue("drain"),
      cue("runsOff"),
      cue("runsOff") + 1.3,
    ],
    [0, 0.52, 0.52, 0.72, 0.52, 0.52, 0],
  );

export const oilProgress = (sec: number): number =>
  interpolateClamped(sec, [cue("oil"), cue("mechanism")], [0, 1]);

// Avance de la aguja por el conducto: se atasca en el quiebre hasta que se empuja con fuerza
export const needleProgress = (sec: number): number =>
  interpolateClamped(
    sec,
    [cue("needle"), cue("letdown"), cue("push"), cue("wall")],
    [0, 0.34, 0.34, 1],
  );

export const drumTurn = (sec: number): number => ramp(sec, cue("turn"), 0.85);

// Los pernos se retiran al girar el tambor y vuelven al terminar la explicación
export const boltRetraction = (sec: number): number =>
  drumTurn(sec) * (1 - ramp(sec, cue("simpleWire") - 0.3, 0.4));

export const shackleLift = (sec: number): number =>
  ramp(sec, cue("turn") + 0.7, 0.5) *
  (1 - ramp(sec, cue("simpleWire") - 0.3, 0.4));

export const springSqueeze = (sec: number): number =>
  ramp(sec, cue("springs"), 0.5) *
  (1 - ramp(sec, cue("simpleWire") - 0.3, 0.4));
