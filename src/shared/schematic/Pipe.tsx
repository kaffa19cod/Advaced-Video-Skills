import { SCHEMATIC } from "./Stage";

export type Point = [number, number];

const lengthOf = (points: Point[]) => {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += Math.hypot(
      points[i][0] - points[i - 1][0],
      points[i][1] - points[i - 1][1],
    );
  }
  return total;
};

// Corta el recorrido en la fracción indicada de su longitud
export const truncatePoints = (points: Point[], fraction: number): Point[] => {
  const target = lengthOf(points) * Math.max(0, Math.min(1, fraction));
  const result: Point[] = [points[0]];
  let walked = 0;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const piece = Math.hypot(bx - ax, by - ay);
    if (walked + piece >= target) {
      const t = piece === 0 ? 0 : (target - walked) / piece;
      result.push([ax + (bx - ax) * t, ay + (by - ay) * t]);
      return result;
    }
    result.push(points[i]);
    walked += piece;
  }
  return result;
};

const roundedPath = (points: Point[], radius: number) => {
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i];
    if (i === points.length - 1) {
      d += ` L ${x} ${y}`;
      continue;
    }
    const [px, py] = points[i - 1];
    const [nx, ny] = points[i + 1];
    const toPrev = Math.hypot(px - x, py - y) || 1;
    const toNext = Math.hypot(nx - x, ny - y) || 1;
    const r = Math.min(radius, toPrev / 2, toNext / 2);
    d += ` L ${x + ((px - x) / toPrev) * r} ${y + ((py - y) / toPrev) * r}`;
    d += ` Q ${x} ${y} ${x + ((nx - x) / toNext) * r} ${y + ((ny - y) / toNext) * r}`;
  }
  return d;
};

type PipeProps = {
  points: Point[];
  sec: number;
  width?: number;
  color?: string;
  // Fracción del recorrido con fluido, desde el primer punto
  fill?: number;
  // Velocidad de las marcas de flujo en unidades por segundo; 0 las detiene
  flow?: number;
};

// Tubo técnico: borde blanco, fluido de color y marcas blancas que indican el flujo
export const Pipe: React.FC<PipeProps> = ({
  points,
  sec,
  width = 18,
  color = SCHEMATIC.water,
  fill = 1,
  flow = 0,
}) => {
  const path = roundedPath(points, width * 1.5);
  const wet =
    fill > 0.001 ? roundedPath(truncatePoints(points, fill), width * 1.5) : "";

  return (
    <g fill="none" strokeLinejoin="round">
      <path d={path} stroke={SCHEMATIC.white} strokeWidth={width} />
      <path d={path} stroke={SCHEMATIC.ink} strokeWidth={width - 6} />
      {wet ? (
        <>
          <path d={wet} stroke={color} strokeWidth={width - 6} />
          <path
            d={wet}
            stroke={SCHEMATIC.white}
            strokeWidth={2.4}
            strokeDasharray="11 19"
            strokeDashoffset={-sec * flow}
            opacity={flow === 0 ? 0.4 : 0.95}
          />
        </>
      ) : null}
    </g>
  );
};
