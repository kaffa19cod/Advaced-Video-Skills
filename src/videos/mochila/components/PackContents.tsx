import { Easing, interpolateColors } from "remotion";
import { FluidTank } from "../../../shared/components/FluidTank";
import { ramp, useSec, windowed } from "../../../shared/timing";
import { cue } from "../timing";

const DROP_HEIGHT = 7;
const BOUNCY = Easing.bezier(0.3, 1.25, 0.5, 1);

// Una pieza cae hasta su lugar dentro de la mochila
const dropped = (sec: number, at: number) => {
  const p = ramp(sec, at, 0.45, BOUNCY);
  return { p, y: (1 - p) * DROP_HEIGHT };
};

const Bottles: React.FC<{ sec: number }> = ({ sec }) => (
  <group>
    {[-1.25, 0, 1.25].map((x, i) => {
      const { p, y } = dropped(sec, cue("liters") + i * 0.2);
      return (
        <group key={x} position={[0, 0.25 + y, 0]}>
          <FluidTank
            x={x}
            z={0}
            value={1}
            capacity={1.08}
            unitHeight={1.75}
            color="#35a7ff"
            reveal={p}
          />
        </group>
      );
    })}
  </group>
);

const Filter: React.FC<{ sec: number }> = ({ sec }) => {
  const { p, y } = dropped(sec, cue("cans") - 0.5);
  if (p <= 0) {
    return null;
  }
  return (
    <mesh position={[0, 2.5 + y, 0.5]} rotation={[0, 0, Math.PI / 2]} scale={p}>
      <cylinderGeometry args={[0.13, 0.13, 1.9, 16]} />
      <meshStandardMaterial color="#2f6fd0" roughness={0.4} />
    </mesh>
  );
};

// Latas: entran, aplastan la mochila y salen expulsadas al llegar las raciones
const Cans: React.FC<{ sec: number }> = ({ sec }) => {
  const out = ramp(sec, cue("rations") - 0.8, 0.6);
  if (out >= 1) {
    return null;
  }
  return (
    <group>
      {[-1.1, 0, 1.1].map((x, i) => {
        const { p, y } = dropped(sec, cue("cans") + 0.1 + i * 0.22);
        if (p <= 0) {
          return null;
        }
        return (
          <group
            key={x}
            position={[x + out * (x || 0.6) * 5, 3.4 + y + out * 2, 0]}
            rotation={[out * 2, 0, out * x * 2]}
            scale={p}
          >
            <mesh castShadow>
              <cylinderGeometry args={[0.52, 0.52, 1.4, 24]} />
              <meshStandardMaterial color="#aab4be" roughness={0.3} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.53, 0.53, 0.8, 24]} />
              <meshStandardMaterial color="#b3372a" roughness={0.6} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

const Rations: React.FC<{ sec: number }> = ({ sec }) => (
  <group>
    {[0, 1, 2, 3].map((i) => {
      const { p, y } = dropped(sec, cue("rations") + i * 0.18);
      if (p <= 0) {
        return null;
      }
      return (
        <mesh
          key={i}
          position={[
            i % 2 === 0 ? -0.8 : 0.8,
            2.9 + Math.floor(i / 2) * 0.34 + y,
            -0.1,
          ]}
          scale={p}
        >
          <boxGeometry args={[1.5, 0.3, 1.2]} />
          <meshStandardMaterial color="#6f7d43" roughness={0.65} />
        </mesh>
      );
    })}
  </group>
);

const Radio: React.FC<{ sec: number }> = ({ sec }) => {
  const { p, y } = dropped(sec, cue("radio"));
  if (p <= 0) {
    return null;
  }
  const turning = ramp(sec, cue("crank"), 0.3);
  const spin = Math.max(0, sec - cue("crank")) * 10 * turning;
  const light =
    ramp(sec, cue("light"), 0.3) *
    (1 - ramp(sec, cue("objectWord") - 0.4, 0.4));
  const charge = ramp(sec, cue("battery"), 1);
  const newsOn = sec >= cue("news") && sec < cue("objectWord");
  const led = interpolateColors(
    ramp(sec, cue("force"), 0.3),
    [0, 1],
    ["#ff3b30", "#34d399"],
  );

  return (
    <group position={[0, 4.15 + y, 0.2]} scale={p}>
      <mesh castShadow>
        <boxGeometry args={[2.2, 1.1, 0.8]} />
        <meshStandardMaterial color="#2f3945" roughness={0.45} />
      </mesh>
      <mesh position={[0.6, 0, 0.41]}>
        <circleGeometry args={[0.36, 24]} />
        <meshStandardMaterial color="#11161c" />
      </mesh>
      <mesh position={[-0.65, 0.3, 0.41]}>
        <circleGeometry args={[0.07, 14]} />
        <meshStandardMaterial
          color={led}
          emissive={led}
          emissiveIntensity={1.2}
        />
      </mesh>
      {/* Medidor de batería: se llena con la fuerza de la manivela */}
      <mesh position={[-0.05, 0.32, 0.41]}>
        <planeGeometry args={[0.72, 0.18]} />
        <meshStandardMaterial color="#10151b" />
      </mesh>
      <mesh
        position={[-0.05 - 0.34 * (1 - charge), 0.32, 0.415]}
        scale={[Math.max(0.001, charge), 1, 1]}
      >
        <planeGeometry args={[0.68, 0.13]} />
        <meshStandardMaterial
          color="#34d399"
          emissive="#34d399"
          emissiveIntensity={0.9}
        />
      </mesh>
      <mesh position={[0.9, 1, -0.15]} rotation={[0, 0, -0.15]}>
        <cylinderGeometry args={[0.025, 0.025, 1.1, 8]} />
        <meshStandardMaterial color="#c3ccd5" />
      </mesh>
      {/* Manivela lateral */}
      <group position={[1.15, 0, 0]} rotation={[spin, 0, 0]}>
        <mesh position={[0.05, 0.28, 0]}>
          <boxGeometry args={[0.1, 0.66, 0.12]} />
          <meshStandardMaterial color="#ffb020" />
        </mesh>
        <mesh position={[0.2, 0.55, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.07, 0.07, 0.34, 12]} />
          <meshStandardMaterial color="#ffb020" />
        </mesh>
      </group>
      {/* Luz */}
      {light > 0 ? (
        <mesh position={[-0.82, -0.05, 1.55]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.65, 2.3, 24, 1, true]} />
          <meshStandardMaterial
            color="#fff2a8"
            emissive="#ffe27a"
            emissiveIntensity={1.1}
            transparent
            opacity={light * 0.32}
            depthWrite={false}
            side={2}
          />
        </mesh>
      ) : null}
      {/* Ondas de radio desde la antena */}
      {newsOn
        ? [0, 1, 2].map((i) => {
            const t = (sec * 1.4 + i / 3) % 1;
            return (
              <mesh key={i} position={[1.05, 1.5, -0.15]} scale={0.2 + t * 1}>
                <torusGeometry args={[1, 0.035, 8, 40]} />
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

const FoilPacket: React.FC<{ sec: number }> = ({ sec }) => {
  const { p, y } = dropped(sec, cue("objectWord") - 0.4);
  if (p <= 0) {
    return null;
  }
  const glow = windowed(sec, cue("saves"), cue("pause") + 0.3, 0.4);
  return (
    <mesh position={[0, 5.15 + y, 0.2]} rotation={[0.08, 0.12, 0.04]} scale={p}>
      <boxGeometry args={[1.7, 0.2, 1.1, 8, 1, 6]} />
      <meshStandardMaterial
        color="#e8eef5"
        roughness={0.2}
        metalness={0.3}
        emissive="#ffffff"
        emissiveIntensity={0.1 + glow * 0.75}
      />
    </mesh>
  );
};

const Cash: React.FC<{ sec: number }> = ({ sec }) => {
  const cardsFail = ramp(sec, cue("noWork"), 0.45);
  const cards = ramp(sec, cue("cards") - 0.2, 0.3);

  return (
    <group position={[0.8, 1.1, 1.35]}>
      {[0, 1, 2, 3, 4].map((i) => {
        const { p, y } = dropped(sec, cue("bills") + i * 0.14);
        if (p <= 0) {
          return null;
        }
        return (
          <mesh
            key={i}
            position={[i * 0.04, 0.1 + i * 0.06 + y, 0]}
            rotation={[0, i * 0.08, 0]}
            scale={p}
          >
            <boxGeometry args={[1.4, 0.04, 0.38]} />
            <meshStandardMaterial color="#3f9a5b" roughness={0.75} />
          </mesh>
        );
      })}
      {cards > 0 ? (
        <mesh
          position={[-1.4, 0.7 - cardsFail * 3, 0.15]}
          rotation={[1.2, cardsFail * 2, cardsFail * 1.5]}
          scale={cards}
        >
          <boxGeometry args={[1.1, 0.05, 0.7]} />
          <meshStandardMaterial
            color={interpolateColors(cardsFail, [0, 1], ["#3f6fd0", "#3a4048"])}
          />
        </mesh>
      ) : null}
    </group>
  );
};

export const PackContents: React.FC = () => {
  const sec = useSec();

  return (
    <group>
      <Bottles sec={sec} />
      <Filter sec={sec} />
      <Cans sec={sec} />
      <Rations sec={sec} />
      <Radio sec={sec} />
      <FoilPacket sec={sec} />
      <Cash sec={sec} />
    </group>
  );
};
