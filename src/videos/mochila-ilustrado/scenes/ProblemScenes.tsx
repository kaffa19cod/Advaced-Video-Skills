import { interpolate, interpolateColors, random } from "remotion";
import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";
import { Backpack, CrossMark, Popped, pop } from "./art";

type SceneProps = { sec: number };

const CONTINENTS = [
  [-190, -120, 170, 90],
  [-90, 40, 80, 170],
  [170, -100, 200, 110],
  [240, 90, 100, 130],
  [40, 210, 140, 60],
];

export const GlobeScene: React.FC<SceneProps> = ({ sec }) => {
  const shift = sec * 26;
  const pings = [];
  for (let i = 0; i < 18; i++) {
    const at = cue("gov") + (i / 18) * 3.6;
    const p = pop(sec, at);
    if (p <= 0) {
      continue;
    }
    const x = (random(`gx${i}`) - 0.5) * 500;
    const y = (random(`gy${i}`) - 0.5) * 500;
    const pulse = ((sec - at) * 0.9) % 1;
    pings.push(
      <g key={i} transform={`translate(${x} ${y})`}>
        <circle
          r={12 + pulse * 56}
          fill="none"
          stroke="#ffd166"
          strokeWidth={4}
          opacity={1 - pulse}
        />
        <circle r={12 * p} fill="#ffd166" />
      </g>,
    );
  }

  return (
    <g>
      <defs>
        <radialGradient id="ocean" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#4fa3e8" />
          <stop offset="55%" stopColor="#163f8c" />
          <stop offset="100%" stopColor="#060f2b" />
        </radialGradient>
        <clipPath id="planet">
          <circle r={370} />
        </clipPath>
        <radialGradient id="atmosphere">
          <stop offset="78%" stopColor="#58b6ff" stopOpacity={0.5} />
          <stop offset="100%" stopColor="#58b6ff" stopOpacity={0} />
        </radialGradient>
      </defs>
      <Backdrop sec={sec} />
      <g transform="translate(540 1080)">
        <circle r={470} fill="url(#atmosphere)" />
        <circle r={370} fill="url(#ocean)" />
        <g clipPath="url(#planet)">
          {CONTINENTS.map(([x, y, rx, ry], i) => (
            <ellipse
              key={i}
              cx={((x + shift + 900) % 1200) - 600}
              cy={y}
              rx={rx}
              ry={ry}
              fill="#2f9e8a"
              opacity={0.75}
            />
          ))}
        </g>
        {pings}
      </g>
      <DataPill
        text="avisos de emergencia"
        x={540}
        y={1590}
        sec={sec}
        at={cue("gov") + 0.4}
      />
    </g>
  );
};

export const PackHeroScene: React.FC<SceneProps> = ({ sec }) => {
  const p = pop(sec, cue("mochila"), 0.4);
  const arc = ramp(sec, cue("kit"), 0.9);
  const circumference = 2 * Math.PI * 450;

  return (
    <g>
      <Backdrop sec={sec} glow="#b6470f" glowOpacity={0.35} />
      <circle
        cx={540}
        cy={1060}
        r={450}
        fill="none"
        stroke="#1a2a45"
        strokeWidth={18}
      />
      <circle
        cx={540}
        cy={1060}
        r={450}
        fill="none"
        stroke="#ffd166"
        strokeWidth={18}
        strokeLinecap="round"
        strokeDasharray={`${circumference * arc} ${circumference}`}
        transform="rotate(-90 540 1060)"
      />
      <Popped p={p} x={540} y={1075}>
        <Backpack x={0} y={0} />
      </Popped>
      <DataPill
        text="kit de 72 horas"
        x={540}
        y={1610}
        sec={sec}
        at={cue("kit")}
        size={50}
      />
    </g>
  );
};

const CITY_BLOCKS = [
  [0, 1040, 170],
  [175, 760, 190],
  [370, 620, 230],
  [605, 880, 170],
  [780, 700, 180],
  [965, 980, 130],
];
const GROUND = 1600;

export const CityScene: React.FC<SceneProps> = ({ sec }) => {
  const collapse = cue("collapse");
  const spark = Math.max(0, 1 - Math.abs(sec - collapse - 0.1) * 2.2);
  const sky = ramp(sec, collapse, 1.2);
  const windows: React.ReactElement[] = [];
  CITY_BLOCKS.forEach(([x, top, width], b) => {
    for (let row = 0; row * 86 < GROUND - top - 90; row++) {
      for (let col = 0; col * 54 < width - 50; col++) {
        const id = `${b}/${row}/${col}`;
        const off = ramp(sec, collapse + random(`w${id}`) * 1.3, 0.08);
        const lit = random(`l${id}`) > 0.25 ? 1 - off : 0;
        windows.push(
          <rect
            key={id}
            x={x + 24 + col * 54}
            y={top + 40 + row * 86}
            width={32}
            height={50}
            fill={lit > 0 ? "#ffd76a" : "#121c2e"}
            opacity={lit > 0 ? lit : 1}
          />,
        );
      }
    }
  });

  return (
    <g>
      <defs>
        <linearGradient id="tower" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#25344c" />
          <stop offset="100%" stopColor="#111a2b" />
        </linearGradient>
      </defs>
      <Backdrop sec={sec} glow="#b9861e" glowOpacity={0.5 * (1 - sky) + 0.04} />
      {CITY_BLOCKS.map(([x, top, width]) => (
        <rect
          key={x}
          x={x}
          y={top}
          width={width}
          height={GROUND - top}
          fill="url(#tower)"
        />
      ))}
      {windows}
      <rect y={GROUND} width={1080} height={320} fill="#080e1b" />
      <g stroke="#0a0f1a" strokeWidth={14}>
        <line x1={140} y1={GROUND + 40} x2={140} y2={1120} />
        <line x1={60} y1={1150} x2={220} y2={1150} />
      </g>
      <path
        d="M 210 1150 Q 640 1300 1080 1120"
        fill="none"
        stroke="#0a0f1a"
        strokeWidth={6}
      />
      {spark > 0 ? (
        <g transform="translate(210 1150)" opacity={spark}>
          <circle r={120 * spark} fill="#fff2a8" opacity={0.45} />
          <circle r={36} fill="#ffffff" />
        </g>
      ) : null}
      <DataPill
        text="red eléctrica: 0 %"
        x={540}
        y={1720}
        sec={sec}
        at={cue("grid")}
        color="#ff6a50"
      />
    </g>
  );
};

export const NoSignalScene: React.FC<SceneProps> = ({ sec }) => {
  const dead = ramp(sec, cue("internet") - 0.1, 0.35);
  const stroke = interpolateColors(dead, [0, 1], ["#58d6a7", "#37445a"]);

  return (
    <g>
      <Backdrop sec={sec} glow="#20356b" />
      <g transform="translate(540 1110)">
        <rect
          x={-210}
          y={-430}
          width={420}
          height={860}
          rx={56}
          fill="#111b2e"
          stroke="#50627c"
          strokeWidth={8}
        />
        <rect
          x={-182}
          y={-396}
          width={364}
          height={792}
          rx={30}
          fill="#060c18"
        />
        {[180, 124, 68].map((radius) => (
          <path
            key={radius}
            d={`M ${-radius} 0 A ${radius} ${radius} 0 0 1 ${radius} 0`}
            transform={`rotate(0) translate(0 ${60 - radius * 0.3})`}
            fill="none"
            stroke={stroke}
            strokeWidth={28}
            strokeLinecap="round"
          />
        ))}
        <circle cy={84} r={24} fill={stroke} />
        <CrossMark x={0} y={0} size={330} p={pop(sec, cue("internet"))} />
      </g>
    </g>
  );
};

export const AtmScene: React.FC<SceneProps> = ({ sec }) => {
  const off = ramp(sec, cue("atmDie"), 0.22);
  const screen = interpolateColors(off, [0, 1], ["#2ee6a6", "#04070e"]);

  return (
    <g>
      <Backdrop sec={sec} glow="#1d4a55" glowOpacity={0.55 * (1 - off) + 0.1} />
      <g transform="translate(540 1130)">
        <rect
          x={-290}
          y={-440}
          width={580}
          height={960}
          rx={36}
          fill="#28364b"
        />
        <rect
          x={-250}
          y={-400}
          width={500}
          height={330}
          rx={16}
          fill={screen}
        />
        {off < 1 ? (
          <text
            textAnchor="middle"
            y={-225}
            fontSize={68}
            fontWeight={700}
            fill="#04352a"
            opacity={1 - off}
          >
            $ 0.00
          </text>
        ) : null}
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2].map((c) => (
            <rect
              key={`${r}/${c}`}
              x={-210 + c * 92}
              y={-30 + r * 74}
              width={76}
              height={58}
              rx={10}
              fill="#3d4d66"
            />
          )),
        )}
        <rect x={110} y={-30} width={120} height={22} rx={8} fill="#0a0f1a" />
        <rect x={80} y={150} width={170} height={36} rx={8} fill="#0a0f1a" />
      </g>
    </g>
  );
};

export const PipeScene: React.FC<SceneProps> = ({ sec }) => {
  const level = interpolate(
    sec,
    [cue("waterCut"), cue("building")],
    [1, 0.04],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const top = 580;
  const bottom = 1680;
  const fill = (bottom - top) * level;

  return (
    <g>
      <defs>
        <linearGradient id="pipeWater" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1f7fd6" />
          <stop offset="50%" stopColor="#7fdcff" />
          <stop offset="100%" stopColor="#1763b5" />
        </linearGradient>
      </defs>
      <Backdrop sec={sec} glow="#123b78" />
      <rect
        x={180}
        y={top - 30}
        width={720}
        height={bottom - top + 60}
        fill="#141f33"
        stroke="#34445e"
        strokeWidth={6}
      />
      {[0, 1, 2, 3].map((floor) => (
        <g key={floor}>
          <rect
            x={180}
            y={top + 240 + floor * 250}
            width={720}
            height={12}
            fill="#34445e"
          />
          <rect
            x={250}
            y={top + 90 + floor * 250}
            width={160}
            height={110}
            fill="#0a1120"
          />
        </g>
      ))}
      <rect
        x={636}
        y={top}
        width={96}
        height={bottom - top}
        rx={22}
        fill="#0a1120"
        stroke="#6b86a8"
        strokeWidth={5}
      />
      <rect
        x={648}
        y={bottom - fill}
        width={72}
        height={fill}
        rx={14}
        fill="url(#pipeWater)"
      />
      <DataPill
        text="sin luz, sin bomba de agua"
        x={540}
        y={1800}
        sec={sec}
        at={cue("waterCut") + 0.2}
        color="#7fdcff"
      />
    </g>
  );
};
