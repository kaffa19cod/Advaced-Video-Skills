import { spring } from "remotion";
import { ramp } from "../../shared/timing";
import { P } from "./kit";

export const outline = (px: number, color = P.ink): string => {
  const out = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    out.push(`${(Math.cos(a) * px).toFixed(1)}px ${(Math.sin(a) * px).toFixed(1)}px 0 ${color}`);
  }
  return out.join(", ");
};

// Título del gancho: dos líneas arriba (blanco + amarillo)
export const Title: React.FC<{ sec: number; from: number; until: number }> = ({ sec, from, until }) => {
  if (sec < from || sec > until) return null;
  const k = ramp(sec, from, 0.25);
  const out = 1 - ramp(sec, until - 0.2, 0.2);
  return (
    <div
      style={{
        position: "absolute",
        top: 150,
        left: 40,
        right: 40,
        textAlign: "center",
        fontWeight: 900,
        lineHeight: 1.02,
        opacity: k * out,
        transform: `translateY(${(1 - k) * -30}px)`,
      }}
    >
      <div style={{ fontSize: 70, color: P.white, textShadow: `${outline(7)}, 0 10px 0 ${P.ink}` }}>¿LECHE MÁS PELIGROSA</div>
      <div style={{ fontSize: 92, color: P.yellow, textShadow: `${outline(8)}, 0 11px 0 ${P.ink}` }}>QUE GASOLINA?</div>
    </div>
  );
};

// Rótulo pequeño con línea hacia un punto de la pantalla
export const Tag: React.FC<{
  sec: number;
  from: number;
  until?: number;
  text: string;
  x: number;
  y: number; // posición del texto
  tx?: number;
  ty?: number; // punta de la línea
  color?: string;
  size?: number;
}> = ({ sec, from, until = 999, text, x, y, tx, ty, color = P.yellow, size = 46 }) => {
  if (sec < from || sec > until) return null;
  const k = ramp(sec, from, 0.3);
  const out = 1 - ramp(sec, until - 0.15, 0.15);
  const lk = ramp(sec, from + 0.08, 0.35);
  return (
    <>
      {tx !== undefined && ty !== undefined ? (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: 1080, height: 1920, opacity: out }}>
          <line x1={x} y1={y + size * 0.55} x2={x + (tx - x) * lk} y2={y + size * 0.55 + (ty - y - size * 0.55) * lk} stroke={P.ink} strokeWidth={9} strokeLinecap="round" />
          <line x1={x} y1={y + size * 0.55} x2={x + (tx - x) * lk} y2={y + size * 0.55 + (ty - y - size * 0.55) * lk} stroke="#ffffff" strokeWidth={4} strokeLinecap="round" />
          {lk > 0.95 ? <circle cx={tx} cy={ty} r={9} fill="#ffffff" stroke={P.ink} strokeWidth={4} /> : null}
        </svg>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: x - 400,
          width: 800,
          top: y - size * 0.6,
          textAlign: "center",
          fontSize: size,
          fontWeight: 900,
          color,
          opacity: k * out,
          transform: `scale(${0.7 + 0.3 * k})`,
          textShadow: outline(5),
          letterSpacing: 1,
        }}
      >
        {text}
      </div>
    </>
  );
};

// Número grande arriba (cae con rebote)
export const BigNum: React.FC<{ sec: number; fps: number; from: number; until: number; text: string; sub?: string; color?: string; y?: number }> = ({
  sec,
  fps,
  from,
  until,
  text,
  sub,
  color = P.white,
  y = 260,
}) => {
  if (sec < from || sec > until) return null;
  const s = spring({ frame: (sec - from) * fps, fps, config: { damping: 10, stiffness: 170, mass: 0.7 } });
  const out = 1 - ramp(sec, until - 0.15, 0.15);
  return (
    <div style={{ position: "absolute", top: y - (1 - s) * 60, left: 0, right: 0, textAlign: "center", opacity: Math.min(1, s * 2) * out, transform: `scale(${0.5 + 0.5 * s})`, lineHeight: 0.95 }}>
      <div style={{ fontSize: 150, fontWeight: 900, color, textShadow: `${outline(8)}, 0 12px 0 ${P.ink}` }}>{text}</div>
      {sub ? <div style={{ fontSize: 60, fontWeight: 900, color: P.yellow, textShadow: `${outline(6)}, 0 7px 0 ${P.ink}`, marginTop: 6 }}>{sub}</div> : null}
    </div>
  );
};

// Sello rojo inclinado
export const Stamp: React.FC<{ sec: number; fps: number; from: number; until: number; text: string; sub?: string; y?: number }> = ({ sec, fps, from, until, text, sub, y = 560 }) => {
  if (sec < from || sec > until) return null;
  const s = spring({ frame: (sec - from) * fps, fps, config: { damping: 12, stiffness: 260, mass: 0.6 } });
  const out = 1 - ramp(sec, until - 0.15, 0.15);
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: out }}>
      <div
        style={{
          transform: `rotate(-7deg) scale(${2.2 - 1.2 * s})`,
          opacity: Math.min(1, s * 1.6),
          border: `10px solid ${P.red}`,
          borderRadius: 18,
          padding: "6px 30px",
          fontSize: 92,
          fontWeight: 900,
          color: P.red,
          background: "rgba(255,255,255,0.88)",
          letterSpacing: 2,
        }}
      >
        {text}
      </div>
      {sub ? <div style={{ marginTop: 22, fontSize: 34, fontWeight: 800, color: P.white, textShadow: outline(4), opacity: Math.min(1, s * 1.6) }}>{sub}</div> : null}
    </div>
  );
};

// Velocímetro redondo
export const Speedo: React.FC<{ sec: number; from: number; until: number; kmh: number; x?: number; y?: number; max?: number }> = ({ sec, from, until, kmh, x = 790, y = 230, max = 60 }) => {
  if (sec < from || sec > until) return null;
  const k = ramp(sec, from, 0.25) * (1 - ramp(sec, until - 0.15, 0.15));
  const a = -220 + (Math.min(kmh, max) / max) * 260;
  const ticks = [];
  for (let i = 0; i <= 6; i++) {
    const t = ((-220 + (i / 6) * 260) * Math.PI) / 180;
    ticks.push(<line key={i} x1={100 + Math.cos(t) * 70} y1={100 + Math.sin(t) * 70} x2={100 + Math.cos(t) * 84} y2={100 + Math.sin(t) * 84} stroke="#fff" strokeWidth={5} />);
  }
  const ra = (a * Math.PI) / 180;
  return (
    <svg viewBox="0 0 200 200" style={{ position: "absolute", left: x, top: y, width: 230, height: 230, opacity: k, transform: `scale(${0.8 + 0.2 * k})` }}>
      <circle cx={100} cy={100} r={94} fill="#2a2433" stroke="#ffffff" strokeWidth={6} />
      <path d={`M ${100 + Math.cos((-220 * Math.PI) / 180) * 78} ${100 + Math.sin((-220 * Math.PI) / 180) * 78} A 78 78 0 1 1 ${100 + Math.cos((40 * Math.PI) / 180) * 78} ${100 + Math.sin((40 * Math.PI) / 180) * 78}`} fill="none" stroke="#4a4458" strokeWidth={12} />
      {ticks}
      <line x1={100} y1={100} x2={100 + Math.cos(ra) * 72} y2={100 + Math.sin(ra) * 72} stroke={P.red} strokeWidth={7} strokeLinecap="round" />
      <circle cx={100} cy={100} r={10} fill="#fff" />
      <text x={100} y={150} textAnchor="middle" fontSize={30} fontWeight={900} fill="#fff" fontFamily="Montserrat">
        {Math.round(kmh)}
      </text>
      <text x={100} y={174} textAnchor="middle" fontSize={15} fontWeight={800} fill="#c9c3d6" fontFamily="Montserrat">
        km/h
      </text>
    </svg>
  );
};

// Barra de freno vertical
export const BrakeBar: React.FC<{ sec: number; from: number; until: number; level: number; x?: number; y?: number; note?: string }> = ({ sec, from, until, level, x = 70, y = 380, note }) => {
  if (sec < from || sec > until) return null;
  const k = ramp(sec, from, 0.25) * (1 - ramp(sec, until - 0.15, 0.15));
  const lv = Math.max(0, Math.min(1, level));
  const col = lv > 0.75 ? P.red : lv > 0.4 ? P.yellow : "#5fd36a";
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: k, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ width: 70, height: 330, borderRadius: 22, background: "#2a2433", border: "6px solid #ffffff", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 8, right: 8, bottom: 8, height: `${lv * 300}px`, background: col, borderRadius: 12 }} />
      </div>
      <div style={{ marginTop: 10, fontSize: 32, fontWeight: 900, color: P.white, textShadow: outline(4) }}>FRENO</div>
      {note ? <div style={{ marginTop: 4, fontSize: 28, fontWeight: 900, color: P.yellow, textShadow: outline(4), whiteSpace: "nowrap" }}>{note}</div> : null}
    </div>
  );
};

// Mini mapa de la ruta: granjas en línea y la planta
export const RouteMap: React.FC<{ sec: number; from: number; until: number; at: number; done: number }> = ({ sec, from, until, at, done }) => {
  if (sec < from || sec > until) return null;
  const k = ramp(sec, from, 0.25) * (1 - ramp(sec, until - 0.15, 0.15));
  const stops = ["GRANJA 1", "GRANJA 2", "GRANJA 3", "PLANTA"];
  const xs = [150, 410, 670, 930];
  const tx = xs[0] + (xs[3] - xs[0]) * at;
  return (
    <svg viewBox="0 0 1080 260" style={{ position: "absolute", left: 0, top: 210, width: 1080, height: 260, opacity: k }}>
      <line x1={xs[0]} y1={110} x2={xs[3]} y2={110} stroke={P.ink} strokeWidth={14} strokeLinecap="round" />
      <line x1={xs[0]} y1={110} x2={xs[3]} y2={110} stroke="#ffffff" strokeWidth={7} strokeLinecap="round" strokeDasharray="4 16" />
      {stops.map((s, i) => {
        const on = i < done;
        const isPlant = i === 3;
        return (
          <g key={s}>
            {isPlant ? (
              <circle cx={xs[i]} cy={108} r={30} fill={P.blue} stroke={P.ink} strokeWidth={6} />
            ) : (
              <path d={`M ${xs[i] - 30} 135 L ${xs[i] - 30} 100 L ${xs[i]} 74 L ${xs[i] + 30} 100 L ${xs[i] + 30} 135 Z`} fill={on ? "#c8483a" : "#e9dcc0"} stroke={P.ink} strokeWidth={6} strokeLinejoin="round" />
            )}
            <text x={xs[i]} y={190} textAnchor="middle" fontSize={30} fontWeight={900} fill="#ffffff" stroke={P.ink} strokeWidth={7} paintOrder="stroke" fontFamily="Montserrat">
              {s}
            </text>
          </g>
        );
      })}
      <g transform={`translate(${tx}, 48)`}>
        <rect x={-34} y={-18} width={68} height={34} rx={10} fill={P.blue} stroke={P.ink} strokeWidth={5} />
        <circle cx={-18} cy={20} r={8} fill={P.ink} />
        <circle cx={18} cy={20} r={8} fill={P.ink} />
      </g>
    </svg>
  );
};

// «Zzz» que suben
export const Zzz: React.FC<{ sec: number; from: number; until: number; x: number; y: number }> = ({ sec, from, until, x, y }) => {
  if (sec < from || sec > until) return null;
  const out = [];
  for (let i = 0; i < 3; i++) {
    const t = ((sec - from) * 0.8 + i / 3) % 1;
    out.push(
      <div
        key={i}
        style={{
          position: "absolute",
          left: x + t * 70 + i * 6,
          top: y - t * 220,
          fontSize: 64 + i * 14,
          fontWeight: 900,
          color: P.white,
          opacity: Math.sin(t * Math.PI),
          textShadow: outline(6),
        }}
      >
        Z
      </div>,
    );
  }
  return <>{out}</>;
};

// Tres burbujas de palabras (la lección)
export const Bubble: React.FC<{ sec: number; from: number; until: number; text: string; x: number; y: number }> = ({ sec, from, until, text, x, y }) => {
  if (sec < from || sec > until) return null;
  const k = ramp(sec, from, 0.25);
  const out = 1 - ramp(sec, until - 0.15, 0.15);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, 0) scale(${0.5 + 0.5 * k})`,
        opacity: k * out,
        background: "#ffffff",
        border: `7px solid ${P.ink}`,
        borderRadius: 40,
        padding: "16px 36px",
        fontSize: 58,
        fontWeight: 900,
        color: P.ink,
        boxShadow: `0 10px 0 ${P.ink}`,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

// Calcomanía de la defensa en grande (se lee)
export const StickerCard: React.FC<{ sec: number; from: number }> = ({ sec, from }) => {
  if (sec < from) return null;
  const k = ramp(sec, from, 0.3);
  return (
    <div
      style={{
        position: "absolute",
        top: 470,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        opacity: k,
        transform: `rotate(-4deg) scale(${0.6 + 0.4 * k})`,
      }}
    >
      <div style={{ background: "#fffdf4", border: `9px solid ${P.blue}`, borderRadius: 18, padding: "14px 34px", textAlign: "center", boxShadow: `0 10px 0 ${P.ink}` }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: P.blue, lineHeight: 1 }}>YO FRENO</div>
        <div style={{ fontSize: 56, fontWeight: 900, color: P.red, lineHeight: 1.1 }}>POR LAS VACAS 🐄</div>
      </div>
    </div>
  );
};
