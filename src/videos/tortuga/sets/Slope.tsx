import { interpolate } from "remotion";
import * as THREE from "three";
import { Motes, SunGlow } from "../../../shared/diorama/Atmosphere";
import { canvasTexture, dioramaMat, glowTexture } from "../../../shared/diorama/materials";
import { PALETTE } from "../../../shared/diorama/palette";
import { ramp } from "../../../shared/timing";
import { Bush, Cactus, Peak, Rocks } from "../props/Nature";
import { Person } from "../props/Person";
import { Tortoise } from "../props/Tortoise";
import { AUDIO_DURATION_SEC, cue } from "../timing";
import { SunsetLights } from "./Lights";

const SUN: [number, number, number] = [-12, 5, -60];

// Fase de mordida: el plano de cierre usa el tiempo contado desde el final
const biteAt = (t: number) => {
  const cycle = 2.2;
  const p = (((t % cycle) + cycle) % cycle) / cycle;
  return p < 0.35 ? p / 0.35 : 0;
};

const lavaTexture = () =>
  canvasTexture("lava", 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#ff7a1a";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#5a1c08";
    ctx.lineWidth = 7;
    let s = 11;
    const r = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
    for (let i = 0; i < 70; i++) {
      ctx.beginPath();
      let x = r() * w;
      let y = r() * h;
      ctx.moveTo(x, y);
      for (let k = 0; k < 4; k++) {
        x += (r() - 0.5) * 120;
        y += (r() - 0.5) * 120;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  });

const LavaWave: React.FC<{ sec: number; at: number; y: number; reach: number }> = ({ sec, at, y, reach }) => {
  const grow = ramp(sec, at, 1.3);
  if (grow <= 0) {
    return null;
  }
  const cool = ramp(sec, at + 1.0, 2.5);
  const length = 4 + grow * reach;
  const tex = lavaTexture();
  return (
    <mesh position={[0, y, -18 + length / 2]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[22, length]} />
      <meshStandardMaterial
        map={tex}
        color={new THREE.Color("#ffffff").lerp(new THREE.Color("#3a2a24"), cool * 0.85)}
        emissive="#ff6a10"
        emissiveMap={tex}
        emissiveIntensity={1.6 * (1 - cool * 0.8)}
        roughness={0.6}
      />
    </mesh>
  );
};

const Footprints: React.FC<{ sec: number }> = ({ sec }) => {
  const mat = dioramaMat("#120c08", { rim: 0, emissive: "#b8733a", emissiveIntensity: 0.12 });
  const prints: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const t = i / 9;
    const x = -2.6 + t * 5;
    const z = 3.0 - t * 6 + Math.sin(t * 3) * 0.6;
    prints.push([x + (i % 2 ? 0.35 : -0.35), z]);
  }
  const start = cue("huellas");
  const dung = cue("huellas") + 0.6;
  return (
    <group>
      {prints.map(([x, z], i) => {
        const a = ramp(sec, start - 0.1 + i * 0.09, 0.2);
        return a > 0 ? (
          <mesh key={i} position={[x, 0.012, z]} rotation={[-Math.PI / 2, 0, 0.6]} scale={[0.34 * a, 0.46 * a, 1]} material={mat}>
            <circleGeometry args={[1, 18]} />
          </mesh>
        ) : null;
      })}
      {[[1.2, -0.6], [1.45, -0.4], [1.3, -0.25]].map(([x, z], i) => {
        const a = ramp(sec, dung + i * 0.1, 0.3);
        return a > 0 ? (
          <mesh key={`d${i}`} position={[x, 0.06, z]} scale={[0.2 * a, 0.12 * a, 0.16 * a]} material={dioramaMat("#3a2e22", { rim: 0.8 })}>
            <sphereGeometry args={[1, 10, 8]} />
          </mesh>
        ) : null;
      })}
    </group>
  );
};

// Hojas que saltan al cortar: trayectorias fijas
const Leaves: React.FC<{ sec: number; from: number; origin: [number, number, number] }> = ({ sec, from, origin }) => {
  const mat = dioramaMat("#4f7a46", { rim: 1.2 });
  const items = [];
  for (let i = 0; i < 26; i++) {
    const launch = from + (i % 13) * 0.3;
    const t = sec - launch;
    if (t < 0 || t > 1.4) {
      continue;
    }
    const ang = i * 2.4;
    const vx = Math.cos(ang) * 1.3;
    const vz = Math.sin(ang) * 0.9;
    const vy = 2.2 + (i % 5) * 0.3;
    items.push(
      <mesh
        key={i}
        position={[origin[0] + vx * t, origin[1] + vy * t - 4.5 * t * t, origin[2] + vz * t]}
        rotation={[t * 6 + i, t * 4, i]}
        scale={[0.09, 0.05, 0.015]}
        material={mat}
      >
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>,
    );
  }
  return <group>{items}</group>;
};

const BUSH_AT: [number, number, number] = [2.6, 0, -1.4];

export const SlopeSet: React.FC<{ sec: number; shot: string }> = ({ sec, shot }) => {
  const ground = dioramaMat("#2b2420", { rim: 0, roughness: 1 });
  const mound = dioramaMat("#2a2a26", { rim: 0 });
  const isOpen = shot === "open" || shot === "close";
  const isMale = shot === "y1906" || shot === "male" || shot === "shell";
  const isFemale = shot === "bushes" || shot === "female" || shot === "face" || shot === "rangers";
  const showMain = isOpen || shot === "rock" || isMale || shot === "above";
  const showBushes = isFemale;

  // Tortuga principal
  let neck = 0.95;
  let bite = 0;
  if (isOpen) {
    bite = biteAt(shot === "close" ? sec - AUDIO_DURATION_SEC : sec);
  } else if (shot === "rock") {
    neck = 0.95 - ramp(sec, cue("quieta"), 0.8) * 0.9;
  } else if (isMale) {
    neck = 0.55 + ramp(sec, cue("macho"), 0.8) * 0.3;
  } else if (shot === "above") {
    bite = biteAt(sec - cue("mordiendo"));
  }
  const shellGlow =
    shot === "shell" ? Math.min(ramp(sec, cue("caparazon"), 0.3), 1 - ramp(sec, cue("silla") + 0.6, 0.5)) : 0;

  // Hembra entre los arbustos
  const emerge = ramp(sec, cue("mueve"), 1.2);
  const walkOut = ramp(sec, cue("hembra") + 0.2, 3.5);
  const fx = BUSH_AT[0] + (1.75 - BUSH_AT[0]) * walkOut;
  const fz = BUSH_AT[2] + (0.0 - BUSH_AT[2]) * walkOut;
  const femaleWalk = walkOut > 0 && walkOut < 1 ? (sec - cue("hembra")) * 5 : 0;

  // Explorador de 1906
  const climb = ramp(sec, cue("y1906"), 4.5);
  const explorerX = -2.2 + climb * 0.9;
  const explorerZ = 6.2 - climb * 3.4;
  const explorerWalk = climb > 0 && climb < 1 ? (sec - cue("y1906")) * 5 : 0;

  const swingA = Math.max(0, Math.sin((sec - cue("y2019")) * 9)) * 1.6;
  const swingB = Math.max(0, Math.sin((sec - cue("y2019")) * 9 + 1.7)) * 1.6;

  const glowTex = glowTexture();

  return (
    <group>
      <fog attach="fog" args={[PALETTE.fog, 9, 70]} />
      <SunsetLights sun={[SUN[0] * 0.3, 8, SUN[2] * 0.3]} />
      <SunGlow position={SUN} size={55} />
      {/* suelo y lomas */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={ground} receiveShadow>
        <circleGeometry args={[140, 64]} />
      </mesh>
      {[[-16, -20, 8], [14, -22, 9], [-30, -40, 12], [24, -34, 12]].map(([x, z, r], i) => (
        <mesh key={i} position={[x, -r * 0.55, z]} scale={[1, 0.75, 1]} material={mound}>
          <sphereGeometry args={[r, 32, 16]} />
        </mesh>
      ))}
      {/* volcán y siluetas lejanas */}
      <Peak position={[34, 0, -80]} radius={40} height={28} top={0.15} color="#1d2726" />
      <Peak position={[-40, 0, -95]} radius={34} height={14} top={0.2} color="#1a2322" />
      <Peak position={[-45, 0, -60]} radius={22} height={10} top={0.25} color="#202a28" />
      <Rocks seed={4} count={40} area={[-9, 9, -10, 7]} />
      <Rocks seed={9} count={12} area={[-14, 14, -26, -10]} size={[0.6, 1.6]} />
      {/* cactus */}
      {(showMain && !isMale) || shot === "empty" || shot === "lava" || shot === "tracks" ? (
        <Cactus position={[2.05, 0, -0.45]} scale={0.85} seed={2} />
      ) : null}
      <Cactus position={[-1.9, 0, -1.6]} scale={1.25} seed={5} />
      <Cactus position={[-3.4, 0, 1.6]} scale={1.0} seed={8} />
      <Cactus position={[4.2, 0, -3.2]} scale={1.4} seed={12} />
      <Cactus position={[-0.6, 0, -5]} scale={1.5} seed={15} />
      <Cactus position={[6, 0, 1.5]} scale={1.1} seed={21} />
      <Cactus position={[-6, 0, -3]} scale={1.6} seed={25} />
      {showMain ? (
        <Tortoise
          position={[0, 0, 0]}
          rotationY={isMale ? 1.2 : 1.75}
          scale={isMale ? 1.15 : 1}
          neck={neck}
          bite={bite}
          glow={shellGlow}
        />
      ) : null}
      {isMale ? (
        <Person position={[explorerX, 0, explorerZ]} rotationY={Math.PI - 0.3} hat backpack walk={explorerWalk} />
      ) : null}
      {showBushes ? (
        <>
          <Tortoise
            position={[fx, 0, fz]}
            rotationY={-0.55}
            scale={0.72}
            neck={0.15 + emerge * 0.5}
            walk={femaleWalk}
            eye={shot === "face" ? ramp(sec, cue("fernanda") + 0.4, 0.4) : 0}
          />
          <Bush position={[BUSH_AT[0] - 0.6, 0, BUSH_AT[2] + 0.4]} seed={3} scale={0.7} shake={1 - ramp(sec, cue("mueve") + 1.5, 0.5)} sec={sec} />
          <Bush position={[BUSH_AT[0] + 0.9, 0, BUSH_AT[2] - 0.2]} seed={6} scale={0.75} shake={shot === "bushes" ? 1 - ramp(sec, cue("hembra"), 0.4) : 0} sec={sec} />
          <Bush position={[BUSH_AT[0] - 0.3, 0, BUSH_AT[2] - 1.1]} seed={10} scale={0.8} />
          <Bush position={[0.4, 0, -2.2]} seed={13} scale={0.8} />
          <Bush position={[-1.2, 0, -1.4]} seed={17} scale={0.7} />
        </>
      ) : null}
      {shot === "rangers" ? (
        <>
          <Person position={[0.3, 0, -0.2]} rotationY={1.3} swing={swingA} machete />
          <Person position={[-1.0, 0, 0.6]} rotationY={1.1} swing={swingB} machete hat />
          <Leaves sec={sec} from={cue("guardaparques")} origin={[1.3, 1.1, -0.6]} />
        </>
      ) : null}
      {shot === "lava" ? (
        <>
          <LavaWave sec={sec} at={cue("lavaCubre")} y={0.03} reach={20} />
          <LavaWave sec={sec} at={cue("otra") - 0.1} y={0.06} reach={20} />
        </>
      ) : null}
      {shot === "tracks" ? <Footprints sec={sec} /> : null}
      {/* polvo en la luz */}
      <Motes sec={sec} count={70} seed={31} center={[0, 0.3, 0]} spread={[12, 3.2, 8]} size={0.035} />
      {/* brillo del punto que señala la voz */}
      {shot === "face" ? (
        <sprite position={[1.1, 0.86, 1.18]} scale={[0.5, 0.5, 1]}>
          <spriteMaterial
            map={glowTex}
            color="#ffcf7a"
            transparent
            opacity={0.5 * interpolate(sec - cue("fernanda"), [0.3, 0.6, 1.2], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ) : null}
    </group>
  );
};
