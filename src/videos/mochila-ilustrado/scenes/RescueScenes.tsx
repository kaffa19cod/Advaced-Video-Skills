import { interpolate, random } from "remotion";
import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";
import { Backpack, House } from "./art";

type SceneProps = { sec: number };

const clamped = (sec: number, input: number[], output: number[]) =>
  interpolate(sec, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

export const ClockScene: React.FC<SceneProps> = ({ sec }) => {
  const progress = clamped(sec, [cue("why") + 0.2, cue("why72") + 0.6], [0, 1]);
  const hours = Math.round(progress * 72);
  const circumference = 2 * Math.PI * 340;

  return (
    <g>
      <defs>
        <linearGradient id="clockArc" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffd166" />
          <stop offset="100%" stopColor="#ff6a2b" />
        </linearGradient>
      </defs>
      <Backdrop sec={sec} glow="#3c2a7c" />
      <circle
        cx={540}
        cy={1100}
        r={340}
        fill="#0a1224"
        stroke="#1a2a45"
        strokeWidth={46}
      />
      <circle
        cx={540}
        cy={1100}
        r={340}
        fill="none"
        stroke="url(#clockArc)"
        strokeWidth={46}
        strokeLinecap="round"
        strokeDasharray={`${circumference * progress} ${circumference}`}
        transform="rotate(-90 540 1100)"
      />
      <text
        x={540}
        y={1160}
        textAnchor="middle"
        fontSize={210}
        fontWeight={700}
        fill="#fff"
      >
        {hours}
      </text>
      <text
        x={540}
        y={1250}
        textAnchor="middle"
        fontSize={62}
        fontWeight={700}
        fill="#ffd166"
      >
        horas
      </text>
    </g>
  );
};

const ROAD_LEFT = 290;
const ROAD_WIDTH = 500;
const ROAD_TOP = 520;
const ROAD_BOTTOM = 1620;
const DAYS = [
  { y: 760, at: "average", text: "día 1" },
  { y: 1000, at: "army", text: "día 2" },
  { y: 1240, at: "disaster", text: "día 3" },
] as const;

const Truck: React.FC<{ y: number }> = ({ y }) => (
  <g transform={`translate(540 ${y})`}>
    <rect x={-72} y={-110} width={144} height={180} rx={14} fill="#5c7040" />
    <rect x={-72} y={70} width={144} height={76} rx={18} fill="#7f985a" />
    <rect
      x={-52}
      y={92}
      width={104}
      height={32}
      rx={6}
      fill="#c7e2ff"
      opacity={0.7}
    />
    <rect
      x={-10}
      y={-92}
      width={20}
      height={130}
      fill="#ffffff"
      opacity={0.55}
    />
    <rect
      x={-60}
      y={-38}
      width={120}
      height={20}
      fill="#ffffff"
      opacity={0.55}
    />
  </g>
);

export const RoadScene: React.FC<SceneProps> = ({ sec }) => {
  const truckY = clamped(
    sec,
    [cue("army") - 0.6, cue("disaster")],
    [420, 1270],
  );
  const rubble = [];
  for (let i = 0; i < 26; i++) {
    const y = ROAD_TOP + 60 + (i / 26) * 900;
    if (y < truckY + 110) {
      continue;
    }
    const size = 34 + random(`rs${i}`) * 44;
    rubble.push(
      <rect
        key={i}
        x={ROAD_LEFT + 40 + random(`rx${i}`) * (ROAD_WIDTH - 120)}
        y={y}
        width={size}
        height={size * 0.8}
        rx={6}
        transform={`rotate(${random(`ra${i}`) * 60 - 30} ${ROAD_LEFT + 200} ${y})`}
        fill="#7a7065"
      />,
    );
  }

  return (
    <g>
      <defs>
        <linearGradient id="road" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1a2333" />
          <stop offset="50%" stopColor="#2f3d52" />
          <stop offset="100%" stopColor="#1a2333" />
        </linearGradient>
      </defs>
      <Backdrop sec={sec} glow="#223f70" />
      <rect
        x={ROAD_LEFT}
        y={ROAD_TOP}
        width={ROAD_WIDTH}
        height={ROAD_BOTTOM - ROAD_TOP}
        fill="url(#road)"
      />
      {DAYS.map(({ y, at }) => {
        const lit = ramp(sec, cue(at), 0.3);
        return (
          <rect
            key={y}
            x={ROAD_LEFT - 90}
            y={y}
            width={ROAD_WIDTH + 180}
            height={8}
            fill="#ffb020"
            opacity={0.2 + lit * 0.8}
          />
        );
      })}
      {rubble}
      <Truck y={truckY} />
      <House x={540} y={1720} scale={1.25} />
      {DAYS.map(({ y, at, text }) => (
        <DataPill
          key={y}
          text={text}
          x={145}
          y={y}
          sec={sec}
          at={cue(at)}
          size={36}
        />
      ))}
      <DataPill
        text="rescate"
        x={910}
        y={Math.max(600, truckY)}
        sec={sec}
        at={cue("rescuers") - 0.6}
        size={36}
        color="#b9d989"
      />
    </g>
  );
};

export const AloneScene: React.FC<SceneProps> = ({ sec }) => {
  const dark = ramp(sec, cue("alone"), 0.7);

  return (
    <g>
      <defs>
        <radialGradient id="homeLight" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffb95a" stopOpacity={0.65} />
          <stop offset="100%" stopColor="#ffb95a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <Backdrop sec={sec} glow="#0d1a3a" stars={110} />
      <circle cx={540} cy={1130} r={560 - dark * 170} fill="url(#homeLight)" />
      <House x={540} y={1150} scale={1.8} lit={1} />
      <DataPill
        text="72 horas sin ayuda"
        x={540}
        y={1560}
        sec={sec}
        at={cue("alone")}
        size={50}
      />
    </g>
  );
};

// Dos orillas separadas por el vacío; el puente se arma con los niveles del kit
export const GapArt: React.FC<{
  sec: number;
  planks: number;
  packX: number;
}> = ({ sec, planks, packX }) => (
  <g>
    <defs>
      <linearGradient id="cliff" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3f5a7e" />
        <stop offset="100%" stopColor="#0a1120" />
      </linearGradient>
    </defs>
    <Backdrop sec={sec} glow="#301c5c" />
    <polygon points="0,1250 300,1250 240,1920 0,1920" fill="url(#cliff)" />
    <polygon
      points="1080,1250 780,1250 840,1920 1080,1920"
      fill="url(#cliff)"
    />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => {
      const on = planks > i / 7;
      return (
        <rect
          key={i}
          x={304 + i * 68}
          y={1244}
          width={60}
          height={24}
          rx={5}
          fill={on ? "#ffd166" : "#1a2a45"}
          stroke={on ? "#fff2a8" : "#2c3f5e"}
          strokeWidth={2}
          opacity={on ? 1 : 0.55}
        />
      );
    })}
    <Backpack x={packX} y={1130} scale={0.42} />
  </g>
);

export const GapScene: React.FC<SceneProps> = ({ sec }) => (
  <g>
    <GapArt
      sec={sec}
      planks={ramp(sec, cue("levelOne"), 0.8) * 0.3}
      packX={170}
    />
    <DataPill
      text="72 horas de vacío"
      x={540}
      y={1050}
      sec={sec}
      at={cue("voidGap")}
      color="#c9a7ff"
    />
  </g>
);

export const OtherSideScene: React.FC<SceneProps> = ({ sec }) => (
  <GapArt
    sec={sec}
    planks={1}
    packX={clamped(
      sec,
      [cue("otherSide") - 0.1, cue("otherSide") + 0.9],
      [170, 910],
    )}
  />
);
