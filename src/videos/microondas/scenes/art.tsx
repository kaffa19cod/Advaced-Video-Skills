import { Easing, interpolate, interpolateColors, random } from "remotion";
import { ramp } from "../../../shared/timing";

const POP = Easing.bezier(0.3, 1.45, 0.5, 1);

// Entrada con pequeño rebote, de 0 a 1
export const pop = (sec: number, at: number, duration = 0.35) =>
  ramp(sec, at, duration, POP);

export const clamped = (sec: number, input: number[], output: number[]) =>
  interpolate(sec, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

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

export const FROZEN = "#8fd8ff";
export const COLD = "#5f6b7a";
export const WARM = "#ff9a3c";
export const HOT = "#ff3d1f";
export const WAVE = "#7cf0ff";

// Color de la comida según su temperatura: -1 congelado, 0 frío, 1 hirviendo
export const tempColor = (t: number) =>
  interpolateColors(t, [-1, 0, 0.5, 1], [FROZEN, COLD, WARM, HOT]);

// Vapor que sube en volutas suaves
export const Steam: React.FC<{
  x: number;
  y: number;
  sec: number;
  amount?: number;
  spread?: number;
  rise?: number;
  color?: string;
  seed?: string;
}> = ({
  x,
  y,
  sec,
  amount = 1,
  spread = 160,
  rise = 360,
  color = "#e9f3ff",
  seed = "st",
}) => {
  if (amount <= 0) {
    return null;
  }
  const puffs = [];
  for (let i = 0; i < 14; i++) {
    const t = (sec * (0.35 + random(`${seed}s${i}`) * 0.3) + random(`${seed}t${i}`)) % 1;
    const px = x + (random(`${seed}x${i}`) - 0.5) * spread + Math.sin(sec * 2 + i) * 18;
    puffs.push(
      <circle
        key={i}
        cx={px}
        cy={y - t * rise}
        r={18 + t * 46}
        fill={color}
        opacity={(1 - t) * Math.min(1, t * 4) * 0.42 * amount}
      />,
    );
  }
  return <g>{puffs}</g>;
};

// Plato visto de frente, un poco desde arriba
export const Plate: React.FC<{ x: number; y: number; w?: number }> = ({
  x,
  y,
  w = 520,
}) => (
  <g transform={`translate(${x} ${y})`}>
    <defs>
      <radialGradient id="plateFill" cx="50%" cy="40%" r="70%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#b9c6d8" />
      </radialGradient>
    </defs>
    <ellipse cx={0} cy={18} rx={w / 2} ry={w * 0.13} fill="#06101f" opacity={0.5} />
    <ellipse cx={0} cy={0} rx={w / 2} ry={w * 0.12} fill="url(#plateFill)" />
    <ellipse
      cx={0}
      cy={-4}
      rx={w * 0.36}
      ry={w * 0.08}
      fill="none"
      stroke="#9eb0c8"
      strokeWidth={4}
    />
  </g>
);

// Burrito de lado; `heat` tiñe la tortilla y `turn` lo hace girar sobre el plato
export const Burrito: React.FC<{
  x: number;
  y: number;
  scale?: number;
  turn?: number;
  heat?: number;
  id: string;
}> = ({ x, y, scale = 1, turn = 0, heat = 0, id }) => {
  // El giro del plato se simula estrechando el burrito como si rotara
  const squash = 0.55 + 0.45 * Math.abs(Math.cos(turn));
  const tint = interpolateColors(heat, [0, 1], ["#e7c27d", "#ff8a3d"]);
  const shade = interpolateColors(heat, [0, 1], ["#b58b45", "#c2401c"]);

  return (
    <g transform={`translate(${x} ${y}) scale(${scale * squash} ${scale})`}>
      <defs>
        <linearGradient id={`tortilla${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={tint} />
          <stop offset="100%" stopColor={shade} />
        </linearGradient>
      </defs>
      <rect
        x={-230}
        y={-92}
        width={460}
        height={184}
        rx={92}
        fill={`url(#tortilla${id})`}
      />
      {[-120, -20, 80].map((fx) => (
        <path
          key={fx}
          d={`M ${fx} -88 Q ${fx + 40} 0 ${fx} 88`}
          fill="none"
          stroke={shade}
          strokeWidth={6}
          opacity={0.7}
        />
      ))}
      {[-160, -60, 40, 140].map((dx, i) => (
        <circle
          key={dx}
          cx={dx}
          cy={i % 2 === 0 ? -30 : 34}
          r={9}
          fill={shade}
          opacity={0.6}
        />
      ))}
      <path
        d="M -190 -62 Q -60 -96 120 -74"
        fill="none"
        stroke="#fff"
        strokeOpacity={0.4}
        strokeWidth={12}
        strokeLinecap="round"
      />
    </g>
  );
};

type SectionProps = {
  x: number;
  y: number;
  r: number;
  sec: number;
  // Temperatura de la orilla y del centro, de -1 (congelado) a 1 (hirviendo)
  edge: number;
  core: number;
  // Hielo visible en el centro, de 0 a 1
  ice?: number;
  id: string;
};

// Corte transversal: la tortilla por fuera y el relleno en capas hasta el centro
export const BurritoSection: React.FC<SectionProps> = ({
  x,
  y,
  r,
  sec,
  edge,
  core,
  ice = 0,
  id,
}) => {
  const edgeColor = tempColor(edge);
  const coreColor = tempColor(core);
  const midColor = tempColor((edge + core) / 2);
  const glow = Math.max(0, edge) * (0.7 + 0.3 * Math.sin(sec * 7));

  const cubes = [];
  if (ice > 0) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.4;
      const d = i === 0 ? 0 : r * 0.28;
      const cx = i === 0 ? 0 : Math.cos(a) * d;
      const cy = i === 0 ? 0 : Math.sin(a) * d;
      const size = r * (i === 0 ? 0.2 : 0.15);
      cubes.push(
        <g
          key={i}
          transform={`translate(${cx} ${cy}) rotate(${random(`ic${id}${i}`) * 60 - 30})`}
          opacity={ice}
        >
          <rect
            x={-size / 2}
            y={-size / 2}
            width={size}
            height={size}
            rx={size * 0.18}
            fill="#dff6ff"
            fillOpacity={0.85}
            stroke="#ffffff"
            strokeWidth={3}
          />
          <rect
            x={-size * 0.3}
            y={-size * 0.3}
            width={size * 0.22}
            height={size * 0.5}
            rx={4}
            fill="#fff"
            opacity={0.8}
          />
        </g>,
      );
    }
    for (let i = 0; i < 26; i++) {
      const a = random(`fa${id}${i}`) * Math.PI * 2;
      const d = random(`fd${id}${i}`) * r * 0.5;
      cubes.push(
        <circle
          key={`f${i}`}
          cx={Math.cos(a) * d}
          cy={Math.sin(a) * d}
          r={3 + random(`fr${id}${i}`) * 5}
          fill="#ffffff"
          opacity={ice * (0.4 + 0.6 * Math.abs(Math.sin(sec * 2 + i)))}
        />,
      );
    }
  }

  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <radialGradient id={`fill${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={coreColor} />
          <stop offset="55%" stopColor={midColor} />
          <stop offset="100%" stopColor={edgeColor} />
        </radialGradient>
        <filter id={`glow${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="30" />
        </filter>
      </defs>
      <circle r={r * 1.08} fill={HOT} opacity={glow * 0.6} filter={`url(#glow${id})`} />
      <circle r={r} fill={edgeColor} />
      <circle r={r * 0.86} fill={`url(#fill${id})`} />
      {[0.66, 0.46].map((k) => (
        <circle
          key={k}
          r={r * k}
          fill="none"
          stroke="#000"
          strokeOpacity={0.12}
          strokeWidth={5}
          strokeDasharray="22 14"
        />
      ))}
      <path
        d={`M ${-r * 0.8} ${-r * 0.35} A ${r} ${r} 0 0 1 ${-r * 0.2} ${-r * 0.92}`}
        fill="none"
        stroke="#fff"
        strokeOpacity={0.35}
        strokeWidth={10}
        strokeLinecap="round"
      />
      {cubes}
    </g>
  );
};

// Microondas de frente; lo que va dentro se dibuja en `children`, recortado por la ventana
export const Microwave: React.FC<{
  x: number;
  y: number;
  scale?: number;
  sec: number;
  on?: number;
  timer?: string;
  children?: React.ReactNode;
}> = ({ x, y, scale = 1, sec, on = 1, timer = "1:30", children }) => {
  const hum = on * (0.75 + 0.25 * Math.sin(sec * 9));

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id="mwBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#dfe6ef" />
          <stop offset="100%" stopColor="#8a97aa" />
        </linearGradient>
        <radialGradient id="mwLight" cx="50%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#ffe9a8" />
          <stop offset="100%" stopColor="#7a4a12" />
        </radialGradient>
        <pattern id="mwMesh" width={18} height={18} patternUnits="userSpaceOnUse">
          <circle cx={9} cy={9} r={3} fill="#000" />
        </pattern>
        <clipPath id="mwWindow">
          <rect x={-380} y={-200} width={520} height={400} rx={30} />
        </clipPath>
      </defs>
      <rect x={-470} y={-270} width={940} height={540} rx={52} fill="url(#mwBody)" />
      <rect x={-410} y={-230} width={580} height={460} rx={40} fill="#3b4656" />
      <rect x={-380} y={-200} width={520} height={400} rx={30} fill="#1a1206" />
      <rect
        x={-380}
        y={-200}
        width={520}
        height={400}
        rx={30}
        fill="url(#mwLight)"
        opacity={0.15 + hum * 0.75}
      />
      <g clipPath="url(#mwWindow)">{children}</g>
      <rect
        x={-380}
        y={-200}
        width={520}
        height={400}
        rx={30}
        fill="url(#mwMesh)"
        opacity={0.22}
      />
      <path
        d="M -350 -170 L -250 -170 L -350 -60 Z"
        fill="#fff"
        opacity={0.18}
      />
      <rect x={210} y={-220} width={220} height={440} rx={24} fill="#5b6778" />
      <rect x={232} y={-196} width={176} height={78} rx={12} fill="#07150c" />
      <text
        x={320}
        y={-156}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={50}
        fontWeight={700}
        fill="#5dff9a"
        opacity={0.4 + on * 0.6}
      >
        {timer}
      </text>
      {[0, 1, 2].map((row) =>
        [0, 1].map((col) => (
          <rect
            key={`${row}-${col}`}
            x={246 + col * 84}
            y={-80 + row * 70}
            width={66}
            height={46}
            rx={12}
            fill="#8f9bb0"
          />
        )),
      )}
      <circle cx={320} cy={170} r={34} fill="#3b4656" />
      <rect x={-470} y={262} width={940} height={22} rx={11} fill="#3b4656" />
    </g>
  );
};

// Onda que avanza de izquierda a derecha y se apaga después de `fadeAt` (en px recorridos)
export const WaveLine: React.FC<{
  x: number;
  y: number;
  length: number;
  sec: number;
  amp?: number;
  wavelength?: number;
  fadeAt?: number;
  fadeLength?: number;
  reveal?: number;
  color?: string;
  width?: number;
}> = ({
  x,
  y,
  length,
  sec,
  amp = 34,
  wavelength = 120,
  fadeAt = Infinity,
  fadeLength = 80,
  reveal = 1,
  color = WAVE,
  width = 8,
}) => {
  const shown = length * reveal;
  if (shown <= 2) {
    return null;
  }
  const segs = [];
  const step = 12;
  let prev: [number, number] | null = null;
  for (let d = 0; d <= shown; d += step) {
    const fade =
      d < fadeAt ? 1 : Math.max(0, 1 - (d - fadeAt) / Math.max(1, fadeLength));
    const yy = y + Math.sin((d / wavelength) * Math.PI * 2 - sec * 10) * amp * fade;
    const point: [number, number] = [x + d, yy];
    if (prev && fade > 0) {
      segs.push(
        <line
          key={d}
          x1={prev[0]}
          y1={prev[1]}
          x2={point[0]}
          y2={point[1]}
          stroke={color}
          strokeWidth={width}
          strokeLinecap="round"
          opacity={fade}
        />,
      );
    }
    prev = point;
  }
  return <g>{segs}</g>;
};

// Molécula de agua como carita redonda con un imán atravesado
export const Molecule: React.FC<{
  x: number;
  y: number;
  angle: number;
  scale?: number;
  heat?: number;
  dizzy?: number;
}> = ({ x, y, angle, scale = 1, heat = 0, dizzy = 0 }) => {
  const face = interpolateColors(heat, [0, 1], ["#4fb6ff", "#ff7a45"]);

  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${angle})`}>
      <rect x={-96} y={-18} width={96} height={36} rx={8} fill="#ff3b4f" />
      <rect x={0} y={-18} width={96} height={36} rx={8} fill="#3d7bff" />
      <text x={-74} y={1} fontSize={28} fontWeight={700} fill="#fff" dominantBaseline="central">
        N
      </text>
      <text x={60} y={1} fontSize={28} fontWeight={700} fill="#fff" dominantBaseline="central">
        S
      </text>
      <circle r={62} fill={face} />
      <circle cx={-18} cy={-22} r={20} fill="#fff" opacity={0.35} />
      {dizzy > 0.5 ? (
        <g stroke="#06101f" strokeWidth={6} strokeLinecap="round">
          <line x1={-30} y1={-14} x2={-14} y2={2} />
          <line x1={-14} y1={-14} x2={-30} y2={2} />
          <line x1={14} y1={-14} x2={30} y2={2} />
          <line x1={30} y1={-14} x2={14} y2={2} />
        </g>
      ) : (
        <g fill="#06101f">
          <circle cx={-22} cy={-6} r={8} />
          <circle cx={22} cy={-6} r={8} />
        </g>
      )}
      <path
        d={dizzy > 0.5 ? "M -18 26 Q 0 14 18 26" : "M -20 18 Q 0 34 20 18"}
        fill="none"
        stroke="#06101f"
        strokeWidth={6}
        strokeLinecap="round"
      />
    </g>
  );
};

// Magnetrón: cilindro con aletas de enfriamiento y una boca que dispara las ondas
export const Magnetron: React.FC<{
  x: number;
  y: number;
  scale?: number;
  charge?: number;
}> = ({ x, y, scale = 1, charge = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <defs>
      <linearGradient id="magBody" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f2d39a" />
        <stop offset="50%" stopColor="#c98f3c" />
        <stop offset="100%" stopColor="#6e4613" />
      </linearGradient>
      <radialGradient id="magMouth">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="60%" stopColor={WAVE} />
        <stop offset="100%" stopColor={WAVE} stopOpacity={0} />
      </radialGradient>
    </defs>
    {[-120, -80, -40, 0, 40].map((fx) => (
      <rect key={fx} x={fx} y={-150} width={22} height={300} rx={8} fill="#9aa7ba" />
    ))}
    <rect x={-150} y={-100} width={260} height={200} rx={40} fill="url(#magBody)" />
    <rect x={110} y={-55} width={120} height={110} rx={18} fill="#8d6024" />
    <ellipse cx={232} cy={0} rx={22} ry={52} fill="#2a1a08" />
    <circle cx={240} cy={0} r={40 + charge * 70} fill="url(#magMouth)" opacity={charge} />
    <path
      d="M -126 -74 L 80 -74"
      stroke="#fff"
      strokeOpacity={0.4}
      strokeWidth={10}
      strokeLinecap="round"
    />
  </g>
);

// Flecha de calor que avanza; `p` es cuánto ha recorrido de 0 a 1
export const HeatArrow: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  p: number;
  color?: string;
  width?: number;
}> = ({ x1, y1, x2, y2, p, color = HOT, width = 16 }) => {
  if (p <= 0) {
    return null;
  }
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <g opacity={Math.min(1, p * 3)}>
      <line
        x1={x1}
        y1={y1}
        x2={ex}
        y2={ey}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
      />
      <g transform={`translate(${ex} ${ey}) rotate(${a})`}>
        <polygon
          points={`${width * 2.2},0 ${-width * 0.6},${-width * 1.6} ${-width * 0.6},${width * 1.6}`}
          fill={color}
        />
      </g>
    </g>
  );
};

// Personaje del canal: un cerebro con cara
export const BrainBuddy: React.FC<{
  x: number;
  y: number;
  scale?: number;
  sec: number;
  wink?: number;
}> = ({ x, y, scale = 1, sec, wink = 0 }) => {
  const bob = Math.sin(sec * 4) * 8;
  const lobes: [number, number, number][] = [
    [-110, -40, 90],
    [-40, -100, 92],
    [50, -100, 92],
    [120, -40, 90],
    [-90, 50, 88],
    [0, 20, 100],
    [95, 50, 88],
  ];

  return (
    <g transform={`translate(${x} ${y + bob}) scale(${scale})`}>
      <defs>
        <radialGradient id="brainFill" cx="40%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#ffc3d6" />
          <stop offset="100%" stopColor="#e2588a" />
        </radialGradient>
      </defs>
      {lobes.map(([lx, ly, lr]) => (
        <circle key={`${lx}${ly}`} cx={lx} cy={ly} r={lr} fill="url(#brainFill)" />
      ))}
      <path
        d="M 0 -170 Q -20 -90 10 -30 Q 30 30 0 120"
        fill="none"
        stroke="#b83a69"
        strokeWidth={8}
        strokeLinecap="round"
      />
      {[
        "M -170 -40 Q -120 -70 -80 -20",
        "M -120 60 Q -80 30 -40 70",
        "M 170 -40 Q 120 -70 80 -20",
        "M 120 60 Q 80 30 40 70",
        "M -70 -150 Q -60 -100 -100 -80",
        "M 70 -150 Q 60 -100 100 -80",
      ].map((d) => (
        <path
          key={d}
          d={d}
          fill="none"
          stroke="#b83a69"
          strokeWidth={7}
          strokeLinecap="round"
          opacity={0.8}
        />
      ))}
      <ellipse cx={-50} cy={30} rx={24} ry={30} fill="#fff" />
      <circle cx={-46} cy={36} r={13} fill="#06101f" />
      {wink > 0.5 ? (
        <path
          d="M 30 34 Q 52 18 74 34"
          fill="none"
          stroke="#06101f"
          strokeWidth={8}
          strokeLinecap="round"
        />
      ) : (
        <>
          <ellipse cx={52} cy={30} rx={24} ry={30} fill="#fff" />
          <circle cx={56} cy={36} r={13} fill="#06101f" />
        </>
      )}
      <path
        d="M -40 92 Q 4 132 48 92"
        fill="#7a1638"
        stroke="#06101f"
        strokeWidth={6}
      />
    </g>
  );
};

// Guante de cocina
export const Mitt: React.FC<{ x: number; y: number; flip?: boolean }> = ({
  x,
  y,
  flip = false,
}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <path
      d="M -50 70 L -56 -10 Q -60 -70 -6 -74 Q 46 -76 52 -20 L 54 70 Z"
      fill="#ff5a3c"
    />
    <path d="M -56 0 Q -100 -20 -92 -60 Q -80 -86 -50 -50" fill="#ff5a3c" />
    <rect x={-60} y={62} width={120} height={34} rx={10} fill="#ffd166" />
    <path
      d="M -30 -56 Q 0 -66 26 -50"
      fill="none"
      stroke="#fff"
      strokeOpacity={0.45}
      strokeWidth={8}
      strokeLinecap="round"
    />
  </g>
);

export const Heart: React.FC = () => (
  <path
    d="M 0 72 C -128 -18 -92 -106 -34 -96 C -14 -92 0 -72 0 -58 C 0 -72 14 -92 34 -96 C 92 -106 128 -18 0 72"
    fill="#ff3b5c"
  />
);

// Tortuga que camina; `step` anima las patas
export const Turtle: React.FC<{
  x: number;
  y: number;
  scale?: number;
  sec: number;
}> = ({ x, y, scale = 1, sec }) => {
  const leg = Math.sin(sec * 6) * 10;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id="shell" cx="45%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#8ee26a" />
          <stop offset="100%" stopColor="#2f7a2f" />
        </radialGradient>
      </defs>
      {[-70, 60].map((lx, i) => (
        <rect
          key={lx}
          x={lx + (i === 0 ? leg : -leg) - 18}
          y={20}
          width={40}
          height={60}
          rx={18}
          fill="#7cc86a"
        />
      ))}
      <circle cx={150 + leg * 0.3} cy={0} r={46} fill="#7cc86a" />
      <circle cx={168 + leg * 0.3} cy={-10} r={9} fill="#06101f" />
      <path d="M -140 40 A 140 120 0 0 1 140 40 Z" fill="url(#shell)" />
      {[-80, 0, 80].map((hx) => (
        <polygon
          key={hx}
          points={`${hx - 34},-10 ${hx},-46 ${hx + 34},-10 ${hx + 22},28 ${hx - 22},28`}
          fill="none"
          stroke="#1f5a22"
          strokeWidth={6}
        />
      ))}
      <rect x={-150} y={32} width={300} height={18} rx={9} fill="#2a6a2a" />
    </g>
  );
};

// Pechuga de pollo en corte: forma de gota
export const ChickenSection: React.FC<{
  x: number;
  y: number;
  scale?: number;
  edge: number;
  core: number;
  id: string;
}> = ({ x, y, scale = 1, edge, core, id }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <defs>
      <radialGradient id={`chick${id}`} cx="55%" cy="55%" r="55%">
        <stop offset="0%" stopColor={tempColor(core)} />
        <stop offset="60%" stopColor={tempColor((core + edge) / 2)} />
        <stop offset="100%" stopColor={tempColor(edge)} />
      </radialGradient>
    </defs>
    <path
      d="M -190 40 Q -200 -120 -40 -150 Q 120 -170 200 -40 Q 240 60 140 120 Q 0 170 -110 130 Q -180 100 -190 40 Z"
      fill="#f3d1b0"
    />
    <path
      d="M -160 38 Q -168 -100 -36 -124 Q 104 -142 172 -36 Q 204 52 120 100 Q 0 142 -96 108 Q -154 84 -160 38 Z"
      fill={`url(#chick${id})`}
    />
  </g>
);
