import { random } from "remotion";
import { ramp } from "../../shared/timing";
import { Ball, P, smooth, type V3 } from "./kit";
import { cruise, stopMotion, type Motion, type Stop } from "./motion";
import { BigNum, Bubble, BrakeBar, RouteMap, Speedo, Stamp, StickerCard, Tag, Zzz } from "./overlays";
import { Driver, NOVATO } from "./people";
import { Baffle, Hatchback, Rowboat, Truck, type TruckProps } from "./trucks";
import { Bowl, Farm, Germ, LANE_A, LANE_B, Ramp, RAMP_R, STOP_X, Street, TankInside, TestTrack, Water } from "./world";
import { AUDIO_DURATION_SEC, w } from "./timing";

export type Light = "day" | "ice" | "inside";
export type Frame = { p: V3; ry: number };

export type Shot = {
  at: number;
  key: string;
  light: Light;
  bg?: string;
  fog?: [string, number, number] | null;
  cam: [V3, V3];
  cam2?: [V3, V3];
  fov?: number;
  near?: number;
  follow?: (sec: number) => Frame;
  shake?: (sec: number) => number;
  render: (sec: number) => React.ReactNode;
  overlay?: (sec: number, fps: number) => React.ReactNode;
};

const s = (i: number, off = -0.06) => w(i) + off;

// --- Frenadas (todas sincronizadas con la voz) ---
export const EV: Record<string, Stop> = {
  hook: { stop: w(14) + 0.35, brakeDur: 1.9, speed: 2.6, wave: 1, period: 1.2, decay: 1.5, shove: 1.1 },
  replay: { stop: w(70), brakeDur: 1.2, speed: 6, wave: 1, period: 1.1, decay: 1.2, shove: 0.8 },
  cut: { stop: w(108) - 0.2, brakeDur: 2.3, speed: 7, wave: 1, period: 1.25, decay: 2.4, shove: 0.9 },
  half: { stop: w(151), brakeDur: 1.6, speed: 7, wave: 1, period: 1.3, decay: 2.2, shove: 0.6 },
  hatch: { stop: w(169), brakeDur: 2.6, speed: 7, wave: 0.15, period: 1.2, decay: 1 },
  hatchHit: { stop: w(189) - 0.25, brakeDur: 0.6, speed: 0.4, wave: 1.1, period: 1.4, decay: 2, shove: 4.4, shoveDur: 2.4 },
  ice: { stop: w(219), brakeDur: 1.6, speed: 6, wave: 1.1, period: 1.4, decay: 2.2, shove: 11, shoveDur: 3.2 },
  anita: { stop: w(244), brakeDur: 4.5, speed: 7, wave: 0.15, period: 1.2, decay: 1 },
  cmp: { stop: w(377), brakeDur: 1.6, speed: 7, wave: 1.1, period: 1.25, decay: 2.2 },
  final: { stop: w(508), brakeDur: 7.5, speed: 8, wave: 0.12, period: 1.2, decay: 1 },
  idle: { stop: -10, wave: 0 },
};

// la frenada con el coche: primero se detiene lejos y luego la ola lo empuja hacia la defensa
const hatchMotion = (sec: number): Motion => {
  const a = stopMotion(sec, EV.hatch);
  if (sec < EV.hatchHit.stop - 0.6) return a;
  const b = stopMotion(sec, EV.hatchHit);
  return { x: b.x + 0.02, pitch: b.pitch, wave: b.wave, braking: 0, speed: 0 };
};

// rebote suave de la última frenada y del alto de Anita
const gentle = (sec: number, ev: Stop): Motion => {
  const m = stopMotion(sec, ev);
  const u = sec - ev.stop;
  const bob = u > 0 ? 0.25 * Math.exp(-u / 0.9) * Math.sin(u * 5) : 0;
  return { ...m, wave: m.wave + bob, pitch: m.pitch + bob * 0.008 };
};

const HATCH_X = STOP_X - 2.4; // centro del coche
const HATCH_GAP_X = HATCH_X - 2.05 - 4.9; // defensa delantera del camión al detenerse

// --- Escenas ---
type TownOpts = {
  milk?: Motion;
  milkX0?: number;
  gas?: Motion | null;
  hatch?: boolean;
  ice?: number;
  milkTank?: TruckProps["tank"];
  gasTank?: TruckProps["tank"];
  people?: TruckProps["people"];
  roll?: number;
  red?: boolean;
  noMilk?: boolean;
};

const Town: React.FC<{ sec: number; o: TownOpts }> = ({ sec, o }) => {
  const m = o.milk ?? stopMotion(sec, EV.idle);
  const x0 = o.milkX0 ?? STOP_X - 0.5;
  return (
    <group>
      <Street ice={o.ice} lightRed={o.red ?? true} />
      {o.noMilk ? null : <Truck
        p={[x0, 0, LANE_A]}
        sec={sec}
        x={m.x}
        pitch={m.pitch}
        bodyRoll={o.roll ?? 0}
        cab="milk"
        tank={{ wave: m.wave, fill: 0.25, ...o.milkTank }}
        people={o.people ?? { left: "calm", right: "sleep" }}
      />}
      {o.gas !== null ? (
        <Truck p={[STOP_X - 0.5, 0, LANE_B]} sec={sec} x={(o.gas ?? stopMotion(sec, EV.idle)).x} cab="gas" tank={{ baffles: 5, fill: 0.85, ...o.gasTank }} people={{ left: "calm", right: "calm", leftLook: "novato", rightLook: "novato" }} />
      ) : null}
      {o.hatch ? <Hatchback p={[HATCH_X, 0, LANE_A]} /> : null}
    </group>
  );
};

const milkFrame = (x0: number, mo: (sec: number) => Motion, z = LANE_A) => (sec: number): Frame => ({ p: [x0 + mo(sec).x, 0, z], ry: 0 });
const atLight = (ev: Stop) => milkFrame(STOP_X - 0.5, (t) => stopMotion(t, ev));

// Cámaras relativas al camión (mira a +X; conductor a -Z, copiloto a +Z)
const CAB_DRIVER: [V3, V3] = [[-0.55, 3.0, -0.9], [-3.65, 2.55, -0.55]];
const CAB_DRIVER2: [V3, V3] = [[-0.9, 2.95, -0.8], [-3.65, 2.55, -0.55]];
const CAB_ANITA: [V3, V3] = [[-0.55, 3.0, 0.9], [-3.65, 2.55, 0.55]];
const CAB_ANITA2: [V3, V3] = [[-0.9, 2.95, 0.8], [-3.65, 2.55, 0.55]];
const CAB_BOTH: [V3, V3] = [[3.2, 3.15, 0], [-3.4, 2.75, 0]];
const CAB_BOTH2: [V3, V3] = [[2.4, 3.05, 0], [-3.4, 2.75, 0]];
const CUT_34: [V3, V3] = [[-2.5, 4.6, 5.9], [-12.5, 2.2, 0]];
const CUT_34b: [V3, V3] = [[-4.5, 5.2, 6.1], [-13, 2.1, 0]];
const CUT_REAR: [V3, V3] = [[-33, 12, -14], [-11, 2.0, 0]];
const CUT_FRONTCAP: [V3, V3] = [[-1, 5.2, -8.5], [-9, 2.3, 0]];

const cutTank = (fill: number) => ({ cutaway: 1, fill });

const Inside: React.FC<{ sec: number; extras?: React.ReactNode; head?: boolean; spray?: number; ghost?: number }> = ({ sec, extras, head, spray = 0, ghost = 0 }) => (
  <group>
    <TankInside />
    {head ? (
      <group position={[0, 1.0, -1.0]} rotation={[Math.PI / 2, 0, 0]}>
        <Driver look={NOVATO} mood="shock" sec={sec} ry={0} gaze={[0, 0]} headOnly />
      </group>
    ) : null}
    {ghost > 0 ? (
      <group position={[2, 0, 0]}>
        <Baffle x={0} r={1.18} color={P.red} opacity={0.55 * ghost} />
      </group>
    ) : null}
    {spray > 0
      ? Array.from({ length: 70 }).map((_, i) => {
          const life = (sec * 0.9 + random(`sp${i}`)) % 1;
          const a = random(`sa${i}`) * Math.PI * 2;
          const v = 1.4 + random(`sv${i}`) * 1.2;
          const x = Math.cos(a) * v * life + random(`sx${i}`) * 6 - 3;
          const z = Math.sin(a) * v * life * 0.5;
          const y = 0.95 - 2.2 * life * life;
          if (y < -1.1) return null;
          return <Ball key={i} p={[x, y, z]} r={0.025} c="#bfe7ff" ink={0} glow={0.4 * spray} />;
        })
      : null}
    {extras}
  </group>
);

// Primer plano de un agujero del rompeolas con restos y gérmenes
const HoleClose: React.FC<{ sec: number; residue: number; germs: number }> = ({ sec, residue, germs }) => (
  <group>
    <TankInside light={0.8} />
    <Baffle x={0} r={1.18} color="#c3ccd8" />
    {Array.from({ length: 14 }).map((_, i) => {
      const a = (i / 14) * Math.PI * 2;
      const rr = 1.18 * 0.28;
      const k = smooth(i / 20, i / 20 + 0.3, residue);
      return k > 0 ? <Ball key={i} p={[-0.04, Math.sin(a) * rr, Math.cos(a) * rr]} r={0.035 + random(`rz${i}`) * 0.03} c="#f1e2a2" s={[0.6, k, k]} ink={0.008} /> : null;
    })}
    {[
      [0.2, 0.25, "#7bd36a"],
      [-0.27, 0.12, "#b07ae8"],
      [0.05, -0.33, "#ff8a5a"],
      [-0.2, -0.22, "#5ac8f0"],
      [0.32, -0.08, "#f0c43a"],
    ].map(([y, z, c], i) =>
      germs > i * 0.15 ? (
        <group key={i} position={[-0.12, y as number, z as number]} rotation={[0, -Math.PI / 2, 0]}>
          <Germ p={[0, 0, 0]} c={c as string} sec={sec} seed={i} s={0.8 * smooth(i * 0.15, i * 0.15 + 0.2, germs)} />
        </group>
      ) : null,
    )}
  </group>
);

// rampa: el camión avanza por el arco
const rampFrame = (from: number, a0: number, speed: number) => (sec: number): Frame => {
  const a = a0 + ((sec - from) * speed) / RAMP_R;
  return { p: [Math.cos(a) * RAMP_R, 0, -Math.sin(a) * RAMP_R], ry: a + Math.PI / 2 };
};
const RampScene: React.FC<{ sec: number; f: Frame; roll: number; cut?: number; speed: number }> = ({ sec, f, roll, cut = 0 }) => (
  <group>
    <Ramp />
    <Truck p={f.p} ry={f.ry} sec={sec} x={0} bodyRoll={roll * 0.06} cab="milk" tank={{ cutaway: cut, fill: 0.5, roll: roll * 0.55, wave: 0.1 * Math.sin(sec * 2) }} people={{ left: "worried", right: "sleep" }} />
  </group>
);

const farmCruise = (from: number) => (sec: number) => cruise(sec, from, 6);
const farmFrame = (from: number) => (sec: number): Frame => ({ p: [-20 + farmCruise(from)(sec).x, 0, 1.6], ry: 0 });
const FarmScene: React.FC<{ sec: number; from: number; fill: number }> = ({ sec, from, fill }) => {
  const m = farmCruise(from)(sec);
  return (
    <group>
      <Farm sec={sec} />
      <Truck p={[-20, 0, 1.6]} sec={sec} x={m.x} pitch={0} cab="milk" tank={{ fill, wave: m.wave }} people={{ left: "calm", right: "sleep" }} />
    </group>
  );
};

const TestScene: React.FC<{ sec: number; tipAt: number }> = ({ sec, tipAt }) => {
  const tip = smooth(tipAt, tipAt + 1.1, sec);
  const ang = tip * tip * 1.45;
  const m = cruise(Math.min(sec, tipAt + 0.6), tipAt - 2, 7);
  const lift = Math.sin(ang) * 0.4;
  return (
    <group>
      <TestTrack />
      <group position={[m.x - 6, lift * 0, 1.3]} rotation={[ang, 0, 0]}>
        <group position={[0, 0, -1.3]}>
          <Truck p={[0, 0, 0]} sec={sec} x={0} bodyRoll={0.05 * (1 - tip)} cab="test" tank={{ cutaway: 0, fill: 0.5 }} people={{ left: "shock", right: "shock", leftLook: "novato", rightLook: "novato" }} />
        </group>
      </group>
    </group>
  );
};

const bowlBg = "radial-gradient(circle at 50% 40%, #ffe9c9 0%, #f3c993 80%)";
const insideBg = "#cfd6df";
const WATER_BG = "linear-gradient(#a8ddd2 0%, #ffe6c8 60%, #ffd7b0 100%)";

export const SHOTS: Shot[] = [
  // 0 · Gancho: camión de leche y pipa llegando al semáforo
  {
    at: 0,
    key: "hook",
    light: "day",
    cam: [[24, 2.6, -5.5], [7, 2.4, 3.6]],
    cam2: [[21.5, 2.4, -4.5], [7, 2.4, 3.6]],
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.hook), gas: stopMotion(sec, { ...EV.hook, wave: 0, shove: 0 }) }} />,
  },
  // 1 · Pisas el freno
  {
    at: s(8),
    key: "cab",
    light: "day",
    follow: atLight(EV.hook),
    cam: CAB_DRIVER,
    cam2: CAB_DRIVER2,
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.hook), gas: stopMotion(sec, { ...EV.hook, wave: 0, shove: 0 }), people: { left: "worried", right: "sleep", noGlass: true } }} />,
    overlay: (sec) => <BrakeBar sec={sec} from={s(8)} until={s(12)} level={ramp(sec, w(10), 0.4)} />,
  },
  // 2 · Un segundo después: la leche sigue avanzando dentro del tanque
  {
    at: s(12),
    key: "cut",
    light: "day",
    follow: atLight(EV.hook),
    cam: CUT_34,
    cam2: CUT_34b,
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.hook), gas: null, milkTank: cutTank(0.25) }} />,
  },
  // 3 · ...la leche te devuelve el golpe
  {
    at: s(18),
    key: "low",
    light: "day",
    cam: [[14, 0.7, -4.2], [4, 1.8, 1.6]],
    cam2: [[13, 0.8, -3.6], [5, 1.8, 1.6]],
    shake: (sec) => 0.06 * Math.max(0, 1 - (sec - w(18)) * 1.5),
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.hook), gas: stopMotion(sec, { ...EV.hook, wave: 0, shove: 0 }), people: { left: "shock", right: "sleep" } }} />,
  },
  // 4 · Justo a tu lado, una pipa llena de gasolina
  {
    at: s(21),
    key: "top",
    light: "day",
    cam: [[16, 30, 3.8], [3, 0, 3.8]],
    cam2: [[15, 27, 3.8], [3, 0, 3.8]],
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.hook), gas: stopMotion(sec, { ...EV.hook, wave: 0, shove: 0 }) }} />,
    overlay: (sec) => (
      <>
        <Tag sec={sec} from={w(26)} until={s(30)} text="GASOLINA" x={300} y={560} tx={420} ty={800} />
        <Tag sec={sec} from={w(22)} until={s(30)} text="LECHE" x={760} y={560} tx={680} ty={800} color={P.white} />
      </>
    ),
  },
  // 5 · hace exactamente el mismo alto
  {
    at: s(30),
    key: "gas",
    light: "day",
    cam: [[19, 2.4, 13], [7, 2.2, 5.6]],
    cam2: [[17.5, 2.2, 12], [7, 2.2, 5.6]],
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.hook), gas: stopMotion(sec, { ...EV.hook, wave: 0, shove: 0 }) }} />,
  },
  // 6 · y no se mueve ni un centímetro
  {
    at: s(35),
    key: "gaswheel",
    light: "day",
    cam: [[9.5, 0.8, 9.8], [8.6, 0.7, 6.4]],
    cam2: [[9.3, 0.75, 9.2], [8.6, 0.65, 6.4]],
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.hook), gas: stopMotion(sec, { ...EV.hook, wave: 0, shove: 0 }) }} />,
    overlay: (sec) => <Tag sec={sec} from={w(39)} until={s(42)} text="0 cm" x={540} y={520} tx={540} ty={900} size={70} />,
  },
  // 7 · Tu instructora, Anita
  {
    at: s(42),
    key: "cab",
    light: "day",
    follow: atLight(EV.hook),
    cam: CAB_ANITA2,
    cam2: CAB_ANITA,
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.hook), people: { left: "calm", right: "half", noGlass: true, rightGaze: [-1, 0] } }} />,
    overlay: (sec) => <Tag sec={sec} from={w(44)} until={s(45)} text="ANITA" x={540} y={420} tx={540} ty={700} color={P.white} size={60} />,
  },
  // 8 · lleva 30 años transportando leche
  {
    at: s(45),
    key: "cab2",
    light: "day",
    follow: atLight(EV.hook),
    cam: [[-1.0, 2.9, 1.0], [-3.65, 2.4, 0.55]],
    cam2: [[-1.3, 2.85, 0.85], [-3.65, 2.4, 0.55]],
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.hook), people: { left: "calm", right: "half", noGlass: true } }} />,
    overlay: (sec, fps) => <BigNum sec={sec} fps={fps} from={w(46)} until={s(50)} text="30 AÑOS" sub="LLEVANDO LECHE" />,
  },
  // 9 · Toda su lección de esta mañana
  {
    at: s(50),
    key: "front",
    light: "day",
    follow: atLight(EV.hook),
    cam: CAB_BOTH,
    cam2: CAB_BOTH2,
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.hook), people: { left: "calm", right: "half" } }} />,
  },
  // 10 · se resumió en tres palabras: «No me despiertes»
  {
    at: s(56),
    key: "cab",
    light: "day",
    follow: atLight(EV.hook),
    cam: CAB_ANITA,
    cam2: CAB_ANITA2,
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.hook), people: { left: "calm", right: sec > w(61) ? "half" : "calm", noGlass: true } }} />,
    overlay: (sec) => (
      <>
        <Bubble sec={sec} from={w(61)} until={s(64)} text="NO" x={260} y={330} />
        <Bubble sec={sec} from={w(62)} until={s(64)} text="ME" x={540} y={300} />
        <Bubble sec={sec} from={w(63)} until={s(64)} text="DESPIERTES" x={760} y={420} />
      </>
    ),
  },
  // 11 · y ya está dormida
  {
    at: s(64),
    key: "cab2",
    light: "day",
    follow: atLight(EV.hook),
    cam: [[-0.6, 3.0, 0.9], [-3.65, 2.5, 0.55]],
    cam2: [[-0.9, 2.95, 0.8], [-3.65, 2.5, 0.55]],
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.hook), people: { left: "calm", right: "sleep", noGlass: true } }} />,
    overlay: (sec) => <Zzz sec={sec} from={w(65)} until={s(68)} x={620} y={560} />,
  },
  // 12 · Esto es lo que te golpea
  {
    at: s(68),
    key: "cut",
    light: "day",
    follow: atLight(EV.replay),
    cam: CUT_FRONTCAP,
    cam2: [[-3.5, 3.4, -4.6], [-8, 2.5, 0]],
    shake: (sec) => 0.04 * smooth(w(70), w(70) + 0.2, sec) * Math.max(0, 1 - (sec - w(70)) * 1.2),
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.replay), gas: null, milkTank: cutTank(0.3) }} />,
  },
  // 13 · Después de pasar por la primera granja
  {
    at: s(74),
    key: "farm",
    light: "day",
    follow: farmFrame(w(74) - 1),
    cam: [[6, 5, 18], [-6, 2.5, 0]],
    cam2: [[2, 4.5, 16], [-7, 2.5, 0]],
    render: (sec) => <FarmScene sec={sec} from={w(74) - 1} fill={0.25} />,
    overlay: (sec) => <RouteMap sec={sec} from={w(74)} until={s(81)} at={0.05 + 0.1 * ramp(sec, w(76), 1.4)} done={1} />,
  },
  // 14 · tu tanque apenas va a un cuarto de su capacidad
  {
    at: s(81),
    key: "cutside",
    light: "day",
    follow: farmFrame(w(74) - 1),
    cam: [[-12.3, 4.5, -31], [-12.3, 2.2, 0]],
    cam2: [[-12.3, 4.2, -28], [-12.3, 2.2, 0]],
    render: (sec) => (
      <group>
        <Farm sec={sec} />
        <Truck p={[-20, 0, 1.6]} sec={sec} x={farmCruise(w(74) - 1)(sec).x} cab="milk" tank={{ ...cutTank(0.25), wave: 0.08 * Math.sin(sec * 2.5) }} people={{ left: "calm", right: "sleep" }} />
      </group>
    ),
    overlay: (sec, fps) => <BigNum sec={sec} fps={fps} from={w(86)} until={s(91)} text="¼" sub="DE SU CAPACIDAD" color={P.yellow} y={330} />,
  },
  // 15 · así que la leche tiene espacio para agarrar vuelo
  {
    at: s(91),
    key: "cut",
    light: "day",
    follow: farmFrame(w(74) - 1),
    cam: [[-5.5, 4.6, -6], [-12, 2.6, 0]],
    cam2: [[-8, 4.2, -5.5], [-13, 2.6, 0]],
    render: (sec) => (
      <group>
        <Farm sec={sec} />
        <Truck p={[-20, 0, 1.6]} sec={sec} x={farmCruise(w(74) - 1)(sec).x} cab="milk" tank={{ ...cutTank(0.25), wave: 0.35 * Math.sin(sec * 3.1) }} people={{ left: "calm", right: "sleep" }} />
      </group>
    ),
    overlay: (sec) => <Tag sec={sec} from={w(96)} until={s(100)} text="ESPACIO" x={540} y={560} tx={560} ty={830} />,
  },
  // 16 · Cuando frenas
  {
    at: s(100),
    key: "cab",
    light: "day",
    follow: atLight(EV.cut),
    cam: CAB_DRIVER2,
    cam2: CAB_DRIVER,
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.cut), gas: null, people: { left: "worried", right: "sleep", noGlass: true } }} />,
    overlay: (sec) => <BrakeBar sec={sec} from={s(100)} until={s(102)} level={0.2 + 0.7 * ramp(sec, w(101), 0.3)} />,
  },
  // 17 · el líquido sigue avanzando y se estrella contra el frente del tanque
  {
    at: s(102),
    key: "cut",
    light: "day",
    follow: atLight(EV.cut),
    cam: CUT_34,
    cam2: [[-1, 4.3, -8.5], [-10.5, 2.3, 0]],
    shake: (sec) => 0.05 * smooth(w(108) - 0.1, w(108) + 0.1, sec) * Math.max(0, 1 - (sec - w(108)) * 1.4),
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.cut), gas: null, milkTank: cutTank(0.25) }} />,
    overlay: (sec) => <Tag sec={sec} from={w(111)} until={s(114)} text="FRENTE" x={300} y={600} tx={360} ty={900} />,
  },
  // 18 · Luego rebota hacia atrás
  {
    at: s(114),
    key: "cutrear",
    light: "day",
    follow: atLight(EV.cut),
    cam: CUT_REAR,
    cam2: [[-25, 5, -8], [-11, 2.3, 0]],
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.cut), gas: null, milkTank: cutTank(0.25) }} />,
  },
  // 19 · y vuelve a hacer lo mismo
  {
    at: s(118),
    key: "cut",
    light: "day",
    follow: atLight(EV.cut),
    cam: CUT_FRONTCAP,
    cam2: [[-3.2, 3.8, -6], [-9, 2.5, 0]],
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.cut), gas: null, milkTank: cutTank(0.25) }} />,
  },
  // 20 · Así que ahí estás, en un semáforo en rojo
  {
    at: s(124),
    key: "light",
    light: "day",
    cam: [[-22, 9, -12], [10, 3, 4]],
    cam2: [[-19, 8, -11], [10, 3, 4]],
    render: (sec) => {
      const rock = 0.35 * Math.sin(sec * 3.2);
      return <Town sec={sec} o={{ milk: { ...stopMotion(sec, EV.idle), wave: rock, pitch: rock * 0.02 }, gas: null }} />;
    },
  },
  // 21 · completamente detenido, pero meciéndote
  {
    at: s(133),
    key: "front",
    light: "day",
    follow: () => ({ p: [STOP_X - 0.5, 0, LANE_A], ry: 0 }),
    cam: CAB_BOTH,
    cam2: CAB_BOTH2,
    render: (sec) => {
      const rock = Math.sin(sec * 3.2);
      return <Town sec={sec} o={{ milk: { ...stopMotion(sec, EV.idle), wave: rock * 0.4, pitch: rock * 0.03 }, gas: null, roll: rock * 0.01, people: { left: "worried", right: "sleep" } }} />;
    },
  },
  // 22 · como lancha de remos
  {
    at: s(137),
    key: "boat",
    light: "day",
    bg: WATER_BG,
    fog: ["#ffe3c6", 30, 140],
    cam: [[5, 2.6, 6], [0, 0.3, 0]],
    cam2: [[4.2, 2.3, 5.2], [0, 0.3, 0]],
    render: (sec) => (
      <group>
        <Water />
        <Rowboat sec={sec} rock={1} />
      </group>
    ),
  },
  // 23 · Segunda granja
  {
    at: s(141),
    key: "farm",
    light: "day",
    follow: farmFrame(w(141) - 1.5),
    cam: [[-8, 6, 19], [-8, 2.5, 0]],
    cam2: [[-12, 5.5, 17], [-9, 2.5, 0]],
    render: (sec) => <FarmScene sec={sec} from={w(141) - 1.5} fill={0.5} />,
    overlay: (sec) => <RouteMap sec={sec} from={w(141)} until={s(143)} at={0.3 + 0.08 * ramp(sec, w(141), 0.8)} done={2} />,
  },
  // 24 · Ahora vas a la mitad
  {
    at: s(143),
    key: "cutside",
    light: "day",
    follow: atLight(EV.half),
    cam: [[-12.3, 14, -14], [-12.3, 2.2, 0]],
    cam2: [[-12.3, 13, -13], [-12.3, 2.2, 0]],
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.half), gas: null, milkTank: cutTank(0.5) }} />,
    overlay: (sec, fps) => <BigNum sec={sec} fps={fps} from={w(146)} until={s(148)} text="½" sub="LLENO" color={P.yellow} y={330} />,
  },
  // 25 · Es la misma ola, pero ahora lleva...
  {
    at: s(148),
    key: "cut",
    light: "day",
    follow: atLight(EV.half),
    cam: CUT_34b,
    cam2: CUT_34,
    shake: (sec) => 0.05 * smooth(w(151), w(151) + 0.3, sec) * Math.max(0, 1 - (sec - w(151) - 0.3) * 1.3),
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.half), gas: null, milkTank: cutTank(0.5) }} />,
  },
  // 26 · 13 toneladas de leche adentro
  {
    at: s(155),
    key: "high",
    light: "day",
    cam: [[-6, 14, -16], [0, 1.5, 2]],
    cam2: [[-5, 12, -14], [0, 1.5, 2]],
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.half), gas: null, milkTank: { fill: 0.5 } }} />,
    overlay: (sec, fps) => <BigNum sec={sec} fps={fps} from={w(155)} until={s(160)} text="13" sub="TONELADAS" y={300} />,
  },
  // 27 · Te detienes detrás de un cochecito hatchback
  {
    at: s(160),
    key: "hatch",
    light: "day",
    cam: [[-26, 7.5, -3], [8, 1.5, 1.9]],
    cam2: [[-22, 6.5, -2], [8, 1.5, 1.9]],
    render: (sec) => <Town sec={sec} o={{ milk: hatchMotion(sec), milkX0: HATCH_GAP_X, gas: null, hatch: true }} />,
  },
  // 28 · frenas con espacio de sobra
  {
    at: s(167),
    key: "gap",
    light: "day",
    cam: [[3.5, 6, -14], [3.5, 1, 1.9]],
    cam2: [[3.5, 5.5, -12.5], [3.5, 1, 1.9]],
    render: (sec) => <Town sec={sec} o={{ milk: hatchMotion(sec), milkX0: HATCH_GAP_X, gas: null, hatch: true }} />,
    overlay: (sec) => <Tag sec={sec} from={w(169)} until={s(172)} text="ESPACIO DE SOBRA" x={560} y={640} tx={600} ty={980} />,
  },
  // 29 · y sueltas un poco el freno, como en un auto normal
  {
    at: s(172),
    key: "cab",
    light: "day",
    follow: milkFrame(HATCH_GAP_X, hatchMotion),
    cam: CAB_DRIVER,
    cam2: CAB_DRIVER2,
    render: (sec) => <Town sec={sec} o={{ milk: hatchMotion(sec), milkX0: HATCH_GAP_X, gas: null, hatch: true, people: { left: "smile", right: "sleep", noGlass: true } }} />,
    overlay: (sec) => <BrakeBar sec={sec} from={s(172)} until={s(186)} level={0.85 - 0.55 * ramp(sec, w(173), 0.8)} />,
  },
  // 30 · Entonces, llega el impacto de la ola
  {
    at: s(186),
    key: "cut",
    light: "day",
    follow: milkFrame(HATCH_GAP_X, hatchMotion),
    cam: [[2, 4.6, -9], [-9, 2.3, 0]],
    cam2: [[1, 4.3, -8], [-9, 2.3, 0]],
    shake: (sec) => 0.06 * smooth(w(189) - 0.1, w(189) + 0.1, sec) * Math.max(0, 1 - (sec - w(189)) * 1.2),
    render: (sec) => <Town sec={sec} o={{ milk: hatchMotion(sec), milkX0: HATCH_GAP_X, gas: null, hatch: true, milkTank: cutTank(0.5) }} />,
  },
  // 31 · Para cuando el camión deja de moverse
  {
    at: s(193),
    key: "low",
    light: "day",
    cam: [[HATCH_X + 1, 0.8, -4.5], [HATCH_X - 6, 1.6, 1.9]],
    cam2: [[HATCH_X + 0.5, 0.9, -4.2], [HATCH_X - 5, 1.6, 1.9]],
    render: (sec) => <Town sec={sec} o={{ milk: hatchMotion(sec), milkX0: HATCH_GAP_X, gas: null, hatch: true, people: { left: "shock", right: "sleep" } }} />,
  },
  // 32 · ya estás tan pegado
  {
    at: s(200),
    key: "gap",
    light: "day",
    cam: [[HATCH_X - 2.3, 1.6, -3.2], [HATCH_X - 2.3, 0.9, 1.9]],
    cam2: [[HATCH_X - 2.3, 1.4, -2.7], [HATCH_X - 2.3, 0.9, 1.9]],
    render: (sec) => <Town sec={sec} o={{ milk: hatchMotion(sec), milkX0: HATCH_GAP_X, gas: null, hatch: true }} />,
  },
  // 33 · que puedes leer la calcomanía de su defensa
  {
    at: s(204),
    key: "sticker",
    light: "day",
    cam: [[HATCH_X - 2.3, 3.4, LANE_A - 3.8], [HATCH_X - 2.2, 0.8, LANE_A]],
    cam2: [[HATCH_X - 2.3, 3.1, LANE_A - 3.3], [HATCH_X - 2.2, 0.8, LANE_A]],
    render: (sec) => <Town sec={sec} o={{ milk: hatchMotion(sec), milkX0: HATCH_GAP_X, gas: null, hatch: true }} />,
    overlay: (sec) => <StickerCard sec={sec} from={w(208)} />,
  },
  // 34 · Anita te dice que
  {
    at: s(212),
    key: "cab",
    light: "day",
    follow: atLight(EV.idle),
    cam: CAB_ANITA2,
    cam2: CAB_ANITA,
    render: (sec) => <Town sec={sec} o={{ gas: null, people: { left: "calm", right: "half", noGlass: true, rightGaze: [-1, 0] } }} />,
  },
  // 35 · sobre hielo, esa misma ola
  {
    at: s(216),
    key: "ice",
    light: "ice",
    bg: "linear-gradient(#cfe6f2 0%, #eef6fb 60%, #ffffff 100%)",
    fog: ["#eef6fb", 60, 220],
    cam: [[-24, 6, -4], [8, 1.5, 2]],
    cam2: [[-21, 5.5, -3.5], [8, 1.5, 2]],
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.ice), gas: null, ice: 1 }} />,
    overlay: (sec) => <Tag sec={sec} from={w(217)} until={s(221)} text="SOBRE HIELO" x={540} y={520} tx={520} ty={880} color={P.white} size={58} />,
  },
  // 36 · puede empujar un camión detenido directo hasta medio crucero
  {
    at: s(221),
    key: "icehigh",
    light: "ice",
    bg: "linear-gradient(#cfe6f2 0%, #eef6fb 60%, #ffffff 100%)",
    fog: ["#eef6fb", 60, 220],
    cam: [[40, 26, 22], [12, 0, 2]],
    cam2: [[37, 23, 20], [14, 0, 2]],
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.ice), gas: null, ice: 1, milkTank: cutTank(0.5) }} />,
  },
  // 37 · Luego, ella toma el volante
  {
    at: s(230),
    key: "front",
    light: "day",
    follow: milkFrame(STOP_X - 0.5, (t) => gentle(t, EV.anita)),
    cam: CAB_BOTH2,
    cam2: CAB_BOTH,
    render: (sec) => <Town sec={sec} o={{ milk: gentle(sec, EV.anita), gas: null, red: true, people: { left: "calm", right: "shock", leftLook: "anita", rightLook: "novato" } }} />,
  },
  // 38 · durante exactamente un semáforo en rojo
  {
    at: s(236),
    key: "light",
    light: "day",
    cam: [[18, 1.5, 12], [13, 4.8, 8]],
    cam2: [[17, 2, 11], [13.5, 4.6, 8]],
    render: (sec) => <Town sec={sec} o={{ milk: gentle(sec, EV.anita), gas: null }} />,
  },
  // 39 · El camión frena y se queda quieto
  {
    at: s(241),
    key: "side",
    light: "day",
    cam: [[3, 4.2, -10.5], [0, 2, 2]],
    cam2: [[3, 4.0, -9.8], [0.5, 2, 2]],
    render: (sec) => <Town sec={sec} o={{ milk: gentle(sec, EV.anita), gas: null, people: { left: "calm", right: "shock", leftLook: "anita", rightLook: "novato" } }} />,
    overlay: (sec) => <BrakeBar sec={sec} from={s(241)} until={s(254)} level={0.45 + 0.05 * Math.sin(sec * 2)} note="TEMPRANO Y PAREJO" x={60} y={330} />,
  },
  // 40 · Sin empujones, apenas un ligero bamboleo
  {
    at: s(248),
    key: "cut",
    light: "day",
    follow: atLight(EV.anita),
    cam: CUT_34b,
    cam2: CUT_34,
    render: (sec) => <Town sec={sec} o={{ milk: gentle(sec, EV.anita), gas: null, milkTank: cutTank(0.5), people: { left: "calm", right: "calm", leftLook: "anita", rightLook: "novato" } }} />,
    overlay: (sec) => <BrakeBar sec={sec} from={s(248)} until={s(254)} level={0.45 + 0.05 * Math.sin(sec * 2)} note="TEMPRANO Y PAREJO" x={60} y={330} />,
  },
  // 41 · Te devuelve el volante y vuelve a cerrar los ojos
  {
    at: s(254),
    key: "cab",
    light: "day",
    follow: atLight(EV.idle),
    cam: CAB_ANITA,
    cam2: CAB_ANITA2,
    render: (sec) => <Town sec={sec} o={{ gas: null, people: { left: "calm", right: sec > w(261) ? "sleep" : "half", noGlass: true } }} />,
    overlay: (sec) => <Zzz sec={sec} from={w(262)} until={s(264)} x={620} y={560} />,
  },
  // 42 · Lo que sigue es una rampa de autopista
  {
    at: s(264),
    key: "ramp",
    light: "day",
    follow: rampFrame(w(264), 0.1, 9),
    cam: [[-30, 22, 30], [0, 0, 0]],
    cam2: [[-26, 20, 26], [2, 0, 0]],
    render: (sec) => <RampScene sec={sec} f={rampFrame(w(264), 0.1, 9)(sec)} roll={0.3} speed={9} />,
  },
  // 43 · con límite de 25 km/h
  {
    at: s(272),
    key: "sign",
    light: "day",
    cam: [[RAMP_R + 3.5, 3.0, 6], [RAMP_R + 7, 3.2, -4]],
    cam2: [[RAMP_R + 4.2, 3.1, 4], [RAMP_R + 7, 3.3, -4]],
    render: (sec) => <RampScene sec={sec} f={rampFrame(w(264), 0.1, 9)(sec)} roll={0.3} speed={9} />,
    overlay: (sec) => <Speedo sec={sec} from={w(275)} until={s(279)} kmh={25 + 2 * Math.sin(sec * 3)} />,
  },
  // 44 · En la curva, la leche trepa por la pared lateral del tanque
  {
    at: s(279),
    key: "ramprear",
    light: "day",
    follow: rampFrame(w(279), 0.5, 7),
    cam: [[-30, 6.5, -3], [-12, 2.4, 0.3]],
    cam2: [[-27, 6, -2.6], [-12, 2.4, 0.3]],
    render: (sec) => <RampScene sec={sec} f={rampFrame(w(279), 0.5, 7)(sec)} roll={0.4 + 1.2 * ramp(sec, w(282), 1.4)} cut={1} speed={7} />,
    overlay: (sec) => <Tag sec={sec} from={w(287)} until={s(291)} text="PARED LATERAL" x={720} y={620} tx={640} ty={900} />,
  },
  // 45 · y recarga todo su peso ahí
  {
    at: s(291),
    key: "ramplow",
    light: "day",
    follow: rampFrame(w(279), 0.5, 7),
    cam: [[-20, 0.8, 5], [-12, 2.2, 0]],
    cam2: [[-18, 0.9, 4.5], [-12, 2.2, 0]],
    render: (sec) => <RampScene sec={sec} f={rampFrame(w(279), 0.5, 7)(sec)} roll={1.6} cut={1} speed={7} />,
    overlay: (sec, fps) => <BigNum sec={sec} fps={fps} from={w(295)} until={s(297)} text="PESO →" color={P.yellow} y={320} />,
  },
  // 46 · En las pruebas, los camiones cisternas se han volcado
  {
    at: s(297),
    key: "test",
    light: "day",
    cam: [[0, 6, -26], [0, 1.5, 0]],
    cam2: [[2, 5.5, -23], [1, 1.5, 0]],
    render: (sec) => <TestScene sec={sec} tipAt={w(304)} />,
    overlay: (sec) => <Tag sec={sec} from={w(299)} until={s(306)} text="EN PRUEBAS" x={540} y={460} color={P.white} size={58} />,
  },
  // 47 · incluso yendo a la velocidad permitida
  {
    at: s(306),
    key: "test2",
    light: "day",
    cam: [[14, 3, -10], [4, 1, 2]],
    cam2: [[12.5, 2.6, -9], [4, 1, 2]],
    render: (sec) => <TestScene sec={sec} tipAt={w(304)} />,
    overlay: (sec) => <Speedo sec={sec} from={w(309)} until={s(312)} kmh={25} />,
  },
  // 48 · Tú la tomas a vuelta de rueda
  {
    at: s(312),
    key: "ramp",
    light: "day",
    follow: rampFrame(w(312), 0.9, 2.8),
    cam: [[8, 5, -12], [-6, 2, 0]],
    cam2: [[7, 4.6, -11], [-6, 2, 0]],
    render: (sec) => <RampScene sec={sec} f={rampFrame(w(312), 0.9, 2.8)(sec)} roll={0.1} speed={2.8} />,
    overlay: (sec) => <Speedo sec={sec} from={w(314)} until={s(319)} kmh={10 + Math.sin(sec * 2)} />,
  },
  // 49 · En el siguiente semáforo vuelve a aparecer la pipa de gasolina
  {
    at: s(319),
    key: "top",
    light: "day",
    cam: [[16, 30, 3.8], [3, 0, 3.8]],
    cam2: [[14, 26, 3.8], [3, 0, 3.8]],
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, { ...EV.anita, stop: w(322) }), gas: stopMotion(sec, { stop: w(325), brakeDur: 2, speed: 7, wave: 0 }) }} />,
    overlay: (sec) => <Tag sec={sec} from={w(327)} until={s(330)} text="GASOLINA" x={300} y={560} tx={420} ty={800} />,
  },
  // 50 · tan inmóvil como si estuviera estacionada
  {
    at: s(330),
    key: "gas",
    light: "day",
    cam: [[19, 2.4, 13], [7, 2.2, 5.6]],
    cam2: [[17, 2.1, 11.6], [7, 2.2, 5.6]],
    render: (sec) => <Town sec={sec} o={{ gas: stopMotion(sec, EV.idle) }} />,
    overlay: (sec) => <Tag sec={sec} from={w(333)} until={s(336)} text="ESTACIONADA" x={540} y={520} color={P.white} size={56} />,
  },
  // 51 · Así que preguntas qué tiene ese camión
  {
    at: s(336),
    key: "cab",
    light: "day",
    follow: atLight(EV.idle),
    cam: CAB_DRIVER,
    cam2: CAB_DRIVER2,
    render: (sec) => <Town sec={sec} o={{ people: { left: "worried", right: "sleep", noGlass: true, leftGaze: [1, 0] } }} />,
  },
  // 52 · que no tenga el tuyo (la pipa por la ventana)
  {
    at: s(343),
    key: "window",
    light: "day",
    follow: atLight(EV.idle),
    cam: [[-3.6, 2.9, -0.4], [-6, 2.7, 3.7]],
    cam2: [[-3.4, 2.9, -0.2], [-8, 2.8, 3.7]],
    render: (sec) => <Town sec={sec} o={{ people: { left: "worried", right: "sleep" } }} />,
  },
  // 53 · Sin abrir los ojos, te responde
  {
    at: s(348),
    key: "cab2",
    light: "day",
    follow: atLight(EV.idle),
    cam: [[-0.6, 3.0, 0.9], [-3.65, 2.5, 0.55]],
    cam2: [[-0.9, 2.95, 0.8], [-3.65, 2.5, 0.55]],
    render: (sec) => <Town sec={sec} o={{ people: { left: "calm", right: "sleep", noGlass: true } }} />,
  },
  // 54 · Paredes. Una pipa de combustible está dividida por dentro
  {
    at: s(354),
    key: "gascut",
    light: "day",
    follow: () => ({ p: [STOP_X - 0.5, 0, LANE_B], ry: 0 }),
    cam: [[0.5, 6.5, -9.5], [-12, 2.2, 0]],
    cam2: [[-1.5, 6, -9.3], [-12, 2.2, 0]],
    render: (sec) => <Town sec={sec} o={{ noMilk: true, gasTank: { cutaway: 1, baffles: 5, fill: 0.8, wave: 0.2 * Math.sin(sec * 2) } }} />,
    overlay: (sec, fps) => <BigNum sec={sec} fps={fps} from={w(354)} until={s(357)} text="PAREDES" color={P.yellow} y={300} />,
  },
  // 55 · con paredes de metal, muchas de ellas con perforaciones
  {
    at: s(364),
    key: "gascut2",
    light: "day",
    follow: () => ({ p: [STOP_X - 0.5, 0, LANE_B], ry: 0 }),
    cam: [[-9.5, 4.2, 4.6], [-12.5, 2.5, 0]],
    cam2: [[-10.5, 4.0, 4.0], [-12.8, 2.5, 0]],
    render: (sec) => <Town sec={sec} o={{ noMilk: true, gasTank: { cutaway: 1, baffles: 5, fill: 0.8, wave: 0.2 * Math.sin(sec * 2) } }} />,
  },
  // 56 · llamadas rompeolas (dentro de la pipa)
  {
    at: s(372),
    key: "gasin",
    light: "inside",
    bg: insideBg,
    fog: ["#cfd6df", 4, 16],
    near: 0.05,
    cam: [[-6.5, 0.15, 0.3], [4, 0, 0]],
    cam2: [[-6.0, 0.15, 0.25], [4, 0, 0]],
    render: () => (
      <group>
        <TankInside />
        {[-4.2, -1.8, 0.6, 3.0, 5.4].map((x) => (
          <Baffle key={x} x={x} r={1.18} />
        ))}
      </group>
    ),
    overlay: (sec) => <Tag sec={sec} from={w(373)} until={s(374)} text="ROMPEOLAS" x={540} y={520} tx={540} ty={900} size={64} />,
  },
  // 57 · convierten una ola gigante en pequeñas salpicaduras
  {
    at: s(374),
    key: "compare",
    light: "day",
    cam: [[16, 24, -7], [-4, 1, 3.8]],
    cam2: [[15, 23, -6.5], [-4, 1, 3.8]],
    render: (sec) => <Town sec={sec} o={{ milk: stopMotion(sec, EV.cmp), gas: stopMotion(sec, { ...EV.cmp }), milkTank: cutTank(0.5), gasTank: { cutaway: 1, baffles: 5, fill: 0.5, wave: stopMotion(sec, EV.cmp).wave } }} />,
    overlay: (sec) => (
      <>
        <Tag sec={sec} from={w(378)} until={s(385)} text="OLA GIGANTE" x={330} y={1000} tx={420} ty={1080} color={P.white} />
        <Tag sec={sec} from={w(383)} until={s(385)} text="SALPICADURAS" x={720} y={600} tx={640} ty={870} />
      </>
    ),
  },
  // 58 · Al llegar a la última granja
  {
    at: s(385),
    key: "farm",
    light: "day",
    follow: farmFrame(w(385) - 3.5),
    cam: [[10, 6, 17], [-6, 2.5, 0]],
    cam2: [[6, 5.5, 15], [-6, 2.5, 0]],
    render: (sec) => <FarmScene sec={sec} from={w(385) - 3.5} fill={0.85} />,
    overlay: (sec) => <RouteMap sec={sec} from={w(385)} until={s(391)} at={0.62 + 0.05 * ramp(sec, w(386), 0.8)} done={3} />,
  },
  // 59 · te asomas al interior de tu propio tanque
  {
    at: s(391),
    key: "peek",
    light: "day",
    follow: () => ({ p: [-20, 0, 1.6], ry: 0 }),
    cam: [[-5.0, 5.2, -3.4], [-8.8, 4.2, 0]],
    cam2: [[-5.6, 5.0, -3.0], [-8.8, 4.2, 0]],
    render: (sec) => (
      <group>
        <Farm sec={sec} />
        <Truck p={[-20, 0, 1.6]} sec={sec} x={0} cab="milk" tank={{ fill: 0.85 }} people={{ left: "calm", right: "sleep" }} />
        <group position={[-20 - 8.8, 4.35, 1.6]} rotation={[0, Math.PI * 0.75, 0]}>
          <group rotation={[0.25, 0, 0]}>
            <Driver p={[0, -1.0, 0]} look={NOVATO} mood="shock" sec={sec} ry={0} gaze={[0, -1]} headOnly />
          </group>
        </group>
      </group>
    ),
  },
  // 60 · No hay paredes. Ni una sola.
  {
    at: s(399),
    key: "tube",
    light: "inside",
    bg: insideBg,
    fog: ["#cfd6df", 5, 18],
    near: 0.05,
    cam: [[-6.4, 0.1, 0.25], [6, 0, 0]],
    cam2: [[-5.6, 0.1, 0.2], [6, 0, 0]],
    render: (sec) => <Inside sec={sec} />,
    overlay: (sec, fps) => <BigNum sec={sec} fps={fps} from={w(402)} until={s(405)} text="0 PAREDES" color={P.yellow} y={300} />,
  },
  // 61 · Es solo un tubo largo y liso de acero pulido
  {
    at: s(405),
    key: "tube2",
    light: "inside",
    bg: insideBg,
    fog: ["#cfd6df", 5, 18],
    near: 0.05,
    cam: [[-3, -0.6, -0.7], [6, 0.3, 0.4]],
    cam2: [[0, -0.55, -0.65], [7, 0.3, 0.4]],
    render: (sec) => <Inside sec={sec} />,
    overlay: (sec) => <Tag sec={sec} from={w(413)} until={s(415)} text="ACERO PULIDO" x={540} y={520} color={P.white} size={56} />,
  },
  // 62 · La leche no puede llevar paredes
  {
    at: s(415),
    key: "rule",
    light: "inside",
    bg: insideBg,
    fog: ["#cfd6df", 5, 18],
    near: 0.05,
    cam: [[-4.5, 0.2, 0.3], [4, 0, 0]],
    cam2: [[-4, 0.2, 0.25], [4, 0, 0]],
    render: (sec) => <Inside sec={sec} ghost={ramp(sec, w(416), 0.3)} />,
    overlay: (sec, fps) => <Stamp sec={sec} fps={fps} from={w(420)} until={s(421)} text="NO PERMITIDO" sub="Norma sanitaria para tanques de alimentos" y={520} />,
  },
  // 63 · Este tanque se lava y se desinfecta todos los días
  {
    at: s(421),
    key: "wash",
    light: "inside",
    bg: insideBg,
    fog: ["#cfd6df", 5, 18],
    near: 0.05,
    cam: [[-4.2, -0.3, 0.6], [2, 0.3, 0]],
    cam2: [[-3.6, -0.3, 0.55], [2, 0.3, 0]],
    render: (sec) => <Inside sec={sec} spray={ramp(sec, w(424), 0.3)} />,
    overlay: (sec) => <Tag sec={sec} from={w(428)} until={s(431)} text="SE LAVA A DIARIO" x={540} y={520} color={P.white} size={52} />,
  },
  // 64 · Y una pared llena de agujeros está llena de bordes
  {
    at: s(431),
    key: "hole",
    light: "inside",
    bg: insideBg,
    fog: null,
    near: 0.05,
    cam: [[-3.2, 0.2, 0.4], [0, 0, 0]],
    cam2: [[-2.2, 0.15, 0.3], [0, 0, 0]],
    render: (sec) => <HoleClose sec={sec} residue={0} germs={0} />,
    overlay: (sec) => <Tag sec={sec} from={w(440)} until={s(441)} text="BORDES" x={760} y={560} tx={620} ty={860} />,
  },
  // 65 · donde se pueden quedar restos de leche vieja
  {
    at: s(441),
    key: "hole2",
    light: "inside",
    bg: insideBg,
    fog: null,
    near: 0.05,
    cam: [[-1.2, 0.25, 0.5], [0, 0, 0.05]],
    cam2: [[-1.0, 0.22, 0.42], [0, 0, 0.05]],
    render: (sec) => <HoleClose sec={sec} residue={ramp(sec, w(445), 1.2, (t) => t)} germs={0} />,
  },
  // 66 · A los gérmenes les encantan los rincones
  {
    at: s(449),
    key: "germs",
    light: "inside",
    bg: insideBg,
    fog: null,
    near: 0.05,
    cam: [[-1.7, 0.12, 0.4], [0, 0, 0]],
    cam2: [[-1.5, 0.1, 0.35], [0, 0, 0]],
    render: (sec) => <HoleClose sec={sec} residue={1} germs={ramp(sec, w(451), 1.4, (t) => t)} />,
  },
  // 67 · Así que lo único que queda para calmar esa ola
  {
    at: s(456),
    key: "cut",
    light: "day",
    follow: atLight(EV.idle),
    cam: CUT_34,
    cam2: CUT_34b,
    render: (sec) => <Town sec={sec} o={{ milk: { ...stopMotion(sec, EV.idle), wave: 0.6 * Math.sin((sec - w(456)) * 4) * Math.exp(-(sec - w(456)) * 0.3) }, gas: null, milkTank: cutTank(0.85) }} />,
  },
  // 68 · es el conductor
  {
    at: s(466),
    key: "cab",
    light: "day",
    follow: atLight(EV.idle),
    cam: CAB_DRIVER2,
    cam2: CAB_DRIVER,
    render: (sec) => <Town sec={sec} o={{ gas: null, people: { left: "smile", right: "sleep", noGlass: true } }} />,
  },
  // 69 · En el último semáforo en rojo, haces lo que hizo Anita
  {
    at: s(469),
    key: "light",
    light: "day",
    cam: [[-34, 8, -9], [12, 4, 5]],
    cam2: [[-30, 7.5, -8], [12, 4, 5]],
    render: (sec) => <Town sec={sec} o={{ milk: gentle(sec, EV.final), gas: null }} />,
  },
  // 70 · Frenas una cuadra antes
  {
    at: s(481),
    key: "high",
    light: "day",
    follow: milkFrame(STOP_X - 0.5, (t) => gentle(t, EV.final)),
    cam: [[2, 20, -9], [-7, 1, 0]],
    cam2: [[3, 19, -8.5], [-6, 1, 0]],
    render: (sec) => <Town sec={sec} o={{ milk: gentle(sec, EV.final), gas: null }} />,
    overlay: (sec) => <Tag sec={sec} from={w(482)} until={s(486)} text="UNA CUADRA ANTES" x={540} y={520} color={P.white} size={52} />,
  },
  // 71 · con un toque suave y constante en el pedal
  {
    at: s(486),
    key: "cab",
    light: "day",
    follow: milkFrame(STOP_X - 0.5, (t) => gentle(t, EV.final)),
    cam: CAB_DRIVER,
    cam2: CAB_DRIVER2,
    render: (sec) => <Town sec={sec} o={{ milk: gentle(sec, EV.final), gas: null, people: { left: "calm", right: "sleep", noGlass: true } }} />,
    overlay: (sec) => <BrakeBar sec={sec} from={s(486)} until={s(494)} level={0.4 + 0.03 * Math.sin(sec * 2)} note="SUAVE Y CONSTANTE" />,
  },
  // 72 · como si cargaras un plato hondo lleno de sopa
  {
    at: s(494),
    key: "bowl",
    light: "day",
    bg: bowlBg,
    fog: null,
    cam: [[0, 2.6, 3.4], [0, 0.4, 0]],
    cam2: [[0, 2.3, 3.0], [0, 0.4, 0]],
    render: (sec) => <Bowl tilt={0.4 * Math.sin(sec * 1.5)} sec={sec} />,
  },
  // 73 · El camión se detiene y no sueltas el freno
  {
    at: s(506),
    key: "low",
    light: "day",
    cam: [[14, 0.7, -4.2], [4, 1.8, 1.6]],
    cam2: [[13.2, 0.8, -3.8], [4.5, 1.8, 1.6]],
    render: (sec) => <Town sec={sec} o={{ milk: gentle(sec, EV.final), gas: null }} />,
    overlay: (sec) => <BrakeBar sec={sec} from={w(512)} until={s(515)} level={0.45} note="SIN SOLTAR" />,
  },
  // 74 · Nada se mueve
  {
    at: s(515),
    key: "cut",
    light: "day",
    follow: atLight(EV.idle),
    cam: CUT_34b,
    cam2: CUT_34,
    render: (sec) => <Town sec={sec} o={{ milk: { ...stopMotion(sec, EV.idle), wave: 0 }, gas: null, milkTank: cutTank(0.98) }} />,
  },
  // 75 · A tu lado, se escuchan ronquidos
  {
    at: s(518),
    key: "cab2",
    light: "day",
    follow: atLight(EV.idle),
    cam: [[-0.6, 3.0, 0.9], [-3.65, 2.5, 0.55]],
    cam2: [[-0.9, 2.95, 0.8], [-3.65, 2.5, 0.55]],
    render: (sec) => <Town sec={sec} o={{ people: { left: "smile", right: "sleep", noGlass: true } }} />,
    overlay: (sec) => <Zzz sec={sec} from={w(519)} until={s(524)} x={620} y={560} />,
  },
  // 76 · Los camiones de gasolina tienen paredes
  {
    at: s(524),
    key: "gascut",
    light: "day",
    follow: () => ({ p: [STOP_X - 0.5, 0, LANE_B], ry: 0 }),
    cam: [[-1.5, 6, -9.3], [-12, 2.2, 0]],
    cam2: [[0.5, 6.5, -9.5], [-12, 2.2, 0]],
    render: (sec) => <Town sec={sec} o={{ noMilk: true, gasTank: { cutaway: 1, baffles: 5, fill: 0.8, wave: 0.15 * Math.sin(sec * 2) } }} />,
  },
  // 77 · Los de leche tienen un conductor (vuelve al inicio)
  {
    at: s(530),
    key: "hook",
    light: "day",
    cam: [[21.5, 2.4, -4.5], [7, 2.4, 3.6]],
    cam2: [[24, 2.6, -5.5], [7, 2.4, 3.6]],
    render: (sec) => <Town sec={sec} o={{}} />,
    overlay: (sec) =>
      sec > w(530) ? (
        <div
          style={{
            position: "absolute",
            bottom: 300,
            left: 0,
            right: 0,
            textAlign: "center",
            fontSize: 44,
            fontWeight: 800,
            color: "#ffffff",
            opacity: Math.min(1, (sec - w(530)) * 3) * 0.95,
            textShadow: "0 3px 0 #2a2433, 0 0 10px #2a2433",
          }}
        >
          @cerebroen70
        </div>
      ) : null,
  },
];

export const END_SEC = AUDIO_DURATION_SEC;
