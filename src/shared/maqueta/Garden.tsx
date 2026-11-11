import { useMemo } from "react";
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
import { rng } from "../diorama/math";
import type { V3 } from "../diorama/math";
import { M } from "./palette";
import { Ball, Box, Cyl } from "./toon";

const TILE = 6;

// Césped de acuarela: manchas de dos verdes y mechones dibujados sueltos
const grassTexture = (): CanvasTexture => {
  const size = 2048;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
  ctx.fillStyle = M.grass;
  ctx.fillRect(0, 0, size, size);
  const random = rng(11);
  const wrap = (draw: (dx: number, dy: number) => void) => {
    for (let ix = -1; ix <= 1; ix++) {
      for (let iy = -1; iy <= 1; iy++) {
        draw(ix * size, iy * size);
      }
    }
  };
  // Las manchas se pintan en pequeño y se amplían: sale el borde difuso de acuarela sin filtros
  const small = document.createElement("canvas");
  const k = 16;
  small.width = size / k;
  small.height = size / k;
  const sctx = small.getContext("2d") as CanvasRenderingContext2D;
  sctx.fillStyle = M.grass;
  sctx.fillRect(0, 0, small.width, small.height);
  for (let i = 0; i < 46; i++) {
    const x = (random() * size) / k;
    const y = (random() * size) / k;
    const rx = (90 + random() * 220) / k;
    const ry = (60 + random() * 150) / k;
    const rot = random() * Math.PI;
    sctx.fillStyle = i % 3 === 0 ? "#9bdc66" : M.grass2;
    sctx.globalAlpha = 0.5 + random() * 0.35;
    for (let ix = -1; ix <= 1; ix++) {
      for (let iy = -1; iy <= 1; iy++) {
        sctx.beginPath();
        sctx.ellipse(
          x + (ix * size) / k,
          y + (iy * size) / k,
          rx,
          ry,
          rot,
          0,
          Math.PI * 2,
        );
        sctx.fill();
      }
    }
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(small, 0, 0, size, size);
  ctx.strokeStyle = M.grassDark;
  ctx.lineCap = "round";
  ctx.lineWidth = 5;
  for (let i = 0; i < 150; i++) {
    const x = random() * size;
    const y = random() * size;
    const s = 16 + random() * 14;
    wrap((dx, dy) => {
      ctx.beginPath();
      ctx.moveTo(x + dx - s * 0.5, y + dy - s);
      ctx.lineTo(x + dx - s * 0.15, y + dy);
      ctx.moveTo(x + dx, y + dy - s * 1.25);
      ctx.lineTo(x + dx, y + dy);
      ctx.moveTo(x + dx + s * 0.5, y + dy - s);
      ctx.lineTo(x + dx + s * 0.15, y + dy);
      ctx.stroke();
    });
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(240 / TILE, 240 / TILE);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
};

// Sol alto y duro; la sombra se tiñe de azul con un plano de sombra sobre el césped
export const Sun: React.FC<{ center?: V3; span?: number }> = ({
  center = [0, 0, 0],
  span = 7,
}) => (
  <>
    <hemisphereLight args={["#ffffff", "#9fb4ff", 1.15]} />
    <directionalLight
      position={[center[0] - 5, center[1] + 12, center[2] + 4.5]}
      intensity={2.6}
      color="#fff6e0"
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-span}
      shadow-camera-right={span}
      shadow-camera-top={span}
      shadow-camera-bottom={-span}
      shadow-camera-near={1}
      shadow-camera-far={40}
      shadow-bias={-0.0004}
      shadow-normalBias={0.02}
    >
      <object3D attach="target" position={center} />
    </directionalLight>
  </>
);

export const Lawn: React.FC = () => {
  const texture = useMemo(grassTexture, []);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[240, 240]} />
        <meshBasicMaterial map={texture} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.004, 0]}
        receiveShadow
        renderOrder={1}
      >
        <planeGeometry args={[240, 240]} />
        <shadowMaterial color={M.shadow} opacity={0.82} depthWrite={false} />
      </mesh>
    </>
  );
};

// Muro bajo de ladrillo claro al fondo
export const BackWall: React.FC<{
  z?: number;
  x?: number;
  length?: number;
}> = ({ z = -4.2, x = 0, length = 16 }) => {
  const rows = 4;
  const bw = 0.62;
  const bh = 0.2;
  const count = Math.ceil(length / bw);
  return (
    <group position={[x, 0, z]}>
      <Box
        position={[0, (rows * bh) / 2, 0]}
        size={[length, rows * bh, 0.32]}
        color={M.wall}
        ink={0.02}
      />
      <Box
        position={[0, rows * bh + 0.04, 0]}
        size={[length + 0.1, 0.08, 0.42]}
        color="#f3ead8"
        ink={0.02}
      />
      {new Array(rows).fill(0).map((_, row) =>
        new Array(count).fill(0).map((__, i) => (
          <mesh
            key={`${row}-${i}`}
            position={[
              -length / 2 + (i + (row % 2 ? 0.5 : 0)) * bw,
              row * bh + bh / 2,
              0.162,
            ]}
          >
            <planeGeometry args={[0.02, bh]} />
            <meshBasicMaterial color="#b9ab90" />
          </mesh>
        )),
      )}
      {new Array(rows - 1).fill(0).map((_, row) => (
        <mesh key={row} position={[0, (row + 1) * bh, 0.162]}>
          <planeGeometry args={[length, 0.02]} />
          <meshBasicMaterial color="#b9ab90" />
        </mesh>
      ))}
    </group>
  );
};

// Árbol de copa redonda como una bola
export const BallTree: React.FC<{ position: V3; scale?: number }> = ({
  position,
  scale = 1,
}) => (
  <group position={position} scale={scale}>
    <Cyl
      position={[0, 0.55, 0]}
      r={0.13}
      r2={0.1}
      h={1.1}
      color="#8a5a34"
      ink={0.025}
    />
    <Ball position={[0, 1.65, 0]} r={0.85} color="#4fae3c" ink={0.03} />
  </group>
);

// Banderín en un poste
export const Pennant: React.FC<{ position: V3; sec: number }> = ({
  position,
  sec,
}) => {
  const sway = Math.sin(sec * 2.2) * 0.12;
  return (
    <group position={position}>
      <Cyl
        position={[0, 0.7, 0]}
        r={0.03}
        h={1.4}
        color={M.metal}
        ink={0.015}
      />
      <Ball position={[0, 1.42, 0]} r={0.05} color={M.metalDark} ink={0.012} />
      <group position={[0, 1.22, 0]} rotation={[0, sway, 0]}>
        <mesh
          position={[0.24, 0, 0]}
          rotation={[0, 0, -Math.PI / 2]}
          scale={[1, 1, 0.12]}
          castShadow
        >
          <coneGeometry args={[0.16, 0.48, 3]} />
          <meshToonMaterial color="#e5372b" />
        </mesh>
      </group>
    </group>
  );
};

// Valla corta de madera
export const Fence: React.FC<{
  position: V3;
  rotation?: V3;
  posts?: number;
}> = ({ position, rotation, posts = 5 }) => (
  <group position={position} rotation={rotation}>
    {new Array(posts).fill(0).map((_, i) => (
      <Box
        key={i}
        position={[i * 0.34, 0.3, 0]}
        size={[0.14, 0.6, 0.06]}
        color="#f4efe4"
        ink={0.015}
      />
    ))}
    <Box
      position={[((posts - 1) * 0.34) / 2, 0.38, -0.04]}
      size={[posts * 0.34, 0.07, 0.04]}
      color="#f4efe4"
      ink={0.012}
    />
  </group>
);
