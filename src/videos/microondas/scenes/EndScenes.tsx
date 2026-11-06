import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";
import {
  Burrito,
  BurritoSection,
  clamped,
  FROZEN,
  HeatArrow,
  HOT,
  Magnetron,
  Plate,
  pop,
  Popped,
  Steam,
  WAVE,
  WaveLine,
} from "./art";

type SceneProps = { sec: number };

// 1945: una antena de radar gira detrás del año
export const YearScene: React.FC<SceneProps> = ({ sec }) => {
  const year = pop(sec, cue("year") + 0.1, 0.45);
  const sweep = sec * 90;
  return (
    <g>
      <Backdrop sec={sec} glow="#1d3f5a" glowOpacity={0.6} />
      <g transform="translate(540 1180)">
        <circle r={360} fill="#07160f" stroke="#2fd17a" strokeOpacity={0.5} strokeWidth={6} />
        {[120, 240].map((r) => (
          <circle key={r} r={r} fill="none" stroke="#2fd17a" strokeOpacity={0.35} strokeWidth={4} />
        ))}
        <path
          d="M 0 0 L 360 0 A 360 360 0 0 1 311 180 Z"
          fill="#2fd17a"
          opacity={0.35}
          transform={`rotate(${sweep})`}
        />
      </g>
      <Popped p={year} x={540} y={1240}>
        <text textAnchor="middle" fontSize={220} fontWeight={700} fill="#ffffff">
          1945
        </text>
      </Popped>
    </g>
  );
};

// Percy Spencer junto al tubo de radar; la barra de chocolate se derrite en su bolsillo
export const SpencerScene: React.FC<SceneProps> = ({ sec }) => {
  const melt = ramp(sec, cue("chocolate") - 0.5, 1.6);
  const charge = 0.6 + 0.4 * Math.sin(sec * 9);
  const waves = ramp(sec, cue("radar"), 0.8);

  return (
    <g>
      <Backdrop sec={sec} glow="#3c2a7c" glowOpacity={0.55} />
      <Magnetron x={190} y={1150} scale={0.65} charge={charge} />
      {[1090, 1150, 1210].map((y, i) => (
        <WaveLine key={y} x={340} y={y} length={260} sec={sec + i * 0.4} reveal={waves} amp={16} wavelength={60} width={5} />
      ))}
      <g transform="translate(760 1100)">
        <rect x={-150} y={-60} width={300} height={560} rx={70} fill="#eef2f7" />
        <path d="M -40 -60 L 0 60 L 40 -60 Z" fill="#3b4656" />
        <circle cx={0} cy={-170} r={110} fill="#f1c7a1" />
        <path d="M -110 -200 Q -100 -300 0 -296 Q 100 -300 110 -200 Q 60 -250 -110 -200 Z" fill="#5a3b22" />
        <circle cx={-40} cy={-170} r={30} fill="none" stroke="#06101f" strokeWidth={7} />
        <circle cx={40} cy={-170} r={30} fill="none" stroke="#06101f" strokeWidth={7} />
        <line x1={-10} y1={-170} x2={10} y2={-170} stroke="#06101f" strokeWidth={7} />
        <path d="M -30 -110 Q 0 -96 30 -110" fill="none" stroke="#06101f" strokeWidth={6} strokeLinecap="round" />
        <rect x={-120} y={70} width={110} height={110} rx={10} fill="#d6dde7" />
        <rect x={-108} y={20 + melt * 30} width={86} height={90 - melt * 20} rx={8} fill="#6b3a1c" />
        {[-96, -66, -36].map((dx, i) => (
          <rect
            key={dx}
            x={dx}
            y={150}
            width={16}
            height={melt * (60 + i * 30)}
            rx={8}
            fill="#6b3a1c"
          />
        ))}
        <rect x={-120} y={70} width={110} height={30} fill="#c9d1dd" />
      </g>
      <DataPill text="Percy Spencer" x={540} y={1760} sec={sec} at={cue("spencer")} size={50} />
    </g>
  );
};

const LAYERS = 5;

// La energía solo llega a las capas de afuera
export const LayersScene: React.FC<SceneProps> = ({ sec }) => {
  const reveal = ramp(sec, cue("energia"), 1);
  const lit = ramp(sec, cue("capas") - 0.3, 0.6);
  const bands = [];
  for (let i = 0; i < LAYERS; i++) {
    const y = 820 + i * 150;
    bands.push(
      <rect
        key={i}
        x={150}
        y={y}
        width={780}
        height={140}
        rx={22}
        fill={i === 0 ? HOT : "#7b7064"}
        opacity={i === 0 ? 0.35 + lit * 0.65 : 0.85 - i * 0.08}
      />,
    );
  }
  return (
    <g>
      <Backdrop sec={sec} glow="#0f5f7a" glowOpacity={0.45} />
      {bands}
      {[260, 420, 580, 740, 860].map((x, i) => (
        <g key={x} transform={`translate(${x} 560) rotate(90)`}>
          <WaveLine x={0} y={0} length={420} sec={sec + i * 0.3} reveal={reveal} fadeAt={250} fadeLength={110} amp={22} wavelength={70} width={6} />
        </g>
      ))}
      <DataPill text="solo las capas externas" x={540} y={1660} sec={sec} at={cue("capas")} color={HOT} />
    </g>
  );
};

// Recién sacado: orilla que quema y hielo en el centro
export const FreshScene: React.FC<SceneProps> = ({ sec }) => (
  <g>
    <Backdrop sec={sec} glow="#5a1a10" glowOpacity={0.5} />
    <BurritoSection x={540} y={1120} r={320} sec={sec} edge={1} core={-1} ice={1} id="fresh" />
    <Steam x={540} y={790} sec={sec} spread={560} rise={240} color="#d0d6df" seed="fr" />
    <DataPill text="te quemas" x={540} y={1570} sec={sec} at={cue("lengua")} color={HOT} size={50} />
    <DataPill text="masticas hielo" x={540} y={1690} sec={sec} at={cue("hielo")} color={FROZEN} size={50} />
  </g>
);

const ARROWS = 12;

// Reposo con tapa: el calor llena el centro de forma pareja
export const RestScene: React.FC<SceneProps> = ({ sec }) => {
  const start = cue("reposar");
  const end = cue("camine") + 0.8;
  const p = clamped(sec, [start, end], [0, 1]);
  const lid = pop(sec, cue("fisica") + 0.4, 0.45);
  const remaining = Math.ceil(60 * (1 - p));
  const circumference = 2 * Math.PI * 90;

  const arrows = [];
  for (let i = 0; i < ARROWS; i++) {
    const a = (i / ARROWS) * Math.PI * 2;
    arrows.push(
      <HeatArrow
        key={i}
        x1={540 + Math.cos(a) * 260}
        y1={1160 + Math.sin(a) * 260}
        x2={540 + Math.cos(a) * 40}
        y2={1160 + Math.sin(a) * 40}
        p={p}
        width={12}
      />,
    );
  }

  return (
    <g>
      <Backdrop sec={sec} glow="#7a4a12" glowOpacity={0.5} />
      <BurritoSection x={540} y={1160} r={300} sec={sec} edge={0.8 - p * 0.15} core={-1 + p * 1.6} ice={1 - p} id="rest" />
      {arrows}
      <Popped p={lid} x={540} y={1160}>
        <path
          d="M -400 140 Q -400 -420 0 -420 Q 400 -420 400 140"
          fill="#cfe6ff"
          fillOpacity={0.12}
          stroke="#d7ecff"
          strokeOpacity={0.7}
          strokeWidth={8}
        />
        <rect x={-36} y={-460} width={72} height={44} rx={16} fill="#d7ecff" opacity={0.8} />
        <rect x={-430} y={130} width={860} height={26} rx={13} fill="#d7ecff" opacity={0.6} />
      </Popped>
      <g transform="translate(870 640)" opacity={ramp(sec, cue("minuto") - 0.2, 0.3)}>
        <circle r={90} fill="#07101f" stroke="#1a2a45" strokeWidth={18} />
        <circle
          r={90}
          fill="none"
          stroke="#ffd166"
          strokeWidth={18}
          strokeLinecap="round"
          strokeDasharray={`${circumference * (1 - p)} ${circumference}`}
          transform="rotate(-90)"
        />
        <text textAnchor="middle" dominantBaseline="central" fontSize={54} fontWeight={700} fill="#fff">
          {`0:${remaining < 10 ? "0" : ""}${remaining}`}
        </text>
      </g>
      <DataPill text="reposo: 1 minuto" x={540} y={1690} sec={sec} at={cue("minuto")} size={50} />
    </g>
  );
};

// Cierre: el plato gira y todo el burrito suelta vapor parejo
export const FinalScene: React.FC<SceneProps> = ({ sec }) => {
  const enter = pop(sec, cue("cierre"), 0.45);
  const glow = ramp(sec, cue("paciencia"), 0.8);
  return (
    <g>
      <Backdrop sec={sec} glow="#b6470f" glowOpacity={0.35 + glow * 0.3} />
      <Popped p={enter} x={540} y={1180}>
        <Plate x={0} y={100} w={700} />
        <Burrito x={0} y={0} scale={1.1} turn={sec * 1.2} heat={0.65} id="final" />
      </Popped>
      <Steam x={540} y={1100} sec={sec} spread={560} rise={520} amount={enter} seed="fin" />
      <Steam x={540} y={1120} sec={sec + 0.5} spread={420} rise={460} amount={enter} seed="fin2" />
      <DataPill text="paciencia" x={540} y={1650} sec={sec} at={cue("paciencia")} color={WAVE} size={54} />
    </g>
  );
};
