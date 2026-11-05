import { random } from "remotion";
import type { PanPose } from "./camera";

export const SCHEMATIC = {
  skyTop: "#07080f",
  skyBottom: "#121b48",
  ground: "#16171e",
  groundDot: "#353844",
  concrete: "#8c8c88",
  white: "#eeebe2",
  ink: "#090b12",
  water: "#2a3ff0",
  waterDark: "#2235c8",
  hot: "#ff4a2a",
  signal: "#b7dc52",
  steam: "#d9dee8",
};

type StageProps = {
  sec: number;
  pose: PanPose;
  groundY: number;
  children: React.ReactNode;
};

const WORLD = 12000;

// Lienzo único del video: el cielo, el suelo con trama de puntos y todo lo que la cámara recorre
export const Stage: React.FC<StageProps> = ({
  sec,
  pose,
  groundY,
  children,
}) => {
  const dust = [];
  for (let i = 0; i < 16; i++) {
    const drift = (sec * (6 + random(`dv${i}`) * 12)) % 1920;
    dust.push(
      <ellipse
        key={i}
        cx={random(`dx${i}`) * 1080}
        cy={(random(`dy${i}`) * 1920 + drift) % 1920}
        rx={4 + random(`dr${i}`) * 12}
        ry={2 + random(`dq${i}`) * 4}
        transform={`rotate(${random(`da${i}`) * 180} ${random(`dx${i}`) * 1080} ${(random(`dy${i}`) * 1920 + drift) % 1920})`}
        fill="#a8acb8"
        opacity={0.1 + random(`do${i}`) * 0.12}
      />,
    );
  }

  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", width: "100%", height: "100%" }}
    >
      <defs>
        <linearGradient id="schemSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={SCHEMATIC.skyTop} />
          <stop offset="68%" stopColor="#090c1e" />
          <stop offset="100%" stopColor={SCHEMATIC.skyBottom} />
        </linearGradient>
        <pattern
          id="schemDots"
          width="9"
          height="9"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2.5" cy="2.5" r="1.5" fill={SCHEMATIC.groundDot} />
        </pattern>
        <pattern
          id="schemGrit"
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="1.1" fill="#000" opacity="0.28" />
        </pattern>
      </defs>
      <g
        transform={`translate(540 960) scale(${pose.zoom}) translate(${-pose.x} ${-pose.y})`}
      >
        <rect
          x={-WORLD}
          y={groundY - 2600}
          width={WORLD * 2}
          height={2600}
          fill="url(#schemSky)"
        />
        <rect
          x={-WORLD}
          y={groundY - WORLD}
          width={WORLD * 2}
          height={WORLD - 2600}
          fill={SCHEMATIC.skyTop}
        />
        <rect
          x={-WORLD}
          y={groundY}
          width={WORLD * 2}
          height={WORLD}
          fill={SCHEMATIC.ground}
        />
        <rect
          x={-WORLD}
          y={groundY}
          width={WORLD * 2}
          height={WORLD}
          fill="url(#schemDots)"
        />
        <rect
          x={-WORLD}
          y={groundY - 5}
          width={WORLD * 2}
          height={10}
          fill={SCHEMATIC.white}
        />
        {children}
      </g>
      {dust}
    </svg>
  );
};

// Muro de concreto con trama
export const Concrete: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
}> = ({ x, y, width, height }) => (
  <>
    <rect x={x} y={y} width={width} height={height} fill={SCHEMATIC.concrete} />
    <rect x={x} y={y} width={width} height={height} fill="url(#schemGrit)" />
  </>
);

// Cuerpo de agua con superficie ondulada y sombra plana en un tercio
export const WaterBody: React.FC<{
  x: number;
  width: number;
  surfaceY: number;
  bottomY: number;
  sec: number;
  color?: string;
  shade?: string;
  wave?: number;
}> = ({
  x,
  width,
  surfaceY,
  bottomY,
  sec,
  color = SCHEMATIC.water,
  shade = SCHEMATIC.waterDark,
  wave = 5,
}) => {
  if (surfaceY >= bottomY) {
    return null;
  }
  let top = `M ${x} ${surfaceY}`;
  const steps = 14;
  for (let i = 1; i <= steps; i++) {
    const px = x + (i / steps) * width;
    const py = surfaceY + Math.sin(i * 1.1 + sec * 2.4) * wave;
    top += ` L ${px} ${py}`;
  }

  return (
    <g>
      <path
        d={`${top} L ${x + width} ${bottomY} L ${x} ${bottomY} Z`}
        fill={color}
      />
      <rect
        x={x + width * 0.68}
        y={surfaceY + wave}
        width={width * 0.32}
        height={Math.max(0, bottomY - surfaceY - wave)}
        fill={shade}
        opacity={0.75}
      />
      <path d={top} fill="none" stroke={SCHEMATIC.white} strokeWidth={3} />
    </g>
  );
};
