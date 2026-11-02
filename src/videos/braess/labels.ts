import type { LabelDef } from "../../shared/components/YellowLabels";
import {
  besideSegment,
  pointOn,
  type Segment,
  type Vec3,
} from "../../shared/segment";
import {
  TOWER_EQUILIBRIUM_X,
  TOWER_SHORTCUT_X,
  TOWER_Z,
} from "./components/TimeTowers";
import {
  AVENUE_NORTH,
  AVENUE_SOUTH,
  BRIDGE_NORTH,
  BRIDGE_SOUTH,
  NODE_A,
  NODE_B,
  SEOUL_Z,
  SHORTCUT,
  UNITS_PER_MIN,
} from "./network";
import { cue } from "./timing";

const seoul = (x: number, y: number, z: number): Vec3 => [x, y, z + SEOUL_Z];
const tank = (segment: Segment, offset: number, minutes: number): Vec3 => {
  const [x, z] = besideSegment(segment, 0.5, offset);
  return [x, 0.12 + minutes * UNITS_PER_MIN, z];
};
const towerTop = (x: number, minutes: number): Vec3 => [
  x,
  minutes * UNITS_PER_MIN,
  TOWER_Z,
];

const NORTH_BRIDGE_TANK = (minutes: number) =>
  tank(BRIDGE_NORTH, 1.25, minutes);
const SOUTH_BRIDGE_TANK = (minutes: number) =>
  tank(BRIDGE_SOUTH, -1.25, minutes);

export const LABELS: LabelDef[] = [
  // Problema: Seúl
  {
    text: "SEÚL · 6 CARRILES",
    anchor: seoul(2, 2, 0),
    at: cue("sixLanes"),
    until: cue("cars160k"),
  },
  {
    text: "160.000 AUTOS/DÍA",
    anchor: seoul(4, 2, 0),
    at: cue("cars160k"),
    until: cue("resultado"),
  },
  {
    text: "TRÁFICO MÁS RÁPIDO",
    anchor: seoul(0, 0.3, 3.6),
    at: cue("faster"),
    until: cue("buildMore") - 0.2,
    stem: 90,
  },
  {
    text: "MÁS CALLES = PEOR TRÁFICO",
    anchor: seoul(0, 0.3, 3),
    at: cue("worsen"),
    until: cue("cars4000") - 0.9,
    stem: 90,
  },
  // Problema: la red
  {
    text: "4.000 AUTOS",
    technical: "cada pieza = 50 autos",
    anchor: [NODE_A[0] - 2, 0.3, 0],
    at: cue("cars4000"),
    until: cue("pointA") - 0.1,
  },
  {
    text: "A",
    anchor: [NODE_A[0], 0.3, 0],
    at: cue("pointA"),
    until: cue("twoSegments"),
  },
  {
    text: "B",
    anchor: [NODE_B[0], 0.3, 0],
    at: cue("pointB"),
    until: cue("twoSegments"),
  },
  // Pieza: rutas, avenida, puente
  {
    text: "RUTA NORTE",
    anchor: [-3.5, 0.3, -5.5],
    at: cue("north") - 0.1,
    until: cue("twoSegments"),
  },
  {
    text: "RUTA SUR",
    anchor: [3.5, 0.3, 5.5],
    at: cue("south") - 0.1,
    until: cue("twoSegments"),
  },
  {
    text: "2 TRAMOS",
    anchor: [0, 0, -1],
    at: cue("twoSegments"),
    until: cue("avenue") - 0.3,
    stem: 0,
  },
  {
    text: "AVENIDA AMPLIA",
    technical: "costo fijo",
    anchor: pointOn(AVENUE_NORTH, 0.32),
    at: cue("avenue"),
    until: cue("bridge") - 0.5,
  },
  {
    text: "45 MIN",
    anchor: tank(AVENUE_NORTH, 1.5, 48),
    at: cue("avenue45"),
    until: cue("bridge") - 0.5,
  },
  {
    text: "PUENTE ESTRECHO",
    technical: "costo variable",
    anchor: pointOn(BRIDGE_NORTH, 0.62),
    at: cue("bridge"),
    until: cue("rate"),
  },
  {
    text: "1 MIN × CADA 100 AUTOS",
    technical: "t = autos ÷ 100",
    anchor: NORTH_BRIDGE_TANK(48),
    at: cue("rate"),
    until: cue("split") - 0.5,
  },
  // Pieza: reparto y equilibrio
  {
    text: "2.000",
    anchor: pointOn(BRIDGE_NORTH, 0.5),
    at: cue("cars2000"),
    until: cue("bridge20"),
  },
  {
    text: "2.000",
    anchor: pointOn(BRIDGE_SOUTH, 0.5),
    at: cue("cars2000"),
    until: cue("bridge20"),
  },
  {
    text: "20 MIN",
    anchor: NORTH_BRIDGE_TANK(48),
    at: cue("bridge20"),
    until: cue("sum45") - 0.9,
  },
  {
    text: "20 MIN",
    anchor: SOUTH_BRIDGE_TANK(48),
    at: cue("bridge20"),
    until: cue("sum45") - 0.9,
  },
  {
    text: "45 + 20",
    anchor: towerTop(TOWER_EQUILIBRIUM_X, 65),
    at: cue("sum45") + 0.2,
    until: cue("total65"),
  },
  {
    text: "65 MIN",
    anchor: towerTop(TOWER_EQUILIBRIUM_X, 65),
    at: cue("total65"),
    until: cue("equilibrium") - 0.2,
  },
  {
    text: "EQUILIBRIO DE NASH",
    technical: "nadie gana cambiando de ruta",
    anchor: [0, 0, -0.4],
    at: cue("equilibrium"),
    until: cue("shortcut") - 0.6,
    stem: 0,
  },
  // Pieza: superatajo
  {
    text: "SUPERATAJO",
    anchor: pointOn(SHORTCUT, 0.5),
    at: cue("shortcut"),
    until: cue("zeroMin"),
  },
  {
    text: "0 MIN",
    technical: "arista de costo cero",
    anchor: pointOn(SHORTCUT, 0.5),
    at: cue("zeroMin"),
    until: cue("nobodyAvenue") + 0.2,
  },
  {
    text: "NADIE ELIGE 45 MIN",
    anchor: tank(AVENUE_NORTH, 1.5, 48),
    at: cue("nobodyAvenue") + 0.4,
    until: cue("allChoose") + 0.2,
  },
  {
    text: "NADIE ELIGE 45 MIN",
    anchor: tank(AVENUE_SOUTH, -1.5, 48),
    at: cue("nobodyAvenue") + 0.4,
    until: cue("allChoose") + 0.2,
  },
  {
    text: "1.ER PUENTE",
    anchor: pointOn(BRIDGE_NORTH, 0.62),
    at: cue("firstBridge"),
    until: cue("takeShortcut") - 0.15,
  },
  {
    text: "ATAJO GRATIS",
    anchor: pointOn(SHORTCUT, 0.5),
    at: cue("takeShortcut"),
    until: cue("secondBridge") - 0.3,
  },
  {
    text: "2.º PUENTE",
    anchor: pointOn(BRIDGE_SOUTH, 0.38),
    at: cue("secondBridge"),
    until: cue("sameBridge") - 0.8,
  },
  // Pieza: la red se satura
  {
    text: "4.000 AUTOS",
    technical: "todos al mismo puente",
    anchor: pointOn(BRIDGE_NORTH, 0.5),
    at: cue("sameBridge"),
    until: cue("not20") - 0.9,
  },
  {
    text: "4.000 AUTOS",
    anchor: pointOn(BRIDGE_SOUTH, 0.5),
    at: cue("sameBridge"),
    until: cue("not20") - 0.9,
  },
  {
    text: "YA NO 20 MIN",
    anchor: NORTH_BRIDGE_TANK(48),
    at: cue("not20"),
    until: cue("bridge40"),
  },
  {
    text: "40 MIN",
    anchor: NORTH_BRIDGE_TANK(48),
    at: cue("bridge40"),
    until: cue("sumZero") - 0.5,
  },
  {
    text: "+ 0",
    anchor: pointOn(SHORTCUT, 0.5),
    at: cue("sumZero"),
    until: cue("sumSecond") - 0.4,
  },
  {
    text: "+ 40",
    anchor: SOUTH_BRIDGE_TANK(48),
    at: cue("sumSecond"),
    until: cue("total80") - 0.5,
  },
  {
    text: "80 MIN",
    anchor: towerTop(TOWER_SHORTCUT_X, 80),
    at: cue("total80"),
    until: cue("braess") - 0.5,
  },
  {
    text: "65 MIN",
    anchor: towerTop(TOWER_EQUILIBRIUM_X, 65),
    at: cue("total80"),
    until: cue("braess") - 0.5,
  },
  {
    text: "+15 MIN",
    technical: "para todos",
    anchor: [TOWER_SHORTCUT_X, 72.5 * UNITS_PER_MIN, TOWER_Z],
    at: cue("plus15"),
    until: cue("braess") - 0.5,
    stem: 0,
  },
];
