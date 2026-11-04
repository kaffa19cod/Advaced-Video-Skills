import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";

const HAIR_WIDTH = 420;
// Misma proporción que 70 micras frente a 12 micras
const FILM_WIDTH = (HAIR_WIDTH * 12) / 70;
const LENGTH = 1800;

// Vista macro: un cabello gigante junto a la lámina, a escala real entre ambos
export const HairScene: React.FC<{ sec: number }> = ({ sec }) => {
  const hairIn = ramp(sec, cue("thin"), 0.6);
  const filmIn = ramp(sec, cue("finer") - 0.15, 0.5);
  const glare = ((sec - cue("thin")) * 0.55) % 1;

  const scales = [];
  for (let i = 0; i < 26; i++) {
    const x = -LENGTH / 2 + (i / 26) * LENGTH;
    scales.push(
      <path
        key={i}
        d={`M ${x} ${-HAIR_WIDTH / 2} q 70 ${HAIR_WIDTH / 2} 0 ${HAIR_WIDTH}`}
        fill="none"
        stroke="#c98e5b"
        strokeOpacity={0.3}
        strokeWidth={3}
      />,
    );
  }

  return (
    <g>
      <defs>
        <linearGradient id="hairBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1d1009" />
          <stop offset="32%" stopColor="#8b5a34" />
          <stop offset="48%" stopColor="#d6a06c" />
          <stop offset="68%" stopColor="#6a3f22" />
          <stop offset="100%" stopColor="#140a05" />
        </linearGradient>
        <linearGradient id="filmBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8995a6" />
          <stop offset={Math.max(0, glare - 0.12)} stopColor="#b9c6d6" />
          <stop offset={glare} stopColor="#ffffff" />
          <stop offset={Math.min(1, glare + 0.12)} stopColor="#b9c6d6" />
          <stop offset="100%" stopColor="#8995a6" />
        </linearGradient>
        <filter id="filmGlow" x="-10%" y="-200%" width="120%" height="500%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>
      <Backdrop sec={sec} glow="#23407f" />
      <g transform="translate(540 1050) rotate(-17)">
        <g transform={`translate(${(1 - hairIn) * -1400} -170)`}>
          <rect
            x={-LENGTH / 2}
            y={-HAIR_WIDTH / 2}
            width={LENGTH}
            height={HAIR_WIDTH}
            fill="url(#hairBody)"
          />
          {scales}
        </g>
        <g transform={`translate(${(1 - filmIn) * 1400} 180)`}>
          <rect
            x={-LENGTH / 2}
            y={-FILM_WIDTH / 2}
            width={LENGTH}
            height={FILM_WIDTH}
            fill="#dfe9f5"
            opacity={0.5}
            filter="url(#filmGlow)"
          />
          <rect
            x={-LENGTH / 2}
            y={-FILM_WIDTH / 2}
            width={LENGTH}
            height={FILM_WIDTH}
            fill="url(#filmBody)"
          />
        </g>
      </g>
      <DataPill
        text="cabello ≈ 70 micras"
        x={540}
        y={760}
        sec={sec}
        at={cue("hair")}
        color="#e9b98a"
      />
      <DataPill
        text="lámina ≈ 12 micras"
        x={540}
        y={1440}
        sec={sec}
        at={cue("finer")}
        color="#dfe9f5"
      />
    </g>
  );
};
