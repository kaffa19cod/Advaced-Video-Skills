import { interpolateColors } from "remotion";

type BodyFigureProps = {
  // 0 = frío, 1 = caliente
  heat: number;
  // Refuerzo del resplandor exterior
  glow?: number;
};

const COLD = ["#16307f", "#2f7fd6", "#8fe0ff"];
const HOT = ["#d9230f", "#ff9a26", "#fff4b0"];

const shape = (
  <>
    <circle cx={540} cy={780} r={82} />
    <rect x={425} y={880} width={230} height={420} rx={92} />
    <rect
      x={350}
      y={895}
      width={62}
      height={370}
      rx={31}
      transform="rotate(7 381 895)"
    />
    <rect
      x={668}
      y={895}
      width={62}
      height={370}
      rx={31}
      transform="rotate(-7 699 895)"
    />
    <rect x={442} y={1250} width={88} height={400} rx={42} />
    <rect x={550} y={1250} width={88} height={400} rx={42} />
  </>
);

// Silueta como en cámara térmica: el centro del cuerpo concentra el calor
export const BodyFigure: React.FC<BodyFigureProps> = ({
  heat,
  glow = 0.45,
}) => {
  const stops = COLD.map((cold, i) =>
    interpolateColors(heat, [0, 1], [cold, HOT[i]]),
  );

  return (
    <g>
      <defs>
        <radialGradient
          id="thermalBody"
          gradientUnits="userSpaceOnUse"
          cx={540}
          cy={1060}
          r={620}
        >
          <stop offset="0%" stopColor={stops[2]} />
          <stop offset="48%" stopColor={stops[1]} />
          <stop offset="100%" stopColor={stops[0]} />
        </radialGradient>
        <filter id="bodyGlow" x="-40%" y="-20%" width="180%" height="140%">
          <feGaussianBlur stdDeviation="42" />
        </filter>
      </defs>
      <g fill={stops[1]} opacity={glow} filter="url(#bodyGlow)">
        {shape}
      </g>
      <g fill="url(#thermalBody)">{shape}</g>
    </g>
  );
};
