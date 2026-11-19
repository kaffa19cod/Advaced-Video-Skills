import { P } from "./kit";
import { ramp } from "../../shared/timing";
import { WORDS } from "./timing";

// Palabras resaltadas (en recuadro amarillo): datos, nombres y verbos fuertes
const KEY = new Set<number>([
  6, 7, 10, 16, 20, 26, 29, 38, 41, 44, 46, 47, 59, 60, 63, 67, 73, 80, 87, 99, 101, 108, 111, 115, 130, 134, 136, 138, 141, 147, 151, 155, 156, 165, 171, 177, 189, 192, 203, 208, 217, 222, 229, 234, 238, 247, 249, 253, 263, 269, 275, 276, 281, 284, 287, 295, 299, 305, 311, 316, 318, 327, 331, 335, 342, 351, 354, 364, 366, 371, 373, 378, 384, 389, 398, 401, 404, 408, 414, 420, 424, 427, 436, 440, 448, 451, 455, 463, 468, 472, 480, 483, 488, 490, 498, 502, 514, 517, 523, 529, 534,
]);

type Chunk = { from: number; until: number; words: number[] };

// Bloques de 1 a 3 palabras, cortando en la puntuación
const CHUNKS: Chunk[] = [];
let cur: number[] = [];
const flush = () => {
  if (cur.length === 0) return;
  CHUNKS.push({ from: WORDS[cur[0]].startSec, until: WORDS[cur[cur.length - 1]].endSec, words: cur });
  cur = [];
};
WORDS.forEach((wd, i) => {
  const t = wd.word.trim();
  cur.push(i);
  const chars = cur.reduce((n, k) => n + WORDS[k].word.trim().length, 0);
  if (/[.,?!…:;]$/.test(t) || cur.length === 3 || chars > 16) flush();
});
flush();

const outline = (px: number): string => {
  const out = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    out.push(`${(Math.cos(a) * px).toFixed(1)}px ${(Math.sin(a) * px).toFixed(1)}px 0 ${P.ink}`);
  }
  out.push(`0 ${px + 5}px 0 ${P.ink}`);
  return out.join(", ");
};

const clean = (s: string): string => s.trim().replace(/[.,;:]$/, "").toUpperCase();

export const Captions: React.FC<{ sec: number; y?: number }> = ({ sec, y = 1240 }) => {
  let chunk: Chunk | null = null;
  for (let i = 0; i < CHUNKS.length; i++) {
    const c = CHUNKS[i];
    const next = i + 1 < CHUNKS.length ? CHUNKS[i + 1].from : c.until + 0.8;
    if (sec >= c.from - 0.04 && sec < Math.min(next - 0.04, c.until + 0.6)) chunk = c;
  }
  if (chunk === null) return null;
  const c = chunk as Chunk;
  const enter = ramp(sec, c.from - 0.04, 0.12);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: y,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "8px 22px",
        transform: `scale(${0.85 + 0.15 * enter}) translateY(${(1 - enter) * 20}px)`,
      }}
    >
      {c.words.map((k) => {
        const key = KEY.has(k);
        const spoken = sec >= WORDS[k].startSec - 0.03;
        const pop = key ? ramp(sec, WORDS[k].startSec - 0.03, 0.14) : 1;
        if (key) {
          return (
            <span
              key={k}
              style={{
                fontSize: 86,
                fontWeight: 900,
                color: P.ink,
                background: spoken ? P.yellow : "#ffffff",
                padding: "0 18px 4px",
                borderRadius: 18,
                border: `6px solid ${P.ink}`,
                boxShadow: `0 9px 0 ${P.ink}`,
                transform: `rotate(-3deg) scale(${0.9 + 0.1 * pop})`,
                display: "inline-block",
              }}
            >
              {clean(WORDS[k].word)}
            </span>
          );
        }
        return (
          <span key={k} style={{ fontSize: 84, fontWeight: 900, color: P.white, textShadow: outline(7) }}>
            {clean(WORDS[k].word)}
          </span>
        );
      })}
    </div>
  );
};
