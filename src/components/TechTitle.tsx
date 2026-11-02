import { Easing, interpolate } from "remotion";
import { cue, ramp, useSec } from "../timing";

// Cierre: el nombre técnico entra con la palabra "paradoja" y la frase final debajo
export const TechTitle: React.FC = () => {
  const sec = useSec();
  if (sec < cue("braess")) {
    return null;
  }
  const enter = interpolate(sec, [cue("braess"), cue("braess") + 0.35], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.3, 1.4, 0.5, 1),
  });
  const moral = ramp(sec, cue("selfish"), 0.3);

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
        PARADOJA
        <br />
        DE BRAESS
      </div>
      <div
        style={{
          padding: "8px 26px",
          fontSize: 48,
          fontWeight: 800,
          whiteSpace: "nowrap",
          color: "#ffd400",
          backgroundColor: "rgba(11,17,24,0.82)",
          borderRadius: 6,
          opacity: moral,
        }}
      >
        Atajo egoísta → toda la red colapsa
      </div>
    </div>
  );
};
