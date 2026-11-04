import { interpolate } from "remotion";
import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";
import { CrossMark, FoilFacets, Gauge, Popped, pop } from "./art";
import { BodyFigure } from "./BodyFigure";

type SceneProps = { sec: number };

const KitchenRoll: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="roll" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="50%" stopColor="#9aa7b7" />
        <stop offset="100%" stopColor="#566274" />
      </linearGradient>
    </defs>
    <rect x={-280} y={-74} width={560} height={148} rx={18} fill="url(#roll)" />
    <ellipse cx={280} rx={30} ry={74} fill="#2d3644" />
    <rect
      x={-260}
      y={70}
      width={380}
      height={170}
      fill="#c7d0dc"
      opacity={0.75}
    />
  </g>
);

// La hoja se abre hasta llenar la pantalla: no es de cocina, es una manta espacial
export const FoilRevealScene: React.FC<SceneProps> = ({ sec }) => {
  const open = ramp(sec, cue("blanket") - 0.3, 0.9);
  const width = interpolate(open, [0, 1], [320, 1160]);
  const height = interpolate(open, [0, 1], [240, 1120]);
  const roll =
    pop(sec, cue("notFoil") - 0.5) *
    (1 - ramp(sec, cue("blanket") - 0.3, 0.25));
  const cross = pop(sec, cue("notFoil"));
  const space = ramp(sec, cue("nasa") - 0.6, 0.5);

  return (
    <g>
      <Backdrop sec={sec} glow="#26406f" stars={100 + Math.round(space * 40)} />
      {roll > 0 ? (
        <Popped p={roll} x={540} y={1120}>
          <KitchenRoll />
          <CrossMark x={0} y={40} size={420} p={cross} />
        </Popped>
      ) : (
        <FoilFacets
          x={540 - width / 2}
          y={1120 - height / 2}
          width={width}
          height={height}
          columns={16}
          rows={15}
          sec={sec}
          seed="r"
        />
      )}
      <DataPill
        text="manta espacial"
        x={540}
        y={760}
        sec={sec}
        at={cue("blanket")}
        size={56}
      />
      <DataPill
        text="tecnología de la NASA"
        x={540}
        y={1530}
        sec={sec}
        at={cue("nasa") - 0.1}
        size={46}
        color="#9fd2ff"
      />
    </g>
  );
};

export const HypothermiaScene: React.FC<SceneProps> = ({ sec }) => {
  const heat = interpolate(sec, [cue("noHeat"), cue("hunger")], [0.8, 0.02], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const heatLevel = interpolate(
    sec,
    [cue("noHeat"), cue("hunger")],
    [0.9, 0.12],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const others = pop(sec, cue("hunger") - 0.5);

  return (
    <g>
      <Backdrop sec={sec} glow="#123f7c" glowOpacity={0.6} />
      <g transform="translate(-130 -40)">
        <BodyFigure heat={heat} />
      </g>
      <Gauge
        x={740}
        y={1640}
        height={760}
        level={heatLevel}
        color={heat > 0.4 ? "#ff7a3c" : "#58b6ff"}
        label="calor"
      />
      {others > 0 ? (
        <g opacity={others}>
          <Gauge
            x={880}
            y={1640}
            height={760}
            level={0.72}
            color="#ffb020"
            label="hambre"
          />
          <Gauge
            x={1010}
            y={1640}
            height={760}
            level={0.58}
            color="#3aa8f5"
            label="sed"
          />
        </g>
      ) : null}
      <DataPill
        text="hipotermia: bajo 35 °C"
        x={420}
        y={1760}
        sec={sec}
        at={cue("hypothermia")}
        size={44}
        color="#9fd2ff"
      />
    </g>
  );
};
