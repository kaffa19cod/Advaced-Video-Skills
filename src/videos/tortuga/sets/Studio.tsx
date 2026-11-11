import { Easing, interpolate } from "remotion";
import * as THREE from "three";
import { capsuleProgress } from "../../../shared/diorama/DataCapsule";
import { Motes } from "../../../shared/diorama/Atmosphere";
import { canvasTexture, dioramaMat, glowTexture } from "../../../shared/diorama/materials";
import { ramp } from "../../../shared/timing";
import { CAPSULES } from "../overlays";
import { Tortoise } from "../props/Tortoise";
import { cue } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Sombra elíptica bajo el objeto
const shadowTexture = () =>
  canvasTexture("ellipse-shadow", 256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(0,0,0,0.85)");
    g.addColorStop(0.6, "rgba(0,0,0,0.4)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });

const Floor: React.FC<{ width?: number }> = ({ width = 2.6 }) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <circleGeometry args={[30, 48]} />
      <meshStandardMaterial color="#0f2a31" roughness={1} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
      <planeGeometry args={[width, width * 0.45]} />
      <meshBasicMaterial map={shadowTexture()} transparent depthWrite={false} />
    </mesh>
  </>
);

const Museum: React.FC<{ sec: number }> = ({ sec }) => {
  const stone = dioramaMat("#3b3f3a", { rim: 0.8 });
  const brass = dioramaMat("#b8733a", { rim: 1.2, roughness: 0.4 });
  const drop = interpolate(sec, [cue("llevan"), cue("llevan") + 0.7], [1.2, 0], {
    ...clamp,
    easing: Easing.bezier(0.2, 0.8, 0.3, 1),
  });
  const glass = ramp(sec, cue("museo"), 0.5);
  return (
    <group>
      <mesh position={[0, 0.35, 0]} material={stone} castShadow>
        <boxGeometry args={[1.5, 0.7, 1.0]} />
      </mesh>
      <mesh position={[0, 0.5, 0.505]} material={brass}>
        <boxGeometry args={[0.4, 0.1, 0.01]} />
      </mesh>
      <group position={[0, 0.7 + drop, 0]}>
        <Tortoise scale={0.55} neck={0.55} rotationY={0.9} />
      </group>
      <mesh position={[0, 1.25, 0]}>
        <boxGeometry args={[1.45, 1.1, 0.95]} />
        <meshStandardMaterial
          color="#bfe9ea"
          transparent
          opacity={0.12 * glass}
          roughness={0.05}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 1.81, 0]} material={stone}>
        <boxGeometry args={[1.5, 0.04, 1.0]} />
      </mesh>
    </group>
  );
};

const Ship: React.FC<{ sec: number }> = ({ sec }) => {
  const hull = dioramaMat("#1b2326", { rim: 1.1 });
  const deck = dioramaMat("#d8cbb0", { rim: 0.8 });
  const funnel = dioramaMat("#b8733a", { rim: 1.1 });
  const sink = ramp(sec, cue("hundiera"), 2.2, Easing.in(Easing.quad));
  const tilt = ramp(sec, cue("hundiera") - 0.2, 1.2);
  return (
    <group>
      <group position={[0, 0.55 - sink * 1.2, 0]} rotation={[0, 0.35, -tilt * 0.45]}>
        <mesh material={hull} castShadow>
          <boxGeometry args={[2.0, 0.32, 0.36]} />
        </mesh>
        <mesh position={[1.08, 0, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[0.18, 0.18, 1]} material={hull}>
          <coneGeometry args={[1, 0.6, 4]} />
        </mesh>
        <mesh position={[-0.1, 0.24, 0]} material={deck}>
          <boxGeometry args={[1.5, 0.16, 0.3]} />
        </mesh>
        {[-0.6, -0.2, 0.2, 0.6].map((x) => (
          <group key={x} position={[x, 0.48, 0]}>
            <mesh material={funnel}>
              <cylinderGeometry args={[0.06, 0.07, 0.36, 14]} />
            </mesh>
            <mesh position={[0, 0.16, 0]} material={hull}>
              <cylinderGeometry args={[0.062, 0.062, 0.06, 14]} />
            </mesh>
          </group>
        ))}
      </group>
      {/* agua oscura */}
      <mesh position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.6, 48]} />
        <meshStandardMaterial color="#123540" transparent opacity={0.9} roughness={0.85} />
      </mesh>
    </group>
  );
};

const pageTexture = () =>
  canvasTexture("book-page", 512, 640, (ctx, w, h) => {
    ctx.fillStyle = "#e8d6b0";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(90,70,54,0.35)";
    for (let y = 70; y < h - 40; y += 34) {
      if (y > 190 && y < 470) {
        continue;
      }
      ctx.fillRect(50, y, w - 100 - ((y * 7) % 90), 10);
    }
    // silueta de tortuga
    ctx.fillStyle = "#5a4636";
    ctx.beginPath();
    ctx.ellipse(w / 2, 360, 150, 95, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(w / 2 - 150, 350, 300, 20);
    ctx.beginPath();
    ctx.ellipse(w / 2 + 180, 300, 34, 26, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 26;
    ctx.strokeStyle = "#5a4636";
    ctx.beginPath();
    ctx.moveTo(w / 2 + 120, 340);
    ctx.lineTo(w / 2 + 170, 305);
    ctx.stroke();
    for (const x of [-100, -40, 50, 110]) {
      ctx.fillRect(w / 2 + x - 14, 365, 28, 50);
    }
  });

const blankTexture = () =>
  canvasTexture("book-blank", 512, 640, (ctx, w, h) => {
    ctx.fillStyle = "#e8d6b0";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(90,70,54,0.35)";
    for (let y = 70; y < h - 40; y += 34) {
      ctx.fillRect(50, y, w - 100 - ((y * 13) % 120), 10);
    }
  });

const Book: React.FC<{ sec: number }> = ({ sec }) => {
  const cover = dioramaMat("#5a2f22", { rim: 1.0 });
  const open = ramp(sec, cue("libros") + 0.3, 0.9);
  const fade = ramp(sec, cue("extinta"), 0.6);
  const angle = (1 - open) * 1.3 + 0.18;
  const page = pageTexture();
  const blank = blankTexture();
  const dim = new THREE.Color("#ffffff").lerp(new THREE.Color("#5d6a6a"), fade);
  return (
    <group position={[0, 0.3, 0]} rotation={[0.35, 0, 0]}>
      {[-1, 1].map((side) => (
        <group key={side} rotation={[0, 0, side * angle]}>
          <mesh position={[side * 0.62, 0, 0]} material={cover} castShadow>
            <boxGeometry args={[1.26, 0.04, 1.6]} />
          </mesh>
          <mesh position={[side * 0.6, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.18, 1.5]} />
            <meshStandardMaterial map={side > 0 ? page : blank} color={side > 0 ? dim : "#ffffff"} roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const Blood: React.FC<{ sec: number }> = ({ sec }) => {
  const fill = ramp(sec, cue("sangre"), 1.4, Easing.inOut(Easing.cubic));
  const stand = dioramaMat("#5a4636", { rim: 0.9 });
  const tex = glowTexture();
  const glint = interpolate(sec - cue("sangre"), [1.2, 1.5, 2.2], [0, 1, 0], clamp);
  return (
    <group>
      <mesh position={[0, 0.1, 0]} material={stand} castShadow>
        <cylinderGeometry args={[0.55, 0.6, 0.2, 32]} />
      </mesh>
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 1.8, 32, 1, true]} />
        <meshStandardMaterial color="#cfeff0" transparent opacity={0.22} roughness={0.05} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.25 + 0.75 * fill, 0]} scale={[1, Math.max(fill, 0.001), 1]}>
        <cylinderGeometry args={[0.215, 0.215, 1.5, 32]} />
        <meshStandardMaterial color="#8a0f16" emissive="#ff3a2a" emissiveIntensity={0.25} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.24, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial color="#8a0f16" roughness={0.3} />
      </mesh>
      <sprite position={[0.1, 0.3 + 1.5 * fill, 0.3]} scale={[0.6, 0.6, 1]}>
        <spriteMaterial map={tex} color="#ffcf7a" transparent opacity={glint} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
};

const Helix: React.FC<{ color: string; sec: number; offset: number; glow: number }> = ({ color, sec, offset, glow }) => {
  const mat = dioramaMat(color, { rim: 1.2, emissive: color, emissiveIntensity: 0.15 + glow * 0.6 });
  const rung = dioramaMat("#e8d6b0", { rim: 0.8, emissive: "#ffcf7a", emissiveIntensity: glow * 0.5 });
  const items = [];
  for (let i = 0; i < 18; i++) {
    const y = 0.2 + i * 0.11;
    const a = i * 0.55 + sec * 1.2 + offset;
    const r = 0.26;
    items.push(
      <group key={i} position={[0, y, 0]} rotation={[0, a, 0]}>
        <mesh position={[r, 0, 0]} material={mat}>
          <sphereGeometry args={[0.055, 12, 8]} />
        </mesh>
        <mesh position={[-r, 0, 0]} material={mat}>
          <sphereGeometry args={[0.055, 12, 8]} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} material={rung}>
          <cylinderGeometry args={[0.018, 0.018, r * 2, 6]} />
        </mesh>
      </group>,
    );
  }
  return <group>{items}</group>;
};

const Dna: React.FC<{ sec: number }> = ({ sec }) => {
  const together = ramp(sec, cue("comparan"), 1.0, Easing.inOut(Easing.cubic));
  const match = ramp(sec, cue("n1906b"), 0.5);
  const gap = 0.55 - together * 0.12;
  const enter = ramp(sec, cue("genoma"), 0.5);
  return (
    <group scale={enter}>
      <group position={[-gap, 0, 0]}>
        <Helix color="#f4a340" sec={sec} offset={0} glow={match} />
      </group>
      <group position={[gap, 0, 0]}>
        <Helix color="#6fd3d8" sec={sec} offset={0} glow={match} />
      </group>
    </group>
  );
};

const Lock: React.FC<{ sec: number }> = ({ sec }) => {
  const iron = dioramaMat("#3e3a34", { rim: 1.0, roughness: 0.6 });
  const rust = dioramaMat("#5a4636", { rim: 1.0 });
  const brass = dioramaMat("#ffcf7a", { rim: 1.3, roughness: 0.35, emissive: "#f4a340", emissiveIntensity: 0.15 });
  const enter = ramp(sec, cue("llave") + 0.4, 1.0);
  const insert = ramp(sec, cue("cerradura") - 0.3, 0.8);
  const turn = ramp(sec, cue("gira"), 0.45, Easing.bezier(0.3, 0, 0.2, 1));
  const lift = ramp(sec, cue("gira") + 0.35, 0.4, Easing.out(Easing.back(2)));
  const keyX = 1.8 - enter * 0.8 - insert * 0.62;
  return (
    <group position={[0, 0.25, 0]}>
      {/* candado viejo */}
      <mesh position={[0, 0.65, 0]} material={iron} castShadow>
        <boxGeometry args={[0.9, 0.8, 0.36]} />
      </mesh>
      <mesh position={[0, 0.65, 0.185]} material={rust}>
        <boxGeometry args={[0.6, 0.55, 0.01]} />
      </mesh>
      <group position={[0, 1.05 + lift * 0.28, 0]}>
        <mesh material={iron} castShadow>
          <torusGeometry args={[0.3, 0.06, 12, 24, Math.PI]} />
        </mesh>
        <mesh position={[0.3, -0.12, 0]} material={iron}>
          <cylinderGeometry args={[0.06, 0.06, 0.24, 12]} />
        </mesh>
        <mesh position={[-0.3, -0.12 - lift * 0.0, 0]} material={iron}>
          <cylinderGeometry args={[0.06, 0.06, 0.24, 12]} />
        </mesh>
      </group>
      {/* llave nueva */}
      <group position={[keyX, 0.6, 0.0]} rotation={[turn * Math.PI / 2, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[0.42, 0, 0]} material={brass}>
          <cylinderGeometry args={[0.04, 0.04, 0.84, 12]} />
        </mesh>
        <mesh position={[0.95, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={brass}>
          <torusGeometry args={[0.14, 0.045, 12, 24]} />
        </mesh>
        {[0.06, 0.16, 0.26].map((x, i) => (
          <mesh key={x} position={[x, -0.06 - (i % 2) * 0.03, 0]} material={brass}>
            <boxGeometry args={[0.06, 0.1 + (i % 2) * 0.06, 0.04]} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

const Lineages: React.FC<{ sec: number }> = ({ sec }) => {
  const same = ramp(sec, cue("linaje") + 0.5, 0.5);
  const capsule = CAPSULES.filter((c) => c.unit === "linajes")[0];
  const count = capsuleProgress(capsule, sec) * 13;
  const shells = [];
  const positions: [number, number][] = [];
  for (let i = 0; i < 15; i++) {
    const row = i < 5 ? 0 : i < 10 ? 1 : 2;
    const col = i - row * 5;
    positions.push([(col - 2) * 0.47, (row - 1) * 0.55]);
  }
  for (let i = 0; i < 15; i++) {
    const [x, z] = positions[i];
    const pair = i === 7 || i === 2;
    const lit = pair ? same : Math.max(0, Math.min(1, count - (i > 7 ? i - 2 : i > 2 ? i - 1 : i)));
    shells.push(
      <group key={i} position={[x, 0, z]}>
        <Tortoise scale={0.22} neck={0.3} rotationY={0.6} glow={lit} glowCool={pair ? 0 : 1} />
      </group>,
    );
  }
  return <group>{shells}</group>;
};

export const StudioSet: React.FC<{ sec: number; shot: string }> = ({ sec, shot }) => {
  const unique = ramp(sec, cue("unica") + 0.6, 0.4);
  return (
    <group>
      <hemisphereLight args={["#4f8f94", "#0b1f26", 1.2]} />
      <spotLight
        position={[0, 6, 1.2]}
        angle={0.55}
        penumbra={0.8}
        intensity={70}
        decay={2}
        color="#ffc27a"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-1, 2, -6]} intensity={1.6} color="#ffad57" />
      <directionalLight position={[3, 2, 6]} intensity={0.35} color="#6fb8bd" />
      <Floor width={shot === "lineage" ? 4.2 : 2.8} />
      {shot === "museum" ? <Museum sec={sec} /> : null}
      {shot === "ship" ? <Ship sec={sec} /> : null}
      {shot === "book" ? <Book sec={sec} /> : null}
      {shot === "blood" ? <Blood sec={sec} /> : null}
      {shot === "dna" ? <Dna sec={sec} /> : null}
      {shot === "lock" ? <Lock sec={sec} /> : null}
      {shot === "lineage" ? <Lineages sec={sec} /> : null}
      {shot === "unique" ? <Tortoise scale={0.75} neck={0.5 + unique * 0.25} rotationY={0.7} glow={unique * 0.5} /> : null}
      <Motes sec={sec} count={36} seed={51} center={[0, 0.2, 0]} spread={[4, 3.2, 3]} size={0.03} />
    </group>
  );
};
