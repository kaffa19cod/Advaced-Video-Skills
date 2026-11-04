import { interpolateColors } from "remotion";
import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";
import { Backpack, FoilFacets, Popped, pop } from "./art";

type SceneProps = { sec: number };

// La incógnita: la mochila en penumbra y un destello plateado dentro
export const MysteryScene: React.FC<SceneProps> = ({ sec }) => {
  const spot = ramp(sec, cue("experts"), 0.8);
  const sheet = pop(sec, cue("foil") - 0.2, 0.45);

  return (
    <g>
      <defs>
        <radialGradient id="spot" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#dfe9f5" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#dfe9f5" stopOpacity={0} />
        </radialGradient>
      </defs>
      <Backdrop sec={sec} glow="#0e1830" stars={90} />
      <Backpack
        x={540}
        y={1110}
        scale={1.25}
        dim={0.72 - spot * 0.3 + sheet * 0.3}
      />
      <circle cx={540} cy={1070} r={150 + spot * 330} fill="url(#spot)" />
      <Popped p={sheet} x={540} y={1100}>
        <FoilFacets
          x={-250}
          y={-180}
          width={500}
          height={360}
          columns={9}
          rows={7}
          sec={sec}
          seed="m"
        />
      </Popped>
      <DataPill
        text="¿el objeto más importante?"
        x={540}
        y={1650}
        sec={sec}
        at={cue("objectWord")}
        until={cue("foil")}
      />
      <DataPill
        text="¿papel aluminio?"
        x={540}
        y={1650}
        sec={sec}
        at={cue("paper") - 0.2}
        color="#dfe9f5"
        size={48}
      />
    </g>
  );
};

const POTS = [230, 540, 850];

const Plant: React.FC<{ x: number; i: number; sec: number }> = ({
  x,
  i,
  sec,
}) => {
  const wilt =
    ramp(sec, cue("survive") + i * 0.14, 0.8) *
    (1 - ramp(sec, cue("like") + i * 0.16, 0.7));
  const green = interpolateColors(wilt, [0, 1], ["#44c267", "#8d6b35"]);
  const lean = wilt * (i === 1 ? -52 : 58);

  return (
    <g transform={`translate(${x} 1320)`}>
      <g transform={`rotate(${lean})`}>
        <path
          d="M 0 0 Q 8 -160 0 -340"
          fill="none"
          stroke={green}
          strokeWidth={16}
          strokeLinecap="round"
        />
        {[-110, -210, -300].map((y, leaf) => (
          <ellipse
            key={y}
            cx={leaf % 2 === 0 ? 62 : -62}
            cy={y}
            rx={68}
            ry={30}
            transform={`rotate(${leaf % 2 === 0 ? -26 : 26} ${leaf % 2 === 0 ? 62 : -62} ${y})`}
            fill={green}
          />
        ))}
      </g>
      <polygon points="-112,0 112,0 84,182 -84,182" fill="#b4603a" />
      <rect x={-124} y={-24} width={248} height={42} rx={10} fill="#cf7a4c" />
    </g>
  );
};

const Heart: React.FC = () => (
  <path
    d="M 0 72 C -128 -18 -92 -106 -34 -96 C -14 -92 0 -72 0 -58 C 0 -72 14 -92 34 -96 C 92 -106 128 -18 0 72"
    fill="#ff3b5c"
  />
);

export const PlantsScene: React.FC<SceneProps> = ({ sec }) => {
  const like = pop(sec, cue("like"), 0.4);

  return (
    <g>
      <Backdrop sec={sec} glow="#1d5b3a" glowOpacity={0.6} />
      {POTS.map((x, i) => (
        <Plant key={x} x={x} i={i} sec={sec} />
      ))}
      <Popped p={like} x={540} y={760}>
        <circle r={150} fill="#ff3b5c" opacity={0.18} />
        <g transform="scale(1.25)">
          <Heart />
        </g>
      </Popped>
      <DataPill
        text="like + seguir"
        x={540}
        y={1650}
        sec={sec}
        at={cue("like")}
        size={50}
      />
    </g>
  );
};
