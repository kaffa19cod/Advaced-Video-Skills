import { AbsoluteFill } from "remotion";
import { M } from "./palette";

export type Phrase = {
  at: number;
  until: number;
  text: string;
  // Frase que dice lo que sale mal: va en rojo
  fail?: boolean;
};
export type TechName = { at: number; until: number; text: string };

const outline = (px: number, color: string): string => {
  const parts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    parts.push(
      `${(Math.cos(a) * px).toFixed(1)}px ${(Math.sin(a) * px).toFixed(1)}px 0 ${color}`,
    );
  }
  parts.push(`0 ${px + 4}px 0 ${color}`);
  return parts.join(",");
};

const enter = (sec: number, at: number): number => {
  const t = Math.min(1, Math.max(0, (sec - at) / 0.14));
  return 1 - (1 - t) * (1 - t);
};

// Capa 2D de rótulos: frases cortas arriba y nombre técnico grande abajo
export const Labels: React.FC<{
  sec: number;
  phrases: Phrase[];
  names: TechName[];
  fontFamily: string;
}> = ({ sec, phrases, names, fontFamily }) => {
  const phrase = phrases.find((p) => sec >= p.at && sec < p.until);
  const name = names.find((n) => sec >= n.at && sec < n.until);
  const fit = (text: string, base: number, perChar: number) =>
    Math.min(
      base,
      (1080 * 0.9) /
        (Math.max(...text.split("\n").map((line) => line.length)) * perChar),
    );
  return (
    <AbsoluteFill style={{ fontFamily, fontWeight: 800 }}>
      {phrase ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1920 * 0.095,
            textAlign: "center",
            whiteSpace: "nowrap",
            fontSize: fit(phrase.text, 74, 0.74),
            color: phrase.fail ? M.fail : M.text,
            textShadow: outline(
              phrase.fail ? 7 : 6,
              phrase.fail ? "#ffffff" : M.line,
            ),
            transform: `scale(${0.9 + 0.1 * enter(sec, phrase.at)})`,
            opacity: enter(sec, phrase.at),
          }}
        >
          {phrase.text}
        </div>
      ) : null}
      {name ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1920 * 0.76,
            textAlign: "center",
            whiteSpace: "pre",
            lineHeight: 1.06,
            fontSize: fit(name.text, 124, 0.76),
            color: M.text,
            textShadow: outline(9, M.line),
            transform: `scale(${0.86 + 0.14 * enter(sec, name.at)})`,
            opacity: enter(sec, name.at),
          }}
        >
          {name.text}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
