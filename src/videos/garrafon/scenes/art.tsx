import { Easing, interpolateColors } from "remotion";
import { ramp } from "../../../shared/timing";

const POP = Easing.bezier(0.3, 1.45, 0.5, 1);

// Entrada con pequeño rebote, de 0 a 1
export const pop = (sec: number, at: number, duration = 0.35) =>
  ramp(sec, at, duration, POP);

export const Popped: React.FC<{
  p: number;
  x: number;
  y: number;
  children: React.ReactNode;
}> = ({ p, x, y, children }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${p})`} opacity={Math.min(1, p)}>
      {children}
    </g>
  );

export const CAP_BLUE = "#2f7dff";
export const WATER = "#3aa6ff";

const BODY_PATH =
  "M -62 -300 L -62 -290 C -62 -250 -190 -262 -190 -170 L -190 260 Q -190 300 -150 300 L 150 300 Q 190 300 190 260 L 190 -170 C 190 -262 62 -250 62 -290 L 62 -300 Z";

type JugProps = {
  id: string;
  // 0 a 1, nivel de agua dentro del cuerpo (en el sentido del garrafón derecho)
  level?: number;
  // La tapa azul puesta
  capped?: boolean;
  // Agua que se ve en la parte baja cuando está volteado
  inverted?: boolean;
};

// Garrafón de 20 litros. Origen en el centro del cuerpo; el cuello apunta hacia -y
export const Jug: React.FC<JugProps> = ({
  id,
  level = 0.92,
  capped = true,
  inverted = false,
}) => {
  const top = -300;
  const bottom = 300;
  const fill = level * (bottom - top);

  return (
    <g>
      <defs>
        <linearGradient id={`jugWater${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1462c4" stopOpacity={0.9} />
          <stop offset="45%" stopColor="#6fd3ff" stopOpacity={0.75} />
          <stop offset="100%" stopColor="#0f4fa8" stopOpacity={0.9} />
        </linearGradient>
        <linearGradient id={`jugShell${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#bfe3ff" stopOpacity={0.35} />
          <stop offset="50%" stopColor="#e9f6ff" stopOpacity={0.12} />
          <stop offset="100%" stopColor="#9ccfff" stopOpacity={0.35} />
        </linearGradient>
        <clipPath id={`jugClip${id}`}>
          <path d={BODY_PATH} />
          <rect x={-62} y={-362} width={124} height={70} />
        </clipPath>
      </defs>
      <g clipPath={`url(#jugClip${id})`}>
        {inverted ? (
          <rect
            x={-200}
            y={-370}
            width={400}
            height={fill + 70}
            fill={`url(#jugWater${id})`}
          />
        ) : (
          <rect
            x={-200}
            y={bottom - fill}
            width={400}
            height={fill}
            fill={`url(#jugWater${id})`}
          />
        )}
      </g>
      <rect
        x={-62}
        y={-362}
        width={124}
        height={66}
        fill={`url(#jugShell${id})`}
        stroke="#d7ecff"
        strokeOpacity={0.75}
        strokeWidth={4}
      />
      <path
        d={BODY_PATH}
        fill={`url(#jugShell${id})`}
        stroke="#d7ecff"
        strokeOpacity={0.8}
        strokeWidth={5}
      />
      {[-110, 40, 190].map((y) => (
        <path
          key={y}
          d={`M -190 ${y} Q 0 ${y + 26} 190 ${y}`}
          fill="none"
          stroke="#d7ecff"
          strokeOpacity={0.45}
          strokeWidth={4}
        />
      ))}
      <rect
        x={-150}
        y={-160}
        width={20}
        height={380}
        rx={10}
        fill="#fff"
        opacity={0.35}
      />
      <rect x={-74} y={-326} width={148} height={10} rx={5} fill="#bcd8ff" opacity={0.6} />
      {capped ? <JugCap /> : null}
    </g>
  );
};

// Tapa azul con su tapita central de empuje; origen en el borde del cuello
export const JugCap: React.FC<{ plugIn?: number }> = ({ plugIn = 0 }) => (
  <g>
    <rect x={-76} y={-414} width={152} height={64} rx={14} fill={CAP_BLUE} />
    <rect x={-76} y={-414} width={152} height={14} rx={7} fill="#7fb4ff" opacity={0.7} />
    {[-48, -16, 16, 48].map((x) => (
      <rect key={x} x={x - 4} y={-396} width={8} height={36} rx={4} fill="#1d4fb5" />
    ))}
    {plugIn < 0.5 ? (
      <rect x={-26} y={-428} width={52} height={18} rx={6} fill="#5fa0ff" />
    ) : null}
  </g>
);

type DispenserProps = {
  id: string;
  // Grietas en la base de cerámica, 0 a 1
  cracks?: number;
  showProbe?: boolean;
};

// Despachador de cerámica: el cono receptor queda en y = 0 y el mueble baja
export const Dispenser: React.FC<DispenserProps> = ({
  id,
  cracks = 0,
  showProbe = true,
}) => (
  <g>
    <defs>
      <linearGradient id={`ceramic${id}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#9aa9bb" />
        <stop offset="40%" stopColor="#f2f5f9" />
        <stop offset="100%" stopColor="#7d8ca0" />
      </linearGradient>
      <linearGradient id={`cabinet${id}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#5b6b80" />
        <stop offset="45%" stopColor="#c9d3df" />
        <stop offset="100%" stopColor="#4c5a6c" />
      </linearGradient>
    </defs>
    <rect x={-190} y={70} width={380} height={640} rx={26} fill={`url(#cabinet${id})`} />
    <rect x={-120} y={300} width={240} height={150} rx={16} fill="#1b2a3f" />
    <rect x={-30} y={322} width={60} height={30} rx={8} fill="#ff6b5a" />
    <rect x={-30} y={322} width={60} height={30} rx={8} fill="#ff6b5a" transform="translate(-60 0)" />
    <rect x={-30} y={322} width={60} height={30} rx={8} fill="#4f9dff" transform="translate(60 0)" />
    <path
      d="M -230 -70 L 230 -70 L 190 80 L -190 80 Z"
      fill={`url(#ceramic${id})`}
    />
    <ellipse cx={0} cy={-70} rx={230} ry={34} fill="#dfe7f0" />
    <ellipse cx={0} cy={-66} rx={150} ry={20} fill="#56657a" />
    {showProbe ? <Probe /> : null}
    {cracks > 0 ? <Cracks p={cracks} /> : null}
  </g>
);

// Aguja hueca del despachador con sus orificios laterales
export const Probe: React.FC = () => (
  <g>
    <rect x={-22} y={-190} width={44} height={128} rx={12} fill="#e6edf5" />
    <rect x={-22} y={-190} width={12} height={128} rx={6} fill="#ffffff" opacity={0.6} />
    <circle cx={0} cy={-150} r={7} fill="#1b2a3f" />
    <circle cx={0} cy={-118} r={7} fill="#1b2a3f" />
    <circle cx={0} cy={-88} r={7} fill="#1b2a3f" />
  </g>
);

const CRACK_PATHS = [
  "M -150 -40 L -120 0 L -134 30 L -100 70",
  "M 60 -50 L 80 -10 L 64 20 L 96 60",
  "M -40 -55 L -30 -20 L -50 10",
  "M 150 -30 L 130 10 L 150 50",
];

export const Cracks: React.FC<{ p: number }> = ({ p }) => (
  <g fill="none" stroke="#1b2333" strokeWidth={4} strokeLinecap="round">
    {CRACK_PATHS.map((d, i) => (
      <path
        key={d}
        d={d}
        strokeDasharray="200"
        strokeDashoffset={200 * (1 - Math.min(1, Math.max(0, p * 4 - i)))}
      />
    ))}
  </g>
);

type PersonProps = {
  // 0 tranquilo, 1 rojo de esfuerzo
  strain?: number;
  // Posiciones de las manos, relativas al centro del torso
  leftHand?: [number, number];
  rightHand?: [number, number];
  mouthOpen?: number;
};

// Personaje genérico, sin rasgos de nadie: origen en el centro del torso
export const Person: React.FC<PersonProps> = ({
  strain = 0,
  leftHand = [-150, 120],
  rightHand = [150, 120],
  mouthOpen = 0,
}) => {
  const skin = interpolateColors(strain, [0, 1], ["#f2b48a", "#e8432f"]);
  return (
    <g>
      <rect x={-70} y={180} width={56} height={260} rx={26} fill="#24324a" />
      <rect x={14} y={180} width={56} height={260} rx={26} fill="#24324a" />
      <rect x={-105} y={-150} width={210} height={360} rx={80} fill="#2e9e8a" />
      <path
        d={`M -90 -110 Q ${leftHand[0] - 40} ${(leftHand[1] - 110) / 2} ${leftHand[0]} ${leftHand[1]}`}
        fill="none"
        stroke="#2e9e8a"
        strokeWidth={50}
        strokeLinecap="round"
      />
      <path
        d={`M 90 -110 Q ${rightHand[0] + 40} ${(rightHand[1] - 110) / 2} ${rightHand[0]} ${rightHand[1]}`}
        fill="none"
        stroke="#2e9e8a"
        strokeWidth={50}
        strokeLinecap="round"
      />
      <circle cx={leftHand[0]} cy={leftHand[1]} r={32} fill={skin} />
      <circle cx={rightHand[0]} cy={rightHand[1]} r={32} fill={skin} />
      <g transform="translate(0 -250)">
        <circle r={95} fill={skin} />
        <path d="M -92 -20 Q -80 -110 0 -105 Q 80 -110 92 -20 Q 60 -70 0 -66 Q -60 -70 -92 -20" fill="#3a2418" />
        <path
          d={`M -56 ${-8 + strain * 10} L -18 ${4 - strain * 4}`}
          stroke="#2a1a10"
          strokeWidth={8}
          strokeLinecap="round"
        />
        <path
          d={`M 56 ${-8 + strain * 10} L 18 ${4 - strain * 4}`}
          stroke="#2a1a10"
          strokeWidth={8}
          strokeLinecap="round"
        />
        <circle cx={-36} cy={22} r={9} fill="#2a1a10" />
        <circle cx={36} cy={22} r={9} fill="#2a1a10" />
        <rect
          x={-34}
          y={52}
          width={68}
          height={10 + mouthOpen * 26}
          rx={8}
          fill="#5a1414"
        />
        {strain > 0.4 ? (
          <rect x={-30} y={54} width={60} height={10} rx={3} fill="#ffffff" />
        ) : null}
      </g>
    </g>
  );
};

// Gotas que caen en bucle desde (x, y)
export const Drips: React.FC<{
  sec: number;
  x: number;
  y: number;
  fall?: number;
  count?: number;
  start: number;
}> = ({ sec, x, y, fall = 260, count = 3, start }) => {
  if (sec < start) {
    return null;
  }
  const drops = [];
  for (let i = 0; i < count; i++) {
    const t = ((sec - start) * 0.9 + i / count) % 1;
    drops.push(
      <path
        key={i}
        d="M 0 -16 Q 12 2 0 12 Q -12 2 0 -16"
        transform={`translate(${x} ${y + t * fall}) scale(1.3)`}
        fill={WATER}
        opacity={1 - t * 0.6}
      />,
    );
  }
  return <g>{drops}</g>;
};

export const CrossMark: React.FC<{
  x: number;
  y: number;
  size: number;
  p: number;
}> = ({ x, y, size, p }) =>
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

export const CheckMark: React.FC<{ x: number; y: number; size: number; p: number }> = ({
  x,
  y,
  size,
  p,
}) =>
  p <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <circle r={size * 0.62} fill="#1fbf72" opacity={0.22} />
      <path
        d={`M ${-size * 0.32} 0 L ${-size * 0.08} ${size * 0.24} L ${size * 0.36} ${-size * 0.24}`}
        fill="none"
        stroke="#3ee08f"
        strokeWidth={size * 0.12}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );

// Texto grande tipo onomatopeya
export const Burst: React.FC<{
  text: string;
  x: number;
  y: number;
  p: number;
  color?: string;
  size?: number;
  rotate?: number;
}> = ({ text, x, y, p, color = "#ffd166", size = 110, rotate = -8 }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${p})`}>
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={size}
        fontWeight={700}
        fill={color}
        stroke="#07101f"
        strokeWidth={10}
        paintOrder="stroke"
      >
        {text}
      </text>
    </g>
  );
