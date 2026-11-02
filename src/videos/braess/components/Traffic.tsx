import { interpolateColors } from "remotion";
import {
  headingOf,
  pointOn,
  type Segment,
  type Vec3,
} from "../../../shared/segment";
import {
  AVENUE_NORTH,
  AVENUE_SOUTH,
  BRIDGE_NORTH,
  BRIDGE_SOUTH,
  NODE_A,
  SHORTCUT,
  trafficClock,
} from "../network";
import { ramp, useSec } from "../../../shared/timing";
import { cue } from "../timing";
import { CarModel } from "./CarModel";

// Cada auto 3D representa 50 de los 4.000
const CAR_COUNT = 80;
const PILE_COLUMNS = 16;
const PILE_SPACING = 0.31;
// Todos los viajes duran lo mismo en pantalla para que el flujo no deje huecos al cambiar de ruta;
// los minutos del guion marcan la proporción entre tramos: el puente de 40 min se cruza más lento
const TRIP_SECONDS = 5.2;

type Leg = { segment: Segment; minutes: number };

const ROUTE_NORTH: Leg[] = [
  { segment: BRIDGE_NORTH, minutes: 20 },
  { segment: AVENUE_NORTH, minutes: 45 },
];
const ROUTE_SOUTH: Leg[] = [
  { segment: AVENUE_SOUTH, minutes: 45 },
  { segment: BRIDGE_SOUTH, minutes: 20 },
];
// El atajo cuesta 0 minutos; los 3 de aquí solo permiten ver a los autos cruzarlo
const ROUTE_SHORTCUT: Leg[] = [
  { segment: BRIDGE_NORTH, minutes: 40 },
  { segment: SHORTCUT, minutes: 3 },
  { segment: BRIDGE_SOUTH, minutes: 40 },
];

type CarState = {
  position: Vec3;
  heading: number;
  onShortcutRoute: boolean;
  scale: number;
};

const lateral = (segment: Segment, offset: number): [number, number] => {
  const heading = headingOf(segment);
  return [-Math.sin(heading) * offset, Math.cos(heading) * offset];
};

const carOnRoute = (route: Leg[], u: number, laneOffset: number) => {
  const total = route.reduce((sum, leg) => sum + leg.minutes, 0);
  let elapsed = u * total;
  for (let i = 0; i < route.length; i++) {
    const leg = route[i];
    if (elapsed <= leg.minutes || i === route.length - 1) {
      const [x, y, z] = pointOn(
        leg.segment,
        Math.min(1, elapsed / leg.minutes),
      );
      const [dx, dz] = lateral(leg.segment, laneOffset);
      return {
        position: [x + dx, y, z + dz] as Vec3,
        heading: headingOf(leg.segment),
      };
    }
    elapsed -= leg.minutes;
  }
  throw new Error("Ruta vacía");
};

const pilePosition = (index: number, sec: number): Vec3 => {
  const isNorth = index % 2 === 0;
  const column = index % PILE_COLUMNS;
  const row = Math.floor(index / PILE_COLUMNS);
  const split = ramp(sec, cue("split"), 0.9) * (isNorth ? -1 : 1);
  return [
    NODE_A[0] - 1.3 - row * PILE_SPACING,
    0.03,
    NODE_A[1] + (column - (PILE_COLUMNS - 1) / 2) * PILE_SPACING + split * 0.9,
  ];
};

const getCarState = (index: number, sec: number): CarState | null => {
  const appear = cue("cars4000") + (index / CAR_COUNT) * 0.8;
  const appearance = ramp(sec, appear, 0.3);
  if (appearance <= 0) {
    return null;
  }

  const isNorth = index % 2 === 0;
  const baseRoute = isNorth ? ROUTE_NORTH : ROUTE_SOUTH;
  const clock = trafficClock(sec);
  const departAt =
    cue(isNorth ? "splitNorth" : "splitSouth") +
    (index / CAR_COUNT) * TRIP_SECONDS;

  const pile = pilePosition(index, sec);
  if (clock < departAt) {
    return {
      position: pile,
      heading: 0,
      onShortcutRoute: false,
      scale: appearance,
    };
  }

  // Cada auto decide su ruta al salir de A: los que salen tras "todos eligen" toman el atajo
  let start = departAt;
  let route = baseRoute;
  while (clock >= start + TRIP_SECONDS) {
    start += TRIP_SECONDS;
    route = start >= cue("allChoose") ? ROUTE_SHORTCUT : baseRoute;
  }

  const u = (clock - start) / TRIP_SECONDS;
  const laneOffset = (index % 4 === 0 || index % 4 === 3 ? 1 : -1) * 0.13;
  const { position, heading } = carOnRoute(route, u, laneOffset);

  // Fundido corto de la pila a la vía, y entrada/salida al completar cada viaje
  const fromPile = ramp(sec, departAt, 0.4);
  const blended: Vec3 = [
    pile[0] + (position[0] - pile[0]) * fromPile,
    pile[1] + (position[1] - pile[1]) * fromPile,
    pile[2] + (position[2] - pile[2]) * fromPile,
  ];

  return {
    position: blended,
    heading,
    onShortcutRoute: route === ROUTE_SHORTCUT,
    scale: Math.min(1, u / 0.02, (1 - u) / 0.02),
  };
};

export const Traffic: React.FC = () => {
  const sec = useSec();
  if (sec < cue("cars4000")) {
    return null;
  }

  const jam = ramp(sec, cue("sameBridge"), 2.2);
  const collapse = ramp(sec, cue("collapse"), 0.8);
  const cars = [];
  for (let index = 0; index < CAR_COUNT; index++) {
    const state = getCarState(index, sec);
    if (!state) {
      continue;
    }
    const base = index % 2 === 0 ? "#4fc3f7" : "#ffb74d";
    const heat = Math.max(state.onShortcutRoute ? jam : 0, collapse);
    cars.push(
      <CarModel
        key={index}
        position={state.position}
        heading={state.heading}
        color={interpolateColors(heat, [0, 1], [base, "#ff3b30"])}
        scale={Math.max(0.001, state.scale) * 0.95}
      />,
    );
  }

  return <group>{cars}</group>;
};
