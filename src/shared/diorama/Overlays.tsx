import { AbsoluteFill } from "remotion";
import { rng } from "./math";

const moteRandom = rng(5);
const MOTES = new Array(16).fill(0).map(() => ({
  x: moteRandom() * 1080,
  y: moteRandom() * 1500,
  r: 3 + moteRandom() * 6,
  vx: 6 + moteRandom() * 14,
  vy: -4 - moteRandom() * 10,
  phase: moteRandom() * 6.28,
}));

const STONES = [
  { x: -120, y: 1700, w: 520, h: 330, drift: 16 },
  { x: 760, y: 1760, w: 560, h: 300, drift: -22 },
  { x: 300, y: 1850, w: 380, h: 200, drift: 9 },
];

type Props = {
  sec: number;
  // Piedras desenfocadas en primer término (planos de escenario)
  foreground: boolean;
};

// Capas 2D sobre el lienzo: primer término desenfocado, motas en la luz y viñeta
export const Overlays: React.FC<Props> = ({ sec, foreground }) => (
  <>
    {foreground ? (
      <AbsoluteFill style={{ filter: "blur(22px)" }}>
        {STONES.map((stone, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: stone.x + Math.sin(sec * 0.5) * stone.drift,
              top: stone.y,
              width: stone.w,
              height: stone.h,
              borderRadius: "50% 50% 45% 45%",
              background: "#071a20",
              boxShadow: "inset 0 14px 0 rgba(244,163,64,0.4)",
            }}
          />
        ))}
      </AbsoluteFill>
    ) : null}
    <AbsoluteFill>
      {MOTES.map((mote, i) => {
        const x = (mote.x + sec * mote.vx) % 1080;
        const y = (((mote.y + sec * mote.vy) % 1500) + 1500) % 1500;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y + 60,
              width: mote.r * 2,
              height: mote.r * 2,
              borderRadius: "50%",
              background: "#ffdf9e",
              opacity: 0.16 + 0.14 * Math.sin(sec * 1.3 + mote.phase),
              filter: "blur(2px)",
            }}
          />
        );
      })}
    </AbsoluteFill>
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 78% 62% at 50% 42%, rgba(4,14,18,0) 52%, rgba(4,14,18,0.6) 84%, rgba(4,14,18,0.92) 100%)",
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(4,14,18,0) 56%, rgba(4,14,18,0.62) 70%, rgba(4,14,18,0.9) 100%)",
      }}
    />
  </>
);
