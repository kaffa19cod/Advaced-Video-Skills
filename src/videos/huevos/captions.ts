import { C } from "../../shared/diorama/palette";
import type { Pill } from "../../shared/diorama/CounterPill";
import { cue } from "./timing";

// Palabras destacadas, por índice en audio.json: las que cargan el sentido de cada frase
export const HIGHLIGHTS = [
  9, 12, 22, 25, 29, 33, 42, 51, 57, 65, 68, 74, 80, 87, 94, 97, 99, 104, 106,
  118, 125, 130, 135, 136, 143, 150, 156, 161, 168, 178, 188, 197, 202, 208,
  209, 212, 221, 226, 230, 241, 246, 249, 253, 265,
];

export const PILLS: Pill[] = [
  {
    at: cue("fifties") - 0.15,
    until: cue("warm"),
    value: 50,
    landAt: cue("fifties") + 0.4,
    prefix: "años",
  },
  {
    at: cue("oneIn"),
    until: cue("perCartons") - 0.05,
    value: 10000,
    landAt: cue("tenK") + 0.42,
    prefix: "1 de cada",
    unit: "huevos",
    color: C.key,
  },
  {
    at: cue("perCartons"),
    until: cue("soIn") - 0.05,
    value: 300,
    landAt: cue("threeHundred") + 0.38,
    prefix: "1 por cada",
    unit: "cartones",
    color: C.cold,
  },
  {
    at: cue("y2010") - 0.2,
    until: cue("seven") - 0.05,
    value: 2010,
    from: 1950,
    landAt: cue("y2010") + 0.48,
    prefix: "año",
    plain: true,
  },
  {
    at: cue("seven"),
    until: cue("atMost") - 0.05,
    value: 7,
    from: 25,
    landAt: cue("degrees") + 0.15,
    unit: "°C o menos",
    color: C.cold,
  },
  {
    at: cue("atMost") + 0.3,
    until: cue("coldRoad") - 0.05,
    value: 36,
    landAt: cue("h36") + 0.5,
    unit: "horas",
  },
  {
    at: cue("y1998") - 0.25,
    until: cue("hens"),
    value: 1998,
    from: 1950,
    landAt: cue("y1998") + 0.9,
    prefix: "desde",
    plain: true,
  },
];
