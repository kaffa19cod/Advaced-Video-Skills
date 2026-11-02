import { Easing, interpolate } from "remotion";
import { ramp, useSec } from "../timing";

type TechTitleProps = {
  lines: string[];
  // Entra con la palabra que nombra el concepto
  at: number;
  subtitle?: string;
  subtitleAt?: number;
};

// Cierre: el nombre técnico en grande y la frase final debajo
export const TechTitle: React.FC<TechTitleProps> = ({
  lines,
  at,
  subtitle,
  subtitleAt = at,
}) => {
  const sec = useSec();
  if (sec < at) {
    return null;
  }
  const enter = interpolate(sec, [at, at + 0.35], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.3, 1.4, 0.5, 1),
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 150,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 16,
      }}
    >
      <div
        style={{
          padding: "14px 44px",
          textAlign: "center",
          fontSize: 136,
          fontWeight: 900,
          lineHeight: 1.05,
          color: "#0b1118",
          backgroundColor: "#ffd400",
          borderRadius: 8,
          transform: `scale(${enter})`,
          boxShadow: "0 16px 48px rgba(0,0,0,0.5)",
        }}
      >
        {lines.map((line) => (
          <div key={line}>{line}</div>
        ))}
      </div>
      {subtitle ? (
        <div
          style={{
            padding: "8px 26px",
            fontSize: 48,
            fontWeight: 800,
            whiteSpace: "nowrap",
            color: "#ffd400",
            backgroundColor: "rgba(11,17,24,0.82)",
            borderRadius: 6,
            opacity: ramp(sec, subtitleAt, 0.3),
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};
