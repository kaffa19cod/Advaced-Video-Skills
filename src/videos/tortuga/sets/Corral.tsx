import { SunGlow } from "../../../shared/diorama/Atmosphere";
import { canvasTexture, dioramaMat } from "../../../shared/diorama/materials";
import { PALETTE } from "../../../shared/diorama/palette";
import { ramp } from "../../../shared/timing";
import { Bush, Peak } from "../props/Nature";
import { Person } from "../props/Person";
import { Tortoise } from "../props/Tortoise";
import { cue } from "../timing";
import { SunsetLights } from "./Lights";

// Vetas de madera
const woodTexture = () =>
  canvasTexture("wood", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#b8733a";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      ctx.strokeStyle = i % 2 ? "rgba(90,70,54,0.55)" : "rgba(255,207,122,0.25)";
      ctx.lineWidth = 2 + (i % 3);
      ctx.beginPath();
      for (let y = 0; y <= h; y += 8) {
        const x = (i / 26) * w + Math.sin(y * 0.05 + i) * 4;
        if (y === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    }
  });

export const CorralSet: React.FC<{ sec: number }> = ({ sec }) => {
  const ground = dioramaMat("#3b3026", { rim: 0, roughness: 1 });
  const wood = dioramaMat("#ffffff", { map: woodTexture(), rim: 0.9 });
  const roof = dioramaMat("#5a4636", { rim: 0.8 });
  const posts = [];
  const R = 3.4;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    posts.push(
      <mesh key={i} position={[Math.cos(a) * R, 0.45, Math.sin(a) * R]} material={wood} castShadow>
        <boxGeometry args={[0.14, 0.9, 0.14]} />
      </mesh>,
    );
  }
  const rails = [];
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) / 16) * Math.PI * 2;
    const len = 2 * R * Math.sin(Math.PI / 16);
    for (const y of [0.35, 0.72]) {
      rails.push(
        <mesh
          key={`${i}-${y}`}
          position={[Math.cos(a) * R, y, Math.sin(a) * R]}
          rotation={[0, -a, 0]}
          material={wood}
          castShadow
        >
          <boxGeometry args={[0.08, 0.1, len]} />
        </mesh>,
      );
    }
  }
  const walk = ramp(sec, cue("hoy"), 4.3);
  return (
    <group>
      <fog attach="fog" args={[PALETTE.fog, 10, 80]} />
      <SunsetLights sun={[-6, 7, -20]} />
      <SunGlow position={[-14, 4, -60]} size={50} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={ground} receiveShadow>
        <circleGeometry args={[120, 48]} />
      </mesh>
      <Peak position={[-20, 0, -70]} radius={30} height={14} color="#1d2726" />
      <Peak position={[30, 0, -80]} radius={28} height={10} color="#1a2322" />
      {posts}
      {rails}
      {/* cobertizo */}
      <group position={[-4.5, 0, -6]}>
        <mesh position={[0, 0.9, 0]} material={wood}>
          <boxGeometry args={[2.6, 1.8, 1.8]} />
        </mesh>
        <mesh position={[0, 2.05, 0]} rotation={[0, 0, 0]} material={roof}>
          <boxGeometry args={[3.0, 0.15, 2.2]} />
        </mesh>
      </group>
      <Bush position={[4.5, 0, -4]} seed={41} scale={1.3} />
      <Bush position={[-2.5, 0, -8]} seed={43} scale={1.6} />
      <Tortoise position={[-0.6 + walk * 1.0, 0, 0.2]} rotationY={1.4} scale={0.72} neck={0.45} walk={walk < 1 ? sec * 4 : 0} />
      <Person position={[-1.6, 0, -4.4]} rotationY={0.3} hat />
      <Person position={[0.4, 0, -4.8]} rotationY={-0.2} scale={0.95} />
    </group>
  );
};
