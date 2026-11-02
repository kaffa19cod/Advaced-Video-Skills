import { Easing, interpolate, useVideoConfig } from "remotion";
import type { CameraPath } from "../camera";
import type { Vec3 } from "../segment";
import { ramp, useSec } from "../timing";

export type LabelDef = {
  text: string;
  // Nombre técnico en letra pequeña bajo la pieza
  technical?: string;
  anchor: Vec3;
  at: number;
  until: number;
  stem?: number;
};

const YELLOW = "#ffd400";
const MARGIN_X = 60;
const MARGIN_Y = 90;
const BOX_MARGIN = 36;
const TEXT_SIZE = 54;
const TECHNICAL_SIZE = 36;

// Ancho aproximado de la etiqueta, para mantenerla dentro del cuadro estrecho
const estimateBoxWidth = (label: LabelDef): number =>
  Math.max(
    label.text.length * TEXT_SIZE * 0.64,
    (label.technical ?? "").length * TECHNICAL_SIZE * 0.54,
  ) + 44;

const Label: React.FC<{
  label: LabelDef;
  sec: number;
  camera: CameraPath;
}> = ({ label, sec, camera }) => {
  const { width, height } = useVideoConfig();
  const { x, y } = camera.project(label.anchor, sec, width, height);
  const stem = label.stem ?? 58;
  const enter = interpolate(sec, [label.at, label.at + 0.22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.3, 1.5, 0.5, 1),
  });
  const exit = ramp(sec, label.until - 0.15, 0.15);
  const anchorX = Math.max(MARGIN_X, Math.min(width - MARGIN_X, x));
  const halfBox = estimateBoxWidth(label) / 2;
  const boxCenter = Math.max(
    BOX_MARGIN + halfBox,
    Math.min(width - BOX_MARGIN - halfBox, anchorX),
  );

  return (
    <div
      style={{
        position: "absolute",
        left: anchorX,
        top: Math.max(MARGIN_Y, Math.min(height - MARGIN_Y, y)),
        opacity: 1 - exit,
      }}
    >
      {stem > 0 ? (
        <>
          <div
            style={{
              position: "absolute",
              left: -2,
              bottom: 0,
              width: 4,
              height: stem * enter,
              backgroundColor: YELLOW,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: -8,
              top: -8,
              width: 16,
              height: 16,
              borderRadius: 8,
              backgroundColor: YELLOW,
            }}
          />
        </>
      ) : null}
      <div
        style={{
          position: "absolute",
          bottom: stem,
          left: boxCenter - anchorX,
          transform: `translateX(-50%) scale(${enter})`,
          transformOrigin: "50% 100%",
          whiteSpace: "nowrap",
          padding: "10px 22px",
          backgroundColor: YELLOW,
          color: "#0b1118",
          borderRadius: 6,
          textAlign: "center",
          boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
        }}
      >
        <div style={{ fontSize: TEXT_SIZE, fontWeight: 900, lineHeight: 1.05 }}>
          {label.text}
        </div>
        {label.technical ? (
          <div
            style={{
              fontSize: TECHNICAL_SIZE,
              fontWeight: 600,
              lineHeight: 1.2,
            }}
          >
            {label.technical}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export const YellowLabels: React.FC<{
  labels: LabelDef[];
  camera: CameraPath;
}> = ({ labels, camera }) => {
  const sec = useSec();

  return (
    <>
      {labels
        .filter((label) => sec >= label.at && sec < label.until)
        .map((label) => (
          <Label
            key={`${label.text}-${label.at}-${label.anchor[0]}`}
            label={label}
            sec={sec}
            camera={camera}
          />
        ))}
    </>
  );
};
