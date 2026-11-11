import { interpolate } from "remotion";
import { C } from "./palette";

export type Word = { word: string; startSec: number; endSec: number };

type Props = {
  words: Word[];
  sec: number;
  // Índices de las palabras destacadas
  highlights: number[];
  fontFamily: string;
};

const MAX_WIDTH = 648; // 60 % del ancho
const BASE_SIZE = 132;
const GLYPH = 0.76; // ancho medio de una mayúscula con su espaciado, en em

const display = (word: string) => word.replace(/[.,;:]+$/, "").toUpperCase();

// Una sola palabra en pantalla, la que suena en este fotograma
export const OneWord: React.FC<Props> = ({
  words,
  sec,
  highlights,
  fontFamily,
}) => {
  let index = 0;
  for (let i = 0; i < words.length; i++) {
    if (sec >= words[i].startSec - 0.03) {
      index = i;
    }
  }
  const word = words[index];
  const text = display(word.word);
  const size = Math.min(BASE_SIZE, MAX_WIDTH / (text.length * GLYPH));
  const enter = interpolate(sec, [word.startSec - 0.03, word.startSec + 0.07], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shown = index === 0 ? 1 : enter;
  const key = highlights.indexOf(index) >= 0;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1920 * 0.715,
        height: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <span
        style={{
          fontFamily,
          fontWeight: 900,
          fontSize: size,
          letterSpacing: "0.04em",
          whiteSpace: "nowrap",
          color: key ? C.key : C.text,
          opacity: 0.35 + shown * 0.65,
          transform: `scale(${0.92 + shown * 0.08})`,
          textShadow: key
            ? "0 6px 34px rgba(3,10,13,0.95), 0 0 26px rgba(244,163,64,0.45)"
            : "0 6px 34px rgba(3,10,13,0.95), 0 2px 10px rgba(3,10,13,0.7)",
        }}
      >
        {text}
      </span>
    </div>
  );
};
