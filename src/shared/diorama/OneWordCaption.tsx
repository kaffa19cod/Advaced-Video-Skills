import { interpolate } from "remotion";
import { PALETTE } from "./palette";

export type CaptionWord = { word: string; startSec: number; endSec: number };

type Props = {
  words: CaptionWord[];
  sec: number;
  fps: number;
  // índices de palabras destacadas en dorado
  highlight: number[];
  fontFamily: string;
  width: number;
  height: number;
};

const clean = (word: string) =>
  word.replace(/[.,;:¿?¡!«»"]/g, "").toUpperCase();

// Una sola palabra a la vez, en mayúsculas, al 71 % de la altura
export const OneWordCaption: React.FC<Props> = ({
  words,
  sec,
  fps,
  highlight,
  fontFamily,
  width,
  height,
}) => {
  let index = 0;
  for (let i = 0; i < words.length; i++) {
    if (sec >= words[i].startSec - 0.02) {
      index = i;
    }
  }
  const word = words[index];
  const text = clean(word.word);
  const isKey = highlight.indexOf(index) >= 0;
  const appear = interpolate(
    sec,
    [word.startSec - 0.02, word.startSec - 0.02 + 3 / fps],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const maxWidth = width * 0.6;
  const fontSize = Math.min(124, maxWidth / (Math.max(text.length, 3) * 0.78));

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: height * 0.715,
        transform: `translateY(-50%) scale(${0.92 + 0.08 * appear})`,
        opacity: appear,
        textAlign: "center",
        fontFamily,
        fontWeight: 900,
        fontSize,
        letterSpacing: "0.04em",
        lineHeight: 1,
        whiteSpace: "nowrap",
        color: isKey ? PALETTE.highlight : PALETTE.text,
        textShadow: isKey
          ? "0 4px 24px rgba(0,0,0,0.85), 0 0 18px rgba(255,180,60,0.35)"
          : "0 4px 24px rgba(0,0,0,0.85), 0 2px 6px rgba(0,0,0,0.6)",
      }}
    >
      {text}
    </div>
  );
};
