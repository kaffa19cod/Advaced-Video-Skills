import { ramp } from "../timing";

type DataPillProps = {
  text: string;
  x: number;
  y: number;
  sec: number;
  at: number;
  until?: number;
  color?: string;
  size?: number;
};

// Dato técnico en cápsula de vidrio, sobre la imagen
export const DataPill: React.FC<DataPillProps> = ({
  text,
  x,
  y,
  sec,
  at,
  until = Infinity,
  color = "#ffd166",
  size = 42,
}) => {
  const enter = ramp(sec, at, 0.25);
  const exit = until === Infinity ? 0 : ramp(sec, until - 0.15, 0.15);
  if (enter <= 0 || exit >= 1) {
    return null;
  }
  const width = text.length * size * 0.62 + 56;
  const height = size * 1.75;

  return (
    <g
      transform={`translate(${x} ${y}) scale(${0.9 + enter * 0.1})`}
      opacity={enter * (1 - exit)}
    >
      <rect
        x={-width / 2}
        y={-height / 2}
        width={width}
        height={height}
        rx={height / 2.6}
        fill="#07101f"
        fillOpacity={0.82}
        stroke={color}
        strokeOpacity={0.55}
        strokeWidth={2}
      />
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={size}
        fontWeight={700}
        fill={color}
      >
        {text}
      </text>
    </g>
  );
};
