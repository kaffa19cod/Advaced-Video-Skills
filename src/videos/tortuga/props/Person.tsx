import { dioramaMat } from "../../../shared/diorama/materials";

// Persona sin rostro, casi en silueta
export const Person: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  hat?: boolean;
  backpack?: boolean;
  // ángulo del brazo derecho (machete)
  swing?: number;
  machete?: boolean;
  walk?: number;
  color?: string;
}> = ({
  position,
  rotationY = 0,
  scale = 1,
  hat = false,
  backpack = false,
  swing = 0,
  machete = false,
  walk = 0,
  color = "#1b2b2e",
}) => {
  const body = dioramaMat(color, { rim: 1.3 });
  const blade = dioramaMat("#8a9aa0", { rim: 1.5, roughness: 0.3 });
  const step = Math.sin(walk) * 0.35;
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {[1, -1].map((side) => (
        <group key={side} position={[0.12 * side, 0.85, 0]} rotation={[step * side, 0, 0]}>
          <mesh position={[0, -0.42, 0]} material={body} castShadow>
            <capsuleGeometry args={[0.09, 0.66, 4, 10]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.25, 0]} material={body} castShadow>
        <capsuleGeometry args={[0.22, 0.5, 6, 14]} />
      </mesh>
      <mesh position={[0, 1.82, 0]} material={body} castShadow>
        <sphereGeometry args={[0.17, 18, 14]} />
      </mesh>
      {hat ? (
        <group position={[0, 1.93, 0]}>
          <mesh material={body}>
            <cylinderGeometry args={[0.3, 0.3, 0.03, 20]} />
          </mesh>
          <mesh position={[0, 0.08, 0]} material={body}>
            <sphereGeometry args={[0.16, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
        </group>
      ) : null}
      {backpack ? (
        <mesh position={[0, 1.3, -0.26]} scale={[0.22, 0.3, 0.14]} material={body}>
          <sphereGeometry args={[1, 14, 10]} />
        </mesh>
      ) : null}
      {/* brazo izquierdo */}
      <group position={[-0.28, 1.5, 0]} rotation={[-step, 0, 0.12]}>
        <mesh position={[0, -0.3, 0]} material={body}>
          <capsuleGeometry args={[0.07, 0.5, 4, 8]} />
        </mesh>
      </group>
      {/* brazo derecho, con machete */}
      <group position={[0.28, 1.5, 0]} rotation={[-swing + step, 0, -0.12]}>
        <mesh position={[0, -0.3, 0]} material={body}>
          <capsuleGeometry args={[0.07, 0.5, 4, 8]} />
        </mesh>
        {machete ? (
          <mesh position={[0, -0.62, 0.32]} rotation={[Math.PI / 2, 0, 0]} scale={[0.07, 0.6, 0.012]} material={blade}>
            <boxGeometry args={[1, 1, 1]} />
          </mesh>
        ) : null}
      </group>
    </group>
  );
};
