import { Pipe, type Point } from "../../../shared/schematic/Pipe";
import {
  Concrete,
  SCHEMATIC,
  WaterBody,
} from "../../../shared/schematic/Stage";
import { ramp, useSec, windowed } from "../../../shared/timing";
import {
  bendAmount,
  BOILER,
  boilerHeat,
  GROUND_Y,
  HOUSE,
  isCapped,
  JARRO,
  jarroTop,
  TINACO,
} from "../layout";
import { cue } from "../timing";
import { Arrow, BoilerTank, SteamPuffs, StickFigure } from "./art";

const WALL = 16;

const Shell: React.FC = () => {
  const { left, right, roof, floor } = HOUSE;
  return (
    <g>
      <rect
        x={left}
        y={roof}
        width={right - left}
        height={GROUND_Y - roof}
        fill="#0d0f18"
        opacity={0.92}
      />
      <Concrete x={left} y={roof} width={WALL} height={GROUND_Y - roof} />
      <Concrete
        x={right - WALL}
        y={roof}
        width={WALL}
        height={GROUND_Y - roof}
      />
      <Concrete
        x={left - 30}
        y={roof - WALL}
        width={right - left + 60}
        height={WALL}
      />
      <Concrete x={left} y={floor} width={right - left} height={WALL} />
      {[
        [1180, roof + 110],
        [1640, roof + 110],
        [1180, floor + 110],
      ].map(([x, y]) => (
        <g key={`${x}/${y}`} fill="none" stroke="#3a3d4a" strokeWidth={5}>
          <rect x={x} y={y} width={130} height={140} />
          <line x1={x + 65} y1={y} x2={x + 65} y2={y + 140} />
        </g>
      ))}
    </g>
  );
};

const Tinaco: React.FC<{ sec: number }> = ({ sec }) => {
  const { left, right, top, bottom, level } = TINACO;
  const legsBottom = HOUSE.roof - WALL;

  return (
    <g>
      {[left + 22, right - 22].map((x) => (
        <line
          key={x}
          x1={x}
          y1={bottom}
          x2={x}
          y2={legsBottom}
          stroke={SCHEMATIC.white}
          strokeWidth={8}
        />
      ))}
      <path
        d={`M ${left + 22} ${bottom + 10} L ${right - 22} ${legsBottom} M ${right - 22} ${bottom + 10} L ${left + 22} ${legsBottom}`}
        stroke={SCHEMATIC.white}
        strokeWidth={5}
      />
      <rect
        x={left}
        y={top}
        width={right - left}
        height={bottom - top}
        rx={24}
        fill={SCHEMATIC.ink}
      />
      <WaterBody
        x={left + 7}
        width={right - left - 14}
        surfaceY={level}
        bottomY={bottom - 7}
        sec={sec}
      />
      <rect
        x={left}
        y={top}
        width={right - left}
        height={bottom - top}
        rx={24}
        fill="none"
        stroke={SCHEMATIC.white}
        strokeWidth={7}
      />
      <ellipse
        cx={(left + right) / 2}
        cy={top}
        rx={(right - left) / 2 - 18}
        ry={15}
        fill={SCHEMATIC.white}
      />
    </g>
  );
};

const COLD: Point[] = [
  [1340, TINACO.bottom],
  [1340, 1900],
  [BOILER.x - 75, 1900],
];
const HOT: Point[] = [
  [BOILER.x - 20, BOILER.y - 150],
  [BOILER.x - 20, 1330],
  [1740, 1330],
  [1740, 1370],
];

// Regadera y lavabo: dan escala y muestran el uso del agua caliente
const Fixtures: React.FC<{ sec: number }> = ({ sec }) => {
  const drops = [];
  for (let i = 0; i < 16; i++) {
    const t = (sec * 1.1 + i * 0.137) % 1;
    drops.push(
      <line
        key={i}
        x1={1708 + (i % 6) * 13}
        y1={1385 + t * 200}
        x2={1708 + (i % 6) * 13}
        y2={1402 + t * 200}
        stroke={SCHEMATIC.hot}
        strokeWidth={3}
        opacity={0.75}
      />,
    );
  }
  return (
    <g>
      <path
        d="M 1696 1372 L 1784 1372 L 1770 1356 L 1710 1356 Z"
        fill={SCHEMATIC.white}
      />
      {drops}
      <path d="M 1200 1520 a 62 42 0 0 0 124 0 Z" fill={SCHEMATIC.white} />
      <rect x={1250} y={1560} width={24} height={60} fill={SCHEMATIC.white} />
    </g>
  );
};

const Sofa: React.FC<{ sec: number }> = ({ sec }) => {
  const target = windowed(sec, cue("missile") - 0.2, cue("final"), 0.2);
  return (
    <g>
      <rect x={1130} y={1890} width={190} height={94} rx={22} fill="#4b5468" />
      <rect x={1130} y={1846} width={50} height={138} rx={20} fill="#5f6a82" />
      <rect x={1146} y={1984} width={16} height={16} fill={SCHEMATIC.white} />
      <rect x={1288} y={1984} width={16} height={16} fill={SCHEMATIC.white} />
      {target > 0 ? (
        <g
          transform={`translate(1225 1915)`}
          opacity={target}
          fill="none"
          stroke="#ff3b30"
          strokeWidth={7}
        >
          <circle r={80} />
          <circle r={44} />
          <circle r={8} fill="#ff3b30" />
          <line x1={-110} x2={110} />
          <line y1={-110} y2={110} />
        </g>
      ) : null}
    </g>
  );
};

// Válvula de alivio: tapón con resorte que se abre y escupe vapor
const ReliefValve: React.FC<{ sec: number }> = ({ sec }) => {
  const shown = ramp(sec, cue("valvePlug") - 0.4, 0.4);
  const removed = ramp(sec, cue("gravity") + 0.8, 1.6);
  if (shown <= 0 || removed >= 1) {
    return null;
  }
  const open = windowed(sec, cue("opens"), cue("reliefName"), 0.15);
  const x = BOILER.x + 75;
  const y = BOILER.y;
  const compressed = 1 - open * 0.45;
  const coils = [];
  for (let i = 0; i < 6; i++) {
    const cx = 78 + i * 11 * compressed + open * 24;
    coils.push(
      <line
        key={i}
        x1={cx}
        y1={-22}
        x2={cx + 6}
        y2={22}
        stroke={SCHEMATIC.white}
        strokeWidth={4}
      />,
    );
  }
  const spray = [];
  for (let i = 0; open > 0 && i < 18; i++) {
    const t = (sec * 2.2 + i / 18) % 1;
    spray.push(
      <circle
        key={i}
        cx={36 + t * 190}
        cy={-40 - t * 60 + Math.sin(i * 2.7) * t * 58}
        r={7 + t * 18}
        fill={SCHEMATIC.steam}
        opacity={open * (1 - t) * 0.85}
      />,
    );
  }

  return (
    <g
      transform={`translate(${x + removed * 140} ${y - removed * 40})`}
      opacity={shown * (1 - removed)}
    >
      <rect x={0} y={-15} width={42} height={30} fill={SCHEMATIC.white} />
      <rect
        x={38}
        y={-34}
        width={36}
        height={68}
        rx={5}
        fill={SCHEMATIC.ink}
        stroke={SCHEMATIC.white}
        strokeWidth={5}
      />
      <rect x={38 + open * 20} y={-27} width={14} height={54} fill="#ffb020" />
      {coils}
      <rect x={146} y={-34} width={13} height={68} fill={SCHEMATIC.white} />
      <rect x={32} y={-66} width={22} height={34} fill={SCHEMATIC.white} />
      {spray}
    </g>
  );
};

const JarroPipe: React.FC<{ sec: number }> = ({ sec }) => {
  const top = jarroTop(sec);
  const bend = bendAmount(sec);
  if (sec < cue("tube")) {
    return null;
  }
  const points: Point[] = [
    [BOILER.x + 20, BOILER.y - 150],
    [BOILER.x + 20, JARRO.y],
    [JARRO.x, JARRO.y],
    [JARRO.x, top + bend * 220],
  ];
  if (bend > 0) {
    points.push([JARRO.x + 110 * bend, top + bend * 70]);
    points.push([JARRO.x + 260 * bend, top + bend * 190]);
  }
  const total =
    JARRO.x -
    BOILER.x -
    20 +
    (BOILER.y - 150 - JARRO.y) +
    (JARRO.y - TINACO.level);
  const length =
    JARRO.x -
    BOILER.x -
    20 +
    (BOILER.y - 150 - JARRO.y) +
    (JARRO.y - top) +
    bend * 400;
  const fill = Math.min(1, total / length);
  const tip: Point = points[points.length - 1];
  const fountainOn = windowed(
    sec,
    cue("problem") + 0.3,
    cue("why") + 0.2,
    0.25,
  );
  const spit = Math.max(
    windowed(sec, cue("spits"), cue("plug") + 0.2, 0.15),
    windowed(sec, cue("cap") - 0.4, cue("pause"), 0.2) * 0.8,
  );
  const capped = isCapped(sec);
  const question = windowed(sec, cue("why") + 0.5, cue("cap"), 0.25);
  const capHand = windowed(sec, cue("plug") - 0.6, cue("plug") + 0.6, 0.15);
  const capDrop = 1 - ramp(sec, cue("plug") - 0.5, 0.7);

  const jets = [];
  for (let i = 0; (fountainOn > 0 || spit > 0) && i < 24; i++) {
    const t = (sec * 1.2 + i / 24) % 1;
    const dir = i % 2 === 0 ? 1 : -1;
    jets.push(
      <circle
        key={i}
        cx={tip[0] + dir * t * (70 + (i % 5) * 26)}
        cy={tip[1] - Math.sin(t * Math.PI) * 170 + t * t * 240}
        r={fountainOn > 0 ? 7 : 6}
        fill={fountainOn > 0 ? SCHEMATIC.water : "#ff8a5f"}
        opacity={Math.max(fountainOn, spit)}
      />,
    );
  }

  return (
    <g>
      <Pipe
        points={points}
        sec={sec}
        width={20}
        color={SCHEMATIC.hot}
        fill={fill}
        flow={22}
      />
      {jets}
      {question > 0 ? (
        <text
          x={tip[0]}
          y={tip[1] - 40}
          textAnchor="middle"
          fontSize={300}
          fontWeight={800}
          fill="#ffd166"
          opacity={question}
        >
          ?
        </text>
      ) : null}
      {capHand > 0 ? (
        <g opacity={capHand}>
          <rect
            x={tip[0] - 20}
            y={tip[1] - 24 - capDrop * 150}
            width={40}
            height={30}
            rx={6}
            fill="#f0f0ec"
          />
          <path
            d={`M ${tip[0] + 400} ${tip[1] - 150 - capDrop * 150} L ${tip[0] + 48} ${tip[1] - 60 - capDrop * 150}`}
            stroke={SCHEMATIC.white}
            strokeWidth={26}
            strokeLinecap="round"
          />
          <circle
            cx={tip[0] + 18}
            cy={tip[1] - 48 - capDrop * 150}
            r={34}
            fill={SCHEMATIC.white}
          />
        </g>
      ) : null}
      {capped ? (
        <rect
          x={tip[0] - 20}
          y={tip[1] - 24}
          width={40}
          height={30}
          rx={6}
          fill="#f0f0ec"
          stroke="#6b6f7c"
          strokeWidth={3}
        />
      ) : null}
    </g>
  );
};

const LevelLine: React.FC<{ sec: number }> = ({ sec }) => {
  const shown = Math.max(
    windowed(sec, cue("problem"), cue("cap"), 0.3),
    windowed(sec, cue("final") + 0.5, cue("stratos") + 3, 0.5),
  );
  if (shown <= 0) {
    return null;
  }
  return (
    <line
      x1={TINACO.left - 30}
      y1={TINACO.level}
      x2={JARRO.x + 90}
      y2={TINACO.level}
      stroke={SCHEMATIC.signal}
      strokeWidth={5}
      strokeDasharray="20 13"
      opacity={shown}
    />
  );
};

export const HouseScene: React.FC = () => {
  const sec = useSec();
  const cold = ramp(sec, cue("drum"), 2.2);
  const heat = boilerHeat(sec);
  const boil = Math.max(
    windowed(sec, cue("boil"), cue("gravity"), 0.5),
    windowed(sec, cue("plug"), cue("final"), 0.3),
  );
  const flowArrow = Math.max(
    windowed(sec, cue("drum"), cue("thermo"), 0.3),
    windowed(sec, cue("weight") - 0.6, cue("tube"), 0.3),
  );
  const steamArrows = windowed(sec, cue("steam"), cue("houses"), 0.2);
  const tilt =
    ramp(sec, cue("missile") - 0.3, 0.5) * (1 - ramp(sec, cue("final"), 0.6));
  const shake = heat > 0.9 ? Math.sin(sec * 60) * 3 : 0;
  const manIn = ramp(sec, cue("opens") - 1.4, 0.4);
  const manOut = ramp(sec, cue("tube"), 0.7);
  const hit = windowed(sec, cue("opens") + 0.25, cue("reliefName") + 0.5, 0.15);
  const safeSteam = Math.max(
    windowed(sec, cue("sky") + 0.3, cue("problem"), 0.4),
    windowed(sec, cue("final") + 0.8, cue("stratos") + 4, 0.6),
  );
  const yardMan = windowed(sec, cue("ifCap"), cue("final"), 0.3);

  return (
    <g>
      <Shell />
      <Fixtures sec={sec} />
      <Pipe points={COLD} sec={sec} fill={cold} flow={cold > 0 ? 34 : 0} />
      <Pipe
        points={HOT}
        sec={sec}
        color={SCHEMATIC.hot}
        fill={cold}
        flow={26}
      />
      <Tinaco sec={sec} />
      <LevelLine sec={sec} />
      <JarroPipe sec={sec} />
      <SteamPuffs
        x={JARRO.x}
        y={jarroTop(sec) - 8}
        sec={sec}
        opacity={safeSteam}
        rise={260}
      />
      <ReliefValve sec={sec} />
      <BoilerTank
        x={BOILER.x + shake}
        y={BOILER.y}
        sec={sec}
        heat={heat}
        boil={boil}
        rotate={-90 * tilt}
      />
      <Sofa sec={sec} />
      {flowArrow > 0 ? (
        <Arrow
          x1={1385}
          y1={1200}
          x2={1385}
          y2={1500}
          color="#6f83ff"
          width={8}
          opacity={flowArrow}
        />
      ) : null}
      {steamArrows > 0 ? (
        <g opacity={steamArrows}>
          <Arrow
            x1={BOILER.x}
            y1={BOILER.y - 60}
            x2={BOILER.x}
            y2={BOILER.y - 225}
            color={SCHEMATIC.white}
            width={6}
          />
          <Arrow
            x1={BOILER.x - 90}
            y1={BOILER.y}
            x2={BOILER.x - 190}
            y2={BOILER.y}
            color={SCHEMATIC.white}
            width={6}
          />
          <Arrow
            x1={BOILER.x + 90}
            y1={BOILER.y}
            x2={BOILER.x + 190}
            y2={BOILER.y}
            color={SCHEMATIC.white}
            width={6}
          />
        </g>
      ) : null}
      {manIn > 0 && manOut < 1 ? (
        <g opacity={manIn * (1 - manOut)}>
          <StickFigure
            x={1740 + manOut * 90}
            y={GROUND_Y - 6}
            scale={0.92}
            lean={hit * 16}
            armLeft={hit > 0 ? 235 : 190}
            armRight={hit > 0 ? -60 : 30}
          />
        </g>
      ) : null}
      {yardMan > 0 ? (
        <g opacity={yardMan}>
          <StickFigure
            x={2130}
            y={GROUND_Y - 6}
            scale={1.05}
            armLeft={235}
            armRight={40}
          />
        </g>
      ) : null}
    </g>
  );
};
