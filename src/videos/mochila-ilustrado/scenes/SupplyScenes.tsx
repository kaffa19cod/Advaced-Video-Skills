import { interpolate, random } from "remotion";
import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";
import { Bottle, CrossMark, Popped, pop } from "./art";

type SceneProps = { sec: number };

const clamped = (sec: number, input: number[], output: number[]) =>
  interpolate(sec, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

export const BottlesScene: React.FC<SceneProps> = ({ sec }) => (
  <g>
    <Backdrop sec={sec} glow="#14508f" glowOpacity={0.7} />
    {[230, 540, 850].map((x, i) => {
      const at = cue("liters") + i * 0.18;
      return (
        <Popped key={x} p={pop(sec, at - 0.1)} x={x} y={1110}>
          <Bottle
            x={0}
            y={0}
            id={`b${i}`}
            scale={1.05}
            level={ramp(sec, at, 0.65)}
          />
        </Popped>
      );
    })}
    <DataPill
      text="nivel 1: agua"
      x={540}
      y={560}
      sec={sec}
      at={cue("water")}
      size={50}
      color="#7fdcff"
    />
    <DataPill
      text="3 litros ≈ 1 día de agua"
      x={540}
      y={1600}
      sec={sec}
      at={cue("liters")}
      size={44}
    />
  </g>
);

const FILTER_LENGTH = 640;

export const FilterScene: React.FC<SceneProps> = ({ sec }) => {
  const filter = pop(sec, cue("filter") - 0.1, 0.4);
  const marker = pop(sec, cue("marker") - 0.2, 0.4);
  const fibers = [];
  for (let i = 0; i < 9; i++) {
    fibers.push(
      <rect
        key={i}
        x={-FILTER_LENGTH / 2 + 110}
        y={-52 + i * 13}
        width={FILTER_LENGTH - 220}
        height={5}
        rx={2}
        fill="#d7ecff"
        opacity={0.75}
      />,
    );
  }

  return (
    <g>
      <defs>
        <linearGradient id="filterBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5aa0f0" />
          <stop offset="50%" stopColor="#2666c4" />
          <stop offset="100%" stopColor="#102f6b" />
        </linearGradient>
        <linearGradient id="markerBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#a7b2bf" />
        </linearGradient>
      </defs>
      <Backdrop sec={sec} glow="#1b5aa8" glowOpacity={0.65} />
      <Popped p={filter} x={540} y={1240}>
        <rect
          x={-FILTER_LENGTH / 2}
          y={-74}
          width={FILTER_LENGTH}
          height={148}
          rx={36}
          fill="url(#filterBody)"
        />
        <rect
          x={-FILTER_LENGTH / 2 + 86}
          y={-62}
          width={FILTER_LENGTH - 172}
          height={124}
          rx={12}
          fill="#0a1a3a"
          opacity={0.85}
        />
        {fibers}
        <rect
          x={FILTER_LENGTH / 2 - 26}
          y={-30}
          width={72}
          height={60}
          rx={14}
          fill="#cfe6ff"
        />
      </Popped>
      <Popped p={marker} x={540} y={930}>
        <rect
          x={-FILTER_LENGTH / 2}
          y={-58}
          width={FILTER_LENGTH - 90}
          height={116}
          rx={26}
          fill="url(#markerBody)"
        />
        <rect
          x={FILTER_LENGTH / 2 - 118}
          y={-58}
          width={120}
          height={116}
          rx={26}
          fill="#d7263d"
        />
      </Popped>
      <DataPill
        text="marcador"
        x={540}
        y={790}
        sec={sec}
        at={cue("marker")}
        color="#ffffff"
        size={38}
      />
      <DataPill
        text="filtro de fibras huecas"
        x={540}
        y={1400}
        sec={sec}
        at={cue("filter")}
        color="#7fdcff"
      />
    </g>
  );
};

export const PuddleScene: React.FC<SceneProps> = ({ sec }) => {
  const particles = [];
  for (let i = 0; i < 30; i++) {
    const t = (sec * 0.6 + random(`pt${i}`)) % 1;
    const x = 380 + random(`px${i}`) * 320;
    const bounce = 1 - Math.abs(t * 2 - 1);
    particles.push(
      <circle
        key={i}
        cx={x}
        cy={1640 - bounce * 400 * (0.4 + random(`pb${i}`) * 0.6)}
        r={8 + random(`pr${i}`) * 9}
        fill={i % 3 === 0 ? "#b45f3a" : "#7f8f54"}
      />,
    );
  }
  const clean = [];
  for (let i = 0; i < 7; i++) {
    const t = (sec * 0.7 + i / 7) % 1;
    clean.push(
      <circle
        key={i}
        cx={540 + Math.sin(i * 2.2) * 34}
        cy={1120 - t * 460}
        r={15}
        fill="#7fdcff"
        opacity={1 - t * 0.7}
      />,
    );
  }
  const shown = ramp(sec, cue("drink"), 0.4);

  return (
    <g opacity={Math.max(0.35, shown)}>
      <defs>
        <linearGradient id="dirty" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6f7a43" />
          <stop offset="100%" stopColor="#2d3320" />
        </linearGradient>
      </defs>
      <Backdrop sec={sec} glow="#1f5a59" />
      <rect y={1680} width={1080} height={240} fill="url(#dirty)" />
      <rect
        x={350}
        y={560}
        width={380}
        height={1120}
        rx={70}
        fill="#d7ecff"
        fillOpacity={0.08}
        stroke="#cfe6ff"
        strokeOpacity={0.6}
        strokeWidth={5}
      />
      <rect x={358} y={1170} width={364} height={30} fill="#ffffff" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
        <circle key={i} cx={374 + i * 30} cy={1185} r={6} fill="#10223f" />
      ))}
      {clean}
      {particles}
      <DataPill
        text="retiene bacterias y parásitos"
        x={540}
        y={1250}
        sec={sec}
        at={cue("puddle")}
        size={36}
        color="#b8f0c9"
      />
      <DataPill
        text="no elimina virus ni químicos"
        x={540}
        y={1800}
        sec={sec}
        at={cue("puddle")}
        size={44}
        color="#ff8a70"
      />
    </g>
  );
};

const Can: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-92} y={-112} width={184} height={224} rx={12} fill="#aab4be" />
    <rect x={-92} y={-72} width={184} height={144} fill="#b3372a" />
    <rect x={-92} y={-20} width={184} height={40} fill="#e8c04c" />
    <ellipse cy={-112} rx={92} ry={18} fill="#d7dee6" />
  </g>
);

export const CansScene: React.FC<SceneProps> = ({ sec }) => {
  const tilt = clamped(sec, [cue("heavy") - 0.1, cue("heavy") + 0.5], [0, 14]);
  const saltOn = sec >= cue("salt") - 0.2;
  const salt = [];
  for (let i = 0; saltOn && i < 44; i++) {
    const t = ((sec - cue("salt")) * 0.9 + random(`st${i}`)) % 1;
    salt.push(
      <rect
        key={i}
        x={240 + random(`sx${i}`) * 600}
        y={640 + t * 650}
        width={14}
        height={14}
        transform={`rotate(45 ${240 + random(`sx${i}`) * 600} ${640 + t * 650})`}
        fill="#f1f6ff"
        opacity={1 - t * 0.5}
      />,
    );
  }
  const dropScale = 1 - ramp(sec, cue("salt"), 1.1) * 0.65;

  return (
    <g>
      <Backdrop sec={sec} glow="#6a2a2a" />
      <g transform={`rotate(${tilt} 540 1420)`}>
        <rect x={100} y={1410} width={880} height={26} rx={13} fill="#cfd9e6" />
        <Popped p={pop(sec, cue("cans"))} x={380} y={1280}>
          <Can x={0} y={0} />
        </Popped>
        <Popped p={pop(sec, cue("cans") + 0.25)} x={700} y={1280}>
          <Can x={0} y={0} />
        </Popped>
        <Popped p={pop(sec, cue("cans") + 0.5)} x={540} y={1050}>
          <Can x={0} y={0} />
        </Popped>
      </g>
      <polygon points="540,1430 470,1660 610,1660" fill="#5d6d83" />
      {salt}
      {saltOn ? (
        <path
          d="M 0 -130 C 70 -30 92 20 92 62 a 92 92 0 0 1 -184 0 C -92 20 -70 -30 0 -130"
          transform={`translate(860 700) scale(${dropScale})`}
          fill="#58b6ff"
        />
      ) : null}
      <CrossMark
        x={540}
        y={1110}
        size={520}
        p={pop(sec, cue("bad")) * (1 - ramp(sec, cue("heavy"), 0.2))}
      />
      <DataPill
        text="demasiado peso"
        x={540}
        y={1760}
        sec={sec}
        at={cue("heavy")}
        until={cue("salt")}
        color="#ff8a70"
      />
      <DataPill
        text="la sal pide más agua"
        x={540}
        y={1760}
        sec={sec}
        at={cue("salt")}
        color="#dfe9f5"
      />
    </g>
  );
};

const Flame: React.FC = () => (
  <path
    d="M 0 -90 C 50 -36 72 -2 72 36 a 72 72 0 0 1 -144 0 C -72 6 -36 -6 -22 -42 C -6 -22 8 -30 0 -90"
    fill="#ff8a2b"
  />
);
const Drop: React.FC = () => (
  <path
    d="M 0 -96 C 52 -22 70 14 70 44 a 70 70 0 0 1 -140 0 C -70 14 -52 -22 0 -96"
    fill="#58b6ff"
  />
);

export const RationsScene: React.FC<SceneProps> = ({ sec }) => (
  <g>
    <defs>
      <linearGradient id="ration" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#9aac5e" />
        <stop offset="100%" stopColor="#4c5a2a" />
      </linearGradient>
    </defs>
    <Backdrop sec={sec} glow="#39542a" glowOpacity={0.65} />
    {[0, 1, 2, 3].map((i) => (
      <Popped
        key={i}
        p={pop(sec, cue("rations") + i * 0.14)}
        x={540}
        y={1170 - i * 92}
      >
        <rect
          x={-260}
          y={-40}
          width={520}
          height={84}
          rx={16}
          fill="url(#ration)"
          stroke="#c6d68a"
          strokeOpacity={0.5}
          strokeWidth={3}
        />
        <rect
          x={-190}
          y={-14}
          width={380}
          height={30}
          rx={6}
          fill="#333d1b"
          opacity={0.7}
        />
      </Popped>
    ))}
    <Popped p={pop(sec, cue("noFire"))} x={320} y={1450}>
      <Flame />
      <CrossMark x={0} y={0} size={200} p={1} />
    </Popped>
    <Popped p={pop(sec, cue("noThirst") - 0.1)} x={760} y={1450}>
      <Drop />
      <CrossMark x={0} y={0} size={200} p={1} />
    </Popped>
    <DataPill
      text="raciones marinas"
      x={540}
      y={1660}
      sec={sec}
      at={cue("rations")}
      size={48}
      color="#d7e89c"
    />
  </g>
);
