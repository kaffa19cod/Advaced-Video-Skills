import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";

type SceneProps = { sec: number };
type RadioProps = {
  led: string;
  charge: number;
  crankAngle: number;
};

const CENTER_Y = 1150;

const RadioArt: React.FC<RadioProps> = ({ led, charge, crankAngle }) => (
  <g transform={`translate(520 ${CENTER_Y})`}>
    <defs>
      <linearGradient id="radioBody" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4b5a6e" />
        <stop offset="100%" stopColor="#1b2534" />
      </linearGradient>
    </defs>
    <line
      x1={230}
      y1={-210}
      x2={320}
      y2={-560}
      stroke="#c3ccd5"
      strokeWidth={12}
      strokeLinecap="round"
    />
    <rect
      x={-370}
      y={-220}
      width={740}
      height={440}
      rx={46}
      fill="url(#radioBody)"
    />
    <circle cx={150} cy={18} r={150} fill="#10171f" />
    {[132, 104, 76, 48, 20].map((r) => (
      <circle
        key={r}
        cx={150}
        cy={18}
        r={r}
        fill="none"
        stroke="#2f3a48"
        strokeWidth={6}
      />
    ))}
    <rect x={-320} y={-170} width={270} height={92} rx={12} fill="#07111a" />
    <rect
      x={-306}
      y={-154}
      width={Math.max(6, 242 * charge)}
      height={60}
      rx={8}
      fill="#2ee6a6"
    />
    <circle cx={-296} cy={-30} r={22} fill={led} />
    {[0, 1, 2].map((i) => (
      <rect
        key={i}
        x={-300}
        y={32 + i * 52}
        width={240}
        height={26}
        rx={13}
        fill="#2c3848"
      />
    ))}
    <g transform={`translate(388 0) rotate(${crankAngle})`}>
      <circle r={38} fill="#8d99a6" />
      <rect x={-13} y={-142} width={26} height={150} rx={12} fill="#ffb020" />
      <circle cy={-150} r={30} fill="#ffcd5c" />
    </g>
  </g>
);

export const RadioScene: React.FC<SceneProps> = ({ sec }) => {
  const dead = ramp(sec, cue("dead"), 0.25);

  return (
    <g>
      <Backdrop sec={sec} glow="#2b2f55" />
      <RadioArt led="#ff3b30" charge={0.5 * (1 - dead)} crankAngle={0} />
      <DataPill
        text="radiodinamo"
        x={540}
        y={1460}
        sec={sec}
        at={cue("radio")}
        size={50}
      />
      <DataPill
        text="batería: 0 %"
        x={540}
        y={1570}
        sec={sec}
        at={cue("dead")}
        color="#ff6a50"
      />
    </g>
  );
};

export const CrankScene: React.FC<SceneProps> = ({ sec }) => {
  const speed = ramp(sec, cue("crank"), 0.4);
  const angle = Math.max(0, sec - cue("crank")) * 720 * speed;
  const charge = ramp(sec, cue("force"), 1.1) * 0.8;
  const bolts = [];
  for (let i = 0; i < 6; i++) {
    const t = (sec * 1.5 + i / 6) % 1;
    bolts.push(
      <circle
        key={i}
        cx={908 - t * 1000 * 0.7}
        cy={CENTER_Y - 40 - Math.sin(t * Math.PI) * 170}
        r={14}
        fill="#ffd166"
        opacity={speed * (1 - t * 0.4)}
      />,
    );
  }

  return (
    <g>
      <Backdrop sec={sec} glow="#6a4415" glowOpacity={0.3 + speed * 0.35} />
      <RadioArt
        led={charge > 0.05 ? "#2ee6a6" : "#ff3b30"}
        charge={charge}
        crankAngle={angle}
      />
      {bolts}
      <DataPill
        text="energía mecánica → eléctrica"
        x={540}
        y={1570}
        sec={sec}
        at={cue("force")}
        size={40}
      />
    </g>
  );
};

export const OutputsScene: React.FC<SceneProps> = ({ sec }) => {
  const light = ramp(sec, cue("light"), 0.25);
  const waves = ramp(sec, cue("news"), 0.3);

  return (
    <g>
      <defs>
        <linearGradient id="beam" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#fff2a8" stopOpacity={0.85} />
          <stop offset="100%" stopColor="#fff2a8" stopOpacity={0} />
        </linearGradient>
      </defs>
      <Backdrop sec={sec} glow="#37446e" />
      {light > 0 ? (
        <polygon
          points={`170,${CENTER_Y - 90} 0,${CENTER_Y - 330} 0,${CENTER_Y + 170}`}
          fill="url(#beam)"
          opacity={light}
        />
      ) : null}
      {[0, 1, 2, 3].map((i) => {
        const t = (sec * 0.9 + i / 4) % 1;
        return (
          <circle
            key={i}
            cx={840}
            cy={CENTER_Y - 560}
            r={30 + t * 190}
            fill="none"
            stroke="#7fd8ff"
            strokeWidth={8}
            opacity={waves * (1 - t)}
          />
        );
      })}
      <RadioArt
        led="#2ee6a6"
        charge={0.8 + ramp(sec, cue("battery"), 0.6) * 0.2}
        crankAngle={sec * 240}
      />
      <DataPill
        text="luz"
        x={190}
        y={1480}
        sec={sec}
        at={cue("light")}
        color="#fff2a8"
      />
      <DataPill
        text="batería"
        x={540}
        y={1480}
        sec={sec}
        at={cue("battery")}
        color="#2ee6a6"
      />
      <DataPill
        text="noticias"
        x={880}
        y={1480}
        sec={sec}
        at={cue("news")}
        color="#7fd8ff"
      />
    </g>
  );
};
