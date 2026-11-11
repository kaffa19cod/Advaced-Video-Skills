import { AbsoluteFill } from "remotion";
import { C } from "./palette";
import { rng } from "./math";

export type BackdropKind = "sunset" | "study";

type Props = {
  kind: BackdropKind;
  sec: number;
  // Píxeles de pantalla del sol y del horizonte, proyectados con la cámara del plano
  sunX: number;
  sunY: number;
  horizonY: number;
  // 0 día de atardecer, 1 noche
  night?: number;
  boost?: number;
};

const cloudRandom = rng(11);
const CLOUDS = new Array(7).fill(0).map((_, i) => ({
  x: cloudRandom() * 1500 - 250,
  dy: -620 + i * 82 + cloudRandom() * 40,
  w: 320 + cloudRandom() * 420,
  h: 16 + cloudRandom() * 16,
  warm: i > 2,
  speed: 6 + cloudRandom() * 9,
}));

// Cielo 2D detrás del lienzo 3D transparente: degradado, sol bajo y nubes planas
export const Backdrop: React.FC<Props> = ({
  kind,
  sec,
  sunX,
  sunY,
  horizonY,
  night = 0,
  boost = 0,
}) => {
  if (kind === "study") {
    return (
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 75% 50% at 50% 40%, #1c5562 0%, ${C.shadow2} 45%, ${C.shadow} 100%)`,
        }}
      >
        {/* Resplandor cálido bajo, detrás del objeto: mantiene la firma cálido contra frío */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 60% 22% at 50% 53%, rgba(244,163,64,0.42) 0%, rgba(244,163,64,0.12) 55%, rgba(244,163,64,0) 100%)`,
          }}
        />
        {/* Foco cálido desde arriba */}
        <AbsoluteFill
          style={{
            background: `linear-gradient(180deg, rgba(255,207,122,0.2) 0%, rgba(255,207,122,0.05) 40%, rgba(255,207,122,0) 60%)`,
            clipPath: "polygon(40% 0%, 60% 0%, 92% 62%, 8% 62%)",
            filter: "blur(40px)",
          }}
        />
      </AbsoluteFill>
    );
  }

  const h = Math.max(200, Math.min(1900, horizonY));
  const stop = (px: number) => `${Math.max(0, px)}px`;
  return (
    <AbsoluteFill style={{ backgroundColor: C.shadow }}>
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${C.shadow} 0px, ${C.shadow2} ${stop(h - 760)}, #2f5a5c ${stop(h - 470)}, ${C.wood} ${stop(h - 210)}, ${C.warm} ${stop(h - 60)}, ${C.warm2} ${stop(h)}, ${C.wood} ${stop(h + 40)}, ${C.shadow} ${stop(h + 400)})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: sunX - 700,
          top: sunY - 700,
          width: 1400,
          height: 1400,
          borderRadius: "50%",
          opacity: 1 - night * 0.9,
          transform: `scale(${1 + boost * 0.35})`,
          background: `radial-gradient(circle, #fff3c8 0%, ${C.warm2} 9%, rgba(244,163,64,0.75) 17%, rgba(244,163,64,0.28) 38%, rgba(244,163,64,0) 68%)`,
        }}
      />
      {CLOUDS.map((cloud, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: ((cloud.x + sec * cloud.speed + 400) % 1700) - 400,
            top: h + cloud.dy,
            width: cloud.w,
            height: cloud.h,
            borderRadius: cloud.h,
            background: cloud.warm ? "#f7b866" : "#2f6470",
            opacity: cloud.warm ? 0.5 : 0.55,
            filter: "blur(1.5px)",
          }}
        />
      ))}
      <AbsoluteFill
        style={{ backgroundColor: "#061319", opacity: night * 0.72 }}
      />
    </AbsoluteFill>
  );
};
