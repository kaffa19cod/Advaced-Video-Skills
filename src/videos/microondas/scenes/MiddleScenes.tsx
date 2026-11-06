import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";
import {
  BrainBuddy,
  Burrito,
  BurritoSection,
  ChickenSection,
  clamped,
  FROZEN,
  Heart,
  HeatArrow,
  HOT,
  Mitt,
  Plate,
  pop,
  Popped,
  Steam,
  Turtle,
} from "./art";

type SceneProps = { sec: number };

// Pausa: el personaje del canal sostiene un plato caliente con guantes
export const BreakScene: React.FC<SceneProps> = ({ sec }) => {
  const enter = pop(sec, cue("pausa"), 0.45);
  const like = pop(sec, cue("like"), 0.4);
  const sweat = ramp(sec, cue("termo") + 1.5, 0.4) * (1 - ramp(sec, cue("like"), 0.3));
  const drop = ((sec - cue("termo")) * 0.8) % 1;

  return (
    <g>
      <Backdrop sec={sec} glow="#7a2a5a" glowOpacity={0.55} />
      <Popped p={enter} x={540} y={1000}>
        <Steam x={0} y={160} sec={sec} spread={240} rise={220} seed="br" />
        {[-1, 1].map((side) => (
          <path
            key={side}
            d={`M ${side * 120} 60 Q ${side * 230} 90 ${side * 245} 190`}
            fill="none"
            stroke="#e2588a"
            strokeWidth={22}
            strokeLinecap="round"
          />
        ))}
        <BrainBuddy x={0} y={-80} scale={1.15} sec={sec} wink={like} />
        {sweat > 0 ? (
          <path
            d="M 210 -220 Q 196 -190 210 -176 Q 224 -190 210 -220 Z"
            transform={`translate(0 ${drop * 60})`}
            fill="#7fd0ff"
            opacity={sweat * (1 - drop)}
          />
        ) : null}
        <Plate x={0} y={250} w={460} />
        <Burrito x={0} y={200} scale={0.55} heat={0.8} id="break" />
        <Mitt x={-250} y={250} />
        <Mitt x={250} y={250} flip />
      </Popped>
      <DataPill text="@cerebroen70" x={540} y={1560} sec={sec} at={cue("pausa") + 0.3} color="#ffffff" size={46} />
      <Popped p={like} x={820} y={700}>
        <circle r={140} fill="#ff3b5c" opacity={0.18} />
        <Heart />
      </Popped>
      <DataPill text="like + seguir" x={540} y={1690} sec={sec} at={cue("seguirme")} size={50} />
    </g>
  );
};

export const BackScene: React.FC<SceneProps> = ({ sec }) => {
  const enter = pop(sec, cue("volvamos"), 0.45);
  return (
    <g>
      <Backdrop sec={sec} glow="#7a4a12" glowOpacity={0.5} />
      <Popped p={enter} x={540} y={1120}>
        <Plate x={0} y={90} w={640} />
        <Burrito x={0} y={0} scale={1.05} turn={sec * 1.4} heat={0.5} id="back" />
      </Popped>
    </g>
  );
};

// Núcleo frío en el pollo y en el burrito
export const CoreScene: React.FC<SceneProps> = ({ sec }) => {
  const chicken = pop(sec, cue("pollo"), 0.4);
  const burrito = pop(sec, cue("burrito2"), 0.4);
  const ring = 0.6 + 0.4 * Math.sin(sec * 6);
  return (
    <g>
      <Backdrop sec={sec} glow="#2a3a5a" glowOpacity={0.5} />
      <Popped p={chicken} x={300} y={1040}>
        <ChickenSection x={0} y={0} scale={1.05} edge={0.9} core={-0.4} id="core" />
        <circle r={60} fill="none" stroke={FROZEN} strokeWidth={6} strokeDasharray="14 10" opacity={ring} />
      </Popped>
      <Popped p={burrito} x={790} y={1060}>
        <BurritoSection x={0} y={0} r={190} sec={sec} edge={0.9} core={-0.6} ice={0.6} id="core2" />
        <circle r={70} fill="none" stroke={FROZEN} strokeWidth={6} strokeDasharray="14 10" opacity={ring} />
      </Popped>
      <DataPill text="núcleo frío" x={540} y={1420} sec={sec} at={cue("nucleo") + 0.4} color={FROZEN} size={50} />
    </g>
  );
};

const ARROWS = 10;

const InwardArrows: React.FC<{ r: number; p: number; inner: number }> = ({ r, p, inner }) => {
  const arrows = [];
  for (let i = 0; i < ARROWS; i++) {
    const a = (i / ARROWS) * Math.PI * 2;
    arrows.push(
      <HeatArrow
        key={i}
        x1={540 + Math.cos(a) * r * 0.9}
        y1={1120 + Math.sin(a) * r * 0.9}
        x2={540 + Math.cos(a) * r * inner}
        y2={1120 + Math.sin(a) * r * inner}
        p={p}
        width={13}
      />,
    );
  }
  return <g>{arrows}</g>;
};

// Conducción: el calor de la orilla entra muy despacio
export const ConductionScene: React.FC<SceneProps> = ({ sec }) => {
  const p = clamped(sec, [cue("conduccion") - 0.6, cue("superficie")], [0, 0.45]);
  return (
    <g>
      <Backdrop sec={sec} glow="#5a1a10" glowOpacity={0.5} />
      <BurritoSection x={540} y={1120} r={340} sec={sec} edge={0.9} core={-0.5 + p * 0.4} ice={0.4} id="cond" />
      <InwardArrows r={340} p={p} inner={0.1} />
      <DataPill text="conducción térmica" x={540} y={1640} sec={sec} at={cue("conduccion") + 0.2} color={HOT} size={50} />
    </g>
  );
};

// A paso de tortuga: el calor viaja de la superficie al centro
export const TurtleScene: React.FC<SceneProps> = ({ sec }) => {
  const start = cue("superficie");
  const walk = clamped(sec, [start + 0.3, start + 5.1], [0, 0.42]);
  const tx = 260 + walk * 560;

  return (
    <g>
      <Backdrop sec={sec} glow="#1d5b3a" glowOpacity={0.5} />
      <defs>
        <linearGradient id="track" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={HOT} />
          <stop offset="100%" stopColor={FROZEN} />
        </linearGradient>
      </defs>
      <rect x={110} y={1230} width={860} height={40} rx={20} fill="url(#track)" />
      <text x={150} y={1340} fontSize={44} fontWeight={700} fill={HOT}>
        superficie
      </text>
      <text x={930} y={1340} textAnchor="end" fontSize={44} fontWeight={700} fill={FROZEN}>
        centro
      </text>
      <Turtle x={tx} y={1150} scale={1.1} sec={sec} />
      <g transform={`translate(${tx} ${1010 + Math.sin(sec * 6) * 6})`}>
        <path
          d="M 0 -70 Q 40 -20 26 20 Q 14 50 0 50 Q -14 50 -26 20 Q -40 -20 0 -70 Z"
          fill="#ff7a2b"
        />
        <path d="M 0 -20 Q 18 6 10 26 Q 0 38 -10 26 Q -18 6 0 -20 Z" fill="#ffd166" />
      </g>
    </g>
  );
};
