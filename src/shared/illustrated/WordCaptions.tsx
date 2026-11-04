import { interpolate } from "remotion";

export type CaptionWord = {
  word: string;
  startSec: number;
  endSec: number;
};

type WordCaptionsProps = {
  words: CaptionWord[];
  sec: number;
  // Palabras que se enmarcan al pronunciarse, en minúsculas y sin puntuación
  keywords: string[];
  top?: number;
  maxWordsPerLine?: number;
};

const FONT_SIZE = 66;
const FRAME = "#4f9dff";

const clean = (word: string) => word.toLowerCase().replace(/[.,;:¿?¡!%]/g, "");

// Agrupa en frases cortas: corta en la puntuación o al llegar al máximo de palabras
const toPhrases = (words: CaptionWord[], max: number): CaptionWord[][] => {
  const phrases: CaptionWord[][] = [];
  let current: CaptionWord[] = [];
  words.forEach((word) => {
    current.push(word);
    if (current.length >= max || /[.,;:?!]$/.test(word.word)) {
      phrases.push(current);
      current = [];
    }
  });
  if (current.length > 0) {
    phrases.push(current);
  }
  return phrases;
};

// Subtítulos palabra por palabra: lo pronunciado se enciende y la palabra clave se enmarca
export const WordCaptions: React.FC<WordCaptionsProps> = ({
  words,
  sec,
  keywords,
  top = 300,
  maxWordsPerLine = 4,
}) => {
  const phrases = toPhrases(words, maxWordsPerLine);
  let phrase: CaptionWord[] | null = null;
  phrases.forEach((candidate) => {
    if (sec >= candidate[0].startSec - 0.05) {
      phrase = candidate;
    }
  });
  if (!phrase) {
    return null;
  }
  const active: CaptionWord[] = phrase;

  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        columnGap: 20,
        rowGap: 8,
        fontSize: FONT_SIZE,
        fontWeight: 700,
        lineHeight: 1.2,
        color: "#ffffff",
        textShadow: "0 3px 22px rgba(0,0,0,0.85)",
      }}
    >
      {active.map((word) => {
        const lit = interpolate(
          sec,
          [word.startSec - 0.04, word.startSec + 0.08],
          [0.3, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );
        const isKey = keywords.indexOf(clean(word.word)) >= 0;
        const framed = isKey && sec >= word.startSec;

        return (
          <span
            key={`${word.word}-${word.startSec}`}
            style={{
              position: "relative",
              opacity: lit,
              padding: "0 8px",
            }}
          >
            {word.word}
            {framed ? (
              <span
                style={{
                  position: "absolute",
                  inset: 0,
                  border: `3px solid ${FRAME}`,
                  background: "rgba(79,157,255,0.16)",
                  borderRadius: 4,
                }}
              />
            ) : null}
          </span>
        );
      })}
    </div>
  );
};
