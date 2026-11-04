import { Easing, random } from "remotion";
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

export const Backpack: React.FC<{
  x: number;
  y: number;
  scale?: number;
  dim?: number;
}> = ({ x, y, scale = 1, dim = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={1 - dim}>
    <defs>
      <linearGradient id="packBody" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f0783c" />
        <stop offset="55%" stopColor="#c7502a" />
        <stop offset="100%" stopColor="#7c2c15" />
      </linearGradient>
      <linearGradient id="packPocket" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#a8401f" />
        <stop offset="100%" stopColor="#62210f" />
      </linearGradient>
    </defs>
    <path
      d="M -48 -258 a 48 48 0 0 1 96 0"
      fill="none"
      stroke="#62210f"
      strokeWidth={18}
    />
    {[-1, 1].map((side) => (
      <rect
        key={side}
        x={side * 185 - 18}
        y={-150}
        width={36}
        height={330}
        rx={18}
        fill="#62210f"
      />
    ))}
    <rect
      x={-180}
      y={-260}
      width={360}
      height={500}
      rx={92}
      fill="url(#packBody)"
    />
    <path
      d="M -150 -130 Q 0 -190 150 -130"
      fill="none"
      stroke="#fff"
      strokeOpacity={0.35}
      strokeWidth={5}
      strokeDasharray="12 8"
    />
    <rect
      x={-132}
      y={20}
      width={264}
      height={178}
      rx={36}
      fill="url(#packPocket)"
    />
    <rect
      x={-104}
      y={46}
      width={208}
      height={8}
      rx={4}
      fill="#ffb07a"
      opacity={0.7}
    />
    <path
      d="M -152 -214 Q -60 -252 18 -240"
      fill="none"
      stroke="#fff"
      strokeOpacity={0.3}
      strokeWidth={14}
      strokeLinecap="round"
    />
  </g>
);

// Botella de vidrio; `level` va de 0 a 1
export const Bottle: React.FC<{
  x: number;
  y: number;
  level: number;
  scale?: number;
  id: string;
}> = ({ x, y, level, scale = 1, id }) => {
  const height = 480;
  const fill = level * (height - 30);

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={`water${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1f7fd6" />
          <stop offset="45%" stopColor="#6fd3ff" />
          <stop offset="100%" stopColor="#1763b5" />
        </linearGradient>
        <clipPath id={`bottle${id}`}>
          <rect x={-74} y={-height / 2} width={148} height={height} rx={40} />
        </clipPath>
      </defs>
      <rect
        x={-30}
        y={-height / 2 - 62}
        width={60}
        height={72}
        rx={14}
        fill="#90a2b5"
        opacity={0.6}
      />
      <rect
        x={-34}
        y={-height / 2 - 84}
        width={68}
        height={32}
        rx={8}
        fill="#2f6fd0"
      />
      <g clipPath={`url(#bottle${id})`}>
        <rect
          x={-74}
          y={height / 2 - fill}
          width={148}
          height={fill}
          fill={`url(#water${id})`}
        />
      </g>
      <rect
        x={-74}
        y={-height / 2}
        width={148}
        height={height}
        rx={40}
        fill="#cfe6ff"
        fillOpacity={0.12}
        stroke="#d7ecff"
        strokeOpacity={0.7}
        strokeWidth={4}
      />
      <rect
        x={-54}
        y={-height / 2 + 34}
        width={12}
        height={height - 90}
        rx={6}
        fill="#fff"
        opacity={0.35}
      />
    </g>
  );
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

export const House: React.FC<{
  x: number;
  y: number;
  scale?: number;
  lit?: number;
}> = ({ x, y, scale = 1, lit = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <polygon points="-120,-40 0,-140 120,-40" fill="#6d3a2a" />
    <rect x={-96} y={-40} width={192} height={130} fill="#a78f73" />
    <rect x={-26} y={22} width={52} height={68} fill="#4c3524" />
    <rect
      x={42}
      y={-14}
      width={40}
      height={40}
      fill="#ffd76a"
      opacity={0.15 + lit * 0.85}
    />
  </g>
);

// Lámina arrugada a base de facetas que destellan con el tiempo
export const FoilFacets: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  columns: number;
  rows: number;
  sec: number;
  seed?: string;
}> = ({ x, y, width, height, columns, rows, sec, seed = "f" }) => {
  const cellW = width / columns;
  const cellH = height / rows;
  const corner = (c: number, r: number) => {
    const edge = c === 0 || c === columns || r === 0 || r === rows;
    const jitter = edge ? 7 : 20;
    return [
      x + c * cellW + (random(`${seed}x${c}/${r}`) - 0.5) * jitter,
      y + r * cellH + (random(`${seed}y${c}/${r}`) - 0.5) * jitter,
    ];
  };
  const facets: React.ReactElement[] = [];
  for (let c = 0; c < columns; c++) {
    for (let r = 0; r < rows; r++) {
      const a = corner(c, r);
      const b = corner(c + 1, r);
      const d = corner(c, r + 1);
      const e = corner(c + 1, r + 1);
      [
        [a, b, e],
        [a, e, d],
      ].forEach((triangle, t) => {
        const phase = random(`${seed}s${c}/${r}/${t}`) * Math.PI * 2;
        const shine =
          0.5 + 0.5 * Math.sin(phase + sec * 2.2 + c * 0.3 - r * 0.2);
        const gray = Math.round(158 + shine * 90);
        facets.push(
          <polygon
            key={`${c}/${r}/${t}`}
            points={triangle.map((p) => p.join(",")).join(" ")}
            fill={`rgb(${gray},${gray + 4},${Math.min(255, gray + 12)})`}
          />,
        );
      });
    }
  }
  return <g>{facets}</g>;
};

// Medidor vertical con degradado; `level` va de 0 a 1
export const Gauge: React.FC<{
  x: number;
  y: number;
  height: number;
  level: number;
  color: string;
  label: string;
}> = ({ x, y, height, level, color, label }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect
      x={-38}
      y={-height}
      width={76}
      height={height}
      rx={38}
      fill="#0e1a2c"
      stroke="#3a4b63"
      strokeWidth={3}
    />
    <rect
      x={-30}
      y={-height * Math.max(0.03, level) + 6}
      width={60}
      height={Math.max(14, height * Math.max(0.03, level) - 12)}
      rx={28}
      fill={color}
    />
    <text
      textAnchor="middle"
      y={48}
      fontSize={36}
      fontWeight={700}
      fill="#dfe9f5"
    >
      {label}
    </text>
  </g>
);
