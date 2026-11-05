import { interpolateColors, random } from "remotion";
import { SCHEMATIC } from "../../../shared/schematic/Stage";

export const Arrow: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  width?: number;
  opacity?: number;
}> = ({ x1, y1, x2, y2, color = SCHEMATIC.signal, width = 5, opacity = 1 }) => {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = width * 4.2;
  return (
    <g
      opacity={opacity}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      fill="none"
    >
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <path
        d={`M ${x2 - Math.cos(angle - 0.5) * head} ${y2 - Math.sin(angle - 0.5) * head} L ${x2} ${y2} L ${x2 - Math.cos(angle + 0.5) * head} ${y2 - Math.sin(angle + 0.5) * head}`}
      />
    </g>
  );
};

// Muñeco de palitos; `y` es el suelo bajo sus pies
export const StickFigure: React.FC<{
  x: number;
  y: number;
  scale?: number;
  lean?: number;
  // Ángulos de los brazos en grados, 0 = horizontal hacia la derecha
  armLeft?: number;
  armRight?: number;
}> = ({ x, y, scale = 1, lean = 0, armLeft = 200, armRight = -20 }) => {
  const arm = (degrees: number) => {
    const a = (degrees * Math.PI) / 180;
    return `M 0 -116 L ${Math.cos(a) * 62} ${-116 + Math.sin(a) * 62}`;
  };
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale}) rotate(${lean})`}
      stroke={SCHEMATIC.white}
      strokeWidth={9}
      strokeLinecap="round"
      fill="none"
    >
      <circle cy={-172} r={26} fill={SCHEMATIC.white} stroke="none" />
      <path d="M 0 -146 L 0 -62 M 0 -62 L -30 0 M 0 -62 L 30 0" />
      <path d={arm(armLeft)} />
      <path d={arm(armRight)} />
    </g>
  );
};

// Boiler rojo en corte: `y` es su centro y `heat` lo lleva hacia el rojo incandescente
export const BoilerTank: React.FC<{
  x: number;
  y: number;
  sec: number;
  heat: number;
  boil?: number;
  rotate?: number;
  burner?: boolean;
  height?: number;
}> = ({
  x,
  y,
  sec,
  heat,
  boil = 0,
  rotate = 0,
  burner = true,
  height = 300,
}) => {
  const width = 150;
  const color = interpolateColors(
    heat,
    [0, 0.5, 1],
    ["#d9391f", "#ff4a2a", "#ff8a2a"],
  );
  const bubbles = [];
  for (let i = 0; i < 14; i++) {
    const t = (sec * (0.5 + boil * 0.7) + random(`bb${i}`)) % 1;
    bubbles.push(
      <circle
        key={i}
        cx={-52 + random(`bx${i}`) * 104}
        cy={height / 2 - 14 - t * (height - 40)}
        r={4 + random(`br${i}`) * 7}
        fill="none"
        stroke="#fff"
        strokeWidth={2.5}
        opacity={boil * (1 - t * 0.5)}
      />,
    );
  }
  const flames = [];
  for (let i = 0; burner && i < 5; i++) {
    const flick = 0.75 + Math.sin(sec * 19 + i * 2) * 0.25;
    flames.push(
      <path
        key={i}
        d={`M ${-54 + i * 27 - 11} ${height / 2 + 34} q 11 ${-44 * flick * (0.5 + heat)} 22 0 Z`}
        fill={heat > 0.6 ? "#ffb020" : "#58a6ff"}
      />,
    );
  }

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      {heat > 0.55 ? (
        <rect
          x={-width / 2 - 26}
          y={-height / 2 - 26}
          width={width + 52}
          height={height + 52}
          rx={70}
          fill="#ff5a1f"
          opacity={(heat - 0.5) * 0.7 * (0.8 + Math.sin(sec * 12) * 0.2)}
        />
      ) : null}
      {flames}
      <rect
        x={-width / 2}
        y={-height / 2}
        width={width}
        height={height}
        rx={38}
        fill={color}
      />
      <rect
        x={width * 0.18}
        y={-height / 2 + 8}
        width={width * 0.28}
        height={height - 16}
        rx={18}
        fill="#a6220f"
        opacity={0.45}
      />
      {bubbles}
      <rect
        x={-width / 2}
        y={-height / 2}
        width={width}
        height={height}
        rx={38}
        fill="none"
        stroke={SCHEMATIC.white}
        strokeWidth={6}
      />
    </g>
  );
};

export const SteamPuffs: React.FC<{
  x: number;
  y: number;
  sec: number;
  opacity: number;
  spread?: number;
  rise?: number;
}> = ({ x, y, sec, opacity, spread = 60, rise = 240 }) => {
  if (opacity <= 0) {
    return null;
  }
  const puffs = [];
  for (let i = 0; i < 8; i++) {
    const t = (sec * 0.55 + i / 8) % 1;
    puffs.push(
      <circle
        key={i}
        cx={x + Math.sin(i * 2.4 + t * 3) * spread * t}
        cy={y - t * rise}
        r={12 + t * 34}
        fill={SCHEMATIC.steam}
        opacity={opacity * (1 - t) * 0.7}
      />,
    );
  }
  return <g>{puffs}</g>;
};
