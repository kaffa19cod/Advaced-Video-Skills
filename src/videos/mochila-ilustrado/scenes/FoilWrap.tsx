import { interpolateColors, random } from "remotion";

const TOP = 660;
const BOTTOM = 1700;
const HALF_WIDTH = 270;
const CENTER = 540;
const COLUMNS = 6;
const ROWS = 22;

type FoilWrapProps = {
  sec: number;
  // 0 = abierta a los lados, 1 = cerrada alrededor del cuerpo
  closed: number;
  opacity?: number;
};

// Ancho de la manta según la altura: capucha estrecha, hombros anchos y pies recogidos
const bodyProfile = (v: number): number => {
  const head = Math.min(1, v / 0.22);
  const feet = Math.min(1, (1 - v) / 0.3);
  return (
    0.5 + 0.5 * Math.sin((Math.PI / 2) * Math.min(head, 0.35 + feet * 0.65))
  );
};

const Panel: React.FC<{ side: 1 | -1; sec: number }> = ({ side, sec }) => {
  const cellWidth = HALF_WIDTH / COLUMNS;
  const cellHeight = (BOTTOM - TOP) / ROWS;
  const corner = (c: number, r: number) => {
    const id = `${c}/${r}`;
    const jitterX = c === 0 ? 0 : (random(`fx${id}`) - 0.5) * 16;
    const jitterY = (random(`fy${id}`) - 0.5) * 16;
    return [
      CENTER + side * (c * cellWidth * bodyProfile(r / ROWS) + jitterX),
      TOP + r * cellHeight + jitterY,
    ];
  };

  const facets: React.ReactElement[] = [];
  for (let c = 0; c < COLUMNS; c++) {
    for (let r = 0; r < ROWS; r++) {
      const a = corner(c, r);
      const b = corner(c + 1, r);
      const d = corner(c, r + 1);
      const e = corner(c + 1, r + 1);
      [
        [a, b, e],
        [a, e, d],
      ].forEach((triangle, t) => {
        const seed = random(`fs${side}${c}${r}${t}`) * Math.PI * 2;
        const shine = 0.5 + 0.5 * Math.sin(seed + sec * 2.1 + r * 0.25);
        facets.push(
          <polygon
            key={`${c}/${r}/${t}`}
            points={triangle.map((p) => p.join(",")).join(" ")}
            fill={interpolateColors(shine, [0, 1], ["#77869a", "#f6fbff"])}
          />,
        );
      });
    }
  }
  return <g>{facets}</g>;
};

// Manta arrugada en facetas que reflejan la luz; se cierra desde ambos lados
export const FoilWrap: React.FC<FoilWrapProps> = ({
  sec,
  closed,
  opacity = 0.5,
}) => {
  const gap = (1 - closed) * 620;

  return (
    <g opacity={opacity}>
      <g transform={`translate(${-gap} 0)`}>
        <Panel side={-1} sec={sec} />
      </g>
      <g transform={`translate(${gap} 0)`}>
        <Panel side={1} sec={sec} />
      </g>
    </g>
  );
};

export const FOIL_BOUNDS = {
  rx: HALF_WIDTH,
  ry: (BOTTOM - TOP) / 2,
  cy: (TOP + BOTTOM) / 2,
};
