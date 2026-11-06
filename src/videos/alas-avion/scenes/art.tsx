import { Easing, random } from "remotion";
import { ramp } from "../../../shared/timing";

const POP = Easing.bezier(0.3, 1.45, 0.5, 1);

// Entrada con pequeño rebote, de 0 a 1
export const pop = (sec: number, at: number, duration = 0.35) =>
  ramp(sec, at, duration, POP);

export const Popped: React.FC<{
  p: number;
  x: number;
  y: number;
  children: React.ReactNode;
}> = ({ p, x, y, children }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${p})`} opacity={Math.min(1, p)}>
      {children}
    </g>
  );

// Ala que se curva: la raíz queda fija y la punta sube `lift` (negativo baja).
// `side` 1 hacia la derecha, -1 hacia la izquierda.
export const wingPath = (
  side: number,
  span: number,
  lift: number,
  root = 34,
  tip = 9,
) => {
  const steps = 14;
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = side * span * t;
    // La flexión crece con el cuadrado de la distancia a la raíz
    const y = -lift * t * t;
    const half = root + (tip - root) * t;
    top.push(`${x.toFixed(1)} ${(y - half).toFixed(1)}`);
    bottom.push(`${x.toFixed(1)} ${(y + half * 0.6).toFixed(1)}`);
  }
  bottom.reverse();
  return `M ${top.join(" L ")} L ${bottom.join(" L ")} Z`;
};

export const wingTip = (side: number, span: number, lift: number) => ({
  x: side * span,
  y: -lift,
});

// Avión de frente: fuselaje redondo, alas que se doblan y motores colgados
export const PlaneFront: React.FC<{
  x: number;
  y: number;
  scale?: number;
  lift: number;
  // Contorno de rayos X: muestra el larguero interior
  xray?: number;
  id: string;
}> = ({ x, y, scale = 1, lift, xray = 0, id }) => {
  const span = 430;
  const engineAt = 0.42;

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={`skin${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f4f8ff" />
          <stop offset="60%" stopColor="#b9c7dc" />
          <stop offset="100%" stopColor="#6d7f99" />
        </linearGradient>
        <radialGradient id={`body${id}`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="70%" stopColor="#c3d0e3" />
          <stop offset="100%" stopColor="#7d8ea8" />
        </radialGradient>
      </defs>
      {[-1, 1].map((side) => (
        <g key={side}>
          <path d={wingPath(side, span, lift)} fill={`url(#skin${id})`} />
          {xray > 0 ? (
            <path
              d={wingPath(side, span * 0.97, lift * 0.94, 9, 3)}
              fill="#ffb020"
              opacity={xray}
            />
          ) : null}
          <g
            transform={`translate(${side * span * engineAt} ${
              -lift * engineAt * engineAt + 40
            })`}
          >
            <rect
              x={-8}
              y={-34}
              width={16}
              height={30}
              fill="#8798b2"
            />
            <circle r={40} fill="#d6deea" />
            <circle r={28} fill="#1d2840" />
            <circle r={9} fill="#9aa8bf" />
          </g>
          <path
            d={`M ${side * 30} -150 L ${side * 140} -170 L ${side * 140} -158 L ${side * 30} -128 Z`}
            fill="#c3d0e3"
          />
        </g>
      ))}
      <rect x={-12} y={-260} width={24} height={150} rx={8} fill="#b9c7dc" />
      <circle r={110} fill={`url(#body${id})`} />
      <ellipse cx={0} cy={-34} rx={58} ry={22} fill="#1d2840" />
      <path
        d="M -48 -40 Q 0 -54 48 -40"
        stroke="#7ec8ff"
        strokeWidth={5}
        fill="none"
        opacity={0.6}
      />
    </g>
  );
};

// Nube de tormenta hecha de círculos
export const Cloud: React.FC<{
  x: number;
  y: number;
  scale?: number;
  color?: string;
  opacity?: number;
}> = ({ x, y, scale = 1, color = "#27324d", opacity = 1 }) => (
  <g
    transform={`translate(${x} ${y}) scale(${scale})`}
    fill={color}
    opacity={opacity}
  >
    <circle cx={-150} cy={20} r={90} />
    <circle cx={-50} cy={-40} r={120} />
    <circle cx={80} cy={-20} r={110} />
    <circle cx={180} cy={30} r={80} />
    <rect x={-240} y={20} width={500} height={90} rx={45} />
  </g>
);

// Relámpago que destella en momentos fijos; devuelve su brillo para iluminar la escena
export const flashAt = (sec: number, times: number[]) => {
  let flash = 0;
  times.forEach((t) => {
    const d = sec - t;
    if (d >= 0 && d < 0.35) {
      flash = Math.max(flash, d < 0.06 ? 1 : 1 - (d - 0.06) / 0.29);
    }
  });
  return flash;
};

export const Bolt: React.FC<{ x: number; y: number; flash: number }> = ({
  x,
  y,
  flash,
}) =>
  flash <= 0 ? null : (
    <g transform={`translate(${x} ${y})`} opacity={flash}>
      <path
        d="M 0 0 L -40 120 L 10 120 L -30 260 L 70 90 L 20 90 L 50 0 Z"
        fill="#fff6c4"
      />
      <path
        d="M 0 0 L -40 120 L 10 120 L -30 260 L 70 90 L 20 90 L 50 0 Z"
        fill="none"
        stroke="#ffe066"
        strokeWidth={14}
        opacity={0.4}
      />
    </g>
  );

// Lluvia en diagonal
export const Rain: React.FC<{ sec: number; count?: number; opacity?: number }> = ({
  sec,
  count = 60,
  opacity = 0.5,
}) => {
  const drops = [];
  for (let i = 0; i < count; i++) {
    const speed = 1400 + random(`rs${i}`) * 600;
    const y = (((random(`ry${i}`) * 1920 + sec * speed) % 2100) + 2100) % 2100 - 100;
    const x = random(`rx${i}`) * 1300 - 100 - y * 0.25;
    drops.push(
      <line
        key={i}
        x1={x}
        y1={y}
        x2={x - 14}
        y2={y + 56}
        stroke="#9fc4ff"
        strokeWidth={3}
        strokeLinecap="round"
      />,
    );
  }
  return <g opacity={opacity}>{drops}</g>;
};

// Cara de pasajero: `fear` de 0 a 1 abre los ojos y la boca; `smile` sonríe
export const Passenger: React.FC<{
  x: number;
  y: number;
  scale?: number;
  fear?: number;
  smile?: number;
  blink?: number;
  light?: string;
}> = ({ x, y, scale = 1, fear = 0, smile = 0, blink = 0, light = "#ffcf9e" }) => {
  const eyeOpen = Math.max(0.12, (0.55 + fear * 0.6) * (1 - blink));
  const pupil = 14 - fear * 5;

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id="faceSkin" cx="40%" cy="35%" r="75%">
          <stop offset="0%" stopColor={light} />
          <stop offset="100%" stopColor="#a8643e" />
        </radialGradient>
      </defs>
      <path
        d="M -230 420 Q -230 200 0 200 Q 230 200 230 420 Z"
        fill="#2b4a8c"
      />
      <rect x={-48} y={110} width={96} height={110} rx={30} fill="#b9724a" />
      <ellipse cx={0} cy={0} rx={150} ry={175} fill="url(#faceSkin)" />
      <path
        d="M -155 -40 Q -160 -190 0 -190 Q 160 -190 155 -40 Q 120 -130 0 -120 Q -120 -130 -155 -40 Z"
        fill="#3a2418"
      />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * 58} -10)`}>
          <ellipse rx={32} ry={30 * eyeOpen} fill="#ffffff" />
          {eyeOpen > 0.2 ? <circle r={pupil * Math.min(1, eyeOpen)} fill="#1b1b2a" /> : null}
          <path
            d={`M -34 ${-40 - fear * 18} Q 0 ${-58 - fear * 22} 34 ${-40 - fear * 14}`}
            stroke="#3a2418"
            strokeWidth={9}
            strokeLinecap="round"
            fill="none"
          />
        </g>
      ))}
      {fear > smile ? (
        <ellipse cx={0} cy={88} rx={26 + fear * 8} ry={10 + fear * 26} fill="#5a1f1f" />
      ) : (
        <path
          d={`M -50 78 Q 0 ${82 + smile * 50} 50 78`}
          stroke="#5a1f1f"
          strokeWidth={10}
          strokeLinecap="round"
          fill={smile > 0.5 ? "#5a1f1f" : "none"}
        />
      )}
    </g>
  );
};
