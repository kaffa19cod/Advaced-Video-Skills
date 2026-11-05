import { interpolate } from "remotion";

export type TitleDef = {
  text: string;
  at: number;
  until: number;
  // Primero solo el contorno; luego se rellena de color, para los términos clave
  outline?: boolean;
  color?: string;
  // Línea pequeña bajo el título
  small?: boolean;
  // Posición vertical, para líneas bajo títulos de dos renglones
  top?: number;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Title: React.FC<{ title: TitleDef; sec: number }> = ({ title, sec }) => {
  const { text, at, until, outline, color = "#f4f2ea", small, top } = title;
  const exit = interpolate(sec, [until - 0.15, until], [1, 0], clamp);
  const filled = outline
    ? interpolate(sec, [at + 0.5, at + 0.9], [0, 1], clamp)
    : 1;

  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: top ?? (small ? 345 : 215),
        textAlign: "center",
        fontSize: small ? 44 : 74,
        fontWeight: 800,
        lineHeight: 1.05,
        letterSpacing: small ? 0 : -1,
        opacity: exit,
        textShadow: "0 3px 16px rgba(0,0,0,0.75)",
      }}
    >
      {text.split("").map((letter, i) => (
        <span
          key={i}
          style={{
            opacity: interpolate(
              sec,
              [at + i * 0.018, at + i * 0.018 + 0.14],
              [0, 1],
              clamp,
            ),
            color: filled > 0.5 ? color : "transparent",
            WebkitTextStroke: filled < 1 ? `2px ${color}` : undefined,
          }}
        >
          {letter}
        </span>
      ))}
    </div>
  );
};

// Títulos cortos en mayúsculas, que entran letra por letra con la palabra que los nombra
export const KeyTitles: React.FC<{ titles: TitleDef[]; sec: number }> = ({
  titles,
  sec,
}) => (
  <>
    {titles
      .filter((title) => sec >= title.at && sec < title.until)
      .map((title) => (
        <Title key={`${title.text}-${title.at}`} title={title} sec={sec} />
      ))}
  </>
);
