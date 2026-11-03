import type { LabelDef } from "../../shared/components/YellowLabels";
import type { Vec3 } from "../../shared/segment";
import { BREAK_X } from "./camera";
import {
  BOLT_Y,
  CHANNEL,
  CHANNEL_Z,
  HOLE,
  LEG_BOTTOM,
  LEG_X,
  SPRING_X,
} from "./lockState";
import { SODA_POSITION } from "./components/SodaCan";
import { cue, type CueName } from "./timing";

const label = (
  text: string,
  anchor: Vec3,
  at: CueName,
  until: CueName,
  technical?: string,
): LabelDef => ({ text, anchor, at: cue(at), until: cue(until), technical });

const channelPoint = (u: number): Vec3 => {
  const point = CHANNEL.getPoint(u);
  return [point.x, point.y, point.z];
};

const HOLE_TIP: Vec3 = [HOLE[0], HOLE[1] - 0.02, HOLE[2]];
const WATER: Vec3 = [-0.9, -0.5, 1];
const DRUM: Vec3 = [0, -0.6, 0.8];
const BOWL: Vec3 = [BREAK_X + 1, 1.4, 0];

export const LABELS: LabelDef[] = [
  label("AGUJERO MINÚSCULO", HOLE_TIP, "tiny", "defect"),
  label("¿DEFECTO DE FÁBRICA?", HOLE_TIP, "defect", "nope"),
  label("PARA NADA", HOLE_TIP, "nope", "rainStart"),
  label("BAJO LA LLUVIA", [0, 5.6, 0], "rain", "filters"),
  label("SE FILTRA POR ARRIBA", [LEG_X, 2.5, 0], "filters", "trappedQ"),
  label("¿Y SI SE QUEDA ATRAPADA?", WATER, "trappedQ", "weeks"),
  label("EN SEMANAS", [SPRING_X, -0.8, 0], "weeks", "rust"),
  label("ÓXIDO", [SPRING_X, -0.8, 0], "rust", "springsEaten", "corrosión"),
  label("SE TRAGA LOS RESORTES", [SPRING_X, -0.8, 0], "springsEaten", "worse"),
  label("EN INVIERNO", [0, 5.6, 0], "winter", "freezes"),
  label("SE CONGELA", WATER, "freezes", "swells"),
  label(
    "EL HIELO SE EXPANDE",
    WATER,
    "swells",
    "bursts",
    "≈ 9 % más de volumen",
  ),
  label(
    "COMO UNA LATA",
    [SODA_POSITION[0], SODA_POSITION[1] + 1, SODA_POSITION[2]],
    "soda",
    "bursts",
  ),
  label("REVIENTA LOS CILINDROS", DRUM, "bursts", "drain"),
  label("DESAGÜE DE EMERGENCIA", HOLE_TIP, "emergency", "runsOff"),
  label("ESCURRE LA LLUVIA", HOLE_TIP, "runsOff", "inject"),
  label("INYECTA ACEITE", channelPoint(0.3), "inject", "mechanism"),
  label("DIRECTO AL MECANISMO", channelPoint(1), "mechanism", "thievesQ"),
  label("¿Y LOS LADRONES?", HOLE_TIP, "thieves", "wire"),
  label("¿UN ALAMBRE?", HOLE_TIP, "wire", "pause"),
  label("PAUSA RÁPIDA", BOWL, "pause", "kibble"),
  label("CROQUETAS PREMIUM", BOWL, "kibble", "like"),
  label("LIKE + SEGUIR", BOWL, "like", "okay"),
  label("UNA AGUJA", HOLE_TIP, "needle", "letdown"),
  label("DECEPCIÓN", channelPoint(0.34), "letdown", "duct"),
  label(
    "MÁS ESTRECHO QUE UN PALILLO",
    channelPoint(0.2),
    "narrow",
    "notStraight",
  ),
  label("NO VA EN LÍNEA RECTA", channelPoint(0.45), "notStraight", "aim"),
  label("CÁMARA DEL ARCO", channelPoint(1), "chamber", "dodge"),
  label("PERNOS DE SEGURIDAD", [1.5, BOLT_Y, 0.3], "bolts", "push"),
  label("EMPUJAS CON FUERZA", channelPoint(0.6), "push", "wall"),
  label("ACERO TEMPLADO", [LEG_X, LEG_BOTTOM, CHANNEL_Z], "wall", "free"),
  label("GIRAR EL TAMBOR", DRUM, "turn", "springs"),
  label(
    "O 2 RESORTES GEMELOS",
    [SPRING_X, 0.4, 0.3],
    "springs",
    "simpleWire",
    "a la vez",
  ),
  label(
    "SE DOBLA COMO ESPAGUETI",
    [HOLE[0] + 1.2, -4.8, HOLE[2]],
    "bends",
    "millimeter",
  ),
  label("NI 1 MILÍMETRO", HOLE_TIP, "millimeter", "tinyAgain"),
  label("NO ES UN PUNTO DÉBIL", HOLE_TIP, "notWeak", "final"),
];
