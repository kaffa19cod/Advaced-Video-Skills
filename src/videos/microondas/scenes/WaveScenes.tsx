import { interpolateColors, random } from "remotion";
import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";
import {
  BurritoSection,
  clamped,
  FROZEN,
  HOT,
  Magnetron,
  Molecule,
  pop,
  Popped,
  Steam,
  WAVE,
  WaveLine,
} from "./art";

type SceneProps = { sec: number };

// Interior metálico del aparato visto en perspectiva
const Chamber: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="wallSide" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#5d6a7d" />
        <stop offset="100%" stopColor="#a9b6c8" />
      </linearGradient>
      <linearGradient id="wallBack" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#c9d3e0" />
        <stop offset="100%" stopColor="#8794a8" />
      </linearGradient>
    </defs>
    <polygon points="60,560 300,760 300,1360 60,1640" fill="url(#wallSide)" />
    <polygon points="1020,560 780,760 780,1360 1020,1640" fill="url(#wallSide)" transform="translate(1080 0) scale(-1 1)" />
    <polygon points="60,560 1020,560 780,760 300,760" fill="#7c889b" />
    <polygon points="60,1640 1020,1640 780,1360 300,1360" fill="#4d586a" />
    <rect x={300} y={760} width={480} height={600} fill="url(#wallBack)" />
    <ellipse cx={540} cy={1500} rx={300} ry={56} fill="#2c3442" />
    <ellipse cx={540} cy={1490} rx={280} ry={46} fill="#e9eef5" opacity={0.85} />
  </g>
);

export const ChamberScene: React.FC<SceneProps> = ({ sec }) => {
  const gun = pop(sec, cue("canon"), 0.45);
  const glow = ramp(sec, cue("magnetron"), 0.4);

  return (
    <g>
      <Backdrop sec={sec} glow="#2a4a7a" glowOpacity={0.4} stars={20} />
      <Chamber />
      <Popped p={gun} x={250} y={1020}>
        <Magnetron x={0} y={0} scale={0.85} charge={glow * (0.6 + 0.4 * Math.sin(sec * 8))} />
      </Popped>
      <DataPill text="magnetrón" x={540} y={1690} sec={sec} at={cue("magnetron")} color={WAVE} size={50} />
    </g>
  );
};

const ROWS = [880, 1000, 1120];

export const FireScene: React.FC<SceneProps> = ({ sec }) => {
  const reveal = ramp(sec, cue("dispara"), 1.2);
  const count = clamped(sec, [cue("dosMil"), cue("segundo")], [0, 2450]);
  const shown = Math.round(count);
  const label = `${shown >= 1000 ? `${Math.floor(shown / 1000)}.` : ""}${
    shown >= 1000 ? `00${shown % 1000}`.slice(-3) : shown
  }`;
  const numberIn = ramp(sec, cue("dosMil") - 0.1, 0.3);

  return (
    <g>
      <Backdrop sec={sec} glow="#0f5f7a" glowOpacity={0.55} />
      <Magnetron x={150} y={1000} scale={0.7} charge={0.7 + 0.3 * Math.sin(sec * 10)} />
      {ROWS.map((y, i) => (
        <WaveLine
          key={y}
          x={330}
          y={y}
          length={720}
          sec={sec + i * 0.3}
          reveal={reveal}
          amp={30}
          wavelength={90}
          width={7}
        />
      ))}
      <g opacity={numberIn}>
        <text x={540} y={1420} textAnchor="middle" fontSize={130} fontWeight={700} fill="#ffffff">
          {label}
        </text>
        <text x={540} y={1510} textAnchor="middle" fontSize={56} fontWeight={700} fill={WAVE}>
          millones de veces
        </text>
        <text x={540} y={1580} textAnchor="middle" fontSize={56} fontWeight={700} fill={WAVE}>
          por segundo
        </text>
      </g>
    </g>
  );
};

type FieldMode = "calm" | "spin" | "crash" | "heat";

const GRID: [number, number][] = [];
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 3; c++) {
    GRID.push([250 + c * 290 + (r % 2) * 70 - 35, 760 + r * 260]);
  }
}

const MoleculeField: React.FC<{ sec: number; mode: FieldMode; start: number }> = ({
  sec,
  mode,
  start,
}) => {
  const heat = mode === "heat" ? ramp(sec, start + 0.3, 1.4) : 0;
  const sparks: React.ReactNode[] = [];
  const molecules = GRID.map(([gx, gy], i) => {
    const appear = mode === "calm" ? pop(sec, start + i * 0.08, 0.35) : 1;
    let angle = Math.sin(sec * 1.5 + i) * 15;
    let x = gx;
    let y = gy;
    if (mode === "spin") {
      angle = Math.sin(sec * 13 + i * 1.3) * 85;
    }
    if (mode === "crash" || mode === "heat") {
      angle = Math.sin(sec * 15 + i * 1.3) * 90;
      x += Math.sin(sec * 9 + random(`jx${i}`) * 6) * 40;
      y += Math.cos(sec * 8 + random(`jy${i}`) * 6) * 32;
    }
    if (mode === "crash" && i % 3 !== 2) {
      const bump = Math.max(0, Math.sin(sec * 9 + i * 2));
      if (bump > 0.92) {
        sparks.push(
          <g key={`s${i}`} transform={`translate(${gx + 145} ${gy - 10})`}>
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <line
                key={k}
                x1={0}
                y1={0}
                x2={Math.cos((k / 6) * Math.PI * 2) * 40}
                y2={Math.sin((k / 6) * Math.PI * 2) * 40}
                stroke="#ffd166"
                strokeWidth={8}
                strokeLinecap="round"
              />
            ))}
          </g>,
        );
      }
    }
    return appear <= 0 ? null : (
      <Molecule
        key={i}
        x={x}
        y={y}
        angle={angle}
        scale={0.95 * appear}
        heat={heat}
        dizzy={mode === "crash" && sec > cue("concierto") ? 1 : 0}
      />
    );
  });

  return (
    <g>
      {molecules}
      {sparks}
    </g>
  );
};

export const WaterScene: React.FC<SceneProps> = ({ sec }) => (
  <g>
    <Backdrop sec={sec} glow="#1c4f9f" glowOpacity={0.6} />
    <MoleculeField sec={sec} mode="calm" start={cue("agua")} />
    <DataPill text="moléculas de agua" x={540} y={1720} sec={sec} at={cue("agua") + 0.4} color={WAVE} />
  </g>
);

export const SpinScene: React.FC<SceneProps> = ({ sec }) => (
  <g>
    <Backdrop sec={sec} glow="#1c4f9f" glowOpacity={0.6} />
    {[700, 1180, 1660].map((y, i) => (
      <WaveLine key={y} x={0} y={y} length={1080} sec={sec + i} amp={26} width={5} />
    ))}
    <MoleculeField sec={sec} mode="spin" start={cue("girar")} />
  </g>
);

export const CrashScene: React.FC<SceneProps> = ({ sec }) => (
  <g>
    <Backdrop sec={sec} glow="#5a2a9f" glowOpacity={0.6} />
    <MoleculeField sec={sec} mode="crash" start={cue("chocando")} />
  </g>
);

export const FrictionScene: React.FC<SceneProps> = ({ sec }) => {
  const heat = ramp(sec, cue("friccion") + 0.3, 1.4);
  return (
    <g>
      <Backdrop sec={sec} glow={interpolateColors(heat, [0, 1], ["#5a2a9f", "#b6470f"])} glowOpacity={0.6} />
      <MoleculeField sec={sec} mode="heat" start={cue("friccion")} />
      <Steam x={540} y={1700} sec={sec} spread={900} rise={1100} amount={heat} color="#ffb27a" />
      <DataPill text="fricción = calor" x={540} y={1720} sec={sec} at={cue("calor")} color={HOT} size={50} />
    </g>
  );
};

// Las ondas entran a un bloque de comida y se apagan dentro
export const FadeScene: React.FC<SceneProps> = ({ sec }) => {
  const reveal = ramp(sec, cue("pierden"), 1.4);
  const blockX = 560;

  return (
    <g>
      <Backdrop sec={sec} glow="#0f5f7a" glowOpacity={0.45} />
      <defs>
        <linearGradient id="foodBlock" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ff8a3d" />
          <stop offset="22%" stopColor="#d7a465" />
          <stop offset="100%" stopColor="#8a7a68" />
        </linearGradient>
      </defs>
      <rect x={blockX} y={720} width={520} height={760} rx={30} fill="url(#foodBlock)" />
      {[820, 960, 1100, 1240, 1380].map((y, i) => (
        <WaveLine
          key={y}
          x={40}
          y={y}
          length={980}
          sec={sec + i * 0.4}
          reveal={reveal}
          fadeAt={blockX - 40}
          fadeLength={200}
          amp={30}
          width={7}
        />
      ))}
      <DataPill text="materia sólida" x={820} y={1580} sec={sec} at={cue("pierden") + 1.6} color="#ffd166" />
    </g>
  );
};

// Regla sobre la comida: las ondas mueren a pocos centímetros
export const DepthScene: React.FC<SceneProps> = ({ sec }) => {
  const surface = 200;
  const cm = 76;
  const reveal = ramp(sec, cue("densos"), 1.2);
  const band = ramp(sec, cue("unoATres") - 0.2, 0.8);
  const stop = ramp(sec, cue("apagarse"), 0.5);

  const ticks = [];
  for (let i = 0; i <= 10; i++) {
    ticks.push(
      <g key={i}>
        <line
          x1={surface + i * cm}
          y1={700}
          x2={surface + i * cm}
          y2={i % 5 === 0 ? 650 : 672}
          stroke="#fff"
          strokeWidth={5}
        />
        {i <= 5 ? (
          <text x={surface + i * cm} y={630} textAnchor="middle" fontSize={34} fontWeight={700} fill="#fff">
            {i}
          </text>
        ) : null}
      </g>,
    );
  }

  return (
    <g>
      <Backdrop sec={sec} glow="#0f5f7a" glowOpacity={0.45} />
      <defs>
        <linearGradient id="slab" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#c9a46a" />
          <stop offset="100%" stopColor="#7b7064" />
        </linearGradient>
        <linearGradient id="hotBand" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={HOT} />
          <stop offset="100%" stopColor={HOT} stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={surface} y={730} width={900} height={760} fill="url(#slab)" />
      <rect x={surface} y={730} width={3 * cm} height={760} fill="url(#hotBand)" opacity={band * 0.85} />
      <rect x={140} y={700} width={880} height={14} rx={7} fill="#fff" opacity={0.6} />
      {ticks}
      {[820, 960, 1100, 1240, 1380].map((y, i) => (
        <WaveLine
          key={y}
          x={0}
          y={y}
          length={surface + 3 * cm}
          sec={sec + i * 0.5}
          reveal={reveal}
          fadeAt={surface + cm * (1 - stop * 0.4)}
          fadeLength={cm * 2}
          amp={28}
          width={7}
        />
      ))}
      <line
        x1={surface + 3 * cm}
        y1={740}
        x2={surface + 3 * cm}
        y2={1480}
        stroke="#ffd166"
        strokeWidth={5}
        strokeDasharray="18 14"
        opacity={band}
      />
      <DataPill text="de 1 a 3 cm" x={540} y={1620} sec={sec} at={cue("unoATres")} size={56} />
    </g>
  );
};

const Inward: React.FC<{ sec: number; r: number; reveal: number }> = ({ sec, r, reveal }) => {
  const waves = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 360;
    waves.push(
      <g key={i} transform={`rotate(${a} 540 1120)`}>
        <g transform={`translate(${540 + r * 0.75} 1120) scale(-1 1)`}>
          <WaveLine
            x={-(r * 0.25 + 280)}
            y={0}
            length={r * 0.25 + 280}
            sec={sec + i * 0.3}
            reveal={reveal}
            amp={18}
            wavelength={70}
            width={6}
            fadeAt={260}
            fadeLength={r * 0.25 + 20}
          />
        </g>
      </g>,
    );
  }
  return <g>{waves}</g>;
};

// El centro queda fuera del alcance de las ondas
export const BlindCoreScene: React.FC<SceneProps> = ({ sec }) => {
  const reveal = ramp(sec, cue("problema") + 0.2, 1);
  return (
    <g>
      <Backdrop sec={sec} glow="#2a3a5a" glowOpacity={0.5} />
      <BurritoSection x={540} y={1120} r={300} sec={sec} edge={0.9} core={-0.3} ice={0.5} id="blind" />
      <Inward sec={sec} r={300} reveal={reveal} />
      <DataPill text="el centro, sin ondas" x={540} y={1640} sec={sec} at={cue("nadie")} color={FROZEN} />
    </g>
  );
};

export const NeverScene: React.FC<SceneProps> = ({ sec }) => {
  const ring = pop(sec, cue("jamas") + 0.3, 0.4);
  const zoom = clamped(sec, [cue("jamas"), cue("jamas") + 1.2], [1, 1.35]);
  return (
    <g>
      <Backdrop sec={sec} glow="#2a3a5a" glowOpacity={0.5} />
      <g transform={`translate(540 1120) scale(${zoom}) translate(-540 -1120)`}>
        <BurritoSection x={540} y={1120} r={300} sec={sec} edge={0.9} core={-0.6} ice={0.8} id="never" />
        <Inward sec={sec} r={300} reveal={1} />
        <circle
          cx={540}
          cy={1120}
          r={150 * ring}
          fill="none"
          stroke={FROZEN}
          strokeWidth={8}
          strokeDasharray="20 14"
          opacity={ring}
        />
      </g>
    </g>
  );
};
