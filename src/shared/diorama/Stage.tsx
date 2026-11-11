import { useMemo } from "react";
import { C } from "./palette";
import { rng } from "./math";
import type { V3 } from "./math";

// Luz del estilo: cálida y baja por detrás, relleno verde azulado por delante
export const SunsetLights: React.FC<{ dim?: number; center?: V3 }> = ({
  dim = 0,
  center = [0, 0, 0],
}) => {
  const k = 1 - dim * 0.8;
  return (
    <>
      <hemisphereLight args={["#3f8f9c", "#0b1f26", 1.5 - dim * 0.7]} />
      <directionalLight
        position={[center[0] + 5, center[1] + 3.2, center[2] - 9]}
        intensity={5.2 * k}
        color={C.warm}
      >
        <object3D attach="target" position={center} />
      </directionalLight>
      <directionalLight
        position={[center[0] - 6, center[1] + 2.5, center[2] - 5]}
        intensity={1.6 * k}
        color={C.warm2}
      >
        <object3D attach="target" position={center} />
      </directionalLight>
      <directionalLight
        position={[center[0] - 3, center[1] + 5, center[2] + 8]}
        intensity={1.25}
        color="#8fd0d6"
      >
        <object3D attach="target" position={center} />
      </directionalLight>
    </>
  );
};

// Plano de estudio: foco cálido cenital, contraluz naranja y sombra verde azulada
export const StudyLights: React.FC<{ warm?: number }> = ({ warm = 1 }) => (
  <>
    <hemisphereLight args={["#3f8f9c", "#0b1f26", 1.3]} />
    <directionalLight position={[0.6, 7, 1.5]} intensity={2.3 * warm} color={C.warm2} />
    <directionalLight position={[3.5, 1.6, -6]} intensity={4.6 * warm} color={C.warm} />
    <directionalLight position={[-4, 1.2, -5]} intensity={2.2 * warm} color={C.warm} />
    <directionalLight position={[-2.5, 2.5, 6]} intensity={0.8} color="#7fc4cc" />
  </>
);

// Sombra elíptica bajo el objeto
export const BlobShadow: React.FC<{
  position?: V3;
  radius?: number;
  opacity?: number;
}> = ({ position = [0, 0.01, 0], radius = 1, opacity = 0.5 }) => (
  <group position={position} rotation={[-Math.PI / 2, 0, 0]}>
    <mesh scale={[radius * 1.25, radius * 0.8, 1]}>
      <circleGeometry args={[1, 40]} />
      <meshBasicMaterial color="#020a0d" transparent opacity={opacity * 0.45} depthWrite={false} />
    </mesh>
    <mesh scale={[radius * 0.85, radius * 0.52, 1]} position={[0, 0, 0.002]}>
      <circleGeometry args={[1, 40]} />
      <meshBasicMaterial color="#020a0d" transparent opacity={opacity * 0.6} depthWrite={false} />
    </mesh>
  </group>
);

type GroundProps = {
  color?: string;
  seed?: number;
  // Siluetas grandes al fondo
  hills?: boolean;
  stones?: number;
  size?: number;
  z?: number;
};

// Suelo del diorama con piedras sueltas y siluetas lejanas
export const Ground: React.FC<GroundProps> = ({
  color = "#28413d",
  seed = 3,
  hills = true,
  stones = 26,
  size = 400,
  z = 0,
}) => {
  const rocks = useMemo(() => {
    const random = rng(seed);
    return new Array(stones).fill(0).map(() => {
      const near = random() < 0.45;
      return {
        x: (random() - 0.5) * (near ? 7 : 16),
        z: near ? 1.2 + random() * 3 : -2 - random() * 9,
        s: 0.06 + random() * (near ? 0.16 : 0.3),
        r: random() * 6,
      };
    });
  }, [seed, stones]);
  const ridge = useMemo(() => {
    const random = rng(seed + 40);
    return new Array(9).fill(0).map((_, i) => ({
      x: -72 + i * 18 + random() * 8,
      z: -70 - random() * 40,
      w: 16 + random() * 16,
      h: 7 + random() * 12,
    }));
  }, [seed]);

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, z]}>
        <planeGeometry args={[size, size]} />
        <meshStandardMaterial color={color} roughness={1} />
      </mesh>
      {rocks.map((rock, i) => (
        <mesh
          key={i}
          position={[rock.x, rock.s * 0.45, rock.z + z]}
          rotation={[rock.r, rock.r * 2, 0]}
          scale={[rock.s * 1.3, rock.s * 0.8, rock.s]}
        >
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color={C.earth} roughness={1} />
        </mesh>
      ))}
      {hills
        ? ridge.map((hill, i) => (
            <mesh key={i} position={[hill.x, -1, hill.z + z]} scale={[hill.w, hill.h, hill.w * 0.6]}>
              <sphereGeometry args={[1, 24, 14]} />
              <meshBasicMaterial color={i % 2 ? "#143c47" : "#1b4a54"} />
            </mesh>
          ))
        : null}
    </>
  );
};
