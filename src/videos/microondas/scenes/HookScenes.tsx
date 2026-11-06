import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";
import {
  Burrito,
  BurritoSection,
  clamped,
  FROZEN,
  HOT,
  Microwave,
  Plate,
  pop,
  Steam,
} from "./art";

type SceneProps = { sec: number };

const CrossMark: React.FC<{ x: number; y: number; size: number; p: number }> = ({
  x,
  y,
  size,
  p,
}) =>
  p <= 0 ? null : (
    <g
      transform={`translate(${x} ${y}) scale(${p})`}
      stroke="#ff3b30"
      strokeWidth={size * 0.13}
      strokeLinecap="round"
    >
      <line x1={-size / 2} y1={-size / 2} x2={size / 2} y2={size / 2} />
      <line x1={size / 2} y1={-size / 2} x2={-size / 2} y2={size / 2} />
    </g>
  );

// Gancho: el burrito congelado gira dentro del microondas
export const MicrowaveScene: React.FC<SceneProps> = ({ sec }) => {
  const seconds = Math.max(0, 90 - Math.floor(sec * 6));
  const timer = `${Math.floor(seconds / 60)}:${seconds % 60 < 10 ? "0" : ""}${seconds % 60}`;
  const outward = ramp(sec, cue("adentro"), 0.9);
  const wrong = pop(sec, cue("enganando"), 0.4);

  const arrows = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const r1 = 30;
    const r2 = 30 + outward * 120;
    arrows.push(
      <line
        key={i}
        x1={Math.cos(a) * r1}
        y1={Math.sin(a) * r1 * 0.6}
        x2={Math.cos(a) * r2}
        y2={Math.sin(a) * r2 * 0.6}
        stroke="#ffd166"
        strokeWidth={10}
        strokeLinecap="round"
        opacity={outward * (1 - wrong * 0.6)}
      />,
    );
  }

  return (
    <g>
      <Backdrop sec={sec} glow="#7a4a12" glowOpacity={0.45} />
      <Microwave x={540} y={1100} scale={1.05} sec={sec} timer={timer}>
        <Plate x={-110} y={110} w={420} />
        <Burrito x={-110} y={50} scale={0.75} turn={sec * 1.6} id="hook" />
        <g transform="translate(-110 50)">{arrows}</g>
      </Microwave>
      <CrossMark x={430} y={1150} size={260} p={wrong} />
    </g>
  );
};

// Corte transversal: la orilla hierve y el centro sigue congelado
export const SectionScene: React.FC<SceneProps> = ({ sec }) => {
  const start = cue("centro");
  const open = clamped(sec, [start, start + 0.6], [0.2, 1]);

  return (
    <g>
      <Backdrop sec={sec} glow="#5a1a10" glowOpacity={0.5} />
      <g transform={`translate(540 1120) scale(${open}) translate(-540 -1120)`}>
        <BurritoSection
          x={540}
          y={1120}
          r={330}
          sec={sec}
          edge={1}
          core={-1}
          ice={ramp(sec, start + 0.2, 0.6)}
          id="hookCut"
        />
      </g>
      <Steam x={540} y={780} sec={sec} spread={520} rise={260} amount={open} color="#d0d6df" />
      <DataPill
        text="centro congelado"
        x={540}
        y={1580}
        sec={sec}
        at={cue("iceberg")}
        color={FROZEN}
      />
      <DataPill
        text="orilla hirviendo"
        x={540}
        y={1690}
        sec={sec}
        at={cue("orilla")}
        color={HOT}
      />
    </g>
  );
};
