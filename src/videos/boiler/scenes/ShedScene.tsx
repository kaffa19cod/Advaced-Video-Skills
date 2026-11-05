import { interpolate, random } from "remotion";
import { Concrete, SCHEMATIC } from "../../../shared/schematic/Stage";
import { ramp, useSec } from "../../../shared/timing";
import { GROUND_Y, SHED } from "../layout";
import { cue } from "../timing";
import { BoilerTank, SteamPuffs } from "./art";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SKY_TOP = -340;

const rocketY = (sec: number) =>
  interpolate(
    sec,
    [cue("launch"), cue("roofHit"), cue("meters")],
    [SHED.boilerY, SHED.roofY - 30, SKY_TOP + 120],
    { ...clamp, easing: (t) => t * t },
  );

const Gauge: React.FC<{ sec: number; x: number; y: number }> = ({
  sec,
  x,
  y,
}) => {
  const value = interpolate(
    sec,
    [cue("blocks"), cue("bar") + 0.5],
    [2, 23],
    clamp,
  );
  const angle = -130 + (value / 25) * 260;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle
        r={74}
        fill={SCHEMATIC.white}
        stroke={SCHEMATIC.ink}
        strokeWidth={8}
      />
      <path
        d="M 44 -30 A 54 54 0 0 1 52 18"
        fill="none"
        stroke="#ff3b30"
        strokeWidth={11}
      />
      <line
        x1={0}
        y1={0}
        x2={0}
        y2={-54}
        transform={`rotate(${angle})`}
        stroke={SCHEMATIC.ink}
        strokeWidth={7}
        strokeLinecap="round"
      />
      <circle r={9} fill={SCHEMATIC.ink} />
      <text
        textAnchor="middle"
        y={42}
        fontSize={26}
        fontWeight={800}
        fill={SCHEMATIC.ink}
      >
        {Math.round(value)} bar
      </text>
    </g>
  );
};

// Regla de altura que acompaña al boiler hasta los 150 metros
const Ruler: React.FC<{ sec: number }> = ({ sec }) => {
  const shown = ramp(sec, cue("roofHit"), 0.5);
  if (shown <= 0) {
    return null;
  }
  const marks = [50, 100, 150];
  const heightAt = (m: number) =>
    GROUND_Y - (m / 150) * (GROUND_Y - SKY_TOP - 120);
  return (
    <g opacity={shown} stroke={SCHEMATIC.signal} fill={SCHEMATIC.signal}>
      <line
        x1={SHED.x + 240}
        y1={GROUND_Y}
        x2={SHED.x + 240}
        y2={heightAt(150) - 100}
        strokeWidth={5}
        strokeDasharray="20 13"
      />
      {marks.map((m) => (
        <g key={m}>
          <line
            x1={SHED.x + 215}
            y1={heightAt(m)}
            x2={SHED.x + 265}
            y2={heightAt(m)}
            strokeWidth={5}
          />
          <text
            x={SHED.x + 280}
            y={heightAt(m) + 16}
            fontSize={46}
            fontWeight={800}
            stroke="none"
          >
            {m} m
          </text>
        </g>
      ))}
    </g>
  );
};

const ROOF_HEIGHT = 44;
const ROOF_HALF = 215;
const ROOF_GAP = 84;

// Recreación del experimento según la narración: techo de concreto y un boiler sin escape
export const ShedScene: React.FC = () => {
  const sec = useSec();
  if (sec < cue("year") - 0.6 || sec > cue("ifCap") + 1.2) {
    return null;
  }
  const y = rocketY(sec);
  const flying = sec >= cue("launch");
  const broken = ramp(sec, cue("roofHit"), 0.08);
  const trail = ramp(sec, cue("launch"), 0.3);
  const shake = sec > cue("bar") && !flying ? Math.sin(sec * 70) * 5 : 0;
  const elapsed = Math.max(0, sec - cue("roofHit"));

  const chunks = [];
  for (let i = 0; broken > 0 && i < 18; i++) {
    const direction = (random(`pd${i}`) - 0.5) * 520;
    const size = 22 + random(`ps${i}`) * 34;
    chunks.push(
      <rect
        key={i}
        x={SHED.x - size / 2 + direction * elapsed * 0.6}
        y={
          SHED.roofY -
          ROOF_HEIGHT / 2 -
          elapsed * 360 +
          elapsed * elapsed * 120 +
          random(`py${i}`) * 26
        }
        width={size}
        height={size * 0.72}
        transform={`rotate(${elapsed * 240 * (random(`pr${i}`) - 0.5)} ${SHED.x + direction * elapsed * 0.6} ${SHED.roofY - elapsed * 360})`}
        fill={SCHEMATIC.concrete}
      />,
    );
  }

  return (
    <g>
      <rect
        x={SHED.x - 170}
        y={SHED.roofY}
        width={340}
        height={GROUND_Y - SHED.roofY}
        fill="#0d0f18"
      />
      <Concrete
        x={SHED.x - 170}
        y={SHED.roofY}
        width={18}
        height={GROUND_Y - SHED.roofY}
      />
      <Concrete
        x={SHED.x + 152}
        y={SHED.roofY}
        width={18}
        height={GROUND_Y - SHED.roofY}
      />
      {broken < 1 ? (
        <Concrete
          x={SHED.x - ROOF_HALF}
          y={SHED.roofY - ROOF_HEIGHT}
          width={ROOF_HALF * 2}
          height={ROOF_HEIGHT}
        />
      ) : (
        <>
          <Concrete
            x={SHED.x - ROOF_HALF}
            y={SHED.roofY - ROOF_HEIGHT}
            width={ROOF_HALF - ROOF_GAP}
            height={ROOF_HEIGHT}
          />
          <Concrete
            x={SHED.x + ROOF_GAP}
            y={SHED.roofY - ROOF_HEIGHT}
            width={ROOF_HALF - ROOF_GAP}
            height={ROOF_HEIGHT}
          />
        </>
      )}
      {chunks}
      <Ruler sec={sec} />
      {flying ? (
        <rect
          x={SHED.x - 40}
          y={y + 60}
          width={80}
          height={Math.max(0, SHED.boilerY + 110 - y)}
          fill="#d9dee8"
          opacity={trail * 0.35}
        />
      ) : null}
      {flying ? (
        <SteamPuffs
          x={SHED.x}
          y={Math.min(GROUND_Y - 20, y + 190)}
          sec={sec}
          opacity={trail}
          spread={110}
          rise={-60}
        />
      ) : null}
      <BoilerTank
        x={SHED.x + shake}
        y={y}
        sec={sec}
        heat={1}
        boil={1}
        burner={!flying}
        height={230}
      />
      {!flying ? (
        <Gauge sec={sec} x={SHED.x + 290} y={SHED.roofY + 90} />
      ) : null}
    </g>
  );
};
