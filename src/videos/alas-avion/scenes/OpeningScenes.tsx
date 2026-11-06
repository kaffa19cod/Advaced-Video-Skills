import { interpolate, random } from "remotion";
import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";
import {
  Bolt,
  Cloud,
  flashAt,
  Passenger,
  PlaneFront,
  pop,
  Popped,
  Rain,
  wingPath,
} from "./art";

type SceneProps = { sec: number };

// Ventanilla en plena tormenta: el ala se sacude y luego se dobla hacia el cielo
export const WindowScene: React.FC<SceneProps> = ({ sec }) => {
  const flash = flashAt(sec, [cue("storm") - 0.1, cue("bend") + 0.2, 0.3]);
  const bend = ramp(sec, cue("bend") - 0.1, 0.9);
  const shake = Math.sin(sec * 7.5) * 70 + Math.sin(sec * 13) * 25;
  const lift = shake * (1 - bend * 0.6) + bend * 300;

  return (
    <g>
      <defs>
        <clipPath id="porthole">
          <rect x={190} y={560} width={700} height={980} rx={300} />
        </clipPath>
        <linearGradient id="stormSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b1328" />
          <stop offset="100%" stopColor="#25324f" />
        </linearGradient>
        <linearGradient id="cabinWall" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1b2438" />
          <stop offset="50%" stopColor="#2c3852" />
          <stop offset="100%" stopColor="#1b2438" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#cabinWall)" />
      <g clipPath="url(#porthole)">
        <rect x={190} y={560} width={700} height={980} fill="url(#stormSky)" />
        <rect
          x={190}
          y={560}
          width={700}
          height={980}
          fill="#dfe8ff"
          opacity={flash * 0.45}
        />
        <Cloud x={380 - sec * 30} y={760} scale={1.3} color="#323e5c" />
        <Cloud x={820 - sec * 45} y={980} scale={1.1} color="#2a3550" />
        <Bolt x={640} y={600} flash={flash} />
        <g transform="translate(150 1300) rotate(-8)">
          <path d={wingPath(1, 760, lift, 70, 16)} fill="#c9d4e6" />
          <path
            d={wingPath(1, 740, lift * 0.98, 12, 4)}
            fill="#ffffff"
            opacity={0.5}
          />
        </g>
        <Rain sec={sec} />
      </g>
      <rect
        x={190}
        y={560}
        width={700}
        height={980}
        rx={300}
        fill="none"
        stroke="#d7deea"
        strokeWidth={34}
      />
      <rect
        x={150}
        y={520}
        width={780}
        height={1060}
        rx={340}
        fill="none"
        stroke="#3b4867"
        strokeWidth={46}
      />
    </g>
  );
};

// El pasajero abre los ojos de golpe y luego se calma
export const PanicScene: React.FC<SceneProps> = ({ sec }) => {
  const start = cue("dont") - 0.1;
  const fear = ramp(sec, start, 0.25) * (1 - 0.65 * ramp(sec, cue("panic") + 0.3, 0.6));
  const jitter = fear * Math.sin(sec * 40) * 6;
  const flash = flashAt(sec, [start + 0.05]);

  return (
    <g>
      <Backdrop sec={sec} glow="#7b1d15" glowOpacity={0.35 + fear * 0.3} />
      <rect width={1080} height={1920} fill="#ffffff" opacity={flash * 0.25} />
      <Passenger x={540 + jitter} y={1100} scale={1.5} fear={fear} />
    </g>
  );
};

// Si el ala fuera rígida: se agrieta en la raíz y el avión cae
export const RigidScene: React.FC<SceneProps> = ({ sec }) => {
  const crack = ramp(sec, cue("rigid") + 0.2, 0.3);
  const fall = ramp(sec, cue("falling") - 0.2, 1.4);
  const crackPath = "M 0 -30 L 14 -8 L -6 6 L 10 30";

  return (
    <g>
      <Backdrop sec={sec} glow="#7b1d15" glowOpacity={0.3 + crack * 0.35} />
      <g
        transform={`translate(0 ${fall * 520}) rotate(${fall * 24} 540 1100)`}
        opacity={1 - fall * 0.5}
      >
        <PlaneFront x={540} y={1100} lift={0} id="rigid" scale={1.05} />
        {[-1, 1].map((side) =>
          crack > 0 ? (
            <path
              key={side}
              d={crackPath}
              transform={`translate(${540 + side * 150} 1080) scale(${crack * 1.6})`}
              stroke="#ff4d3d"
              strokeWidth={6}
              fill="none"
            />
          ) : null,
        )}
      </g>
      <DataPill
        text="rígida"
        x={540}
        y={1660}
        sec={sec}
        at={cue("rigid")}
        color="#ff7a6b"
        size={48}
      />
    </g>
  );
};

// Una barra de acero macizo con 100 toneladas encima
export const SteelBarScene: React.FC<SceneProps> = ({ sec }) => {
  const bar = pop(sec, cue("steel") - 0.3, 0.45);
  const weight = ramp(sec, cue("tons") - 0.5, 0.5);

  return (
    <g>
      <defs>
        <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eef2f7" />
          <stop offset="45%" stopColor="#8d99aa" />
          <stop offset="100%" stopColor="#3e4756" />
        </linearGradient>
      </defs>
      <Backdrop sec={sec} glow="#3a4a66" glowOpacity={0.5} />
      <Popped p={bar} x={540} y={1180}>
        <rect x={-430} y={-55} width={860} height={110} rx={10} fill="url(#steel)" />
        <rect x={-430} y={-48} width={860} height={14} fill="#ffffff" opacity={0.5} />
        <rect x={-470} y={-90} width={60} height={180} rx={8} fill="#2a3245" />
      </Popped>
      {weight > 0 ? (
        <g transform={`translate(540 ${interpolate(weight, [0, 1], [700, 990])})`}>
          <rect x={-150} y={-120} width={300} height={190} rx={18} fill="#3c4a63" />
          <rect x={-150} y={-120} width={300} height={30} rx={14} fill="#55658a" />
          <text
            textAnchor="middle"
            y={20}
            fontSize={84}
            fontWeight={700}
            fill="#ffd166"
          >
            100 t
          </text>
        </g>
      ) : null}
      <DataPill
        text="acero macizo"
        x={540}
        y={1500}
        sec={sec}
        at={cue("steel")}
        color="#dfe9f5"
      />
    </g>
  );
};

// La primera ráfaga parte la barra como una galleta
export const SnapScene: React.FC<SceneProps> = ({ sec }) => {
  const gust = ramp(sec, cue("gust") - 0.2, 0.5);
  const snap = ramp(sec, cue("break") - 0.05, 0.9);
  const crumbs = [];
  for (let i = 0; i < 26; i++) {
    const a = random(`ca${i}`) * Math.PI * 2;
    const d = snap * (80 + random(`cd${i}`) * 260);
    crumbs.push(
      <rect
        key={i}
        x={600 + Math.cos(a) * d}
        y={1180 + Math.sin(a) * d + snap * snap * 200}
        width={10 + random(`cw${i}`) * 16}
        height={10 + random(`ch${i}`) * 14}
        fill="#aab4c4"
        opacity={snap > 0 ? 1 - snap * 0.6 : 0}
      />,
    );
  }
  const streaks = [];
  for (let i = 0; i < 9; i++) {
    const x = ((sec * 1600 + i * 260) % 1500) - 300;
    streaks.push(
      <line
        key={i}
        x1={x}
        y1={900 + i * 60}
        x2={x + 240}
        y2={900 + i * 60}
        stroke="#9fd2ff"
        strokeWidth={8}
        strokeLinecap="round"
        opacity={gust * 0.7}
      />,
    );
  }

  return (
    <g>
      <defs>
        <linearGradient id="steel2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eef2f7" />
          <stop offset="45%" stopColor="#8d99aa" />
          <stop offset="100%" stopColor="#3e4756" />
        </linearGradient>
      </defs>
      <Backdrop sec={sec} glow="#1c3f8f" />
      {streaks}
      <rect x={70} y={1090} width={60} height={180} rx={8} fill="#2a3245" />
      <g transform={`rotate(${snap * 6} 130 1180)`}>
        <rect x={130} y={1125} width={470} height={110} fill="url(#steel2)" />
      </g>
      <g
        transform={`translate(${snap * 220} ${snap * snap * 620}) rotate(${snap * 70} 600 1180)`}
      >
        <rect x={600} y={1125} width={410} height={110} fill="url(#steel2)" />
      </g>
      {crumbs}
      <DataPill
        text="¡crac!"
        x={600}
        y={1500}
        sec={sec}
        at={cue("break")}
        color="#ff7a6b"
        size={56}
      />
    </g>
  );
};
