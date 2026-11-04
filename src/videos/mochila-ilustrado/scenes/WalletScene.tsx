import { Easing } from "remotion";
import { Backdrop } from "../../../shared/illustrated/Backdrop";
import { DataPill } from "../../../shared/illustrated/DataPill";
import { ramp } from "../../../shared/timing";
import { cue } from "../timing";

type IsoBoxProps = {
  x: number;
  y: number;
  width: number;
  depth: number;
  height: number;
  top: string;
  left: string;
  right: string;
  children?: React.ReactNode;
};

const ISO_X = 0.866;
const ISO_Y = 0.5;

// Caja isométrica: (x, y) es la esquina frontal inferior
const IsoBox: React.FC<IsoBoxProps> = ({
  x,
  y,
  width,
  depth,
  height,
  top,
  left,
  right,
  children,
}) => {
  const front: [number, number] = [x, y];
  const leftEnd: [number, number] = [x - depth * ISO_X, y - depth * ISO_Y];
  const rightEnd: [number, number] = [x + width * ISO_X, y - width * ISO_Y];
  const back: [number, number] = [
    rightEnd[0] - depth * ISO_X,
    rightEnd[1] - depth * ISO_Y,
  ];
  const up = (p: [number, number]) => `${p[0]},${p[1] - height}`;
  const at = (p: [number, number]) => `${p[0]},${p[1]}`;

  return (
    <g>
      <polygon
        points={`${at(front)} ${at(leftEnd)} ${up(leftEnd)} ${up(front)}`}
        fill={left}
      />
      <polygon
        points={`${at(front)} ${at(rightEnd)} ${up(rightEnd)} ${up(front)}`}
        fill={right}
      />
      <polygon
        points={`${up(front)} ${up(rightEnd)} ${up(back)} ${up(leftEnd)}`}
        fill={top}
      />
      {children}
    </g>
  );
};

const POP = Easing.bezier(0.3, 1.45, 0.5, 1);

// Comparación isométrica: la manta plegada es más pequeña que una cartera
export const WalletScene: React.FC<{ sec: number }> = ({ sec }) => {
  const wallet = ramp(sec, cue("smallPack"), 0.4, POP);
  const packet = ramp(sec, cue("smallPack") + 0.3, 0.4, POP);
  const glare = 0.5 + 0.5 * Math.sin(sec * 3);

  return (
    <g>
      <Backdrop sec={sec} glow="#23407f" />
      <g transform={`translate(0 ${(1 - wallet) * 200})`} opacity={wallet}>
        <IsoBox
          x={400}
          y={1350}
          width={300}
          depth={205}
          height={60}
          top="#8a5b34"
          left="#5a3a20"
          right="#6e4727"
        />
      </g>
      <g transform={`translate(0 ${(1 - packet) * 200})`} opacity={packet}>
        <IsoBox
          x={700}
          y={1560}
          width={190}
          depth={135}
          height={28}
          top={glare > 0.5 ? "#f6fbff" : "#cfd9e6"}
          left="#7c8899"
          right="#a4b0c0"
        />
      </g>
      <DataPill
        text="cartera"
        x={370}
        y={950}
        sec={sec}
        at={cue("smallPack") + 0.1}
        color="#e9b98a"
      />
      <DataPill
        text="manta plegada"
        x={730}
        y={1640}
        sec={sec}
        at={cue("smallPack") + 0.4}
        color="#dfe9f5"
      />
    </g>
  );
};
