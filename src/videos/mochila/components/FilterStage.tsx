import { ramp, useSec, windowed } from "../../../shared/timing";
import { STAGE_X } from "../layout";
import { cue } from "../timing";

const FILTER_LENGTH = 1.9;

// Filtro junto a un marcador real, y luego bebiendo de un charco
export const FilterStage: React.FC = () => {
  const sec = useSec();
  const shown = windowed(sec, cue("filter") - 0.4, cue("cans") - 0.3, 0.3);
  if (shown <= 0) {
    return null;
  }
  const marker = windowed(sec, cue("marker") - 0.3, cue("drink"), 0.25);
  const lower = ramp(sec, cue("drink"), 0.7);
  const puddle = ramp(sec, cue("puddle") - 0.5, 0.5);
  const clean = sec >= cue("puddle") && sec < cue("cans");

  return (
    <group position={[STAGE_X, 0, 0]} scale={shown}>
      <mesh
        position={[0, 1.7 - lower * 0.45, 0.8 * lower]}
        rotation={[0, 0, (Math.PI / 2) * (1 - lower)]}
        castShadow
      >
        <cylinderGeometry args={[0.15, 0.15, FILTER_LENGTH, 20]} />
        <meshStandardMaterial color="#2f6fd0" roughness={0.35} />
      </mesh>
      {marker > 0 ? (
        <group
          position={[0, 2.2, 0]}
          rotation={[0, 0, Math.PI / 2]}
          scale={marker}
        >
          <mesh>
            <cylinderGeometry args={[0.13, 0.13, FILTER_LENGTH - 0.2, 20]} />
            <meshStandardMaterial color="#e8e8e8" roughness={0.5} />
          </mesh>
          <mesh position={[0, FILTER_LENGTH / 2 - 0.02, 0]}>
            <cylinderGeometry args={[0.13, 0.13, 0.24, 20]} />
            <meshStandardMaterial color="#d7263d" roughness={0.5} />
          </mesh>
        </group>
      ) : null}
      {puddle > 0 ? (
        <mesh
          position={[0, 0.03, 0.8]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={puddle}
        >
          <circleGeometry args={[1.7, 40]} />
          <meshStandardMaterial color="#5a6b4a" roughness={0.15} />
        </mesh>
      ) : null}
      {clean
        ? [0, 1, 2, 3].map((i) => {
            const t = (sec * 0.9 + i / 4) % 1;
            return (
              <mesh
                key={i}
                position={[0, 2.25 + t * 1.2, 0.8]}
                scale={0.09 * (1 - t * 0.4)}
              >
                <sphereGeometry args={[1, 12, 10]} />
                <meshStandardMaterial
                  color="#7fd8ff"
                  emissive="#7fd8ff"
                  emissiveIntensity={0.9}
                  transparent
                  opacity={1 - t}
                />
              </mesh>
            );
          })
        : null}
    </group>
  );
};
