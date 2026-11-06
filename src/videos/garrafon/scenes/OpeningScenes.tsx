import { interpolate, random } from "remotion";
import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";
import { Burst, Dispenser, Jug, Person, Popped, pop, WATER } from "./art";

type SceneProps = { sec: number };

// Gancho: alguien rojo de esfuerzo arranca la tapa entera con cuchillo y dientes
export const HookScene: React.FC<SceneProps> = ({ sec }) => {
  const shake = Math.sin(sec * 38) * 6;
  const strain = 0.75 + 0.25 * Math.abs(Math.sin(sec * 3));
  const jab = Math.abs(Math.sin(sec * 9)) * 26;
  const tear = ramp(sec, cue("tapa"), 1.2);

  return (
    <g>
      <Backdrop sec={sec} glow="#8f1c1c" glowOpacity={0.45} />
      <g transform={`translate(${650 + shake * 0.4} 1330)`}>
        <Jug id="hook" capped={false} />
        {/* Tapa a medio arrancar: un lado ya se levantó */}
        <g transform={`translate(-76 -350) rotate(${-tear * 28})`}>
          <rect x={0} y={-64} width={152} height={64} rx={14} fill="#2f7dff" />
          <rect x={0} y={-64} width={152} height={14} rx={7} fill="#7fb4ff" opacity={0.7} />
        </g>
        {/* Tira de plástico entre los dientes */}
        <path
          d={`M -70 -380 Q -170 ${-330 - tear * 40} -230 -282`}
          fill="none"
          stroke="#2f7dff"
          strokeWidth={14}
          strokeLinecap="round"
        />
      </g>
      <g transform={`translate(${330 + shake} 1300) rotate(10)`}>
        <Person strain={strain} leftHand={[200, 80]} rightHand={[250 + jab, -290 + jab * 0.4]} mouthOpen={0.6} />
        {/* Cuchillo */}
        <g transform={`translate(${250 + jab} ${-290 + jab * 0.4}) rotate(-35)`}>
          <rect x={-14} y={-10} width={28} height={70} rx={8} fill="#3a2418" />
          <path d="M -12 -10 L 12 -10 L 4 -150 L -12 -120 Z" fill="#d7e2ee" />
        </g>
      </g>
      {[0, 1, 2].map((i) => {
        const t = (sec * 1.4 + i / 3) % 1;
        return (
          <path
            key={i}
            d="M 0 -14 Q 10 2 0 10 Q -10 2 0 -14"
            transform={`translate(${210 + i * 40} ${940 + t * 120}) scale(1.6)`}
            fill="#bfe3ff"
            opacity={1 - t}
          />
        );
      })}
    </g>
  );
};

// El doble de fuerza para terminar con la cocina mojada
export const EffortScene: React.FC<SceneProps> = ({ sec }) => {
  const level = interpolate(sec, [cue("estas"), cue("doble") + 0.4], [0.35, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const puddle = ramp(sec, cue("cocina") - 0.3, 0.8);

  return (
    <g>
      <Backdrop sec={sec} glow="#7a2a14" glowOpacity={0.4} />
      <rect x={0} y={1560} width={1080} height={360} fill="#1a2436" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1={i * 216} y1={1560} x2={i * 216 - 120} y2={1920} stroke="#2b3a52" strokeWidth={4} />
      ))}
      <line x1={0} y1={1700} x2={1080} y2={1700} stroke="#2b3a52" strokeWidth={4} />
      <g transform="translate(250 1460)">
        <rect x={-50} y={-760} width={100} height={760} rx={50} fill="#0e1a2c" stroke="#3a4b63" strokeWidth={4} />
        <rect
          x={-40}
          y={-760 * level + 10}
          width={80}
          height={Math.max(20, 760 * level - 20)}
          rx={40}
          fill={level > 0.8 ? "#ff5a3c" : "#ffb03c"}
        />
        <text textAnchor="middle" y={60} fontSize={40} fontWeight={700} fill="#dfe9f5">
          fuerza
        </text>
      </g>
      <Popped p={pop(sec, cue("doble"))} x={250} y={620}>
        <Burst text="x2" x={0} y={0} p={1} color="#ff5a3c" size={120} />
      </Popped>
      <ellipse cx={720} cy={1640} rx={360 * puddle} ry={70 * puddle} fill={WATER} opacity={0.65} />
      <g transform="translate(720 1010) scale(0.7)">
        <Dispenser id="effort" />
        <g transform="translate(0 -350) rotate(180)">
          <Jug id="effort" capped={false} inverted />
        </g>
      </g>
      <Burst text="¡splash!" x={760} y={1500} p={pop(sec, cue("cocina"))} color="#8fd3ff" size={90} />
    </g>
  );
};

// Voltear el garrafón abierto: veinte litros caen de golpe y salpican
export const FlipScene: React.FC<SceneProps> = ({ sec }) => {
  const flip = ramp(sec, cue("cuando") + 0.2, 1.6);
  const angle = flip * 180;
  const x = 540 + Math.sin(flip * Math.PI) * 120;
  const y = interpolate(flip, [0, 1], [1050, 930]);
  const spill = ramp(sec, cue("cuando") + 1.3, 0.3);
  const splashT = sec - (cue("cuando") + 1.5);

  const drops = [];
  if (splashT > 0) {
    for (let i = 0; i < 36; i++) {
      const life = (splashT * 1.2 + random(`fl${i}`)) % 1.2;
      const dir = random(`fd${i}`) > 0.5 ? 1 : -1;
      const vx = dir * (180 + random(`fv${i}`) * 380);
      const vy = -(300 + random(`fu${i}`) * 500);
      drops.push(
        <circle
          key={i}
          cx={540 + vx * life}
          cy={1180 + vy * life + 900 * life * life}
          r={8 + random(`fr${i}`) * 10}
          fill={WATER}
          opacity={Math.max(0, 1 - life)}
        />,
      );
    }
  }

  return (
    <g>
      <Backdrop sec={sec} glow="#1c3f8f" />
      <g transform="translate(540 1260) scale(0.8)">
        <Dispenser id="flip" />
      </g>
      {spill > 0 ? (
        <rect x={500} y={1190} width={80} height={60} rx={20} fill={WATER} opacity={spill} />
      ) : null}
      <g transform={`translate(${x} ${y}) rotate(${angle}) scale(0.75)`}>
        <Jug id="flip" capped={false} inverted={angle > 90} />
      </g>
      {drops}
      <DataPill text="20 kg de agua" x={540} y={1760} sec={sec} at={cue("veinte")} size={50} />
    </g>
  );
};

// El agua baja y el aire quiere subir por el mismo hueco
export const GlugScene: React.FC<SceneProps> = ({ sec }) => {
  const wobble = Math.sin(sec * 14) * 18;
  const bubbles = [];
  for (let i = 0; i < 9; i++) {
    const t = (sec * 0.8 + i / 9) % 1;
    bubbles.push(
      <circle
        key={i}
        cx={540 + Math.sin(i * 2.1 + sec * 4) * 70}
        cy={1110 - t * 520}
        r={18 + (i % 3) * 12}
        fill="none"
        stroke="#e9f6ff"
        strokeWidth={5}
        opacity={0.8 * (1 - t)}
      />,
    );
  }

  return (
    <g>
      <Backdrop sec={sec} glow="#123a7a" />
      <defs>
        <linearGradient id="glugWater" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1462c4" />
          <stop offset="50%" stopColor="#6fd3ff" />
          <stop offset="100%" stopColor="#0f4fa8" />
        </linearGradient>
      </defs>
      <path d="M 150 560 L 380 760 L 380 1110 L 700 1110 L 700 760 L 930 560 Z" fill="url(#glugWater)" opacity={0.75} />
      <path d="M 150 560 L 380 760 L 380 1110 M 700 1110 L 700 760 L 930 560" fill="none" stroke="#d7ecff" strokeWidth={8} />
      <path
        d={`M 400 1110 Q ${440 + wobble} 1400 ${380 - wobble} 1800 L ${700 + wobble} 1800 Q ${640 - wobble} 1400 680 1110 Z`}
        fill={WATER}
        opacity={0.8}
      />
      {bubbles}
      <Popped p={pop(sec, cue("liquido") + 0.2)} x={250} y={1400}>
        <path d="M 0 -120 L 0 80 M -50 30 L 0 90 L 50 30" fill="none" stroke="#6fd3ff" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
        <text textAnchor="middle" y={160} fontSize={46} fontWeight={700} fill="#6fd3ff">agua</text>
      </Popped>
      <Popped p={pop(sec, cue("aire"))} x={830} y={1400}>
        <path d="M 0 120 L 0 -80 M -50 -30 L 0 -90 L 50 -30" fill="none" stroke="#ffffff" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
        <text textAnchor="middle" y={180} fontSize={46} fontWeight={700} fill="#ffffff">aire</text>
      </Popped>
      <Burst text="¡glug!" x={540} y={1250} p={pop(sec, cue("aire") + 0.5)} color="#ff6b5a" />
      <DataPill text="por el mismo hueco" x={540} y={1760} sec={sec} at={cue("aire") + 0.3} />
    </g>
  );
};

// El desastre: charco que se extiende por el piso
export const FloorScene: React.FC<SceneProps> = ({ sec }) => {
  const spread = ramp(sec, cue("creando") - 0.1, 1.5);
  const ripples = [];
  for (let i = 0; i < 3; i++) {
    const t = (sec * 0.7 + i / 3) % 1;
    ripples.push(
      <ellipse key={i} cx={540} cy={1420} rx={80 + t * 380 * spread} ry={(80 + t * 380 * spread) * 0.22} fill="none" stroke="#bfe3ff" strokeWidth={4} opacity={(1 - t) * spread} />,
    );
  }
  return (
    <g>
      <Backdrop sec={sec} glow="#123a7a" glowOpacity={0.3} />
      <path d="M 0 1120 L 1080 1120 L 1080 1920 L 0 1920 Z" fill="#202b3e" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <line key={i} x1={i * 180} y1={1120} x2={(i - 3) * 360 + 540} y2={1920} stroke="#2f3e57" strokeWidth={4} />
      ))}
      {[1220, 1360, 1560, 1820].map((y) => (
        <line key={y} x1={0} y1={y} x2={1080} y2={y} stroke="#2f3e57" strokeWidth={4} />
      ))}
      <path
        d={`M ${540 - 470 * spread} 1430 Q ${540 - 300 * spread} ${1300} 540 ${1330} Q ${540 + 380 * spread} 1290 ${540 + 480 * spread} 1450 Q ${540 + 200 * spread} ${1560} 540 1530 Q ${540 - 330 * spread} 1580 ${540 - 470 * spread} 1430 Z`}
        fill={WATER}
        opacity={0.55}
      />
      {ripples}
      <g transform="translate(540 760) scale(0.75)">
        <Dispenser id="floor" />
      </g>
      <Burst text="¡splash!" x={540} y={1700} p={pop(sec, cue("piso") - 0.4)} color="#8fd3ff" />
    </g>
  );
};
