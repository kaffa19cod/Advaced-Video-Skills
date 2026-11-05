import { interpolate } from "remotion";
import { Pipe } from "../../../shared/schematic/Pipe";
import { SCHEMATIC, WaterBody } from "../../../shared/schematic/Stage";
import { ramp, useSec, windowed } from "../../../shared/timing";
import { GROUND_Y, U } from "../layout";
import { cue } from "../timing";
import { Arrow } from "./art";

const TANK_LEFT = U.x - 200;
const TANK_RIGHT = U.x + 100;
const TUBE_W = 62;
const CUT_Y = 1580;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Nivel común: se iguala, baja hasta el corte, se recupera y se queda quieto
const waterLevels = (sec: number) => {
  const settle = ramp(sec, cue("level"), 2.2);
  const tank = 1190 + settle * 120;
  const tube = 1720 - settle * 410;
  const common = interpolate(
    sec,
    [cue("spill"), cue("street"), cue("raise"), cue("top")],
    [1310, CUT_Y, CUT_Y, 1250],
    clamp,
  );
  if (sec < cue("spill")) {
    return { tank, tube };
  }
  return { tank: common, tube: common };
};

const tubeTop = (sec: number) =>
  interpolate(
    sec,
    [
      cue("chaparro"),
      cue("chaparro") + 0.5,
      cue("raise") - 0.1,
      cue("raise") + 0.9,
    ],
    [U.top - 80, CUT_Y, CUT_Y, 980],
    clamp,
  );

const Scissors: React.FC<{ sec: number }> = ({ sec }) => {
  const shown = windowed(
    sec,
    cue("chaparro") - 0.6,
    cue("chaparro") + 0.7,
    0.2,
  );
  if (shown <= 0) {
    return null;
  }
  const open = 1 - ramp(sec, cue("chaparro") - 0.15, 0.3);
  return (
    <g
      transform={`translate(${U.tubeX + 150} ${CUT_Y}) scale(${shown})`}
      stroke={SCHEMATIC.white}
      strokeWidth={10}
      strokeLinecap="round"
      fill="none"
    >
      <g transform={`rotate(${open * 18})`}>
        <line x1={-150} y1={0} x2={40} y2={0} />
        <circle cx={78} cy={0} r={30} />
      </g>
      <g transform={`rotate(${-open * 18})`}>
        <line x1={-150} y1={0} x2={40} y2={0} />
        <circle cx={78} cy={0} r={30} />
      </g>
    </g>
  );
};

// Dos tubos conectados por abajo: el principio de los vasos comunicantes
export const UTubeScene: React.FC = () => {
  const sec = useSec();
  if (sec < cue("nowBack") - 0.3 || sec > cue("mortal") + 0.5) {
    return null;
  }
  const { tank, tube } = waterLevels(sec);
  const top = tubeTop(sec);
  // La manguera se inclina; el agua sigue horizontal porque ambos niveles siguen iguales
  const tilt =
    Math.sin(ramp(sec, cue("tilt"), 1.7) * Math.PI) *
    11 *
    (1 - ramp(sec, cue("chaparro") - 0.4, 0.3));
  const spillOn = windowed(sec, cue("spill") - 0.3, cue("raise"), 0.2);
  const bubble = ramp(sec, cue("free") + 0.4, 2.7);
  const bottom = U.bottom;

  const jets = [];
  for (let i = 0; spillOn > 0 && i < 26; i++) {
    const t = (sec * 1.3 + i / 26) % 1;
    jets.push(
      <circle
        key={i}
        cx={U.tubeX + TUBE_W / 2 + t * 110 + (i % 3) * 7}
        cy={CUT_Y + t * t * (GROUND_Y - CUT_Y)}
        r={6.5}
        fill={SCHEMATIC.water}
        opacity={spillOn}
      />,
    );
  }

  return (
    <g>
      <g transform={`rotate(${tilt} ${U.x + 60} ${bottom})`}>
        {/* Conexión inferior */}
        <Pipe
          points={[
            [TANK_RIGHT - 14, bottom - 30],
            [U.tubeX, bottom - 30],
          ]}
          sec={sec}
          width={36}
          flow={
            ramp(sec, cue("level"), 0.3) * (1 - ramp(sec, cue("equal"), 1)) * 60
          }
        />
        {/* Tinaco */}
        <rect
          x={TANK_LEFT}
          y={U.top}
          width={TANK_RIGHT - TANK_LEFT}
          height={bottom - U.top}
          rx={22}
          fill={SCHEMATIC.ink}
          opacity={0.7}
        />
        <WaterBody
          x={TANK_LEFT + 6}
          width={TANK_RIGHT - TANK_LEFT - 12}
          surfaceY={tank}
          bottomY={bottom - 6}
          sec={sec}
        />
        <rect
          x={TANK_LEFT}
          y={U.top}
          width={TANK_RIGHT - TANK_LEFT}
          height={bottom - U.top}
          rx={22}
          fill="none"
          stroke={SCHEMATIC.white}
          strokeWidth={7}
        />
        {/* Tubo delgado */}
        <rect
          x={U.tubeX - TUBE_W / 2}
          y={top}
          width={TUBE_W}
          height={bottom - top}
          fill={SCHEMATIC.ink}
          opacity={0.7}
        />
        <WaterBody
          x={U.tubeX - TUBE_W / 2 + 5}
          width={TUBE_W - 10}
          surfaceY={tube}
          bottomY={bottom - 4}
          sec={sec}
          wave={2}
        />
        <path
          d={`M ${U.tubeX - TUBE_W / 2} ${top} L ${U.tubeX - TUBE_W / 2} ${bottom} L ${U.tubeX + TUBE_W / 2} ${bottom} L ${U.tubeX + TUBE_W / 2} ${top}`}
          fill="none"
          stroke={SCHEMATIC.white}
          strokeWidth={7}
        />
      </g>
      {/* Línea de altura, siempre horizontal */}
      {sec >= cue("equal") ? (
        <line
          x1={TANK_LEFT - 50}
          y1={tube}
          x2={U.tubeX + 90}
          y2={tube}
          stroke={SCHEMATIC.signal}
          strokeWidth={5}
          strokeDasharray="20 13"
          opacity={ramp(sec, cue("equal"), 0.3)}
        />
      ) : null}
      {jets}
      {spillOn > 0 ? (
        <Arrow
          x1={U.tubeX + 260}
          y1={1800}
          x2={U.tubeX + 400}
          y2={1960}
          color="#6f83ff"
          width={7}
          opacity={spillOn}
        />
      ) : null}
      <Scissors sec={sec} />
      {/* El vapor sube libre mientras el agua se queda quieta */}
      {bubble > 0 && bubble < 1 ? (
        <circle
          cx={U.tubeX}
          cy={bottom - 40 - bubble * (bottom - 980)}
          r={23}
          fill="#f4f6fa"
          stroke="#c7cfdd"
          strokeWidth={3}
        />
      ) : null}
      {sec > cue("vapor") - 0.4 ? (
        <g opacity={1 - ramp(sec, cue("mortal"), 0.4)}>
          {[0, 1, 2, 3, 4].map((i) => {
            const t = (sec * 0.6 + i / 5) % 1;
            return (
              <circle
                key={i}
                cx={U.tubeX + Math.sin(i * 2.1 + t * 2) * 34 * t}
                cy={965 - t * 210}
                r={14 + t * 36}
                fill={SCHEMATIC.steam}
                opacity={(1 - t) * 0.75}
              />
            );
          })}
        </g>
      ) : null}
    </g>
  );
};
