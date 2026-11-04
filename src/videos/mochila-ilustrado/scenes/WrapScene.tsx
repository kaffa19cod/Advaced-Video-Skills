import { interpolate, random } from "remotion";
import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";
import { BodyFigure } from "./BodyFigure";
import { FOIL_BOUNDS, FoilWrap } from "./FoilWrap";

const PARTICLES = 60;

// De cada 10 partículas de calor, 9 rebotan en la manta y 1 se escapa
const HeatParticles: React.FC<{ sec: number; closed: number }> = ({
  sec,
  closed,
}) => {
  const dots = [];
  for (let i = 0; i < PARTICLES; i++) {
    const angle = random(`pa${i}`) * Math.PI * 2;
    const t = (sec * 0.75 + random(`pt${i}`)) % 1;
    const escapes = closed < 0.85 || i % 10 === 0;
    const reach = escapes
      ? 0.25 + t * 1.5
      : 0.25 + (1 - Math.abs(t * 2 - 1)) * 0.72;
    const color = escapes ? "#ff5a3c" : "#ffd166";
    dots.push(
      <circle
        key={i}
        cx={540 + Math.cos(angle) * FOIL_BOUNDS.rx * reach}
        cy={FOIL_BOUNDS.cy + Math.sin(angle) * FOIL_BOUNDS.ry * reach}
        r={escapes ? 8 : 7}
        fill={color}
        opacity={escapes ? 1 - t * 0.8 : 0.95}
      />,
    );
  }
  return <g>{dots}</g>;
};

// Indicador 9 de 10: el reparto del 90 % a simple vista
const NinetyMeter: React.FC<{ sec: number }> = ({ sec }) => {
  const enter = ramp(sec, cue("ninety") + 0.1, 0.35);
  if (enter <= 0) {
    return null;
  }
  return (
    <g opacity={enter}>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
        const on = i < 9 && sec >= cue("ninety") + 0.1 + i * 0.07;
        return (
          <circle
            key={i}
            cx={540 + (i - 4.5) * 74}
            cy={1790}
            r={25}
            fill={on ? "#ffb020" : "#2a3345"}
            stroke={on ? "#ffe29a" : "#ff5a3c"}
            strokeWidth={4}
          />
        );
      })}
    </g>
  );
};

export const WrapScene: React.FC<{ sec: number }> = ({ sec }) => {
  const closed = ramp(sec, cue("wrap"), 1);
  const heat = interpolate(sec, [cue("bounce"), cue("skin")], [0.05, 0.85], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const percent = Math.round(
    interpolate(sec, [cue("ninety"), cue("ninety") + 0.65], [0, 90], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  return (
    <g>
      <Backdrop sec={sec} glow={heat > 0.4 ? "#6d2c17" : "#1a3c86"} />
      <BodyFigure heat={heat} />
      <HeatParticles sec={sec} closed={closed} />
      <FoilWrap sec={sec} closed={closed} />
      <NinetyMeter sec={sec} />
      {sec >= cue("ninety") ? (
        <DataPill
          text={`${percent} % del calor irradiado`}
          x={540}
          y={585}
          sec={sec}
          at={cue("ninety")}
          color="#ffd166"
          size={46}
        />
      ) : null}
    </g>
  );
};
