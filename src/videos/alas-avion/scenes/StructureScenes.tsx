import { interpolate } from "remotion";
import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";
import { PlaneFront, pop, Popped } from "./art";

type SceneProps = { sec: number };

// Contorno del ala vista desde arriba: raíz a la izquierda, punta a la derecha
const PLANFORM = "M 120 960 L 960 1180 L 980 1250 L 120 1420 Z";

// Rayos X del ala: un barrido descubre la viga central y las capas de fibra
export const XRayScene: React.FC<SceneProps> = ({ sec }) => {
  const scan = ramp(sec, cue("engineers") - 0.2, 1.6);
  const beam = ramp(sec, cue("beam") - 0.1, 0.6);
  const fiber = ramp(sec, cue("carbon") - 0.3, 0.6);
  const flex = ramp(sec, cue("yield") - 0.1, 0.5);
  const scanX = 120 + scan * 880;
  const weave = [];
  for (let i = 0; i < 22; i++) {
    weave.push(
      <line
        key={`a${i}`}
        x1={120 + i * 42}
        y1={940}
        x2={120 + i * 42 + 160}
        y2={1440}
        stroke="#57e3c4"
        strokeWidth={4}
        opacity={0.55}
      />,
      <line
        key={`b${i}`}
        x1={120 + i * 42 + 160}
        y1={940}
        x2={120 + i * 42}
        y2={1440}
        stroke="#57e3c4"
        strokeWidth={4}
        opacity={0.55}
      />,
    );
  }
  const ribs = [];
  for (let i = 0; i < 8; i++) {
    const x = 200 + i * 105;
    ribs.push(
      <line
        key={i}
        x1={x}
        y1={980 + i * 26}
        x2={x}
        y2={1400 - i * 22}
        stroke="#9ad0ff"
        strokeWidth={8}
        opacity={0.7}
      />,
    );
  }

  return (
    <g>
      <defs>
        <clipPath id="planform">
          <path d={PLANFORM} />
        </clipPath>
        <clipPath id="scanned">
          <rect x={0} y={0} width={scanX} height={1920} />
        </clipPath>
        <linearGradient id="sparGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff2a8" />
          <stop offset="100%" stopColor="#ff9a26" />
        </linearGradient>
      </defs>
      <Backdrop sec={sec} glow="#0f5f77" glowOpacity={0.6} />
      <g transform={`rotate(${-flex * 3} 120 1190)`}>
        <path d={PLANFORM} fill="#c9d4e6" opacity={1 - scan * 0.85} />
        <g clipPath="url(#scanned)">
          <g clipPath="url(#planform)">
            <rect x={0} y={900} width={1080} height={600} fill="#0b2a44" />
            <g opacity={fiber}>{weave}</g>
            {ribs}
            <g opacity={beam}>
              <path
                d="M 120 1150 L 970 1205 L 970 1230 L 120 1240 Z"
                fill="url(#sparGold)"
              />
            </g>
          </g>
          <path d={PLANFORM} fill="none" stroke="#7ec8ff" strokeWidth={5} />
        </g>
        {scan < 1 ? (
          <rect x={scanX - 6} y={900} width={12} height={560} fill="#7ef0ff" opacity={0.8} />
        ) : null}
      </g>
      <DataPill
        text="aluminio"
        x={330}
        y={1600}
        sec={sec}
        at={cue("aluminum")}
        color="#dfe9f5"
      />
      <DataPill
        text="fibra de carbono"
        x={690}
        y={1710}
        sec={sec}
        at={cue("carbon")}
        color="#57e3c4"
      />
    </g>
  );
};

// La viga sola, encendida, con su nombre
export const SparScene: React.FC<SceneProps> = ({ sec }) => {
  const show = pop(sec, cue("structure") - 0.2, 0.45);
  const glow = 0.5 + 0.3 * Math.sin(sec * 3);

  return (
    <g>
      <defs>
        <linearGradient id="sparGold2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff2a8" />
          <stop offset="100%" stopColor="#ff9a26" />
        </linearGradient>
        <filter id="sparBlur" x="-20%" y="-200%" width="140%" height="500%">
          <feGaussianBlur stdDeviation="30" />
        </filter>
      </defs>
      <Backdrop sec={sec} glow="#b6470f" glowOpacity={0.35} />
      <Popped p={show} x={540} y={1150}>
        <g transform="rotate(-6)">
          <rect
            x={-440}
            y={-40}
            width={880}
            height={80}
            rx={16}
            fill="#ffb020"
            opacity={glow}
            filter="url(#sparBlur)"
          />
          <path d="M -440 -60 L 440 -22 L 440 22 L -440 60 Z" fill="url(#sparGold2)" />
          <path d="M -440 -60 L 440 -22 L 440 -14 L -440 -44 Z" fill="#ffffff" opacity={0.5} />
        </g>
      </Popped>
      <DataPill
        text="larguero"
        x={540}
        y={1450}
        sec={sec}
        at={cue("spar") - 0.1}
        size={64}
      />
    </g>
  );
};

// Pelear con fuerza bruta: un muro rígido recibe el viento y tiembla
export const BruteScene: React.FC<SceneProps> = ({ sec }) => {
  const hit = ramp(sec, cue("instead"), 0.4);
  const tremble = Math.sin(sec * 46) * 7 * hit;
  const arrows = [];
  for (let i = 0; i < 5; i++) {
    const phase = ((sec * 1.6 + i * 0.21) % 1 + 1) % 1;
    const x = interpolate(phase, [0, 0.7, 1], [-100, 560, 420]);
    arrows.push(
      <g key={i} transform={`translate(${x} ${880 + i * 130})`} opacity={hit}>
        <line x1={-160} y1={0} x2={0} y2={0} stroke="#9fd2ff" strokeWidth={14} strokeLinecap="round" />
        <path d="M 0 -26 L 40 0 L 0 26 Z" fill="#9fd2ff" />
      </g>,
    );
  }

  return (
    <g>
      <Backdrop sec={sec} glow="#1c3f8f" />
      {arrows}
      <g transform={`translate(${tremble} 0)`}>
        <rect x={620} y={780} width={180} height={720} rx={14} fill="#6d7f99" />
        <rect x={620} y={780} width={40} height={720} rx={10} fill="#c3d0e3" opacity={0.6} />
        {[0, 1, 2, 3].map((i) => (
          <line
            key={i}
            x1={640}
            y1={880 + i * 170}
            x2={780}
            y2={880 + i * 170}
            stroke="#3e4756"
            strokeWidth={6}
          />
        ))}
      </g>
      <DataPill
        text="fuerza bruta"
        x={540}
        y={1660}
        sec={sec}
        at={cue("brute") - 0.1}
        color="#ff7a6b"
      />
    </g>
  );
};

// La caña de pescar se curva en arco mientras el pez tira
export const RodScene: React.FC<SceneProps> = ({ sec }) => {
  const pull = ramp(sec, cue("dissipates") - 0.3, 1.2);
  const tug = Math.sin(sec * 5) * 18 * pull;
  const tipX = 900 - pull * 180;
  const tipY = 640 + pull * 420 + tug;
  const fishX = 860 + Math.sin(sec * 4) * 30;
  const fishY = 1500 + Math.cos(sec * 6) * 16;

  return (
    <g>
      <defs>
        <linearGradient id="lake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1f6fb8" />
          <stop offset="100%" stopColor="#0a2550" />
        </linearGradient>
      </defs>
      <Backdrop sec={sec} glow="#2a7f8f" glowOpacity={0.5} />
      <rect x={0} y={1360} width={1080} height={560} fill="url(#lake)" />
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M ${380 + i * 80} ${1400 + i * 60} q 60 -14 120 0`}
          stroke="#7ec8ff"
          strokeWidth={4}
          fill="none"
          opacity={0.5}
        />
      ))}
      <path d="M 0 1300 L 360 1300 L 420 1420 L 0 1420 Z" fill="#2c5a34" />
      <g transform="translate(200 1300)">
        <rect x={-36} y={-260} width={72} height={200} rx={34} fill="#d6573b" />
        <circle cx={0} cy={-310} r={50} fill="#e7a074" />
        <path d="M -48 -330 Q 0 -390 48 -330 Z" fill="#2f4f8f" />
        <rect x={-34} y={-70} width={30} height={70} rx={12} fill="#24324f" />
        <rect x={4} y={-70} width={30} height={70} rx={12} fill="#24324f" />
      </g>
      <path
        d={`M 230 1110 Q ${560 + pull * 120} ${700 - pull * 40} ${tipX} ${tipY}`}
        stroke="#ffd166"
        strokeWidth={14}
        strokeLinecap="round"
        fill="none"
      />
      <line x1={tipX} y1={tipY} x2={fishX} y2={fishY} stroke="#dfe9f5" strokeWidth={3} />
      <g transform={`translate(${fishX} ${fishY}) rotate(${-30 + Math.sin(sec * 7) * 12})`} opacity={pull}>
        <ellipse rx={90} ry={38} fill="#8fb8c9" />
        <path d="M 80 0 L 140 -40 L 140 40 Z" fill="#6f98a9" />
        <circle cx={-56} cy={-8} r={7} fill="#0b1328" />
      </g>
      <DataPill
        text="flexión elástica"
        x={540}
        y={1760}
        sec={sec}
        at={cue("elastic") - 0.1}
        color="#ffd166"
      />
    </g>
  );
};

// Las alas siguen subiendo hasta un ángulo que parece imposible
export const ImpossibleScene: React.FC<SceneProps> = ({ sec }) => {
  const rise = ramp(sec, cue("but") - 0.1, 2.4);
  const lift = 60 + rise * 320;

  return (
    <g>
      <Backdrop sec={sec} glow="#5b2a8f" glowOpacity={0.5} />
      <PlaneFront x={540} y={1250} lift={lift} id="imp" scale={1.08} />
      <DataPill text="¿?" x={540} y={1650} sec={sec} at={cue("weird")} size={60} />
    </g>
  );
};
