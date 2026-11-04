import { interpolateColors, random } from "remotion";
import { PieceRoad } from "../../../shared/components/PieceRoad";
import type { Segment } from "../../../shared/segment";
import { ramp, useSec } from "../../../shared/timing";
import { DAY_MARKERS_Z, HOUSE_Z, ROAD_X, truckZ } from "../layout";
import { cue } from "../timing";

const ROAD: Segment = { from: [0, -15], to: [0, 12], arch: 0 };
const RUBBLE = 12;

const Truck: React.FC<{ z: number; scale: number }> = ({ z, scale }) => (
  <group position={[0, 0.14, z]} scale={scale}>
    <mesh position={[0, 0.65, -0.4]} castShadow>
      <boxGeometry args={[1.5, 1.2, 2.4]} />
      <meshStandardMaterial color="#5c7040" roughness={0.7} />
    </mesh>
    <mesh position={[0, 0.5, 1.2]} castShadow>
      <boxGeometry args={[1.5, 0.9, 1]} />
      <meshStandardMaterial color="#6f8650" roughness={0.6} />
    </mesh>
    {[-0.8, 0.8].map((x) => (
      <mesh key={x} position={[x, 0.18, 0.4]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.3, 0.3, 0.2, 14]} />
        <meshStandardMaterial color="#10151b" />
      </mesh>
    ))}
  </group>
);

const House: React.FC<{ sec: number }> = ({ sec }) => {
  const alone = ramp(sec, cue("alone"), 0.5);
  const color = interpolateColors(alone, [0, 1], ["#ffd76a", "#2b3440"]);

  return (
    <group position={[0, 0, HOUSE_Z]}>
      <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 2.6, 2.6]} />
        <meshStandardMaterial color="#a78f73" roughness={0.9} />
      </mesh>
      <mesh position={[0, 3.2, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.9, 1.3, 4]} />
        <meshStandardMaterial color="#6d3a2a" roughness={0.9} />
      </mesh>
      <mesh position={[1, 1.5, 1.31]}>
        <planeGeometry args={[0.8, 0.8]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.7}
        />
      </mesh>
    </group>
  );
};

// Camino de los rescatistas: el camión abre paso entre escombros durante tres días
export const RescueRoad: React.FC = () => {
  const sec = useSec();
  const first = sec > cue("why") - 1 && sec < cue("cross") + 2;
  const last = sec > cue("otherSide") - 1 && sec < cue("paranoia") + 0.2;
  if (!first && !last) {
    return null;
  }
  const z = truckZ(sec);
  const arrived = ramp(sec, cue("otherSide"), 0.5);

  const rubble = [];
  for (let i = 0; i < RUBBLE; i++) {
    const pieceZ = -11 + (i / RUBBLE) * 19;
    if (z > pieceZ + 0.4) {
      continue;
    }
    const size = 0.4 + random(`rs${i}`) * 0.5;
    rubble.push(
      <mesh
        key={i}
        position={[(random(`rx${i}`) - 0.5) * 1.9, 0.3, pieceZ]}
        rotation={[random(`ra${i}`) * 2, random(`rb${i}`) * 2, 0]}
        castShadow
      >
        <boxGeometry args={[size, size, size]} />
        <meshStandardMaterial color="#6b6258" roughness={1} />
      </mesh>,
    );
  }

  return (
    <group position={[ROAD_X, 0, 0]}>
      <PieceRoad
        segment={ROAD}
        width={3}
        color="#3f4d5b"
        count={16}
        revealAt={-1}
        revealDuration={0}
        dashes
      />
      {DAY_MARKERS_Z.map((markerZ, i) => {
        const lit = Math.max(
          ramp(
            sec,
            cue(i === 0 ? "average" : i === 1 ? "army" : "disaster"),
            0.3,
          ),
          arrived,
        );
        const color = interpolateColors(lit, [0, 1], ["#2a3440", "#ffb020"]);
        return (
          <mesh key={markerZ} position={[0, 0.5, markerZ]}>
            <boxGeometry args={[4.4, 0.08, 0.5]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={lit * 0.4}
            />
          </mesh>
        );
      })}
      {rubble}
      {/* Durante "por tu cuenta" no hay nadie en el camino */}
      <Truck
        z={z}
        scale={Math.max(
          0.001,
          1 -
            ramp(sec, cue("threeDays") - 0.8, 0.4) +
            ramp(sec, cue("otherSide") - 0.6, 0.4),
        )}
      />
      <House sec={sec} />
    </group>
  );
};
