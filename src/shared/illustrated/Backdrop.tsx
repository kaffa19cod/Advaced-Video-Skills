import { random } from "remotion";

type BackdropProps = {
  sec: number;
  // Resplandor central de la escena
  glow?: string;
  glowOpacity?: number;
  stars?: number;
};

// Fondo azul noche con resplandor de color y partículas a la deriva
export const Backdrop: React.FC<BackdropProps> = ({
  sec,
  glow = "#1c3f8f",
  glowOpacity = 0.55,
  stars = 70,
}) => {
  const dots = [];
  for (let i = 0; i < stars; i++) {
    const twinkle = 0.25 + 0.75 * Math.abs(Math.sin(sec * 0.7 + i * 1.7));
    dots.push(
      <circle
        key={i}
        cx={random(`bx${i}`) * 1080}
        cy={
          (((random(`by${i}`) * 1920 - sec * (6 + random(`bs${i}`) * 14)) %
            1920) +
            1920) %
          1920
        }
        r={1 + random(`br${i}`) * 2.2}
        fill="#bcd8ff"
        opacity={twinkle * 0.7}
      />,
    );
  }

  return (
    <g>
      <defs>
        <radialGradient id="backdropGlow" cx="50%" cy="55%" r="65%">
          <stop offset="0%" stopColor={glow} stopOpacity={glowOpacity} />
          <stop offset="100%" stopColor={glow} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="#050a18" />
      <rect width={1080} height={1920} fill="url(#backdropGlow)" />
      {dots}
    </g>
  );
};
