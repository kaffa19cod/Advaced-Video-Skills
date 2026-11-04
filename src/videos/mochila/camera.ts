import { createCameraPath, type Shot } from "../../shared/camera";
import type { Vec3 } from "../../shared/segment";
import {
  CITY_X,
  COMPARE_X,
  GLOBE_X,
  PERSON_Z,
  PLANTS_X,
  ROAD_X,
  STAGE_X,
} from "./layout";
import { cue } from "./timing";

const shot = (position: Vec3, target: Vec3) => ({ position, target });

const PACK_WIDE = shot([3, 6, 21], [0, 3, 0]);
const ROAD_HIGH = shot([ROAD_X, 24, 27], [ROAD_X, 0, -1]);
const PERSON_WIDE = shot([0.6, 5, PERSON_Z + 25], [0.6, 3, PERSON_Z]);
const PERSON_CLOSE = shot([0, 4.5, PERSON_Z + 13], [0, 2.6, PERSON_Z]);
const COMPARE = shot(
  [COMPARE_X + 1, 2.8, PERSON_Z + 10],
  [COMPARE_X, 1.6, PERSON_Z],
);

const SHOTS: Shot[] = [
  { at: 0, ...shot([GLOBE_X, 5, 19], [GLOBE_X, 4.4, 0]) },
  { at: cue("gov"), ...shot([GLOBE_X + 4, 7, 15], [GLOBE_X, 4.4, 0]), move: 1 },
  { at: cue("mochila"), ...shot([5, 5.5, 18], [0, 3, 0]), move: 0.8 },
  { at: cue("kit"), ...shot([-4, 4.5, 17], [0, 3.2, 0]), move: 1 },
  {
    at: cue("collapse"),
    ...shot([CITY_X, 8, 33], [CITY_X, 5.5, 0]),
    move: 0.8,
  },
  {
    at: cue("internet"),
    ...shot([CITY_X + 7, 5, 11], [CITY_X + 5, 3.4, 2]),
    move: 0.6,
  },
  {
    at: cue("atm"),
    ...shot([CITY_X - 1, 3, 8], [CITY_X - 1.5, 1.6, 1.5]),
    move: 0.6,
  },
  {
    at: cue("waterCut"),
    ...shot([CITY_X + 4, 7, 19], [CITY_X + 1.4, 5.5, -1]),
    move: 0.7,
  },
  { at: cue("why"), ...ROAD_HIGH, move: 0.8 },
  {
    at: cue("threeDays"),
    ...shot([ROAD_X + 4, 7, 26], [ROAD_X, 2, 11]),
    move: 0.9,
  },
  { at: cue("water"), ...PACK_WIDE, move: 1.3 },
  { at: cue("liters"), ...shot([2, 4, 11], [0, 1.6, 0]), move: 0.7 },
  {
    at: cue("filter"),
    ...shot([STAGE_X + 2, 3.6, 8], [STAGE_X, 1.7, 0]),
    move: 0.8,
  },
  {
    at: cue("puddle"),
    ...shot([STAGE_X + 1.5, 3.4, 7], [STAGE_X, 0.9, 0.8]),
    move: 0.8,
  },
  { at: cue("bad"), ...PACK_WIDE, move: 1 },
  { at: cue("rations"), ...shot([3, 4.5, 11], [0, 3, 0]), move: 0.7 },
  { at: cue("radio"), ...shot([3.5, 5.4, 9.5], [0.2, 4.2, 0]), move: 0.8 },
  { at: cue("objectWord"), ...PACK_WIDE, move: 0.9 },
  { at: cue("foil"), ...shot([1.5, 6.4, 7], [0, 5, 0]), move: 0.9 },
  {
    at: cue("pause"),
    ...shot([PLANTS_X, 4.5, 21], [PLANTS_X, 2.6, 0]),
    move: 0.7,
  },
  { at: cue("back"), ...PERSON_WIDE, move: 0.8 },
  { at: cue("thin"), ...COMPARE, move: 0.7 },
  { at: cue("mirror"), ...PERSON_CLOSE, move: 0.7 },
  {
    at: cue("ninety"),
    ...shot([1.5, 3.4, PERSON_Z + 10], [0, 2.4, PERSON_Z]),
    move: 0.8,
  },
  { at: cue("smallPack"), ...COMPARE, move: 0.6 },
  { at: cue("oven"), ...PERSON_CLOSE, move: 0.7 },
  { at: cue("bills"), ...shot([4.4, 3, 8], [1.4, 1.5, 1.2]), move: 0.9 },
  { at: cue("otherSide"), ...ROAD_HIGH, move: 0.7 },
  { at: cue("paranoia"), ...shot([4, 6.5, 24], [0, 4, 0]), move: 0.8 },
  // Baja la escena para dejar el tercio superior libre para el título
  { at: cue("nextHours"), ...shot([3, 4, 29], [0, 7, 0]), move: 1 },
];

export const CAMERA = createCameraPath(SHOTS, 40);
