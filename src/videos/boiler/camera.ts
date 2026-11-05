import { createPanPath, type PanShot } from "../../shared/schematic/camera";
import { BREAK_X, POT, SHED, U } from "./layout";
import { cue } from "./timing";

const HOUSE_WIDE = { x: 1650, y: 1300, zoom: 0.7 };
const U_WIDE = { x: U.x + 110, y: 1480, zoom: 0.92 };
const BOILER_CLOSE = { x: 1560, y: 1800, zoom: 2.15 };
const TIP_CLOSE = { x: 1920, y: 860, zoom: 1.7 };

const SHOTS: PanShot[] = [
  { at: 0, x: POT.x, y: POT.y + 20, zoom: 1.75 },
  { at: cue("but"), x: POT.x, y: POT.y + 10, zoom: 2.2, move: 1.2 },
  { at: cue("heatUp") + 0.3, x: POT.x, y: POT.y, zoom: 3.1, move: 1 },
  { at: cue("connect") + 0.4, x: 1500, y: 1380, zoom: 0.75, move: 1.3 },
  { at: cue("drum"), x: 1340, y: 1010, zoom: 1.6, move: 0.9 },
  { at: cue("enterExit"), x: 1450, y: 1500, zoom: 1, move: 1 },
  { at: cue("thermo"), x: 1500, y: 1790, zoom: 2.05, move: 0.8 },
  { at: cue("valvePlug"), ...BOILER_CLOSE, move: 1 },
  { at: cue("weight") - 0.4, x: 1560, y: 1450, zoom: 0.74, move: 1 },
  { at: cue("sky"), x: 1720, y: 1230, zoom: 0.65, move: 1.4 },
  { at: cue("jarro"), x: 1900, y: 1020, zoom: 1.15, move: 0.6 },
  { at: cue("problem") + 0.3, x: 1680, y: 1180, zoom: 0.8, move: 0.7 },
  { at: cue("taller"), x: 1680, y: 1060, zoom: 0.86, move: 0.9 },
  { at: cue("cap"), ...TIP_CLOSE, move: 0.8 },
  { at: cue("pause"), x: BREAK_X, y: 1780, zoom: 1.5, move: 0.8 },
  { at: cue("level"), ...U_WIDE, move: 1.4 },
  { at: cue("chaparro"), x: U.x + 110, y: 1500, zoom: 0.92, move: 0.8 },
  { at: cue("burp"), x: U.tubeX, y: 1120, zoom: 1.45, move: 0.9 },
  { at: cue("plumber"), ...HOUSE_WIDE, move: 1.4 },
  { at: cue("spits"), ...TIP_CLOSE, move: 0.8 },
  { at: cue("plug") + 0.5, ...HOUSE_WIDE, move: 0.4 },
  { at: cue("year") + 0.5, x: SHED.x, y: 1810, zoom: 1.3, move: 0.8 },
  { at: cue("meters"), x: SHED.x, y: -340, zoom: 0.92, move: 2 },
  { at: cue("ifCap") + 0.2, x: 1760, y: 1300, zoom: 0.7, move: 0.9 },
  { at: cue("missile"), x: 1400, y: 1800, zoom: 1.4, move: 0.8 },
  { at: cue("final") + 0.4, x: 1650, y: 1320, zoom: 0.72, move: 1 },
  { at: cue("stratos"), x: 1650, y: 1260, zoom: 0.62, move: 3 },
];

export const getPose = createPanPath(SHOTS);
