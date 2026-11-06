import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";
import { Burst, Dispenser, Drips, Jug, Person, Popped, pop } from "./art";

type SceneProps = { sec: number };

const Heart: React.FC = () => (
  <path
    d="M 0 72 C -128 -18 -92 -106 -34 -96 C -14 -92 0 -72 0 -58 C 0 -72 14 -92 34 -96 C 92 -106 128 -18 0 72"
    fill="#ff3b5c"
  />
);

// Pausa: un personaje genérico carga el garrafón que gotea; like y seguir
export const PauseScene: React.FC<SceneProps> = ({ sec }) => {
  const back = ramp(sec, cue("espalda") - 0.2, 0.4);
  const like = pop(sec, cue("like"), 0.4);
  const lean = back * 8 + Math.sin(sec * 2) * 1.5;
  return (
    <g>
      <Backdrop sec={sec} glow="#2a4f8f" />
      <g transform={`translate(400 1300) rotate(${lean})`}>
        <Person strain={0.25 + back * 0.5} leftHand={[230, 20]} rightHand={[230, 160]} mouthOpen={back * 0.5} />
        <Popped p={pop(sec, cue("espalda") - 0.2)} x={-150} y={-40}>
          <path d="M 0 -70 L -30 0 L 10 0 L -20 80 L 50 -20 L 10 -20 L 30 -70 Z" fill="#ffd166" />
        </Popped>
      </g>
      <g transform={`translate(740 ${1290 + lean * 4}) scale(0.62)`}>
        <Jug id="pause" />
      </g>
      <Drips sec={sec} x={740} y={1480} start={cue("pausa")} fall={300} />
      <Popped p={like} x={540} y={760}>
        <circle r={150} fill="#ff3b5c" opacity={0.18} />
        <g transform="scale(1.25)">
          <Heart />
        </g>
      </Popped>
      <DataPill text="like + seguir" x={540} y={1690} sec={sec} at={cue("like")} size={50} />
      {like > 0 ? (
        <text x={540} y={1800} textAnchor="middle" fontSize={44} fontWeight={700} fill="#dfe9f5" opacity={Math.min(1, like)}>
          @cerebroen70
        </text>
      ) : null}
    </g>
  );
};

// De vuelta a la base rota
export const BackScene: React.FC<SceneProps> = ({ sec }) => {
  const flash = 0.5 + 0.5 * Math.sin(sec * 7);
  return (
    <g>
      <Backdrop sec={sec} glow="#8f1c1c" glowOpacity={0.35 + flash * 0.15} />
      <g transform="translate(540 1050) scale(1.2)">
        <Dispenser id="back" cracks={1} showProbe={false} />
      </g>
      <Drips sec={sec} x={420} y={1160} start={cue("ahora")} fall={380} />
      <Drips sec={sec} x={660} y={1160} start={cue("ahora") + 0.4} fall={380} count={2} />
      <Burst text="base rota" x={540} y={1780} p={pop(sec, cue("base"))} color="#ff6b5a" size={90} rotate={0} />
    </g>
  );
};
