import { interpolateColors, random } from "remotion";
import { ramp, useSec, windowed } from "../../../shared/timing";
import { CITY_X, waterInPipe } from "../layout";
import { cue } from "../timing";

type BuildingProps = {
  x: number;
  z: number;
  width: number;
  height: number;
  columns: number;
  rows: number;
  sec: number;
};

const Building: React.FC<BuildingProps> = ({
  x,
  z,
  width,
  height,
  columns,
  rows,
  sec,
}) => {
  const windows = [];
  for (let c = 0; c < columns; c++) {
    for (let r = 0; r < rows; r++) {
      const off = ramp(
        sec,
        cue("collapse") + random(`w${x}${c}${r}`) * 1.3,
        0.1,
      );
      const color = interpolateColors(off, [0, 1], ["#ffd76a", "#10161d"]);
      windows.push(
        <mesh
          key={`${c}/${r}`}
          position={[
            -width / 2 + ((c + 0.5) * width) / columns,
            0.9 + ((r + 0.5) * (height - 1.2)) / rows,
            1.03,
          ]}
        >
          <planeGeometry args={[(width / columns) * 0.55, 0.55]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.8}
          />
        </mesh>,
      );
    }
  }

  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, 2]} />
        <meshStandardMaterial color="#2d3a48" roughness={0.85} />
      </mesh>
      {windows}
    </group>
  );
};

const PowerPole: React.FC<{ sec: number }> = ({ sec }) => {
  const spark = windowed(sec, cue("collapse"), cue("grid") + 0.6, 0.1);

  return (
    <group position={[-5.4, 0, 2]}>
      <mesh position={[0, 2.5, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.14, 5, 12]} />
        <meshStandardMaterial color="#4a3a2b" />
      </mesh>
      <mesh position={[0, 4.7, 0]}>
        <boxGeometry args={[1.8, 0.12, 0.12]} />
        <meshStandardMaterial color="#4a3a2b" />
      </mesh>
      {spark > 0 ? (
        <mesh
          position={[0.8, 4.85, 0]}
          scale={spark * (0.35 + Math.sin(sec * 60) * 0.12)}
        >
          <sphereGeometry args={[1, 14, 10]} />
          <meshStandardMaterial
            color="#fff2a8"
            emissive="#ffb000"
            emissiveIntensity={2}
          />
        </mesh>
      ) : null}
    </group>
  );
};

const Antenna: React.FC<{ sec: number }> = ({ sec }) => {
  const dead = ramp(sec, cue("internet"), 0.4);
  const color = interpolateColors(dead, [0, 1], ["#34d399", "#ff3b30"]);

  return (
    <group position={[5, 0, 2]}>
      <mesh position={[0, 1.8, 0]} castShadow>
        <boxGeometry args={[0.18, 3.6, 0.18]} />
        <meshStandardMaterial color="#7c8fa3" />
      </mesh>
      {[0.6, 1, 1.4].map((radius, i) => (
        <mesh
          key={radius}
          position={[0, 3.5, 0]}
          rotation={[0, 0, Math.PI / 4]}
          scale={1 - dead * (0.15 * (i + 1))}
        >
          <torusGeometry args={[radius, 0.05, 8, 24, Math.PI / 2]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.9}
            transparent
            opacity={1 - dead * 0.55}
          />
        </mesh>
      ))}
    </group>
  );
};

const CashMachine: React.FC<{ sec: number }> = ({ sec }) => {
  const off = ramp(sec, cue("atmDie"), 0.25);
  const screen = interpolateColors(off, [0, 1], ["#34d399", "#05070a"]);

  return (
    <group position={[-1.5, 0, 1.6]}>
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[1.2, 2.2, 0.8]} />
        <meshStandardMaterial color="#5b6877" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.5, 0.41]}>
        <planeGeometry args={[0.85, 0.6]} />
        <meshStandardMaterial
          color={screen}
          emissive={screen}
          emissiveIntensity={0.9}
        />
      </mesh>
    </group>
  );
};

// Tubo exterior del edificio: el nivel baja cuando el agua deja de subir
const WaterPipe: React.FC<{ sec: number }> = ({ sec }) => {
  const height = 10.6;
  const level = Math.max(0.001, waterInPipe(sec) * height);

  return (
    <group position={[1.4, 0, -0.75]}>
      <mesh position={[0, level / 2 + 0.2, 0]}>
        <cylinderGeometry args={[0.2, 0.2, level, 16]} />
        <meshStandardMaterial
          color="#35a7ff"
          emissive="#35a7ff"
          emissiveIntensity={0.55}
        />
      </mesh>
      <mesh position={[0, height / 2 + 0.2, 0]}>
        <cylinderGeometry args={[0.27, 0.27, height, 16, 1, true]} />
        <meshStandardMaterial
          color="#cfe6ff"
          transparent
          opacity={0.25}
          depthWrite={false}
          side={2}
        />
      </mesh>
    </group>
  );
};

export const CityBlackout: React.FC = () => {
  const sec = useSec();
  if (sec < cue("collapse") - 1.2 || sec > cue("why") + 0.2) {
    return null;
  }

  return (
    <group position={[CITY_X, 0, 0]}>
      <Building
        x={0}
        z={-2}
        width={4.2}
        height={12}
        columns={4}
        rows={10}
        sec={sec}
      />
      <Building
        x={-4.6}
        z={-3}
        width={3.4}
        height={7.5}
        columns={3}
        rows={6}
        sec={sec}
      />
      <Building
        x={4.6}
        z={-3}
        width={3.4}
        height={8.5}
        columns={3}
        rows={7}
        sec={sec}
      />
      <PowerPole sec={sec} />
      <Antenna sec={sec} />
      <CashMachine sec={sec} />
      <WaterPipe sec={sec} />
    </group>
  );
};
