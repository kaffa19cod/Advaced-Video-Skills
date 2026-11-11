import { lin, pulse, sm } from "./math";

export type Pill = {
  at: number;
  until: number;
  value: number;
  from?: number;
  // Segundo en que el contador llega al valor
  landAt: number;
  unit?: string;
  prefix?: string;
  color?: string;
  // Los años no llevan separador de miles
  plain?: boolean;
};

const thousands = (n: number) =>
  String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// Cápsula de dato: el número cuenta hasta su valor y pulsa al llegar
export const CounterPill: React.FC<{
  pills: Pill[];
  sec: number;
  fontFamily: string;
}> = ({ pills, sec, fontFamily }) => {
  let pill: Pill | null = null;
  pills.forEach((candidate) => {
    if (sec >= candidate.at && sec < candidate.until) {
      pill = candidate;
    }
  });
  if (!pill) {
    return null;
  }
  const active: Pill = pill;
  const from = active.from ?? 0;
  const t = lin(sec, active.at, active.landAt);
  const eased = 1 - Math.pow(1 - t, 2.2);
  const value = Math.round(from + (active.value - from) * eased);
  const enter = sm(sec, active.at, active.at + 0.3);
  const exit = lin(sec, active.until - 0.15, active.until);
  const bump = pulse(sec, active.landAt, 0.45);
  const color = active.color ?? "#fff1d6";

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1920 * 0.2,
        height: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 18,
          padding: "20px 46px 24px",
          borderRadius: 999,
          background: "rgba(6,20,25,0.66)",
          border: "2px solid rgba(255,255,255,0.3)",
          boxShadow: "0 12px 40px rgba(0,0,0,0.4)",
          fontFamily,
          opacity: enter * (1 - exit),
          transform: `scale(${(0.9 + enter * 0.1) * (1 + bump * 0.07)})`,
          whiteSpace: "nowrap",
        }}
      >
        {active.prefix ? (
          <span style={{ fontSize: 46, fontWeight: 700, color: "#d5e3e4" }}>
            {active.prefix}
          </span>
        ) : null}
        <span
          style={{
            fontSize: 96,
            fontWeight: 900,
            color,
            fontVariantNumeric: "tabular-nums",
            lineHeight: 1,
          }}
        >
          {active.plain ? String(value) : thousands(value)}
        </span>
        {active.unit ? (
          <span style={{ fontSize: 46, fontWeight: 700, color: "#d5e3e4" }}>
            {active.unit}
          </span>
        ) : null}
      </div>
    </div>
  );
};
