import { random } from "remotion";
import { ramp, useSec } from "../../../shared/timing";
import { GLOBE_X } from "../layout";
import { cue } from "../timing";

const RADIUS = 3.4;
const CENTER_Y = 4.6;
const ALERTS = 36;

// Globo que se llena de avisos: cada punto es un gobierno que pide armar la mochila
export const GlobeOpening: React.FC = () => {
  const sec = useSec();
  if (sec > cue("mochila") + 0.4) {
    return null;
  }

  const alerts = [];
  for (let i = 0; i < ALERTS; i++) {
    const p = ramp(sec, cue("gov") + (i / ALERTS) * 3.2, 0.3);
    if (p <= 0) {
      continue;
    }
    const longitude = random(`lon${i}`) * Math.PI * 2;
    const latitude = (random(`lat${i}`) - 0.5) * 2.4;
    alerts.push(
      <mesh
        key={i}
        position={[
          Math.cos(latitude) * Math.cos(longitude) * RADIUS,
          Math.sin(latitude) * RADIUS,
          Math.cos(latitude) * Math.sin(longitude) * RADIUS,
        ]}
        scale={p}
      >
        <sphereGeometry args={[0.14, 12, 10]} />
        <meshStandardMaterial
          color="#ffd400"
          emissive="#ffb000"
          emissiveIntensity={1.3}
        />
      </mesh>,
    );
  }

  return (
    <group position={[GLOBE_X, 0, 0]}>
      <group position={[0, CENTER_Y, 0]} rotation={[0.25, sec * 0.35, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[RADIUS - 0.04, 48, 32]} />
          <meshStandardMaterial color="#17324f" roughness={0.75} />
        </mesh>
        <mesh>
          <sphereGeometry args={[RADIUS, 24, 16]} />
          <meshStandardMaterial color="#4f86b8" wireframe />
        </mesh>
        {alerts}
      </group>
      <mesh position={[0, 0.3, 0]} receiveShadow>
        <cylinderGeometry args={[1.5, 1.8, 0.6, 32]} />
        <meshStandardMaterial color="#3a4755" />
      </mesh>
    </group>
  );
};
