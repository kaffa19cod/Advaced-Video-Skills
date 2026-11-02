import { Easing } from "remotion";
import { headingOf, pointOn, segmentLength, type Segment } from "../segment";
import { ramp, useSec } from "../timing";

type PieceRoadProps = {
  segment: Segment;
  width: number;
  color: string;
  count: number;
  revealAt: number;
  revealDuration: number;
  // 0-1: cuánto brilla el tramo cuando la narración lo señala
  glow?: number;
  glowColor?: string;
  dashes?: boolean;
  // Separación vertical para vías que se cruzan con otras en los extremos
  lift?: number;
};

const DROP_HEIGHT = 5;
const THICKNESS = 0.12;

// Vía armada con piezas que caen una a una, en orden, durante `revealDuration`
export const PieceRoad: React.FC<PieceRoadProps> = ({
  segment,
  width,
  color,
  count,
  revealAt,
  revealDuration,
  glow = 0,
  glowColor = "#ffd400",
  dashes = false,
  lift = 0,
}) => {
  const sec = useSec();
  const length = segmentLength(segment);
  const heading = headingOf(segment);
  const pieceLength = (length / count) * 1.03;

  const pieces = [];
  for (let i = 0; i < count; i++) {
    const s = (i + 0.5) / count;
    const p = ramp(
      sec,
      revealAt + (i / count) * revealDuration,
      0.4,
      Easing.bezier(0.3, 1.3, 0.5, 1),
    );
    if (p <= 0) {
      continue;
    }
    const [x, y, z] = pointOn(segment, s);
    const before = pointOn(segment, i / count);
    const after = pointOn(segment, (i + 1) / count);
    const pitch = Math.atan2(after[1] - before[1], length / count);
    pieces.push(
      <group
        key={i}
        position={[x, y - THICKNESS / 2 + lift + (1 - p) * DROP_HEIGHT, z]}
        rotation={[0, -heading, pitch, "YXZ"]}
        scale={Math.min(1, p)}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[pieceLength, THICKNESS, width]} />
          <meshStandardMaterial
            color={color}
            roughness={0.85}
            emissive={glowColor}
            emissiveIntensity={glow * 0.28}
          />
        </mesh>
        {dashes && i % 2 === 0 ? (
          <mesh position={[0, THICKNESS / 2 + 0.005, 0]}>
            <boxGeometry args={[pieceLength * 0.6, 0.01, 0.06]} />
            <meshStandardMaterial color="#d8dee6" />
          </mesh>
        ) : null}
      </group>,
    );
  }

  return <group>{pieces}</group>;
};
