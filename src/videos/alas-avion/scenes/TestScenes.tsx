import { interpolate } from "remotion";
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

const Heart: React.FC = () => (
  <path
    d="M 0 72 C -128 -18 -92 -106 -34 -96 C -14 -92 0 -72 0 -58 C 0 -72 14 -92 34 -96 C 92 -106 128 -18 0 72"
    fill="#ff3b5c"
  />
);

// Pausa: un personaje con una maqueta cuyas alas se curvan de forma exagerada
export const BreakScene: React.FC<SceneProps> = ({ sec }) => {
  const like = pop(sec, cue("like"), 0.4);
  const wobble = 90 + Math.sin(sec * 4) * 70;

  return (
    <g>
      <Backdrop sec={sec} glow="#1d5b3a" glowOpacity={0.55} />
      <g transform="translate(540 1440)">
        <path d="M -200 330 Q -200 80 0 80 Q 200 80 200 330 Z" fill="#2f7fd6" />
        <circle cx={0} cy={-40} r={120} fill="#e7a074" />
        <path d="M -120 -60 Q -110 -180 0 -175 Q 110 -180 120 -60 Q 70 -120 0 -115 Q -70 -120 -120 -60 Z" fill="#3a2418" />
        <circle cx={-44} cy={-40} r={14} fill="#1b1b2a" />
        <circle cx={44} cy={-40} r={14} fill="#1b1b2a" />
        <path d="M -40 20 Q 0 50 40 20" stroke="#5a1f1f" strokeWidth={9} fill="none" strokeLinecap="round" />
        {[-1, 1].map((side) => (
          <g key={side}>
            <line x1={side * 150} y1={130} x2={side * 235} y2={-200} stroke="#2f7fd6" strokeWidth={58} strokeLinecap="round" />
            <circle cx={side * 235} cy={-215} r={34} fill="#e7a074" />
          </g>
        ))}
      </g>
      <PlaneFront x={540} y={1130 + wobble * 0.18} lift={wobble} id="toy" scale={0.62} />
      <Popped p={like} x={860} y={700}>
        <circle r={110} fill="#ff3b5c" opacity={0.18} />
        <Heart />
      </Popped>
      <DataPill text="@cerebroen70" x={540} y={1760} sec={sec} at={cue("pause") - 0.1} color="#9ad0ff" size={46} />
      <DataPill
        text="like + seguir"
        x={300}
        y={660}
        sec={sec}
        at={cue("like")}
        until={cue("back") + 0.6}
        size={46}
      />
    </g>
  );
};

// Nave de pruebas: estructura de acero, el avión amarrado al suelo
const Hangar: React.FC = () => {
  const beams = [];
  for (let i = 0; i < 7; i++) {
    beams.push(
      <line key={`v${i}`} x1={i * 180} y1={560} x2={i * 180 + 90} y2={700} stroke="#46536f" strokeWidth={10} />,
      <line key={`w${i}`} x1={i * 180 + 90} y1={700} x2={i * 180 + 180} y2={560} stroke="#46536f" strokeWidth={10} />,
    );
  }
  return (
    <g>
      <rect width={1080} height={1920} fill="#0d1424" />
      <rect x={0} y={540} width={1080} height={24} fill="#5a6886" />
      <rect x={0} y={694} width={1080} height={16} fill="#5a6886" />
      {beams}
      <rect x={0} y={1560} width={1080} height={360} fill="#1c2436" />
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1={i * 270 - 100} y1={1920} x2={540} y2={1560} stroke="#2b3550" strokeWidth={4} />
      ))}
    </g>
  );
};

const Cables: React.FC<{ span: number; lift: number; y: number; scale: number; tension: number }> = ({
  span,
  lift,
  y,
  scale,
  tension,
}) => (
  <g>
    {[-1, 1].map((side) => {
      const tx = 540 + side * span * scale;
      const ty = y - lift * scale;
      return (
        <g key={side}>
          <line x1={tx} y1={ty} x2={tx} y2={710} stroke={tension > 0.8 ? "#ff7a6b" : "#ffd166"} strokeWidth={8} />
          <rect x={tx - 40} y={700} width={80} height={60} rx={10} fill="#55658a" />
        </g>
      );
    })}
    <line x1={540} y1={y + 110 * scale} x2={540} y2={1580} stroke="#9aa8bf" strokeWidth={10} />
    <rect x={480} y={1560} width={120} height={40} rx={8} fill="#55658a" />
  </g>
);

export const HangarScene: React.FC<SceneProps> = ({ sec }) => {
  const show = pop(sec, cue("factories") - 0.3, 0.5);

  return (
    <g>
      <Hangar />
      <g opacity={show}>
        <Cables span={430} lift={20} y={1240} scale={1} tension={0} />
        <PlaneFront x={540} y={1240} lift={20} id="hang" />
      </g>
      <DataPill text="prueba de flexión" x={540} y={1740} sec={sec} at={cue("extreme") - 0.2} />
    </g>
  );
};

// Los cables tiran de las puntas hacia el techo
export const PullScene: React.FC<SceneProps> = ({ sec }) => {
  const pull = ramp(sec, cue("cables") - 0.1, 3.2);
  const alarm = ramp(sec, cue("burst") - 0.2, 0.2);
  const blink = alarm * (0.5 + 0.5 * Math.sin(sec * 18));
  const lift = 20 + pull * 300;

  return (
    <g>
      <Hangar />
      <rect width={1080} height={1920} fill="#ff2a1a" opacity={blink * 0.16} />
      <Cables span={430} lift={lift} y={1300} scale={1.05} tension={alarm} />
      <PlaneFront x={540} y={1300} lift={lift} id="pull" scale={1.05} />
      {[-1, 1].map((side) => (
        <path
          key={side}
          d={`M ${540 + side * 380} ${1180 - lift * 0.4} l 0 -90 m -24 30 l 24 -30 l 24 30`}
          stroke="#ffd166"
          strokeWidth={8}
          fill="none"
          opacity={pull}
        />
      ))}
    </g>
  );
};

// Regla vertical: la punta del ala sube metro a metro hasta pasar los 7 m
export const RulerScene: React.FC<SceneProps> = ({ sec }) => {
  const rise = interpolate(sec, [cue("bent") - 0.2, cue("seven") + 0.2], [0, 7.3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const meter = 110;
  const base = 1620;
  const ticks = [];
  for (let m = 0; m <= 8; m++) {
    ticks.push(
      <g key={m}>
        <line x1={820} y1={base - m * meter} x2={880} y2={base - m * meter} stroke="#ffd166" strokeWidth={6} />
        <text x={900} y={base - m * meter + 14} fontSize={40} fontWeight={700} fill={rise >= m ? "#ffd166" : "#55658a"}>
          {m} m
        </text>
      </g>,
    );
  }
  const lift = rise * meter;

  return (
    <g>
      <Backdrop sec={sec} glow="#1c3f8f" />
      <rect x={830} y={base - 8 * meter - 20} width={18} height={8 * meter + 40} rx={6} fill="#3a4766" />
      {ticks}
      <g transform={`translate(60 ${base})`}>
        <path d={wingPath(1, 760, lift, 60, 14)} fill="#c9d4e6" />
        <path d={wingPath(1, 740, lift * 0.98, 10, 3)} fill="#ffffff" opacity={0.5} />
      </g>
      <line x1={60} y1={base} x2={820} y2={base} stroke="#9ad0ff" strokeWidth={4} strokeDasharray="14 12" opacity={0.6} />
      <line x1={820} y1={base - lift} x2={780} y2={base - lift} stroke="#ffd166" strokeWidth={6} />
      <DataPill text="más de 7 m" x={420} y={760} sec={sec} at={cue("seven")} size={56} />
    </g>
  );
};

// Barra de carga: la prueba supera en un 50 % lo máximo esperado en vuelo
export const PercentScene: React.FC<SceneProps> = ({ sec }) => {
  const fill = interpolate(sec, [cue("percent") - 0.4, cue("percent") + 1.2], [0, 150], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const top = 1650;
  const unit = 6;

  return (
    <g>
      <defs>
        <linearGradient id="loadBar" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#2f7fd6" />
          <stop offset="66%" stopColor="#ffd166" />
          <stop offset="100%" stopColor="#ff7a3d" />
        </linearGradient>
      </defs>
      <Backdrop sec={sec} glow="#b6470f" glowOpacity={0.35} />
      <rect x={420} y={top - 160 * unit} width={240} height={160 * unit} rx={30} fill="#1a2a45" />
      <rect x={430} y={top - fill * unit} width={220} height={fill * unit} rx={24} fill="url(#loadBar)" />
      <line x1={360} y1={top - 100 * unit} x2={720} y2={top - 100 * unit} stroke="#dfe9f5" strokeWidth={6} strokeDasharray="18 12" />
      <text x={740} y={top - 100 * unit + 14} fontSize={42} fontWeight={700} fill="#dfe9f5">100 %</text>
      <text x={740} y={top - 150 * unit + 14} fontSize={52} fontWeight={700} fill="#ffd166" opacity={fill >= 149 ? 1 : 0.25}>
        150 %
      </text>
      <DataPill text="carga máxima de vuelo" x={540} y={1760} sec={sec} at={cue("percent")} color="#dfe9f5" size={40} />
    </g>
  );
};

// Vuelo en la tormenta: las puntas ondean con el aire
export const DanceScene: React.FC<SceneProps> = ({ sec }) => {
  const flash = flashAt(sec, [cue("dance") + 0.4]);
  const lift = 70 + Math.sin(sec * 2.6) * 45;

  return (
    <g>
      <rect width={1080} height={1920} fill="#0b1328" />
      <rect width={1080} height={1920} fill="#dfe8ff" opacity={flash * 0.3} />
      <Cloud x={200 + sec * 20 - 1200} y={760} scale={1.6} color="#2a3550" />
      <Cloud x={900 - sec * 25 + 1500} y={1500} scale={1.4} color="#323e5c" />
      <Bolt x={820} y={560} flash={flash} />
      <PlaneFront x={540} y={1150 + Math.sin(sec * 1.7) * 18} lift={lift} id="dance" />
      <Rain sec={sec} opacity={0.4} />
    </g>
  );
};

// Si el ala fuera rígida, la energía viajaría al fuselaje y lo partiría
export const CabinScene: React.FC<SceneProps> = ({ sec }) => {
  const travel = ramp(sec, cue("energy") - 0.1, 1.2);
  const split = ramp(sec, cue("split") - 0.1, 0.8);

  return (
    <g>
      <Backdrop sec={sec} glow="#7b1d15" glowOpacity={0.3 + travel * 0.3} />
      <g transform={`translate(${-split * 70} ${split * 40}) rotate(${-split * 8} 540 1150)`}>
        <PlaneFront x={540} y={1150} lift={0} id="cabin" />
      </g>
      {split > 0 ? (
        <path
          d="M 540 1020 L 560 1080 L 525 1130 L 555 1190 L 530 1260"
          stroke="#ff4d3d"
          strokeWidth={10}
          fill="none"
          opacity={split}
        />
      ) : null}
      {[-1, 1].map((side) =>
        travel > 0 && travel < 1 ? (
          <circle
            key={side}
            cx={540 + side * 430 * (1 - travel)}
            cy={1150}
            r={34}
            fill="#ff4d3d"
            opacity={0.9}
          />
        ) : null,
      )}
      <DataPill text="si fuera rígida" x={540} y={1650} sec={sec} at={cue("energy") - 0.4} color="#ff7a6b" />
    </g>
  );
};

// Cierre: atardecer, el pasajero sonríe y el ala se dobla suave
export const SunsetScene: React.FC<SceneProps> = ({ sec }) => {
  const smile = ramp(sec, cue("relax") - 0.1, 0.6);
  const lift = 90 + Math.sin(sec * 2) * 35;
  const shield = pop(sec, cue("save") - 0.2, 0.5);

  return (
    <g>
      <defs>
        <linearGradient id="sunset" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a1f5c" />
          <stop offset="55%" stopColor="#e2603a" />
          <stop offset="100%" stopColor="#ffc46b" />
        </linearGradient>
        <clipPath id="porthole2">
          <rect x={300} y={540} width={620} height={860} rx={270} />
        </clipPath>
      </defs>
      <rect width={1080} height={1920} fill="#1b2438" />
      <g clipPath="url(#porthole2)">
        <rect x={300} y={540} width={620} height={860} fill="url(#sunset)" />
        <circle cx={720} cy={1230} r={110} fill="#fff1b8" />
        <g transform="translate(260 1220) rotate(-6)">
          <path d={wingPath(1, 700, lift, 60, 14)} fill="#2a2440" />
        </g>
        {shield > 0 ? (
          <circle cx={900} cy={1100} r={150 * shield} fill="#ffd166" opacity={0.25 * shield} />
        ) : null}
      </g>
      <rect x={300} y={540} width={620} height={860} rx={270} fill="none" stroke="#d7deea" strokeWidth={30} />
      <Passenger x={260} y={1530} scale={1.05} smile={smile} light="#ffd7a8" />
    </g>
  );
};
