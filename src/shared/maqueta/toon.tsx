import {
  BackSide,
  DataTexture,
  DoubleSide,
  NearestFilter,
  RedFormat,
} from "three";
import { M } from "./palette";
import type { V3 } from "../diorama/math";

// Sombreado por tramos: tres tonos por material
let ramp: DataTexture | null = null;
export const toonRamp = (): DataTexture => {
  if (!ramp) {
    ramp = new DataTexture(new Uint8Array([120, 200, 255]), 3, 1, RedFormat);
    ramp.minFilter = NearestFilter;
    ramp.magFilter = NearestFilter;
    ramp.needsUpdate = true;
  }
  return ramp;
};

export const Toon: React.FC<{
  color: string;
  opacity?: number;
  emissive?: string;
  glow?: number;
}> = ({ color, opacity = 1, emissive, glow = 0 }) => (
  <meshToonMaterial
    color={color}
    gradientMap={toonRamp()}
    transparent={opacity < 1}
    opacity={opacity}
    emissive={emissive ?? "#000000"}
    emissiveIntensity={glow}
  />
);

const Ink: React.FC = () => (
  <meshBasicMaterial color={M.line} side={BackSide} />
);

type Common = {
  position?: V3;
  rotation?: V3;
  color: string;
  // Grosor del contorno en metros (0 = sin contorno)
  ink?: number;
  shadow?: boolean;
  opacity?: number;
  emissive?: string;
  glow?: number;
};

// Caja con contorno por casco invertido
export const Box: React.FC<Common & { size: V3 }> = ({
  position,
  rotation,
  size,
  color,
  ink = 0.02,
  shadow = true,
  opacity,
  emissive,
  glow,
}) => (
  <group position={position} rotation={rotation}>
    <mesh castShadow={shadow} receiveShadow>
      <boxGeometry args={size} />
      <Toon color={color} opacity={opacity} emissive={emissive} glow={glow} />
    </mesh>
    {ink > 0 ? (
      <mesh>
        <boxGeometry
          args={[size[0] + ink * 2, size[1] + ink * 2, size[2] + ink * 2]}
        />
        <Ink />
      </mesh>
    ) : null}
  </group>
);

// Cilindro vertical (eje Y) con contorno
export const Cyl: React.FC<
  Common & { r: number; r2?: number; h: number; seg?: number }
> = ({
  position,
  rotation,
  r,
  r2,
  h,
  seg = 28,
  color,
  ink = 0.02,
  shadow = true,
  opacity,
  emissive,
  glow,
}) => (
  <group position={position} rotation={rotation}>
    <mesh castShadow={shadow} receiveShadow>
      <cylinderGeometry args={[r2 ?? r, r, h, seg]} />
      <Toon color={color} opacity={opacity} emissive={emissive} glow={glow} />
    </mesh>
    {ink > 0 ? (
      <mesh>
        <cylinderGeometry args={[(r2 ?? r) + ink, r + ink, h + ink * 2, seg]} />
        <Ink />
      </mesh>
    ) : null}
  </group>
);

export const Ball: React.FC<Common & { r: number; scale?: V3 }> = ({
  position,
  rotation,
  r,
  scale = [1, 1, 1],
  color,
  ink = 0.02,
  shadow = true,
  opacity,
  emissive,
  glow,
}) => (
  <group position={position} rotation={rotation}>
    <mesh castShadow={shadow} receiveShadow scale={scale}>
      <sphereGeometry args={[r, 32, 20]} />
      <Toon color={color} opacity={opacity} emissive={emissive} glow={glow} />
    </mesh>
    {ink > 0 ? (
      <mesh
        scale={[scale[0] + ink / r, scale[1] + ink / r, scale[2] + ink / r]}
      >
        <sphereGeometry args={[r, 32, 20]} />
        <Ink />
      </mesh>
    ) : null}
  </group>
);

// Línea blanca de movimiento: un arco fino (plano XZ por defecto)
export const Arc: React.FC<{
  position?: V3;
  rotation?: V3;
  r: number;
  from?: number;
  length?: number;
  width?: number;
  color?: string;
  opacity?: number;
}> = ({
  position,
  rotation,
  r,
  from = 0,
  length = Math.PI / 2,
  width = 0.02,
  color = "#ffffff",
  opacity = 1,
}) => (
  <mesh position={position} rotation={rotation}>
    <ringGeometry args={[r - width / 2, r + width / 2, 32, 1, from, length]} />
    <meshBasicMaterial
      color={color}
      side={DoubleSide}
      transparent
      opacity={opacity}
      depthWrite={false}
    />
  </mesh>
);

// Raya de movimiento
export const Dash: React.FC<{
  position?: V3;
  rotation?: V3;
  length: number;
  width?: number;
  color?: string;
  opacity?: number;
}> = ({
  position,
  rotation,
  length,
  width = 0.02,
  color = "#ffffff",
  opacity = 1,
}) => (
  <mesh position={position} rotation={rotation}>
    <boxGeometry args={[width, length, width]} />
    <meshBasicMaterial
      color={color}
      transparent
      opacity={opacity}
      depthWrite={false}
    />
  </mesh>
);

// Flecha azul simple para una fuerza: apunta hacia +Y local, `length` crece desde la base
export const Arrow: React.FC<{
  position?: V3;
  rotation?: V3;
  length: number;
  thick?: number;
  color?: string;
  opacity?: number;
}> = ({
  position,
  rotation,
  length,
  thick = 0.035,
  color = M.arrow,
  opacity = 1,
}) => {
  const head = thick * 3.2;
  const shaft = Math.max(0.001, length - head);
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, shaft / 2, 0]}>
        <cylinderGeometry args={[thick, thick, shaft, 12]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} />
      </mesh>
      <mesh position={[0, shaft + head / 2, 0]}>
        <coneGeometry args={[thick * 2.4, head, 16]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} />
      </mesh>
      <mesh position={[0, shaft / 2, 0]}>
        <cylinderGeometry
          args={[thick + 0.008, thick + 0.008, shaft + 0.016, 12]}
        />
        <meshBasicMaterial
          color="#ffffff"
          side={BackSide}
          transparent
          opacity={opacity}
        />
      </mesh>
      <mesh position={[0, shaft + head / 2, 0]}>
        <coneGeometry args={[thick * 2.4 + 0.012, head + 0.024, 16]} />
        <meshBasicMaterial
          color="#ffffff"
          side={BackSide}
          transparent
          opacity={opacity}
        />
      </mesh>
    </group>
  );
};
