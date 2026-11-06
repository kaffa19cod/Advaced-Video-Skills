import { interpolate } from "remotion";
import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";
import { Burst, Dispenser, Jug, JugCap, pop, WATER } from "./art";

type SceneProps = { sec: number };

// Al quitar la tapa entera se rompe el equilibrio
export const EquilibriumScene: React.FC<SceneProps> = ({ sec }) => {
  const off = ramp(sec, cue("alQuitar") + 0.2, 0.9);
  const tilt = ramp(sec, cue("equilibrio"), 0.7) * 22;
  return (
    <g>
      <Backdrop sec={sec} glow="#1c3f8f" />
      <g transform="translate(540 1500) scale(0.8)">
        <Dispenser id="eq" />
      </g>
      <g transform="translate(540 1110) rotate(180) scale(0.8)">
        <Jug id="eq" capped={false} inverted />
      </g>
      {/* La tapa sale volando */}
      <g transform={`translate(${540 + off * 330} ${1110 + 0.8 * 0 + off * -260}) rotate(${180 + off * 260}) scale(0.8)`} opacity={1 - off * 0.3}>
        <JugCap />
      </g>
      {/* Balanza que se inclina */}
      <g transform="translate(250 760)">
        <rect x={-8} y={0} width={16} height={150} fill="#c9d3df" />
        <polygon points="-60,170 60,170 0,140" fill="#c9d3df" />
        <g transform={`rotate(${tilt})`}>
          <rect x={-150} y={-6} width={300} height={12} rx={6} fill="#ffd166" />
          <path d="M -150 0 L -190 80 L -110 80 Z" fill="none" stroke="#ffd166" strokeWidth={6} />
          <path d="M 150 0 L 110 80 L 190 80 Z" fill="none" stroke="#ffd166" strokeWidth={6} />
          <rect x={-180} y={60} width={60} height={20} fill={WATER} />
        </g>
      </g>
      <DataPill text="equilibrio hidrostático" x={540} y={1800} sec={sec} at={cue("equilibrio")} size={46} />
    </g>
  );
};

// Diagrama: la columna de agua cae sin freno y la onda de choque golpea las paredes
export const ShockScene: React.FC<SceneProps> = ({ sec }) => {
  const hit = cue("choca");
  const fall = ramp(sec, cue("cae") - 0.2, hit - cue("cae") + 0.2, (t) => t * t);
  const columnBottom = interpolate(fall, [0, 1], [1050, 1500]);
  const rings = [];
  if (sec > hit) {
    for (let i = 0; i < 4; i++) {
      const t = (sec - hit) * 0.9 - i * 0.22;
      if (t <= 0 || t > 1) {
        continue;
      }
      rings.push(
        <ellipse key={i} cx={540} cy={1500} rx={60 + t * 300} ry={30 + t * 150} fill="none" stroke="#123c9c" strokeWidth={26 * (1 - t) + 4} opacity={1 - t} />,
      );
    }
  }
  const wallHit = sec > hit ? Math.max(0, 1 - (sec - hit) * 0.8) : 0;
  const wall = wallHit > 0 ? "#ff5a3c" : "#c9d3df";

  return (
    <g>
      <Backdrop sec={sec} glow="#0c2a6a" glowOpacity={0.6} />
      <rect x={440} y={columnBottom - 640} width={200} height={640} rx={20} fill={WATER} opacity={0.85} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${470 + i * 70} ${columnBottom - 700} l 0 -90`} stroke="#bfe3ff" strokeWidth={6} strokeLinecap="round" opacity={fall * 0.8} />
      ))}
      {rings}
      <path d="M 220 1200 L 300 1560 L 780 1560 L 860 1200" fill="none" stroke={wall} strokeWidth={30} strokeLinejoin="round" />
      {wallHit > 0 ? (
        <g stroke="#ff5a3c" strokeWidth={6} strokeLinecap="round" opacity={wallHit}>
          <path d="M 210 1300 l -60 -20 M 205 1380 l -70 10 M 870 1300 l 60 -20 M 875 1380 l 70 10" />
        </g>
      ) : null}
      <DataPill text="20 L de golpe" x={540} y={760} sec={sec} at={cue("columna")} size={50} />
      <DataPill text="sin amortiguación" x={540} y={1760} sec={sec} at={hit + 0.5} color="#ff8a6b" />
    </g>
  );
};

// Bernoulli en la pizarra y el pico de presión del golpe de ariete
export const BernoulliScene: React.FC<SceneProps> = ({ sec }) => {
  const draw = ramp(sec, cue("golpe") - 0.2, 1.2);
  const crack = ramp(sec, cue("fisurar"), 1.2);
  const points = [];
  for (let i = 0; i <= 60; i++) {
    const x = i / 60;
    const spike = Math.exp(-Math.pow((x - 0.45) * 14, 2)) * (1 - 0.15 * Math.sin(x * 40));
    if (x <= draw) {
      points.push(`${180 + x * 720},${1320 - 40 - spike * 220}`);
    }
  }
  return (
    <g>
      <Backdrop sec={sec} glow="#1d3b2e" glowOpacity={0.5} />
      <rect x={130} y={600} width={820} height={420} rx={24} fill="#16302a" stroke="#8a6a3a" strokeWidth={16} />
      <text x={540} y={700} textAnchor="middle" fontSize={50} fontWeight={700} fill="#e8f0e0">
        Daniel Bernoulli
      </text>
      <text x={540} y={810} textAnchor="middle" fontSize={34} fontWeight={600} fill="#bcd0b8">
        presión en un fluido
      </text>
      <text x={540} y={920} textAnchor="middle" fontSize={64} fontWeight={700} fill="#ffffff">
        P + ½ρv² + ρgh = cte
      </text>
      <line x1={180} y1={1320} x2={900} y2={1320} stroke="#3a4b63" strokeWidth={4} />
      <line x1={180} y1={1320} x2={180} y2={1060} stroke="#3a4b63" strokeWidth={4} />
      <text x={190} y={1090} fontSize={30} fontWeight={600} fill="#8fa3bd">presión</text>
      {points.length > 1 ? (
        <polyline points={points.join(" ")} fill="none" stroke="#ff5a3c" strokeWidth={8} strokeLinejoin="round" />
      ) : null}
      <g transform="translate(540 1560) scale(0.6)">
        <Dispenser id="bern" cracks={crack} showProbe={false} />
      </g>
      <DataPill text="golpe de ariete" x={540} y={1800} sec={sec} at={cue("ariete")} size={50} color="#ff8a6b" />
    </g>
  );
};

// El soporte de plástico barato se quiebra con un chasquido
export const SnapScene: React.FC<SceneProps> = ({ sec }) => {
  const snap = ramp(sec, cue("soportes") + 0.1, 0.35);
  const shake = snap > 0 && snap < 1 ? Math.sin(sec * 60) * 8 : 0;
  return (
    <g>
      <Backdrop sec={sec} glow="#5a1c1c" glowOpacity={0.4} />
      <g transform={`translate(${shake} 0)`}>
        <rect x={260} y={1160} width={60} height={420} rx={14} fill="#c9d3df" />
        <rect x={760} y={1160} width={60} height={420} rx={14} fill="#c9d3df" />
        <rect x={260} y={1100} width={290} height={70} rx={14} fill="#e6edf5" />
        <g transform={`rotate(${snap * 24} 550 1135)`}>
          <rect x={550} y={1100} width={270} height={70} rx={14} fill="#e6edf5" />
        </g>
        <path d="M 540 1100 L 556 1120 L 538 1140 L 556 1170" fill="none" stroke="#1b2333" strokeWidth={6} opacity={snap > 0 ? 1 : ramp(sec, cue("quebrar"), 0.6)} />
      </g>
      <g transform="translate(540 940) scale(0.5)">
        <Jug id="snap" capped={false} />
      </g>
      <Burst text="¡crac!" x={540} y={1400} p={pop(sec, cue("soportes") + 0.15)} color="#ff6b5a" size={130} />
    </g>
  );
};
