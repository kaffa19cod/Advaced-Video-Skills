import { Easing, interpolate } from "remotion";

type SceneShellProps = {
  sec: number;
  from: number;
  until: number;
  children: React.ReactNode;
};

const FADE = 0.16;

// Plano a pantalla completa: entra con un corte suave y se acerca lentamente
export const SceneShell: React.FC<SceneShellProps> = ({
  sec,
  from,
  until,
  children,
}) => {
  if (sec < from || sec >= until) {
    return null;
  }
  const opacity = Math.min(
    interpolate(sec, [from, from + FADE], [0, 1], {
      extrapolateRight: "clamp",
    }),
    interpolate(sec, [until - FADE, until], [1, 0], {
      extrapolateLeft: "clamp",
    }),
  );
  const enter = interpolate(sec, [from, from + 0.5], [1.07, 1], {
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const drift = interpolate(sec, [from, until], [1, 1.035]);
  const scale = enter * drift;

  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", width: "100%", height: "100%", opacity }}
    >
      <g transform={`translate(540 960) scale(${scale}) translate(-540 -960)`}>
        {children}
      </g>
    </svg>
  );
};
