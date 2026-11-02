import { Easing, interpolate, useVideoConfig } from "remotion";
import { projectToScreen } from "../camera";
import {
  AVENUE_NORTH,
  AVENUE_SOUTH,
  besideSegment,
  BRIDGE_NORTH,
  BRIDGE_SOUTH,
  NODE_A,
  NODE_B,
  pointOn,
  SEOUL_Z,
  SHORTCUT,
  UNITS_PER_MIN,
  type Segment,
  type Vec3,
} from "../network";
import { cue, ramp, useSec } from "../timing";
import { TOWER_EQUILIBRIUM_X, TOWER_SHORTCUT_X, TOWER_Z } from "./TimeTowers";

type LabelDef = {
  text: string;
  // Nombre técnico en letra pequeña bajo la pieza
  technical?: string;
  anchor: Vec3;
  at: number;
  until: number;
  stem?: number;
};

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

const NORTH_BRIDGE_TANK = (minutes: number) => tank(BRIDGE_NORTH, 1.25, minutes);
const SOUTH_BRIDGE_TANK = (minutes: number) => tank(BRIDGE_SOUTH, -1.25, minutes);

const LABELS: LabelDef[] = [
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

const YELLOW = "#ffd400";
const MARGIN_X = 60;
const MARGIN_Y = 90;
const BOX_MARGIN = 36;
const TEXT_SIZE = 54;
const TECHNICAL_SIZE = 36;

// Ancho aproximado de la etiqueta, para mantenerla dentro del cuadro estrecho
const estimateBoxWidth = (label: LabelDef): number =>
  Math.max(
    label.text.length * TEXT_SIZE * 0.64,
    (label.technical ?? "").length * TECHNICAL_SIZE * 0.54,
  ) + 44;

const Label: React.FC<{ label: LabelDef; sec: number }> = ({ label, sec }) => {
  const { width, height } = useVideoConfig();
  const { x, y } = projectToScreen(label.anchor, sec, width, height);
  const stem = label.stem ?? 58;
  const enter = interpolate(sec, [label.at, label.at + 0.22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.3, 1.5, 0.5, 1),
  });
  const exit = ramp(sec, label.until - 0.15, 0.15);
  const anchorX = Math.max(MARGIN_X, Math.min(width - MARGIN_X, x));
  const halfBox = estimateBoxWidth(label) / 2;
  const boxCenter = Math.max(
    BOX_MARGIN + halfBox,
    Math.min(width - BOX_MARGIN - halfBox, anchorX),
  );

  return (
    <div
      style={{
        position: "absolute",
        left: anchorX,
        top: Math.max(MARGIN_Y, Math.min(height - MARGIN_Y, y)),
        opacity: 1 - exit,
      }}
    >
      {stem > 0 ? (
        <>
          <div
            style={{
              position: "absolute",
              left: -2,
              bottom: 0,
              width: 4,
              height: stem * enter,
              backgroundColor: YELLOW,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: -8,
              top: -8,
              width: 16,
              height: 16,
              borderRadius: 8,
              backgroundColor: YELLOW,
            }}
          />
        </>
      ) : null}
      <div
        style={{
          position: "absolute",
          bottom: stem,
          left: boxCenter - anchorX,
          transform: `translateX(-50%) scale(${enter})`,
          transformOrigin: "50% 100%",
          whiteSpace: "nowrap",
          padding: "10px 22px",
          backgroundColor: YELLOW,
          color: "#0b1118",
          borderRadius: 6,
          textAlign: "center",
          boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
        }}
      >
        <div style={{ fontSize: TEXT_SIZE, fontWeight: 900, lineHeight: 1.05 }}>
          {label.text}
        </div>
        {label.technical ? (
          <div style={{ fontSize: TECHNICAL_SIZE, fontWeight: 600, lineHeight: 1.2 }}>
            {label.technical}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export const YellowLabels: React.FC = () => {
  const sec = useSec();

  return (
    <>
      {LABELS.filter((label) => sec >= label.at && sec < label.until).map(
        (label) => (
          <Label key={`${label.text}-${label.at}-${label.anchor[0]}`} label={label} sec={sec} />
        ),
      )}
    </>
  );
};
