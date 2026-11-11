import { AbsoluteFill } from "remotion";
import { PALETTE } from "./palette";

type SkyProps = {
  // 0..1: altura del horizonte en pantalla (desde arriba)
  horizon?: number;
  // desplazamiento lateral de las nubes, en px
  drift?: number;
};

// Cielo en degradado (verde azulado arriba, naranja en el horizonte) con nubes largas y planas
export const SkyBackdrop: React.FC<SkyProps> = ({ horizon = 0.55, drift = 0 }) => {
  const h = horizon * 100;
  const clouds = [
    { y: h - 26, x: 8, w: 520, o: 0.35 },
    { y: h - 19, x: 55, w: 620, o: 0.45 },
    { y: h - 12, x: -10, w: 700, o: 0.55 },
    { y: h - 7, x: 48, w: 460, o: 0.6 },
  ];
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${PALETTE.shadowDeep} 0%, ${PALETTE.shadow} ${h - 34}%, #3d5a55 ${h - 20}%, #b46a3a ${h - 7}%, ${PALETTE.warm} ${h - 1}%, ${PALETTE.warmLight} ${h}%, #6b4a33 ${h + 0.5}%, ${PALETTE.shadowDeep} 100%)`,
      }}
    >
      {clouds.map((c, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: `${c.y}%`,
            left: `${c.x}%`,
            width: c.w,
            height: 26,
            borderRadius: 20,
            transform: `translateX(${drift * (0.4 + i * 0.25)}px)`,
            background:
              "linear-gradient(180deg, rgba(255,207,122,0.85), rgba(180,90,60,0.35))",
            opacity: c.o,
            filter: "blur(3px)",
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// Fondo del plano de estudio: oscuro en degradado con un foco cálido desde arriba
export const StudioBackdrop: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 70% 45% at 50% 30%, #3a4a40 0%, ${PALETTE.shadow} 45%, ${PALETTE.shadowDeep} 100%)`,
    }}
  >
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 40% 28% at 50% 18%, rgba(255,190,110,0.28), rgba(255,190,110,0) 100%)",
      }}
    />
  </AbsoluteFill>
);

// Viñeta marcada: bordes y tercio inferior oscuros para leer el subtítulo sin caja
export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 85% 70% at 50% 42%, rgba(0,0,0,0) 55%, rgba(4,14,18,0.75) 100%)",
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(4,14,18,0.35) 0%, rgba(4,14,18,0) 14%, rgba(4,14,18,0) 56%, rgba(4,14,18,0.72) 72%, rgba(4,14,18,0.9) 100%)",
      }}
    />
  </AbsoluteFill>
);
