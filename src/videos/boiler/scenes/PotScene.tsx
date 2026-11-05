import { interpolateColors, random } from "remotion";
import { WaterBody, SCHEMATIC } from "../../../shared/schematic/Stage";
import { ramp, useSec, windowed } from "../../../shared/timing";
import { GROUND_Y, POT } from "../layout";
import { cue } from "../timing";
import { Arrow } from "./art";

const WIDTH = 340;
const HEIGHT = 240;
const WALL = 12;
const MARBLES = 58;

const triangle = (t: number) => 1 - Math.abs((((t % 2) + 2) % 2) - 1);

// Canicas de agua: cuanto más calor, más rápido rebotan y más se aprietan contra el metal
const Marbles: React.FC<{ sec: number; surfaceY: number }> = ({
  sec,
  surfaceY,
}) => {
  const shown = ramp(sec, cue("heatUp"), 0.5);
  if (shown <= 0) {
    return null;
  }
  const speed =
    sec +
    Math.max(0, sec - cue("heatUp")) * 0.7 +
    Math.max(0, sec - cue("space")) * 1.1;
  const left = -WIDTH / 2 + WALL + 12;
  const right = WIDTH / 2 - WALL - 12;
  const bottom = HEIGHT / 2 - WALL - 12;
  const dots = [];
  for (let i = 0; i < MARBLES; i++) {
    const x =
      left +
      triangle(
        random(`mx${i}`) * 2 + speed * (0.28 + random(`ms${i}`) * 0.42),
      ) *
        (right - left);
    const y =
      surfaceY +
      triangle(
        random(`my${i}`) * 2 + speed * (0.33 + random(`mt${i}`) * 0.36),
      ) *
        (bottom - surfaceY);
    dots.push(
      <circle
        key={i}
        cx={x}
        cy={y}
        r={10.5}
        fill="url(#marble)"
        stroke="#0b1a6b"
        strokeWidth={1}
      />,
    );
  }
  return <g opacity={shown}>{dots}</g>;
};

const PushArrows: React.FC<{ sec: number; swell: number }> = ({
  sec,
  swell,
}) => {
  const shown = windowed(sec, cue("push"), cue("connect"), 0.25);
  if (shown <= 0) {
    return null;
  }
  const pulse = (Math.sin(sec * 8) + 1) * 4;
  const reach = WIDTH / 2 + swell * 30;
  return (
    <g opacity={shown}>
      {[-44, 38].map((y) => (
        <g key={y}>
          <Arrow
            x1={reach - 70 + pulse}
            y1={y}
            x2={reach - 16 + pulse}
            y2={y}
            color={SCHEMATIC.white}
            width={4}
          />
          <Arrow
            x1={-reach + 70 - pulse}
            y1={y}
            x2={-reach + 16 - pulse}
            y2={y}
            color={SCHEMATIC.white}
            width={4}
          />
        </g>
      ))}
      {[-80, 80].map((x) => (
        <Arrow
          key={x}
          x1={x}
          y1={-HEIGHT / 2 + 54}
          x2={x}
          y2={-HEIGHT / 2 + 14}
          color={SCHEMATIC.white}
          width={4}
        />
      ))}
    </g>
  );
};

export const PotScene: React.FC = () => {
  const sec = useSec();
  if (sec > cue("connect") + 1.4) {
    return null;
  }
  const inflate = ramp(sec, cue("but") + 0.2, 1.7, (t) => t * t);
  const relax = ramp(sec, cue("heatUp"), 0.6) * 0.85;
  const swell = inflate * (1 - relax);
  const shake = inflate * (1 - relax) * (sec > cue("bomb") - 0.5 ? 1 : 0.2);
  const shakeX = Math.sin(sec * 67) * 7 * shake;
  const shakeY = Math.cos(sec * 79) * 5 * shake;
  const metal = interpolateColors(swell, [0, 1], [SCHEMATIC.white, "#ff3b1f"]);
  const weld = ramp(sec, cue("weld"), 1.2);
  const surfaceY = -HEIGHT / 2 + 54;

  return (
    <g>
      <defs>
        <radialGradient id="marble" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#a8b6ff" />
          <stop offset="45%" stopColor="#3f58ff" />
          <stop offset="100%" stopColor="#182aa8" />
        </radialGradient>
      </defs>
      {/* Fogata */}
      <g transform={`translate(${POT.x} ${GROUND_Y})`}>
        {[-92, -46, 0, 46, 92].map((x, i) => {
          const flick = 0.75 + Math.sin(sec * 17 + i * 1.9) * 0.25;
          return (
            <g key={x}>
              <path
                d={`M ${x - 34} 0 Q ${x - 26} ${-46 * flick} ${x} ${-(92 + (i % 2) * 22) * flick} Q ${x + 26} ${-46 * flick} ${x + 34} 0 Z`}
                fill="#ff6a1f"
              />
              <path
                d={`M ${x - 17} 0 Q ${x - 10} ${-26 * flick} ${x} ${-(52 + (i % 2) * 12) * flick} Q ${x + 10} ${-26 * flick} ${x + 17} 0 Z`}
                fill="#ffd166"
              />
            </g>
          );
        })}
        <rect x={-150} y={-10} width={300} height={16} rx={8} fill="#4a3424" />
      </g>
      {/* Olla en corte */}
      <g
        transform={`translate(${POT.x + shakeX} ${POT.y + shakeY}) scale(${1 + swell * 0.22} ${1 + swell * 0.28})`}
      >
        {swell > 0.3 ? (
          <rect
            x={-WIDTH / 2 - 26}
            y={-HEIGHT / 2 - 40}
            width={WIDTH + 52}
            height={HEIGHT + 66}
            rx={70}
            fill="#ff3b1f"
            opacity={(swell - 0.3) * 0.5}
          />
        ) : null}
        <rect
          x={-WIDTH / 2}
          y={-HEIGHT / 2}
          width={WIDTH}
          height={HEIGHT}
          rx={36 + swell * 60}
          fill={SCHEMATIC.ink}
        />
        <WaterBody
          x={-WIDTH / 2 + WALL}
          width={WIDTH - WALL * 2}
          surfaceY={surfaceY}
          bottomY={HEIGHT / 2 - WALL}
          sec={sec}
          wave={3}
          color={interpolateColors(swell, [0, 1], [SCHEMATIC.water, "#c23a1f"])}
          shade={interpolateColors(
            swell,
            [0, 1],
            [SCHEMATIC.waterDark, "#9c2c17"],
          )}
        />
        <Marbles sec={sec} surfaceY={surfaceY} />
        <rect
          x={-WIDTH / 2}
          y={-HEIGHT / 2}
          width={WIDTH}
          height={HEIGHT}
          rx={36 + swell * 60}
          fill="none"
          stroke={metal}
          strokeWidth={WALL}
        />
        {/* Tapa soldada */}
        <rect
          x={-WIDTH / 2 - 16}
          y={-HEIGHT / 2 - 24}
          width={WIDTH + 32}
          height={24}
          rx={8}
          fill={metal}
        />
        <rect
          x={-14}
          y={-HEIGHT / 2 - 48}
          width={28}
          height={26}
          rx={6}
          fill={metal}
        />
        <rect
          x={-WIDTH / 2 - 16}
          y={-HEIGHT / 2 - 3}
          width={(WIDTH + 32) * weld}
          height={7}
          fill="#ffb020"
        />
        {weld > 0 && weld < 1
          ? [0, 1, 2, 3, 4, 5].map((i) => (
              <circle
                key={i}
                cx={
                  -WIDTH / 2 -
                  16 +
                  (WIDTH + 32) * weld +
                  Math.sin(sec * 40 + i * 2) * 26
                }
                cy={-HEIGHT / 2 - 6 + Math.cos(sec * 33 + i) * 22}
                r={3.5}
                fill="#fff2a8"
              />
            ))
          : null}
        <PushArrows sec={sec} swell={swell} />
      </g>
    </g>
  );
};
