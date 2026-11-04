import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";

const SOURCE = { x: 540, y: 1560 };
const RETURN_GAP = 46;
const MIRROR_Y = 800;
const RAYS = [190, 365, 540, 715, 890];

// Onda entre dos puntos: una senoide sobre la recta que los une
const wavePath = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  amplitude: number,
) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy);
  const nx = -dy / length;
  const ny = dx / length;
  let path = `M ${x1} ${y1}`;
  for (let i = 1; i <= 48; i++) {
    const t = i / 48;
    const offset = Math.sin(t * length * 0.055) * amplitude;
    path += ` L ${x1 + dx * t + nx * offset} ${y1 + dy * t + ny * offset}`;
  }
  return path;
};

// Radiación que sube desde el cuerpo, golpea la lámina y regresa
export const MirrorScene: React.FC<{ sec: number }> = ({ sec }) => {
  const mirrorIn = ramp(sec, cue("pero"), 0.45);
  const raysIn = ramp(sec, cue("mirror") - 0.45, 0.4);
  const flow = -sec * 420;
  const glare = 0.15 + (((sec - cue("pero")) * 0.33) % 0.8);

  return (
    <g>
      <defs>
        <linearGradient id="mirrorFace" x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0%" stopColor="#7c8899" />
          <stop offset={glare - 0.1} stopColor="#c9d4e2" />
          <stop offset={glare} stopColor="#ffffff" />
          <stop offset={glare + 0.1} stopColor="#c9d4e2" />
          <stop offset="100%" stopColor="#6f7b8c" />
        </linearGradient>
        <radialGradient id="heatSource">
          <stop offset="0%" stopColor="#fff2a8" />
          <stop offset="35%" stopColor="#ff9d3c" />
          <stop offset="100%" stopColor="#ff3b1f" stopOpacity={0} />
        </radialGradient>
        <filter id="rayGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <Backdrop sec={sec} glow="#5b2a1c" glowOpacity={0.5} />
      <circle cx={SOURCE.x} cy={SOURCE.y} r={230} fill="url(#heatSource)" />
      <g opacity={raysIn}>
        {RAYS.map((x) => (
          <g key={x}>
            {[
              {
                d: wavePath(
                  SOURCE.x - RETURN_GAP,
                  SOURCE.y,
                  x - RETURN_GAP / 2,
                  MIRROR_Y,
                  12,
                ),
                color: "#ff6a2b",
              },
              {
                d: wavePath(
                  x + RETURN_GAP / 2,
                  MIRROR_Y,
                  SOURCE.x + RETURN_GAP,
                  SOURCE.y,
                  12,
                ),
                color: "#ffc247",
              },
            ].map(({ d, color }) => (
              <g key={color}>
                <path
                  d={d}
                  fill="none"
                  stroke={color}
                  strokeWidth={14}
                  opacity={0.35}
                  filter="url(#rayGlow)"
                />
                <path
                  d={d}
                  fill="none"
                  stroke={color}
                  strokeWidth={5}
                  strokeLinecap="round"
                  strokeDasharray="70 34"
                  strokeDashoffset={flow}
                />
              </g>
            ))}
          </g>
        ))}
      </g>
      <g transform={`translate(0 ${(1 - mirrorIn) * -520})`}>
        <rect
          x={40}
          y={MIRROR_Y - 70}
          width={1000}
          height={70}
          rx={8}
          fill="url(#mirrorFace)"
        />
        <rect x={40} y={MIRROR_Y - 4} width={1000} height={7} fill="#ffffff" />
      </g>
      <DataPill
        text="radiación infrarroja"
        x={540}
        y={1160}
        sec={sec}
        at={cue("thermal")}
        color="#ffc247"
      />
    </g>
  );
};
