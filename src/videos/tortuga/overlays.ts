import type { Capsule } from "../../shared/diorama/DataCapsule";
import { cue } from "./timing";

// Índices (en audio.json) de las palabras que van en dorado
export const HIGHLIGHT = [
  1, 3, 5, 8, 11, 15, 25, 33, 35, 40, 48, 56, 62, 65, 76, 78, 82, 99, 101, 106, 108, 115, 121, 125, 131, 136, 138,
  141, 151, 159, 170, 175, 179, 187, 190, 197, 208, 216, 227, 233, 242, 245, 246, 253,
];

export const CAPSULES: Capsule[] = [
  { at: cue("n113"), until: cue("roca") - 0.1, value: 113, unit: "años", color: "gold" },
  { at: cue("y1906"), until: cue("encuentra") - 0.1, value: 1906, from: 1800, unit: "", year: true },
  { at: cue("seis"), until: cue("despues") - 0.1, value: 6, unit: "años antes" },
  { at: cue("y2019"), until: cue("arbustos") - 0.1, value: 2019, from: 1906, unit: "", year: true },
  { at: cue("cincuenta"), until: cue("fernanda") - 0.05, value: 50, unit: "años", color: "gold" },
  { at: cue("n1906b"), until: cue("llave") - 0.1, value: 1906, from: 2019, unit: "", year: true, color: "cool" },
  { at: cue("trece"), until: cue("hoy") - 0.1, value: 13, unit: "linajes", color: "cool" },
  { at: cue("dos"), until: cue("entonces") - 0.05, value: 2, unit: "tortugas más", color: "gold" },
];
