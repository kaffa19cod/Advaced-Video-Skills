import { useMemo } from "react";
import * as THREE from "three";
import { canvasTexture, dioramaMat } from "../../../shared/diorama/materials";

// Escudos del caparazón con anillos de crecimiento, dibujados una vez
const shellTexture = () =>
  canvasTexture("tortoise-shell", 1024, 512, (ctx, w, h) => {
    ctx.fillStyle = "#22190f";
    ctx.fillRect(0, 0, w, h);
    const rows = [
      { y0: 0, y1: 0.2, n: 1 },
      { y0: 0.2, y1: 0.55, n: 5 },
      { y0: 0.55, y1: 0.86, n: 8 },
      { y0: 0.86, y1: 1, n: 22 },
    ];
    rows.forEach((row, r) => {
      for (let j = 0; j < row.n * 2; j++) {
        const i = j % row.n;
        const x0 = ((i + (r % 2) * 0.5) / row.n) * w - (j >= row.n ? w : 0);
        const cw = w / row.n;
        const cy = (row.y0 + row.y1) * 0.5 * h;
        const ch = (row.y1 - row.y0) * h;
        for (let k = 4; k >= 0; k--) {
          const f = k / 4;
          ctx.fillStyle = k % 2 === 0 ? "#7a5c40" : "#3f2f22";
          const rw = (cw - 10) * (0.25 + 0.75 * f);
          const rh = (ch - 10) * (0.25 + 0.75 * f);
          ctx.beginPath();
          const x = x0 + cw / 2 - rw / 2;
          const y = cy - rh / 2;
          const rad = Math.min(rw, rh) * 0.45;
          ctx.moveTo(x + rad, y);
          ctx.arcTo(x + rw, y, x + rw, y + rh, rad);
          ctx.arcTo(x + rw, y + rh, x, y + rh, rad);
          ctx.arcTo(x, y + rh, x, y, rad);
          ctx.arcTo(x, y, x + rw, y, rad);
          ctx.fill();
        }
        ctx.fillStyle = "#7d6047";
        ctx.beginPath();
        ctx.ellipse(x0 + cw / 2, cy, cw * 0.1, ch * 0.1, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  });

// Cúpula en forma de silla de montar: el borde delantero se levanta
const useSaddleDome = () =>
  useMemo(() => {
    const geo = new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      let y = pos.getY(i);
      const z = pos.getZ(i);
      const front = Math.max(0, z);
      const lift = 0.2 * front * front * (1 - y);
      y = y * 0.78 + lift;
      pos.setXYZ(i, x * 1.0, y, z * 1.25);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

export type TortoiseProps = {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  // 0 cabeza recogida, 1 cuello estirado hacia arriba
  neck?: number;
  // 0..1 ciclo de mordida
  bite?: number;
  // fase de la caminata (0 = quieta)
  walk?: number;
  // brillo del caparazón 0..1
  glow?: number;
  // 0..1 color del brillo: 0 cálido, 1 frío
  glowCool?: number;
  // brillo en el ojo
  eye?: number;
};

const SKIN = "#5d5747";

export const Tortoise: React.FC<TortoiseProps> = ({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  neck = 0.6,
  bite = 0,
  walk = 0,
  glow = 0,
  glowCool = 0,
  eye = 0,
}) => {
  const dome = useSaddleDome();
  const shell = dioramaMat("#ffffff", { map: shellTexture(), rim: 1.1, roughness: 0.7 });
  const glowColor = glowCool > 0.5 ? "#6fd3d8" : "#ffb45c";
  const skin = dioramaMat(SKIN, { rim: 1.0 });
  const dark = dioramaMat("#2a2620", { rim: 0.6 });
  const step = Math.sin(walk);
  const step2 = Math.sin(walk + Math.PI);
  const neckAngle = -0.2 - neck * 0.75 + Math.sin(bite * Math.PI * 2) * 0.22 * (bite > 0 ? 1 : 0);
  const neckLen = 0.55 + neck * 0.55;
  const legs: [number, number, number, number][] = [
    [0.62, 0.72, step, 1],
    [-0.62, 0.72, step2, 1],
    [0.62, -0.72, step2, 0.9],
    [-0.62, -0.72, step, 0.9],
  ];

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <group position={[0, 0.42 + Math.abs(step) * 0.03, 0]}>
        <mesh geometry={dome} material={shell} castShadow />
        {glow > 0 ? (
          <mesh geometry={dome} scale={1.02}>
            <meshBasicMaterial
              color={glowColor}
              transparent
              opacity={glow * 0.55}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ) : null}
        {/* borde del caparazón */}
        <mesh position={[0, 0.02, 0]} scale={[1.02, 0.12, 1.27]} material={dark}>
          <sphereGeometry args={[1, 32, 12]} />
        </mesh>
        {/* vientre */}
        <mesh position={[0, -0.08, 0]} scale={[0.86, 0.2, 1.1]} material={skin}>
          <sphereGeometry args={[1, 24, 12]} />
        </mesh>
      </group>
      {legs.map(([x, z, s, k], i) => (
        <group key={i} position={[x, 0.42, z]} rotation={[s * 0.25, 0, 0]}>
          <mesh position={[0, -0.22, 0]} material={skin} castShadow>
            <cylinderGeometry args={[0.17 * k, 0.2 * k, 0.48, 12]} />
          </mesh>
          <mesh position={[0, -0.44, 0.03]} scale={[1, 0.45, 1.1]} material={skin}>
            <sphereGeometry args={[0.2 * k, 12, 8]} />
          </mesh>
        </group>
      ))}
      {/* cola */}
      <mesh position={[0, 0.35, -1.25]} rotation={[-0.9, 0, 0]} material={skin}>
        <coneGeometry args={[0.08, 0.3, 8]} />
      </mesh>
      {/* cuello y cabeza */}
      <group position={[0, 0.5, 1.12]} rotation={[neckAngle, 0, 0]}>
        <mesh position={[0, 0, neckLen / 2]} rotation={[Math.PI / 2, 0, 0]} material={skin} castShadow>
          <cylinderGeometry args={[0.11, 0.16, neckLen, 12]} />
        </mesh>
        <group position={[0, 0.02, neckLen]}>
          <mesh scale={[0.2, 0.19, 0.27]} position={[0, 0.05, 0.12]} material={skin}>
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>
          <mesh scale={[0.13, 0.05, 0.1]} position={[0, -0.04, 0.3]} material={dark}>
            <sphereGeometry args={[1, 12, 8]} />
          </mesh>
          {[1, -1].map((side) => (
            <mesh key={side} position={[0.16 * side, 0.1, 0.17]}>
              <sphereGeometry args={[0.032, 10, 8]} />
              <meshStandardMaterial
                color="#0a0a0a"
                emissive="#ffcf7a"
                emissiveIntensity={eye * 2.2}
              />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};
