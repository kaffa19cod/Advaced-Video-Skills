import { random } from "remotion";
import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";
import { BodyFigure } from "./BodyFigure";
import { FoilWrap } from "./FoilWrap";

const EMBERS = 46;

// Cierre: el cuerpo envuelto brilla como un horno y suelta chispas
export const OvenScene: React.FC<{ sec: number }> = ({ sec }) => {
  const heat = ramp(sec, cue("oven") - 1.2, 1.1);

  const embers = [];
  for (let i = 0; i < EMBERS; i++) {
    const t = (sec * (0.2 + random(`es${i}`) * 0.25) + random(`et${i}`)) % 1;
    embers.push(
      <circle
        key={i}
        cx={250 + random(`ex${i}`) * 580 + Math.sin(sec * 2 + i) * 22}
        cy={1760 - t * 1250}
        r={2.5 + random(`er${i}`) * 5}
        fill="#ffc247"
        opacity={(1 - t) * heat}
      />,
    );
  }

  return (
    <g>
      <Backdrop
        sec={sec}
        glow="#b6470f"
        glowOpacity={0.4 + heat * 0.5}
        stars={30}
      />
      <BodyFigure heat={0.85 + heat * 0.15} glow={0.55 + heat * 0.4} />
      <FoilWrap sec={sec} closed={1} opacity={0.34} />
      {embers}
    </g>
  );
};
