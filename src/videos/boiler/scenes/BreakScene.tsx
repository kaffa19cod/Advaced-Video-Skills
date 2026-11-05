import { SCHEMATIC } from "../../../shared/schematic/Stage";
import { ramp, useSec } from "../../../shared/timing";
import { BREAK_X, GROUND_Y } from "../layout";
import { cue } from "../timing";
import { BoilerTank, SteamPuffs, StickFigure } from "./art";

// Pausa de la narración: el muñeco de @cerebroen70 con su tubo y un boiler que echa humo
export const BreakScene: React.FC = () => {
  const sec = useSec();
  if (sec < cue("pause") - 1.2 || sec > cue("level") + 0.2) {
    return null;
  }
  const like = ramp(sec, cue("like"), 0.35);

  return (
    <g>
      <BoilerTank
        x={BREAK_X + 150}
        y={GROUND_Y - 170}
        sec={sec}
        heat={0.9}
        boil={1}
      />
      <SteamPuffs
        x={BREAK_X + 150}
        y={GROUND_Y - 330}
        sec={sec}
        opacity={1}
        spread={80}
        rise={320}
      />
      <StickFigure
        x={BREAK_X - 90}
        y={GROUND_Y - 6}
        scale={1.2}
        armLeft={205}
        armRight={-55}
      />
      <rect
        x={BREAK_X - 58}
        y={GROUND_Y - 360}
        width={20}
        height={210}
        rx={4}
        transform={`rotate(14 ${BREAK_X - 48} ${GROUND_Y - 200})`}
        fill={SCHEMATIC.hot}
        stroke={SCHEMATIC.white}
        strokeWidth={4}
      />
      <g transform={`translate(${BREAK_X - 90} ${GROUND_Y + 70})`}>
        <rect
          x={-130}
          y={-28}
          width={260}
          height={56}
          rx={28}
          fill="#07101f"
          stroke={SCHEMATIC.white}
          strokeWidth={3}
        />
        <text
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={32}
          fontWeight={700}
          fill={SCHEMATIC.white}
        >
          @cerebroen70
        </text>
      </g>
      {like > 0 ? (
        <g
          transform={`translate(${BREAK_X + 10} ${GROUND_Y - 500}) scale(${like})`}
        >
          <path
            d="M 0 66 C -118 -16 -84 -98 -30 -88 C -12 -84 0 -66 0 -52 C 0 -66 12 -84 30 -88 C 84 -98 118 -16 0 66"
            fill="#ff3b5c"
          />
        </g>
      ) : null}
    </g>
  );
};
