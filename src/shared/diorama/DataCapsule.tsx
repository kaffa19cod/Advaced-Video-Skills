import { Easing, interpolate } from "remotion";
import { PALETTE } from "./palette";

export type Capsule = {
  at: number;
  until: number;
  value: number;
  unit: string;
  from?: number;
  color?: "warm" | "gold" | "cool";
  // los años no llevan separador de miles
  year?: boolean;
};

const COLORS = { warm: "#fff1dc", gold: PALETTE.highlight, cool: PALETTE.cool };

const COUNT_SEC = 0.9;

export const formatThousands = (n: number) =>
  String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// Cuánto ha contado la cápsula (0..1), para que la escena cambie al mismo ritmo
export const capsuleProgress = (capsule: Capsule, sec: number) =>
  interpolate(sec, [capsule.at, capsule.at + COUNT_SEC], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

// Píldora oscura con el número que cuenta hasta su valor y pulsa al llegar
export const DataCapsule: React.FC<{
  capsules: Capsule[];
  sec: number;
  fontFamily: string;
  height: number;
}> = ({ capsules, sec, fontFamily, height }) => {
  const capsule = capsules.filter((c) => sec >= c.at - 0.1 && sec < c.until)[0];
  if (!capsule) {
    return null;
  }
  const enter = interpolate(sec, [capsule.at - 0.1, capsule.at + 0.2], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.4)),
  });
  const exit = interpolate(sec, [capsule.until - 0.2, capsule.until], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const progress = capsuleProgress(capsule, sec);
  const from = capsule.from ?? 0;
  const value = Math.round(from + (capsule.value - from) * progress);
  const arrived = sec - (capsule.at + COUNT_SEC);
  const pulse =
    arrived > 0 && arrived < 0.35 ? Math.sin((arrived / 0.35) * Math.PI) * 0.07 : 0;
  const color = COLORS[capsule.color ?? "warm"];
  const text = capsule.year ? String(value) : formatThousands(value);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: height * 0.2,
        display: "flex",
        justifyContent: "center",
        opacity: enter * (1 - exit),
        transform: `translateY(-50%) scale(${(0.85 + 0.15 * enter) * (1 + pulse)})`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 16,
          padding: "18px 46px 20px",
          borderRadius: 999,
          background: "rgba(6,20,25,0.62)",
          border: `2px solid ${color}55`,
          boxShadow: `0 10px 40px rgba(0,0,0,0.45), 0 0 ${18 + pulse * 300}px ${color}33`,
          fontFamily,
          color,
        }}
      >
        <span style={{ fontSize: 104, fontWeight: 900, lineHeight: 1, letterSpacing: "0.01em" }}>
          {text}
        </span>
        {capsule.unit ? (
          <span style={{ fontSize: 44, fontWeight: 700, opacity: 0.9 }}>{capsule.unit}</span>
        ) : null}
      </div>
    </div>
  );
};
