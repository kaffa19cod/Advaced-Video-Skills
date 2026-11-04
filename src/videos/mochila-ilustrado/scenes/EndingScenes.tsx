import { random } from "remotion";
import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";
import { Backpack, CrossMark, Popped, pop } from "./art";

type SceneProps = { sec: number };

const Bill: React.FC<{ value: string }> = ({ value }) => (
  <g>
    <rect
      x={-250}
      y={-104}
      width={500}
      height={208}
      rx={14}
      fill="#3f9a5b"
      stroke="#a9e7bb"
      strokeWidth={4}
    />
    <circle r={68} fill="#2b7344" />
    <text
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={72}
      fontWeight={700}
      fill="#d7f7df"
    >
      {value}
    </text>
  </g>
);

const Card: React.FC = () => (
  <g>
    <rect x={-210} y={-132} width={420} height={264} rx={24} fill="#3461c9" />
    <rect x={-210} y={-82} width={420} height={50} fill="#0d1a3a" />
    <rect x={-170} y={20} width={84} height={62} rx={8} fill="#e8c04c" />
  </g>
);

export const CashScene: React.FC<SceneProps> = ({ sec }) => {
  const failed = pop(sec, cue("noWork"));

  return (
    <g>
      <Backdrop sec={sec} glow="#1d5b3a" glowOpacity={0.6} />
      {[0, 1, 2, 3].map((i) => (
        <Popped
          key={i}
          p={pop(sec, cue("bills") + i * 0.14)}
          x={540 + (i - 1.5) * 14}
          y={880 - i * 30}
        >
          <g transform={`rotate(${(i - 1.5) * 3})`}>
            <Bill value="$20" />
          </g>
        </Popped>
      ))}
      <Popped p={pop(sec, cue("cards") - 0.1)} x={540} y={1320}>
        <g opacity={1 - failed * 0.45}>
          <Card />
        </g>
        <CrossMark x={0} y={0} size={320} p={failed} />
      </Popped>
      <DataPill
        text="billetes pequeños"
        x={540}
        y={1080}
        sec={sec}
        at={cue("bills")}
        color="#a9e7bb"
      />
      <DataPill
        text="sin red, no hay pago"
        x={540}
        y={1580}
        sec={sec}
        at={cue("noWork")}
        color="#ff8a70"
      />
    </g>
  );
};

const Struck: React.FC<{
  text: string;
  y: number;
  sec: number;
  at: number;
}> = ({ text, y, sec, at }) => {
  const p = pop(sec, at);
  const strike = ramp(sec, at + 0.35, 0.3);
  const half = text.length * 21;
  return p <= 0 ? null : (
    <g opacity={p} transform={`translate(540 ${y})`}>
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={70}
        fontWeight={700}
        fill="#dfe9f5"
      >
        {text}
      </text>
      <line
        x1={-half}
        y1={0}
        x2={-half + half * 2 * strike}
        y2={0}
        stroke="#ff3b30"
        strokeWidth={10}
        strokeLinecap="round"
      />
    </g>
  );
};

export const NoParanoiaScene: React.FC<SceneProps> = ({ sec }) => (
  <g>
    <Backdrop sec={sec} glow="#26406f" />
    <Backpack x={540} y={1340} scale={0.95} />
    <Struck text="paranoia" y={690} sec={sec} at={cue("paranoia")} />
    <Struck text="fin del mundo" y={810} sec={sec} at={cue("worldEnd")} />
  </g>
);

export const DoorScene: React.FC<SceneProps> = ({ sec }) => {
  const shown = pop(sec, cue("door") - 1, 0.45);

  return (
    <g>
      <defs>
        <linearGradient id="door" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7a4f2c" />
          <stop offset="100%" stopColor="#4e301a" />
        </linearGradient>
      </defs>
      <Backdrop sec={sec} glow="#6d451e" glowOpacity={0.55} />
      <rect y={1660} width={1080} height={260} fill="#0d1421" />
      <rect x={220} y={530} width={560} height={1130} fill="#2a3341" />
      <rect x={252} y={562} width={496} height={1098} fill="url(#door)" />
      {[0, 1].map((row) => (
        <rect
          key={row}
          x={300}
          y={620 + row * 500}
          width={400}
          height={440}
          rx={10}
          fill="#3f2715"
          opacity={0.6}
        />
      ))}
      <circle cx={700} cy={1130} r={24} fill="#e8c04c" />
      <Popped p={shown} x={750} y={1470}>
        <Backpack x={0} y={0} scale={0.68} />
      </Popped>
      <DataPill
        text="lista junto a la puerta"
        x={540}
        y={1780}
        sec={sec}
        at={cue("door")}
        size={46}
      />
    </g>
  );
};

// De partículas en desorden a un círculo en calma
export const PanicScene: React.FC<SceneProps> = ({ sec }) => {
  const calm = ramp(sec, cue("panic") + 0.75, 0.75);
  const dots = [];
  for (let i = 0; i < 72; i++) {
    const angle = (i / 72) * Math.PI * 2;
    const wildX =
      540 + (random(`cx${i}`) - 0.5) * 900 + Math.sin(sec * 11 + i) * 55;
    const wildY =
      1150 + (random(`cy${i}`) - 0.5) * 900 + Math.cos(sec * 13 + i) * 55;
    dots.push(
      <circle
        key={i}
        cx={wildX + (540 + Math.cos(angle) * 360 - wildX) * calm}
        cy={wildY + (1150 + Math.sin(angle) * 360 - wildY) * calm}
        r={15}
        fill={calm > 0.5 ? "#ffd166" : "#ff4d3d"}
      />,
    );
  }

  return (
    <g>
      <Backdrop
        sec={sec}
        glow={calm > 0.5 ? "#26406f" : "#7b1d15"}
        glowOpacity={0.65}
      />
      {dots}
      <Backpack x={540} y={1160} scale={0.6} dim={1 - calm} />
    </g>
  );
};

export const FinalScene: React.FC<SceneProps> = ({ sec }) => {
  const title = pop(sec, cue("hours72") - 0.3, 0.45);
  const circumference = 2 * Math.PI * 300;
  const arc = ramp(sec, cue("nextHours"), 1.5);

  return (
    <g>
      <defs>
        <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff2a8" />
          <stop offset="100%" stopColor="#ffb020" />
        </linearGradient>
      </defs>
      <Backdrop sec={sec} glow="#b6470f" glowOpacity={0.4} />
      <circle
        cx={540}
        cy={1370}
        r={300}
        fill="none"
        stroke="#1a2a45"
        strokeWidth={14}
      />
      <circle
        cx={540}
        cy={1370}
        r={300}
        fill="none"
        stroke="#ffd166"
        strokeWidth={14}
        strokeLinecap="round"
        strokeDasharray={`${circumference * arc} ${circumference}`}
        transform="rotate(-90 540 1370)"
      />
      <Backpack x={540} y={1385} scale={0.72} />
      <Popped p={title} x={540} y={650}>
        <text
          textAnchor="middle"
          y={-30}
          fontSize={100}
          fontWeight={700}
          fill="url(#gold)"
        >
          KIT DE
        </text>
        <text
          textAnchor="middle"
          y={100}
          fontSize={138}
          fontWeight={700}
          fill="url(#gold)"
        >
          72 HORAS
        </text>
      </Popped>
      <DataPill
        text="bajo control"
        x={540}
        y={910}
        sec={sec}
        at={cue("control") - 0.2}
        size={46}
      />
    </g>
  );
};
