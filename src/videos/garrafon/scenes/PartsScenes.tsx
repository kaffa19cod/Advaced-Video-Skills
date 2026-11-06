import { interpolate } from "remotion";
import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";
import { CAP_BLUE, CheckMark, Cracks, Dispenser, Drips, Popped, pop, WATER } from "./art";

type SceneProps = { sec: number };

// Primer plano del cono receptor y su aguja hueca central
export const ProbeScene: React.FC<SceneProps> = ({ sec }) => {
  const glow = ramp(sec, cue("aguja") - 0.2, 0.5);
  const pulse = 0.6 + 0.4 * Math.sin(sec * 5);
  return (
    <g>
      <Backdrop sec={sec} glow="#1c3f8f" />
      <g transform="translate(540 1420) scale(2.2)">
        <Dispenser id="probe" />
      </g>
      <circle cx={540} cy={1230} r={190} fill="none" stroke="#ffd166" strokeWidth={8} opacity={glow * pulse} />
      <DataPill text="aguja hueca" x={540} y={760} sec={sec} at={cue("aguja")} size={50} />
      <DataPill text="2 caminos separados" x={540} y={1760} sec={sec} at={cue("caminos")} />
    </g>
  );
};

// Corte de la aguja: un canal baja el agua y el otro deja subir el aire
export const TwoPathsScene: React.FC<SceneProps> = ({ sec }) => {
  const water = ramp(sec, cue("uno"), 0.4);
  const air = ramp(sec, cue("otro"), 0.4);
  const drops = [];
  const bubbles = [];
  for (let i = 0; i < 6; i++) {
    const t = (sec * 0.7 + i / 6) % 1;
    drops.push(
      <rect key={i} x={430} y={700 + t * 900} width={60} height={70} rx={30} fill={WATER} opacity={water} />,
    );
    const b = (sec * 0.55 + i / 6) % 1;
    bubbles.push(
      <circle key={i} cx={620} cy={1600 - b * 900} r={26} fill="none" stroke="#ffffff" strokeWidth={6} opacity={air * (1 - b * 0.3)} />,
    );
  }
  return (
    <g>
      <Backdrop sec={sec} glow="#123a7a" />
      <rect x={380} y={640} width={320} height={1040} rx={60} fill="#dfe7f0" />
      <rect x={410} y={670} width={110} height={980} rx={40} fill="#0d1a2e" />
      <rect x={560} y={670} width={110} height={980} rx={40} fill="#0d1a2e" />
      {drops}
      {bubbles}
      <Popped p={pop(sec, cue("uno"))} x={240} y={1150}>
        <text textAnchor="middle" fontSize={56} fontWeight={700} fill="#6fd3ff">agua</text>
        <path d="M 0 30 L 0 140 M -36 104 L 0 144 L 36 104" fill="none" stroke="#6fd3ff" strokeWidth={14} strokeLinecap="round" />
      </Popped>
      <Popped p={pop(sec, cue("otro"))} x={850} y={1150}>
        <text textAnchor="middle" fontSize={56} fontWeight={700} fill="#ffffff">aire</text>
        <path d="M 0 -60 L 0 -170 M -36 -134 L 0 -174 L 36 -134" fill="none" stroke="#ffffff" strokeWidth={14} strokeLinecap="round" />
      </Popped>
    </g>
  );
};

// La tapa azul vista desde arriba: la tapita central tiene una cejita de sellado
export const CapScene: React.FC<SceneProps> = ({ sec }) => {
  const ring = ramp(sec, cue("azul"), 0.6);
  const pulse = 0.55 + 0.45 * Math.sin(sec * 6);
  const ridges = [];
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    ridges.push(
      <line key={i} x1={Math.cos(a) * 300} y1={Math.sin(a) * 300} x2={Math.cos(a) * 336} y2={Math.sin(a) * 336} stroke="#1d4fb5" strokeWidth={10} strokeLinecap="round" />,
    );
  }
  return (
    <g>
      <Backdrop sec={sec} glow="#1c4fbf" glowOpacity={0.5} />
      <g transform="translate(540 1160)">
        <circle r={340} fill={CAP_BLUE} />
        {ridges}
        <circle r={290} fill="#2a6ff0" />
        <circle r={280} fill="none" stroke="#7fb4ff" strokeWidth={6} opacity={0.5} />
        <circle r={128} fill="#1d4fb5" />
        <circle r={112} fill="#5fa0ff" />
        <circle r={112} fill="none" stroke="#ffd166" strokeWidth={12} opacity={ring * pulse} />
        <ellipse cx={-40} cy={-40} rx={40} ry={20} fill="#ffffff" opacity={0.35} transform="rotate(-35 -40 -40)" />
      </g>
      <DataPill text="tapita central" x={540} y={1650} sec={sec} at={cue("azul")} until={cue("adorno")} />
      <DataPill text="con cejita de sellado" x={540} y={1650} sec={sec} at={cue("adorno")} color="#ffd166" />
    </g>
  );
};

// Corte: la aguja empuja la tapita hacia adentro y la tapa exterior se queda
export const PushPlugScene: React.FC<SceneProps> = ({ sec }) => {
  const rise = ramp(sec, cue("aguja2") - 0.3, 1.4);
  const probeTop = interpolate(rise, [0, 1], [1500, 980]);
  const plugY = Math.min(1090, probeTop - 60) + (rise >= 1 ? Math.sin(sec * 2.5) * 10 : 0);

  return (
    <g>
      <Backdrop sec={sec} glow="#123a7a" />
      <defs>
        <linearGradient id="pushWater" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f4fa8" />
          <stop offset="100%" stopColor="#3aa6ff" />
        </linearGradient>
      </defs>
      {/* Cuello del garrafón volteado, lleno de agua */}
      <path d="M 120 560 L 380 760 L 380 1090 L 700 1090 L 700 760 L 960 560 Z" fill="url(#pushWater)" opacity={0.7} />
      <path d="M 120 560 L 380 760 L 380 1090 M 700 1090 L 700 760 L 960 560" fill="none" stroke="#d7ecff" strokeWidth={8} />
      {/* Tapa exterior */}
      <path d="M 340 1000 L 380 1000 L 380 1150 L 470 1150 L 470 1170 L 340 1170 Z" fill={CAP_BLUE} />
      <path d="M 740 1000 L 700 1000 L 700 1150 L 610 1150 L 610 1170 L 740 1170 Z" fill={CAP_BLUE} />
      {/* Tapita de empuje */}
      <g transform={`translate(540 ${plugY})`}>
        <rect x={-74} y={0} width={148} height={70} rx={12} fill="#5fa0ff" />
        <rect x={-84} y={56} width={168} height={14} rx={6} fill="#ffd166" opacity={0.8} />
      </g>
      {/* Aguja */}
      <rect x={505} y={probeTop} width={70} height={1800 - probeTop} rx={18} fill="#e6edf5" />
      <circle cx={540} cy={probeTop + 50} r={9} fill="#1b2a3f" />
      <circle cx={540} cy={probeTop + 100} r={9} fill="#1b2a3f" />
      <DataPill text="tapón de empuje" x={540} y={1450} sec={sec} at={cue("tapon")} until={cue("aguja2") - 0.2} size={50} />
      <CheckMark x={870} y={1090} size={120} p={pop(sec, cue("sin"))} />
      <DataPill text="la tapa exterior se queda" x={540} y={1760} sec={sec} at={cue("sin")} color="#3ee08f" />
    </g>
  );
};

// Bajo la lupa: microfisuras en la base de cerámica que sueltan gotas
export const CrackScene: React.FC<SceneProps> = ({ sec }) => {
  const lens = ramp(sec, cue("pero"), 0.8);
  const cracks = ramp(sec, cue("problema"), 2.2);
  const lx = interpolate(lens, [0, 1], [880, 600]);
  return (
    <g>
      <Backdrop sec={sec} glow="#3a1c5a" glowOpacity={0.45} />
      <defs>
        <clipPath id="lensClip">
          <circle cx={lx} cy={1180} r={210} />
        </clipPath>
      </defs>
      <g transform="translate(540 1220) scale(1.1)">
        <Dispenser id="crack" cracks={cracks * 0.6} showProbe={false} />
      </g>
      <g clipPath="url(#lensClip)">
        <rect x={0} y={900} width={1080} height={560} fill="#e9eef4" />
        <g transform={`translate(${lx} 1180) scale(2.4)`}>
          <Cracks p={cracks} />
        </g>
      </g>
      <circle cx={lx} cy={1180} r={210} fill="#bfe3ff" fillOpacity={0.08} stroke="#c9d3df" strokeWidth={22} />
      <rect x={lx + 140} y={1330} width={50} height={230} rx={22} fill="#3a2418" transform={`rotate(-40 ${lx + 165} 1330)`} />
      <Drips sec={sec} x={lx - 60} y={1400} start={cue("problema") + 0.8} fall={320} />
      <Drips sec={sec} x={lx + 40} y={1400} start={cue("problema") + 1.3} fall={320} count={2} />
    </g>
  );
};
