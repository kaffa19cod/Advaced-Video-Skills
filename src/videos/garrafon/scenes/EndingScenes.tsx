import { interpolate, random } from "remotion";
import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";
import { CAP_BLUE, CheckMark, CrossMark, Dispenser, Jug, pop, WATER } from "./art";

type SceneProps = { sec: number };

const SEATED_Y = 1060;

// Con la tapa puesta, el garrafón baja sobre la aguja y el cono sella
export const SealScene: React.FC<SceneProps> = ({ sec }) => {
  const lower = ramp(sec, cue("conLaTapa"), cue("sella") - cue("conLaTapa"));
  const y = interpolate(lower, [0, 1], [760, SEATED_Y]);
  const seal = ramp(sec, cue("sella"), 0.5);
  const pulse = 0.6 + 0.4 * Math.sin(sec * 6);
  return (
    <g>
      <Backdrop sec={sec} glow="#1c4fbf" />
      <g transform="translate(540 1450) scale(0.8)">
        <Dispenser id="seal" />
      </g>
      <g transform={`translate(540 ${y}) rotate(180) scale(0.8)`}>
        <Jug id="seal" inverted />
      </g>
      <ellipse cx={540} cy={1394} rx={190} ry={30} fill="none" stroke="#3ee08f" strokeWidth={10} opacity={seal * pulse} />
      <DataPill text="sello hermético" x={540} y={1800} sec={sec} at={cue("sella")} color="#3ee08f" size={50} />
    </g>
  );
};

// Corte: la tapita flota adentro, el agua baja en silencio y el aire sube
export const FlowScene: React.FC<SceneProps> = ({ sec }) => {
  const push = ramp(sec, cue("empuja"), 0.8);
  const flow = ramp(sec, cue("agua"), 0.6);
  const plugY = interpolate(push, [0, 1], [1090, 820]) + Math.sin(sec * 2.2) * 14 * push;
  const plugTilt = Math.sin(sec * 1.7) * 10 * push;
  const drops = [];
  const bubbles = [];
  for (let i = 0; i < 6; i++) {
    const t = (sec * 0.6 + i / 6) % 1;
    drops.push(
      <rect key={i} x={518} y={1100 + t * 600} width={44} height={56} rx={22} fill={WATER} opacity={flow} />,
    );
    const b = (sec * 0.4 + random(`fb${i}`)) % 1;
    bubbles.push(
      <circle key={i} cx={420 + random(`fx${i}`) * 240} cy={1060 - b * 480} r={10 + random(`fs${i}`) * 12} fill="none" stroke="#ffffff" strokeWidth={4} opacity={flow * 0.7 * (1 - b)} />,
    );
  }
  return (
    <g>
      <Backdrop sec={sec} glow="#123a7a" />
      <defs>
        <linearGradient id="flowWater" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f4fa8" />
          <stop offset="100%" stopColor="#3aa6ff" />
        </linearGradient>
      </defs>
      <path d="M 120 560 L 380 760 L 380 1090 L 700 1090 L 700 760 L 960 560 Z" fill="url(#flowWater)" opacity={0.7} />
      <path d="M 120 560 L 380 760 L 380 1090 M 700 1090 L 700 760 L 960 560" fill="none" stroke="#d7ecff" strokeWidth={8} />
      {bubbles}
      <path d="M 340 1000 L 380 1000 L 380 1150 L 470 1150 L 470 1170 L 340 1170 Z" fill={CAP_BLUE} />
      <path d="M 740 1000 L 700 1000 L 700 1150 L 610 1150 L 610 1170 L 740 1170 Z" fill={CAP_BLUE} />
      <g transform={`translate(540 ${plugY}) rotate(${plugTilt})`}>
        <rect x={-74} y={0} width={148} height={70} rx={12} fill="#5fa0ff" />
        <rect x={-84} y={56} width={168} height={14} rx={6} fill="#ffd166" opacity={0.8} />
      </g>
      <rect x={505} y={interpolate(push, [0, 1], [1100, 960])} width={70} height={900} rx={18} fill="#e6edf5" opacity={0.92} />
      {drops}
      <DataPill text="el tapón flota adentro" x={540} y={1450} sec={sec} at={cue("tapon2")} until={cue("salpicar") - 0.2} />
      <CheckMark x={850} y={1300} size={140} p={pop(sec, cue("salpicar"))} />
      <DataPill text="ni una gota afuera" x={540} y={1780} sec={sec} at={cue("salpicar")} color="#3ee08f" size={48} />
    </g>
  );
};

// Pelearse con las uñas contra la tapa: no
export const NailsScene: React.FC<SceneProps> = ({ sec }) => {
  const scratch = Math.sin(sec * 16) * 20;
  return (
    <g>
      <Backdrop sec={sec} glow="#5a1c1c" glowOpacity={0.35} />
      <rect x={240} y={1000} width={600} height={260} rx={40} fill={CAP_BLUE} />
      <rect x={240} y={1000} width={600} height={50} rx={25} fill="#7fb4ff" opacity={0.6} />
      <g transform={`translate(${560 + scratch} 900)`}>
        <ellipse cx={0} cy={-120} rx={150} ry={130} fill="#f2b48a" />
        {[-96, -32, 32, 96].map((x, i) => (
          <g key={x} transform={`translate(${x} ${-30 + (i % 2) * 14})`}>
            <rect x={-26} y={0} width={52} height={150} rx={26} fill="#f2b48a" />
            <rect x={-20} y={110} width={40} height={50} rx={14} fill="#ffe3e3" />
          </g>
        ))}
      </g>
      <CrossMark x={540} y={1500} size={220} p={pop(sec, cue("unas"))} />
    </g>
  );
};

// Cierre: el garrafón montado, sello azul firme y la gravedad hace el trabajo
export const FinalScene: React.FC<SceneProps> = ({ sec }) => {
  const arrow = ramp(sec, cue("gravedad") - 0.1, 0.6);
  const pulse = 0.6 + 0.4 * Math.sin(sec * 5);
  const sparkles = [];
  for (let i = 0; i < 10; i++) {
    const t = (sec * 0.6 + random(`sp${i}`)) % 1;
    sparkles.push(
      <path
        key={i}
        d="M 0 -18 L 5 -5 L 18 0 L 5 5 L 0 18 L -5 5 L -18 0 L -5 -5 Z"
        transform={`translate(${300 + random(`sx${i}`) * 480} ${700 + random(`sy${i}`) * 700}) scale(${Math.sin(t * Math.PI)})`}
        fill="#ffffff"
      />,
    );
  }
  return (
    <g>
      <Backdrop sec={sec} glow="#1c4fbf" glowOpacity={0.6} />
      <g transform="translate(540 1450) scale(0.8)">
        <Dispenser id="final" />
      </g>
      <g transform={`translate(540 ${SEATED_Y}) rotate(180) scale(0.8)`}>
        <Jug id="final" inverted />
      </g>
      <ellipse cx={540} cy={1400} rx={90} ry={22} fill="none" stroke="#ffd166" strokeWidth={8} opacity={pulse * ramp(sec, cue("puesta") - 0.3, 0.4)} />
      {sparkles}
      {arrow > 0 ? (
        <g transform="translate(900 1000)" opacity={arrow}>
          <path d={`M 0 -220 L 0 ${-220 + 360 * arrow}`} stroke="#ffd166" strokeWidth={22} strokeLinecap="round" />
          <path d={`M -50 ${80 + 60 * (arrow - 1)} L 0 ${140 + 60 * (arrow - 1)} L 50 ${80 + 60 * (arrow - 1)}`} fill="none" stroke="#ffd166" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
      <DataPill text="gravedad" x={900} y={1220} sec={sec} at={cue("gravedad")} size={40} />
      <CheckMark x={190} y={1100} size={140} p={pop(sec, cue("trabajo"))} />
    </g>
  );
};
