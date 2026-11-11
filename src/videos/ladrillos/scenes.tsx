import { Color } from "three";
import type { CanvasTexture } from "three";
import { clamp01, io, lerp, lin, pulse, sm } from "../../shared/diorama/math";
import type { Pose, V3 } from "../../shared/diorama/math";
import { M } from "../../shared/maqueta/palette";
import { Arc, Arrow, Ball, Box, Cyl, Dash } from "../../shared/maqueta/toon";
import {
  Brick,
  Crack,
  cuts,
  DRY,
  fall,
  FIRED,
  Flame,
  H,
  HOLES,
  Impact,
  J,
  Kiln,
  L,
  Layer,
  LAYER_Y,
  Log,
  Mallet,
  Mold,
  MORTAR,
  MORTAR_WET,
  R,
  Ram,
  Row,
  ROW_Y,
  shake,
  squash,
  Stove,
  WD,
  WET,
  Whoosh,
} from "./kit";
import type { Cut } from "./kit";
import { w } from "./timing";

type P = { sec: number };
export type Scene = {
  from: number;
  C: React.FC<P>;
  pose: (sec: number) => Pose;
};

const B: V3 = [0, H / 2, 0];
const PI = Math.PI;
const color = new Color();
const other = new Color();
const mixColor = (a: string, b: string, t: number): string =>
  `#${color.set(a).lerp(other.set(b), clamp01(t)).getHexString()}`;
const hop = (sec: number, at: number, h = 0.22, dur = 0.36): number => {
  const t = (sec - at) / dur;
  return t <= 0 || t >= 1 ? 0 : Math.sin(PI * t) * h;
};
const after = (sec: number, at: number): number => (sec >= at ? 1 : 0);
const scene = (from: number, C: React.FC<P>, list: Cut[]): Scene => ({
  from,
  C,
  pose: (sec) => cuts(sec, list),
});

// El rótulo del canal se pinta en una textura cuando la tipografía ya cargó
export const paint: { texture: CanvasTexture | null } = { texture: null };

const ZIG_TOP: [number, number][] = [
  [0.02, -WD / 2],
  [-0.04, -0.16],
  [0.05, -0.05],
  [-0.03, 0.08],
  [0.04, 0.18],
  [0, WD / 2],
];
const ZIG_FRONT: [number, number][] = [
  [0, H / 2],
  [0.05, 0.08],
  [-0.04, -0.03],
  [0.03, -0.12],
  [0, -H / 2],
];

// Ladrillo macizo que se parte en dos
const Splitting: React.FC<{
  sec: number;
  crackAt: number;
  tint: string;
  position?: V3;
}> = ({ sec, crackAt, tint, position = B }) => {
  const g = sm(sec, crackAt + 0.06, crackAt + 0.42);
  const line = lin(sec, crackAt - 0.14, crackAt + 0.06);
  if (g <= 0.001) {
    return (
      <group position={position}>
        <Brick holes={false} color={tint} />
        <Crack
          points={ZIG_TOP}
          progress={line}
          face="top"
          position={[0, H / 2 + 0.006, 0]}
        />
        <Crack
          points={ZIG_FRONT}
          progress={line * 1.2 - 0.2}
          face="front"
          position={[0, 0, WD / 2 + 0.006]}
        />
      </group>
    );
  }
  return (
    <group position={position}>
      <Box
        position={[-0.3 - g * 0.07, g * 0.012, 0]}
        rotation={[0, g * 0.05, g * 0.09]}
        size={[0.6, H, WD]}
        color={tint}
      />
      <Box
        position={[0.3 + g * 0.07, g * 0.012, 0]}
        rotation={[0, -g * 0.04, -g * 0.09]}
        size={[0.6, H, WD]}
        color={tint}
      />
    </group>
  );
};

// 0 · La caja se levanta y deja ver el ladrillo con agujeros
const Open: React.FC<P> = ({ sec }) => {
  const lift = io(sec, 0.4, 1.0);
  const calm = 1 - lin(sec, 0, 0.45);
  return (
    <>
      <Brick
        position={[0, H / 2 + hop(sec, w(7), 0.25), 0]}
        rim={pulse(sec, w(4), 0.6)}
      />
      <Mold
        position={[
          lift * lift * 2.4,
          lift * 3.4 + Math.abs(Math.sin(sec * 22)) * 0.07 * calm,
          0,
        ]}
        rotation={[0, 0, Math.sin(sec * 22) * 0.09 * calm - lift * 0.7]}
      />
      {calm > 0.05
        ? [-1, 1].map((s) => (
            <Arc
              key={s}
              position={[s * 1.0, 0.3, 0.3]}
              rotation={[0, 0, s > 0 ? -0.6 : PI - 0.7]}
              r={0.3}
              length={1.3}
              width={0.035}
              opacity={calm}
            />
          ))
        : null}
    </>
  );
};

// 1 · Macizo: se raja
const Solid: React.FC<P> = ({ sec }) => {
  const f = fall(sec, w(9) + 0.08, 3);
  const pre = lin(sec, w(12), w(14)) * (1 - after(sec, w(14) + 0.06));
  return f.on ? (
    <group position={[shake(sec, pre * 0.02), f.y, 0]} scale={squash(f.s)}>
      <Splitting sec={sec} crackAt={w(14)} tint={FIRED} />
      <Impact
        position={[0, H + 0.1, WD / 2]}
        amount={1 - (sec - w(14)) / 0.3}
        radius={0.3}
      />
    </group>
  ) : null;
};

// 2 · La varilla no cabe
const Rebar: React.FC<P> = ({ sec }) => {
  const bonks = [w(21), w(22), w(23) + 0.12];
  let gap = 2.6 * (1 - lin(sec, w(20), w(21)) ** 2);
  let hit = 0;
  bonks.forEach((b, i) => {
    if (sec >= b) {
      const next = bonks[i + 1];
      gap = next ? 0.32 * Math.sin(PI * clamp01((sec - b) / (next - b))) : 0;
      hit = 1 - (sec - b) / 0.3;
    }
  });
  const topple = io(sec, w(26), w(26) + 0.45);
  const no =
    sec > w(16) && sec < w(19) ? Math.sin((sec - w(16)) * 13) * 0.14 : 0;
  return (
    <>
      <Brick
        position={[0, H / 2 - Math.max(0, hit) * 0.012, 0]}
        rotation={[0, no, 0]}
      />
      {sec > w(20) ? (
        <group
          position={[topple * 0.25, H + gap, 0]}
          rotation={[0, 0, -topple * 1.42]}
        >
          <Cyl
            position={[0, 0.8, 0]}
            r={0.2}
            h={1.6}
            color={M.metalDark}
            ink={0.022}
          />
          {[0.2, 0.5, 0.8, 1.1, 1.4].map((y) => (
            <Cyl
              key={y}
              position={[0, y, 0]}
              r={0.215}
              h={0.05}
              color="#5a5e68"
              ink={0}
              shadow={false}
            />
          ))}
        </group>
      ) : null}
      <Impact
        position={[0, H + 0.1, WD / 2 + 0.05]}
        amount={hit}
        radius={0.42}
      />
    </>
  );
};

// 3 · Barro y agua en el molde
const MoldFill: React.FC<P> = ({ sec }) => {
  const blob = fall(sec, w(28), 2.6, 0.28);
  const landed = sm(sec, w(28), w(28) + 0.25);
  const level =
    0.1 * landed +
    0.05 * sm(sec, w(30), w(30) + 0.4) +
    (H - 0.15) * sm(sec, w(32), w(32) + 0.45);
  const scrape = lin(sec, w(33) + 0.05, w(34) + 0.45);
  return (
    <>
      <Mold />
      {level > 0.005 ? (
        <Box
          position={[0, level / 2, 0]}
          size={[L + 0.05, level, WD + 0.05]}
          color={WET}
          ink={0}
        />
      ) : null}
      {blob.on && landed < 1 ? (
        <Ball
          position={[0, 0.26 * (1 - landed) + blob.y, 0]}
          r={0.27}
          scale={[1 + landed, 1 - landed * 0.8, 1 + landed * 0.6]}
          color={WET}
        />
      ) : null}
      {[0, 1, 2].map((i) => {
        const d = fall(sec, w(30) + i * 0.12, 2.2, 0.25);
        return d.on && sec < w(30) + i * 0.12 ? (
          <Ball
            key={i}
            position={[-0.3 + i * 0.3, 0.2 + d.y, 0.02]}
            r={0.075}
            scale={[1, 1.35, 1]}
            color="#49a8f5"
            ink={0.012}
          />
        ) : null;
      })}
      {scrape > 0 && scrape < 1 ? (
        <Box
          position={[lerp(-1.0, 1.0, scrape), H + 0.24, 0]}
          rotation={[0, 0, -0.18]}
          size={[0.07, 0.42, 0.86]}
          color={M.wood}
        />
      ) : null}
    </>
  );
};

// 4 · Ya tienes un bloque
const Unmold: React.FC<P> = ({ sec }) => {
  const u = io(sec, w(35) + 0.08, w(35) + 0.6);
  const t = Math.max(0, sec - w(35) - 0.3);
  const s = 1 - 0.07 * Math.sin(t * 20) * Math.exp(-t * 4);
  return (
    <>
      <group position={[0, hop(sec, w(38), 0.18), 0]} scale={squash(s)}>
        <Brick position={B} holes={false} color={WET} />
      </group>
      <Mold position={[u * u * 1.9, u * 3.2, 0]} rotation={[0, 0, -u * 0.5]} />
    </>
  );
};

const dry = (sec: number): number => lin(sec, w(45), w(52));

// 5 · Está blando; se deja secar
const Soft: React.FC<P> = ({ sec }) => {
  const t = Math.max(0, sec - w(41));
  const sag =
    sm(sec, w(41), w(41) + 0.25) * (1 - 0.6 * sm(sec, w(42), w(42) + 0.4));
  const s =
    1 - 0.16 * sag + (t > 0 ? 0.06 * Math.sin(t * 17) * Math.exp(-t * 1.6) : 0);
  const heat = lin(sec, w(44), w(45));
  return (
    <>
      <group scale={squash(s)}>
        <Brick
          position={B}
          holes={false}
          color={mixColor(WET, DRY, dry(sec))}
          core={dry(sec) > 0.02 ? 1 : 0}
        />
      </group>
      {sag > 0.2 && sec < w(42)
        ? [-1, 1].map((k) => (
            <Arc
              key={k}
              position={[k * 0.85, 0.25, 0.3]}
              rotation={[0, 0, k > 0 ? -0.7 : PI - 0.6]}
              r={0.22}
              length={1.3}
              width={0.03}
            />
          ))
        : null}
      {heat > 0
        ? [-0.4, 0, 0.4].map((x, i) => {
            const k = (sec * 0.9 + i * 0.33) % 1;
            return (
              <Dash
                key={i}
                position={[
                  x + Math.sin(k * 6 + i) * 0.05,
                  H + 0.2 + k * 0.7,
                  0,
                ]}
                length={0.22}
                width={0.028}
                opacity={Math.sin(PI * k) * heat}
              />
            );
          })
        : null}
    </>
  );
};

// 6 · La orilla se seca primero y se encoge
const Shrink: React.FC<P> = ({ sec }) => {
  const k = sm(sec, w(54), w(55) + 0.35);
  const a = sm(sec, w(54) - 0.1, w(54) + 0.2);
  const beat = 0.06 * Math.sin(sec * 9);
  const tremble = lin(sec, w(54), w(55)) * 0.006;
  return (
    <>
      <group position={[shake(sec, tremble), 0, 0]}>
        <Brick
          position={B}
          holes={false}
          color={mixColor(WET, DRY, dry(sec))}
          core={1 / (1 - 0.07 * k)}
          scale={[1 - 0.07 * k, 1, 1 - 0.07 * k]}
        />
      </group>
      {a > 0 ? (
        <>
          <Arrow
            position={[1.25 - beat, H / 2, 0]}
            rotation={[0, 0, PI / 2]}
            length={0.5 * a}
            thick={0.05}
          />
          <Arrow
            position={[-1.25 + beat, H / 2, 0]}
            rotation={[0, 0, -PI / 2]}
            length={0.5 * a}
            thick={0.05}
          />
          <Arrow
            position={[0, H / 2, 0.95 - beat]}
            rotation={[-PI / 2, 0, 0]}
            length={0.5 * a}
            thick={0.05}
          />
          <Arrow
            position={[0, H / 2, -0.95 + beat]}
            rotation={[PI / 2, 0, 0]}
            length={0.5 * a}
            thick={0.05}
          />
        </>
      ) : null}
    </>
  );
};

const CRACKS: { x: number; pts: [number, number][] }[] = [
  {
    x: -0.34,
    pts: [
      [0, -WD / 2],
      [0.05, -0.12],
      [-0.03, 0.02],
      [0.04, 0.13],
    ],
  },
  { x: 0.02, pts: ZIG_TOP },
  {
    x: 0.36,
    pts: [
      [0, WD / 2],
      [-0.05, 0.1],
      [0.03, -0.03],
      [-0.02, -0.16],
    ],
  },
];

// 7 · El centro sigue mojado: el bloque se agrieta
const Cracks: React.FC<P> = ({ sec }) => {
  const g = lin(sec, w(64) - 0.1, w(64) + 0.3);
  const pre = lin(sec, w(61), w(64)) * (1 - lin(sec, w(64), w(64) + 0.5));
  const chip = Math.max(0, sec - w(64));
  return (
    <group position={[shake(sec, pre * 0.022), 0, 0]}>
      <Brick
        position={B}
        holes={false}
        color={DRY}
        core={1.07 + 0.04 * Math.sin(sec * 7)}
        scale={[0.93, 1, 0.93]}
      />
      {CRACKS.map((c, i) => (
        <group key={i} position={[c.x, 0, 0]}>
          <Crack
            points={c.pts}
            progress={g * 1.3 - i * 0.12}
            face="top"
            position={[0, H + 0.008, 0]}
            width={0.034}
          />
          {i !== 1 ? null : (
            <Crack
              points={ZIG_FRONT}
              progress={g * 1.4 - 0.3}
              face="front"
              position={[0, H / 2, (WD / 2) * 0.93 + 0.008]}
              width={0.034}
            />
          )}
        </group>
      ))}
      {chip > 0 && chip < 0.7
        ? [0, 1, 2].map((i) => (
            <Box
              key={i}
              position={[
                -0.3 + i * 0.32 + chip * (i - 1) * 0.8,
                H + chip * 2.2 - chip * chip * 5,
                0.2 + chip * 0.9,
              ]}
              rotation={[chip * 9, chip * 5, i]}
              size={[0.07, 0.05, 0.06]}
              color={DRY}
              ink={0.01}
            />
          ))
        : null}
      <Impact
        position={[0, H + 0.1, WD / 2]}
        amount={1 - chip / 0.4}
        radius={0.6}
      />
    </group>
  );
};

const RAISE = 0.1;
const Battens: React.FC = () => (
  <>
    <Box
      position={[-0.42, RAISE / 2, 0]}
      size={[0.14, RAISE, 0.86]}
      color={M.wood}
    />
    <Box
      position={[0.42, RAISE / 2, 0]}
      size={[0.14, RAISE, 0.86]}
      color={M.wood}
    />
  </>
);

// 8 · Huecos de lado a lado
const Punch: React.FC<P> = ({ sec }) => {
  const f = fall(sec, w(65) + 0.28, 2.6, 0.26);
  const down = lin(sec, w(66) + 0.1, w(68)) ** 2;
  const up = io(sec, w(69) + 0.12, w(70) + 0.2);
  const q = lerp(lerp(3.6, -(H + 0.07), down), 3.4, up);
  const top = RAISE + H;
  const hit = sec - w(68);
  const s = hit > 0 ? 1 - 0.1 * Math.exp(-hit * 9) * Math.cos(hit * 24) : 1;
  return (
    <>
      <Battens />
      {f.on ? (
        <group position={[0, RAISE + f.y, 0]} scale={squash(f.s * s)}>
          <Brick position={B} holes={q < 0.02 || up > 0} color={WET} />
        </group>
      ) : null}
      <group position={[0, top + q, 0]}>
        {HOLES.map((x) => (
          <Cyl
            key={x}
            position={[x, 0.33, 0]}
            r={R - 0.008}
            h={0.66}
            color={M.metal}
            ink={0.014}
          />
        ))}
        <Box
          position={[0, 0.7, 0]}
          size={[1.14, 0.1, 0.42]}
          color={M.metalDark}
        />
        <Cyl
          position={[0, 1.0, 0]}
          r={0.06}
          h={0.5}
          color={M.wood}
          ink={0.016}
        />
        <Cyl
          position={[0, 1.27, 0]}
          rotation={[0, 0, PI / 2]}
          r={0.07}
          h={0.7}
          color={M.wood}
          ink={0.016}
        />
      </group>
      <Impact
        position={[0, top + 0.1, WD / 2 + 0.05]}
        amount={1 - hit / 0.3}
        radius={0.75}
      />
    </>
  );
};

// 9 · El aire entra y seca el centro
const Air: React.FC<P> = ({ sec }) => {
  const a = sm(sec, w(75), w(79) + 0.5);
  return (
    <>
      <Battens />
      <group position={[0, RAISE, 0]}>
        <Brick
          position={B}
          color={mixColor(WET, DRY, a)}
          core={a > 0.02 ? 1 - a : 0}
          coreColor={WET}
        />
        {HOLES.map((x, i) =>
          [0, 1].map((n) => {
            const k = (sec * 1.25 + i * 0.29 + n * 0.5) % 1;
            return (
              <Dash
                key={`${i}${n}`}
                position={[x, lerp(H + 1.0, H * 0.3, k), 0]}
                length={0.3}
                width={0.032}
                opacity={Math.sin(PI * k)}
              />
            );
          }),
        )}
        {HOLES.map((x, i) => {
          const k = (sec * 1.25 + i * 0.29 + 0.25) % 1;
          return (
            <Arc
              key={i}
              position={[x - 0.24, H + 0.95 - k * 0.1, 0]}
              rotation={[0, 0, 0.2]}
              r={0.24}
              from={0.1}
              length={1.2}
              width={0.03}
              opacity={0.8}
            />
          );
        })}
      </group>
    </>
  );
};

// 10 · Ladrillo perforado
const Named: React.FC<P> = ({ sec }) => (
  <>
    <Battens />
    <Brick
      position={[0, RAISE + H / 2 + hop(sec, w(83), 0.3), 0]}
      color={DRY}
      rim={pulse(sec, w(84), 0.7)}
    />
  </>
);

// 11 · Toca hornearlo
const KilnIn: React.FC<P> = ({ sec }) => {
  const f = fall(sec, w(87), 6, 0.36);
  const u = sec - w(87);
  return (
    <>
      <Brick position={B} color={DRY} />
      {f.on ? (
        <Kiln
          position={[0, f.y * 0.6, 0]}
          scale={[1, f.s, 1]}
          sec={sec}
          fire={sm(sec, w(87) + 0.3, w(87) + 0.7)}
          needle={0}
        />
      ) : null}
      {[-1, 1].map((k) => (
        <Impact
          key={k}
          position={[k * 1.3, 0.1, 0.5]}
          amount={1 - u / 0.35}
          radius={0.4}
        />
      ))}
    </>
  );
};

// 12 · Más de mil grados
const KilnHot: React.FC<P> = ({ sec }) => {
  const n = sm(sec, w(92), w(95) + 0.15);
  return (
    <>
      <Brick position={B} color={DRY} emissive="#ff5a00" glow={0.25} />
      <Kiln
        position={[shake(sec, 0.006 * n), 0, 0]}
        sec={sec}
        fire={1}
        needle={n + (n > 0.98 ? Math.sin(sec * 40) * 0.03 : 0)}
      />
    </>
  );
};

// 13 · Cinco veces más que el de tu cocina
const StoveCompare: React.FC<P> = ({ sec }) => {
  const f = fall(sec, w(101), 4, 0.3);
  return (
    <>
      <Brick position={B} color={DRY} emissive="#ff5a00" glow={0.25} />
      <Kiln
        sec={sec}
        fire={1}
        needle={1 + Math.sin(sec * 40) * 0.03}
        scale={[1, 1 + pulse(sec, w(97), 0.5) * 0.06, 1]}
      />
      {f.on ? (
        <Stove position={[2.25, f.y, 0.35]} scale={squash(f.s)} sec={sec} />
      ) : null}
    </>
  );
};

const PILE: V3[] = [
  [-2.0, 0.1, 0.55],
  [-2.0, 0.1, 0.8],
  [-2.0, 0.1, 0.3],
  [-2.0, 0.28, 0.67],
  [-2.0, 0.28, 0.43],
];
const Pile: React.FC<{ hopAt?: number; sec: number }> = ({ hopAt, sec }) => (
  <>
    {PILE.map((p, i) => (
      <Log
        key={i}
        position={[
          p[0],
          p[1] + (hopAt && i === 4 ? hop(sec, hopAt, 0.3, 0.4) : 0),
          p[2],
        ]}
      />
    ))}
  </>
);

// 14 · En el macizo el calor tarda en llegar al centro
const SolidHeat: React.FC<P> = ({ sec }) => {
  const heat = lin(sec, w(108), w(116) + 0.7);
  const beat = 0.05 * Math.sin(sec * 8);
  const a = sm(sec, w(111), w(111) + 0.25);
  return (
    <>
      <Brick
        position={B}
        holes={false}
        color={DRY}
        emissive="#ff4a00"
        glow={0.2 + heat * 0.8}
        core={1 - heat * 0.22}
        coreColor="#6b4a36"
      />
      <Kiln sec={sec} fire={1} needle={1} />
      <Pile sec={sec} />
      {[0, 1, 2, 3].map((i) => {
        const t = lin(sec, w(110) + i * 0.75, w(110) + i * 0.75 + 0.5);
        return t > 0 && t < 1 ? (
          <Log
            key={i}
            position={[
              lerp(-2.0, -0.55, t),
              0.45 + Math.sin(PI * t) * 1.0,
              lerp(0.55, 0.1, t),
            ]}
            rotation={[0, 0, t * 5]}
          />
        ) : null;
      })}
      {a > 0 ? (
        <>
          <Arrow
            position={[-0.52 + beat, H / 2, WD / 2 + 0.06]}
            rotation={[0, 0, -PI / 2]}
            length={0.2 * a}
            thick={0.028}
          />
          <Arrow
            position={[0.52 - beat, H / 2, WD / 2 + 0.06]}
            rotation={[0, 0, PI / 2]}
            length={0.2 * a}
            thick={0.028}
          />
        </>
      ) : null}
    </>
  );
};

// 15 · Con huecos se cuece parejo y gasta menos combustible
const EvenHeat: React.FC<P> = ({ sec }) => {
  const a = sm(sec, w(118), w(121));
  const low = sm(sec, w(123), w(123) + 0.4);
  return (
    <>
      <Brick
        position={B}
        color={mixColor(DRY, FIRED, sm(sec, w(119), w(122)))}
        emissive="#ff5a00"
        glow={0.2 + a * 0.75}
      />
      {HOLES.map((x, i) => (
        <Flame
          key={x}
          position={[x, H - 0.05, 0]}
          size={0.55 * a * (1 - low * 0.4)}
          sec={sec}
          phase={i * 2.1}
        />
      ))}
      <Kiln sec={sec} fire={1 - low * 0.55} needle={1} />
      <Pile sec={sec} hopAt={w(125)} />
    </>
  );
};

// 16 · Lo que nadie nota
const Reveal: React.FC<P> = ({ sec }) => {
  const u = io(sec, w(127), w(127) + 0.55);
  return (
    <>
      <Brick
        position={[0, H / 2 + hop(sec, w(131), 0.2), 0]}
        emissive="#ff5a00"
        glow={0.6 * (1 - lin(sec, w(127), w(132)))}
      />
      {u < 1 ? (
        <Kiln
          position={[0, u * u * 7, 0]}
          sec={sec}
          fire={0.45 * (1 - u)}
          needle={1 - u}
        />
      ) : null}
      {[0, 1, 2].map((i) => {
        const k = (sec * 0.8 + i / 3) % 1;
        return u > 0.5 ? (
          <Dash
            key={i}
            position={[-0.36 + i * 0.36, H + 0.15 + k * 0.5, 0]}
            length={0.16}
            width={0.026}
            opacity={Math.sin(PI * k) * 0.9}
          />
        ) : null;
      })}
    </>
  );
};

// 17 · El macizo rajado se tira entero
const Tossed: React.FC<P> = ({ sec }) => {
  const sweep = lin(sec, w(142), w(143) + 0.22);
  const t = Math.max(0, sec - w(143) - 0.02);
  const pre = lin(sec, w(137), w(138)) * (1 - after(sec, w(138) + 0.06));
  return (
    <>
      <group
        position={[
          t * 6.5 + shake(sec, pre * 0.02),
          Math.max(-0.05, t * 3.2 - t * t * 6),
          -t * 1.2,
        ]}
        rotation={[t * 3, 0, -t * 7]}
      >
        <Splitting
          sec={sec}
          crackAt={w(138)}
          tint={FIRED}
          position={[0, H / 2, 0]}
        />
      </group>
      {sweep > 0 ? (
        <group
          position={[lerp(-3.4, 0.5, sweep), 0, 0]}
          rotation={[0, 0, -0.25]}
        >
          <Box position={[0, 0.34, 0]} size={[0.08, 0.6, 1.3]} color={M.wood} />
          <Cyl
            position={[-0.5, 0.75, 0]}
            rotation={[0, 0, PI / 2 - 0.5]}
            r={0.045}
            h={1.2}
            color={M.wood}
            ink={0.014}
          />
        </group>
      ) : null}
      <Impact
        position={[-0.5, 0.3, WD / 2]}
        amount={1 - (sec - w(143)) / 0.3}
        radius={0.5}
      />
    </>
  );
};

const SHORT: [number, number][] = [
  [-0.36 + R + 0.005, 0.01],
  [-0.2, -0.045],
  [-0.16, 0.035],
  [-R - 0.005, -0.005],
];

// 18 · Con huecos la grieta se queda entre dos agujeros
const CrackStops: React.FC<P> = ({ sec }) => {
  const g = lin(sec, w(148), w(148) + 0.3);
  const tries =
    sec > w(149) && sec < w(152)
      ? Math.abs(Math.sin((sec - w(149)) * 9)) * 0.008
      : 0;
  return (
    <group position={[shake(sec, tries), 0, 0]}>
      <Brick position={B} rim={pulse(sec, w(152), 0.9)} />
      <Crack
        points={SHORT}
        progress={g}
        face="top"
        position={[0, H + 0.008, 0]}
        width={0.03}
      />
      <Impact
        position={[-0.18, H + 0.02, 0.1]}
        amount={1 - (sec - w(148)) / 0.4}
        radius={0.2}
      />
    </group>
  );
};

// 19 · Sigue sirviendo
const StillGood: React.FC<P> = ({ sec }) => (
  <group
    position={[0, hop(sec, w(155), 0.35, 0.4) + hop(sec, w(157), 0.5, 0.5), 0]}
    rotation={[0, io(sec, w(157), w(157) + 0.5) * PI * 2, 0]}
  >
    <Brick position={B} />
    <Crack
      points={SHORT}
      progress={1}
      face="top"
      position={[0, H + 0.008, 0]}
      width={0.03}
    />
  </group>
);

// 20a · Usas menos barro
const Cores: React.FC<P> = ({ sec }) => (
  <>
    <Brick position={B} />
    {HOLES.map((x, i) => {
      const t = io(sec, w(160) - 0.25 + i * 0.1, w(160) + 0.3 + i * 0.1);
      return (
        <Cyl
          key={x}
          position={[x, H / 2 + Math.sin(PI * t) * 1.0, t * 0.85]}
          r={R - 0.006}
          h={H}
          color={WET}
          ink={t > 0.05 ? 0.014 : 0}
        />
      );
    })}
  </>
);

// 20b · Pesa menos
const Scale: React.FC<P> = ({ sec }) => {
  const t = Math.max(0, sec - w(164));
  const tilt =
    sec < w(164)
      ? Math.sin(sec * 9) * 0.02
      : 0.17 * (1 - Math.exp(-t * 9) * Math.cos(t * 16));
  return (
    <>
      <Cyl
        position={[0, 0.2, 0]}
        rotation={[PI / 2, 0, 0]}
        r={0.2}
        h={0.8}
        color={M.metal}
        ink={0.02}
      />
      <group position={[0, 0.42, 0]} rotation={[0, 0, tilt]}>
        <Box position={[0, 0.04, 0]} size={[2.7, 0.08, 0.72]} color={M.wood} />
        <Brick position={[-0.72, 0.08 + H / 2, 0]} holes={false} />
        <Brick position={[0.72, 0.08 + H / 2, 0]} />
        <Whoosh
          position={[0.72, -0.1, 0.4]}
          opacity={t > 0 ? 1 - t / 0.5 : 0}
        />
      </group>
    </>
  );
};

// 21 · Se levanta cientos de veces al día
const Lifts: React.FC<P> = ({ sec }) => {
  const count = 5;
  return (
    <>
      {new Array(count).fill(0).map((_, k) => {
        const at = w(168) + k * 0.42;
        const t = io(sec, at, at + 0.36);
        const from = (count - 1 - k) * H + H / 2;
        const to = k * H + H / 2;
        const x = lerp(-0.72, 0.72, t);
        const y = lerp(from, to, t) + Math.sin(PI * t) * 1.2;
        return (
          <group key={k}>
            <Brick position={[x, y, 0]} />
            <Whoosh
              position={[x, y - H / 2, WD / 2]}
              opacity={t > 0.02 && t < 0.6 ? 1 : 0}
            />
          </group>
        );
      })}
    </>
  );
};

type WallProps = {
  sec: number;
  rows?: number;
  plug?: number;
  cut?: boolean;
  layerColor?: string;
  glow?: number;
  rowAt?: (row: number) => { p?: V3; r?: V3 };
  text?: boolean;
  rim?: number;
};

// El muro: hileras, capas de mezcla y tapones
const Wall: React.FC<WallProps> = ({
  rows = 4,
  plug = 0,
  cut = false,
  layerColor = MORTAR,
  glow = 0,
  rowAt,
  text,
  rim = 0,
}) => (
  <>
    {new Array(rows).fill(0).map((_, row) => {
      const at = rowAt ? rowAt(row) : {};
      const p = at.p ?? [0, 0, 0];
      return (
        <group key={row} position={[p[0], 0, p[2]]}>
          <group position={[0, ROW_Y(row) + p[1], 0]} rotation={at.r}>
            <Row
              row={row}
              position={[0, -ROW_Y(row), 0]}
              common={{
                cut,
                glow,
                plug: row > 0 ? plug : 0,
                cap: row < rows - 1 ? plug * 0.3 : 0,
                plugColor: layerColor,
                rim: row === rows - 1 ? rim : 0,
              }}
            />
            {row < rows - 1 ? (
              <Layer
                row={row}
                position={[0, -ROW_Y(row), 0]}
                color={layerColor}
              />
            ) : null}
          </group>
        </group>
      );
    })}
    {text && paint.texture ? (
      <mesh position={[0, ROW_Y(1) + (H + J) / 2, WD / 2 + 0.022]}>
        <planeGeometry args={[2.3, 0.383]} />
        <meshBasicMaterial map={paint.texture} transparent />
      </mesh>
    ) : null}
  </>
);

// 22 · Falta el muro
const FirstRow: React.FC<P> = ({ sec }) => (
  <Row
    row={0}
    brick={(i) => {
      const f = fall(sec, w(176) + 0.3 + i * 0.2, 3, 0.26);
      return { hidden: !f.on, position: [0, f.y, 0], scale: squash(f.s) };
    }}
  />
);

// 23 · Capa de mezcla, ladrillo, otra capa
const Build: React.FC<P> = ({ sec }) => {
  const l0 = fall(sec, w(182), 2.2, 0.26);
  const l1 = fall(sec, w(190), 2.2, 0.24);
  const l2 = fall(sec, w(190) + 0.36, 2.2, 0.2);
  return (
    <>
      <Row row={0} />
      {l0.on ? (
        <Layer
          row={0}
          position={[0, l0.y, 0]}
          scale={[1, l0.s, 1]}
          color={MORTAR_WET}
        />
      ) : null}
      <Row
        row={1}
        brick={(i) => {
          const order = [1, 0, 2][i];
          const f = fall(sec, w(187) + order * 0.13, 3, 0.26);
          return { hidden: !f.on, position: [0, f.y, 0], scale: squash(f.s) };
        }}
      />
      {l1.on ? (
        <Layer
          row={1}
          position={[0, l1.y, 0]}
          scale={[1, l1.s, 1]}
          color={MORTAR_WET}
        />
      ) : null}
      <Row
        row={2}
        brick={(i) => {
          const f = fall(sec, w(190) + 0.2 + i * 0.04, 3, 0.2);
          return { hidden: !f.on, position: [0, f.y, 0], scale: squash(f.s) };
        }}
      />
      {l2.on ? (
        <Layer
          row={2}
          position={[0, l2.y, 0]}
          scale={[1, l2.s, 1]}
          color={MORTAR_WET}
        />
      ) : null}
      <Row
        row={3}
        brick={(i) => {
          const f = fall(sec, w(190) + 0.48 + i * 0.03, 3, 0.2);
          return { hidden: !f.on, position: [0, f.y, 0], scale: squash(f.s) };
        }}
      />
    </>
  );
};

const RAM_Y = ROW_Y(2) + 0.25;
const RamZ: React.FC<{ z: number }> = ({ z }) => (
  <group position={[0, RAM_Y, z]} rotation={[0, -PI / 2, 0]}>
    <Ram position={[0, 0, 0]} />
  </group>
);
const CONTACT = -WD / 2 - 0.95;

// 24 · Las hileras se resbalan como naipes
const Slide: React.FC<P> = ({ sec }) => {
  const reach = sm(sec, w(191) + 0.1, w(194));
  const s = io(sec, w(197), w(200) + 0.45);
  const f = sm(sec, w(202), w(202) + 0.55);
  const offsets = [0, 0.16, 0.5, 0.86];
  return (
    <>
      <Wall
        sec={sec}
        layerColor={MORTAR_WET}
        rowAt={(row) => ({
          p: [
            0,
            row === 3 ? -f * 0.75 : row === 2 ? -f * 0.1 : 0,
            offsets[row] * s + (row === 3 ? f * 0.75 : row === 2 ? f * 0.2 : 0),
          ],
          r: [row === 3 ? f * 1.25 : row === 2 ? f * 0.22 : 0, 0, 0],
        })}
      />
      <RamZ z={lerp(-3.6, CONTACT, reach) + s * 0.86} />
      {sec > w(195) && s < 1 ? (
        <Arrow
          position={[0, RAM_Y + 0.5, CONTACT - 0.9 + s * 0.86]}
          rotation={[PI / 2, 0, 0]}
          length={1.0}
          thick={0.06}
        />
      ) : null}
    </>
  );
};

// 25 · Golpea el ladrillo y la mezcla sube por los huecos
const Tap: React.FC<P> = ({ sec }) => {
  const hits = [w(206), w(208)];
  const f = fall(sec, w(204) + 0.12, 3, 0.26);
  const sink =
    0.03 * sm(sec, hits[0], hits[0] + 0.12) +
    0.03 * sm(sec, hits[1], hits[1] + 0.12);
  const thick = 0.13 - sink;
  const near = Math.min(...hits.map((h) => Math.abs(sec - h)));
  const swing = Math.min(1, near / 0.2);
  const away = io(sec, hits[1] + 0.25, hits[1] + 0.6);
  const top = LAYER_Y(1) - J / 2 + thick + H;
  const p =
    0.1 * sm(sec, hits[0], hits[0] + 0.2) +
    0.1 * sm(sec, hits[1], hits[1] + 0.2) +
    0.45 * sm(sec, w(212), w(212) + 0.7);
  const last = Math.max(
    ...hits.map((h) => (sec >= h ? 1 - (sec - h) / 0.3 : 0)),
  );
  return (
    <>
      <Row row={0} />
      <Layer row={0} />
      <Row row={1} />
      <Layer
        row={1}
        thick={thick}
        color={MORTAR_WET}
        scale={[1 + sink * 0.2, 1, 1 + sink * 1.2]}
      />
      {f.on ? (
        <Brick
          position={[0, top - H / 2 + f.y, 0]}
          scale={squash(f.s)}
          plug={p}
          plugColor={MORTAR_WET}
        />
      ) : null}
      {sec > w(205) && away < 1 ? (
        <Mallet
          position={[0.1, top + 0.15 + swing * 0.8 + away * 4, 0]}
          rotation={[0, 0, -1.0 - swing * 0.5]}
        />
      ) : null}
      <Impact
        position={[0, top + 0.1, WD / 2 + 0.05]}
        amount={last}
        radius={0.5}
      />
      {HOLES.map((x, i) => {
        const k = (sec * 1.6 + i * 0.3) % 1;
        return sec > w(212) && sec < w(215) + 0.3 ? (
          <Dash
            key={x}
            position={[x, top + 0.1 + k * 0.4, 0]}
            length={0.16}
            width={0.026}
            opacity={Math.sin(PI * k)}
          />
        ) : null;
      })}
    </>
  );
};

// 26 · Tapones de cemento que atraviesan las hileras
const Cutaway: React.FC<P> = ({ sec }) => (
  <Wall
    sec={sec}
    rows={3}
    plug={0.65}
    cut
    layerColor={mixColor(MORTAR_WET, MORTAR, lin(sec, w(217), w(218) + 0.3))}
    glow={pulse(sec, w(223), 0.8) * 0.5 + pulse(sec, w(219), 0.6) * 0.4}
  />
);

// 27 · Como clavar dos tablas
const Planks: React.FC<P> = ({ sec }) => {
  const out =
    io(sec, w(226) + 0.12, w(226) + 0.5) - io(sec, w(227) - 0.1, w(227) + 0.2);
  const again =
    sec > w(230)
      ? Math.abs(Math.sin((sec - w(230)) * 12)) * Math.exp(-(sec - w(230)) * 3)
      : 0;
  const pushing = (sec > w(226) && sec < w(227)) || sec > w(230);
  return (
    <>
      <group position={[shake(sec, again * 0.012), 0, 0]}>
        <Box position={[0, 0.07, 0]} size={[2.0, 0.14, 0.56]} color="#a86a36" />
        <Box
          position={[out * 0.8, 0.21, 0]}
          size={[2.0, 0.14, 0.56]}
          color="#d9a468"
        />
        {[-0.6, 0, 0.6].map((x, i) => {
          const at = w(228) + i * 0.18;
          const f = fall(sec, at, 2.4, 0.2);
          const drive = sm(sec, at, at + 0.12) * 0.24;
          return f.on ? (
            <group
              key={x}
              position={[x, 0.28 + f.y * (sec < at ? 1 : 0) - drive, 0]}
            >
              <Cyl
                position={[0, 0.14, 0]}
                r={0.032}
                h={0.28}
                color={M.metal}
                ink={0.01}
                seg={10}
              />
              <Cyl
                position={[0, 0.29, 0]}
                r={0.085}
                h={0.035}
                color={M.metal}
                ink={0.012}
                seg={14}
              />
              <Impact
                position={[0, 0.3, 0.1]}
                amount={1 - (sec - at) / 0.25}
                radius={0.2}
              />
            </group>
          ) : null;
        })}
      </group>
      {pushing ? (
        <Arrow
          position={[-1.75 + out * 0.8 + again * 0.08, 0.21, 0]}
          rotation={[0, 0, -PI / 2]}
          length={0.6}
          thick={0.05}
        />
      ) : null}
    </>
  );
};

// 28 · Llave del mortero
const Key: React.FC<P> = ({ sec }) => (
  <Wall
    sec={sec}
    rows={4}
    plug={0.65}
    cut
    glow={0.25 + pulse(sec, w(234), 0.9) * 0.6}
  />
);

// 29 · El muro se traba por dentro
const Locked: React.FC<P> = ({ sec }) => {
  const hits = [w(248), w(250)];
  const reach = sm(sec, w(244), hits[0]) ** 2;
  let z = lerp(-3.8, CONTACT, reach);
  let amount = 0;
  hits.forEach((h, i) => {
    if (sec >= h) {
      const next = hits[i + 1] ?? h + 0.7;
      const t = clamp01((sec - h) / (next - h));
      z =
        CONTACT -
        Math.sin(PI * t) * (i === 0 ? 0.7 : 0.45) -
        (i === 1 ? t * 0.5 : 0);
      amount = 1 - (sec - h) / 0.3;
    }
  });
  return (
    <>
      <group position={[0, 0, Math.max(0, amount) * 0.02 * Math.sin(sec * 60)]}>
        <Wall sec={sec} plug={0.65} rim={pulse(sec, w(242), 0.8)} />
      </group>
      {sec > w(243) ? <RamZ z={z} /> : null}
      <group rotation={[0, PI / 2, 0]}>
        <Impact
          position={[WD / 2 + 0.1, RAM_Y, 0]}
          amount={amount}
          radius={0.5}
        />
      </group>
    </>
  );
};

// 30 · No le quitan fuerza: se la dan
const Strength: React.FC<P> = ({ sec }) => {
  const f = fall(sec, w(261), 4.5, 0.32);
  const top = ROW_Y(3) + H / 2;
  return (
    <>
      <Wall sec={sec} plug={0.65} rim={pulse(sec, w(254), 0.8)} />
      {f.on ? (
        <group position={[0, top + f.y * 2, 0]} scale={squash(f.s)}>
          <Box
            position={[0, 0.35, 0]}
            size={[1.5, 0.7, 0.62]}
            color={M.metalDark}
            ink={0.025}
          />
          <Box
            position={[0, 0.78, 0]}
            size={[0.5, 0.16, 0.2]}
            color={M.metal}
            ink={0.02}
          />
          <Whoosh
            position={[0, 1.6, 0]}
            opacity={sec < w(261) ? 1 : 0}
            spread={0.5}
            length={0.7}
          />
        </group>
      ) : null}
      <Impact
        position={[0, top + 0.1, WD / 2 + 0.1]}
        amount={1 - (sec - w(261)) / 0.35}
        radius={1.0}
      />
    </>
  );
};

// 31 · El muro terminado, con el canal pintado en el costado
const Hero: React.FC<P> = ({ sec }) => {
  const hit = w(265);
  const reach = sm(sec, hit - 0.7, hit) ** 2;
  const t = clamp01((sec - hit) / 0.8);
  const z =
    sec < hit
      ? lerp(-3.8, CONTACT, reach)
      : CONTACT - Math.sin(PI * Math.min(1, t * 1.2)) * 0.6 - t * 1.4;
  return (
    <>
      <Wall
        sec={sec}
        plug={0.65}
        text
        rowAt={(row) => ({
          p: [0, hop(sec, w(262) + row * 0.09, 0.14, 0.3), 0],
        })}
        rim={pulse(sec, w(266), 0.9)}
      />
      <RamZ z={z} />
      <group rotation={[0, PI / 2, 0]}>
        <Impact
          position={[WD / 2 + 0.1, RAM_Y, 0]}
          amount={1 - (sec - hit) / 0.3}
          radius={0.5}
        />
      </group>
    </>
  );
};

// 32 · Mándaselo
const Send: React.FC<P> = ({ sec }) => {
  const f = fall(sec, w(274), 4, 0.32);
  return (
    <>
      <Wall sec={sec} plug={0.65} text />
      {f.on ? (
        <Brick
          position={[0, ROW_Y(4) + f.y, 0]}
          scale={squash(f.s)}
          rim={pulse(sec, w(274), 0.9)}
        />
      ) : null}
      <Impact
        position={[0, ROW_Y(4), WD / 2 + 0.1]}
        amount={1 - (sec - w(274)) / 0.3}
        radius={0.8}
      />
    </>
  );
};

const top3 = ROW_Y(3) + 0.2;
export const SCENES: Scene[] = [
  scene(0, Open, [
    { at: 0, t: [0, 0.35, 0], d: 6.2, az: 28, el: 40 },
    { at: w(4), t: [0, 0.4, 0], d: 3.9, az: 16, el: 54 },
  ]),
  scene(w(8), Solid, [
    { at: w(8), t: B, d: 6.2, az: 26, el: 38 },
    { at: w(12), t: [0, 0.3, 0], d: 3.9, az: 12, el: 46 },
  ]),
  scene(w(15), Rebar, [
    { at: w(15), t: B, d: 5.8, az: 30, el: 38 },
    { at: w(20), t: [0, 0.9, 0], d: 6.6, az: 16, el: 30 },
    { at: w(23), t: [0, 0.55, 0], d: 3.8, az: 22, el: 50 },
  ]),
  scene(w(27), MoldFill, [
    { at: w(27), t: [0, 0.3, 0], d: 6, az: 26, el: 40 },
    { at: w(28) - 0.2, t: [0, 0.3, 0], d: 3.9, az: 12, el: 56 },
    { at: w(32), t: [0, 0.3, 0], d: 4.9, az: 30, el: 44 },
  ]),
  scene(w(35), Unmold, [
    { at: w(35), t: [0, 0.4, 0], d: 5, az: 30, el: 42 },
    { at: w(37), t: B, d: 6, az: 18, el: 36 },
  ]),
  scene(w(39), Soft, [
    { at: w(39), t: B, d: 4.2, az: 22, el: 40 },
    { at: w(42), t: [0, 0.4, 0], d: 6.2, az: 32, el: 38 },
  ]),
  scene(w(47), Shrink, [
    { at: w(47), t: [0, 0.3, 0], d: 3.9, az: 16, el: 54 },
    { at: w(53), t: [0, 0.25, 0], d: 5.4, az: 28, el: 42 },
  ]),
  scene(w(56), Cracks, [
    { at: w(56), t: [0, 0.4, 0], d: 3.2, az: 10, el: 58 },
    { at: w(60), t: B, d: 4.7, az: 26, el: 42 },
  ]),
  scene(w(65), Punch, [
    { at: w(65), t: [0, 0.7, 0], d: 6.8, az: 28, el: 34 },
    { at: w(67), t: [0, 0.7, 0], d: 4.4, az: 14, el: 30 },
    { at: w(70) + 0.15, t: [0, 0.5, 0], d: 3.6, az: 10, el: 62 },
  ]),
  scene(w(73), Air, [
    { at: w(73), t: [0, 0.7, 0], d: 5, az: 26, el: 38 },
    { at: w(77), t: [0, 0.5, 0], d: 3.6, az: 12, el: 56 },
  ]),
  scene(w(80), Named, [
    { at: w(80), t: [0, 0.45, 0], d: 5.4, az: 32, el: 38, drift: -5 },
  ]),
  scene(w(85), KilnIn, [
    { at: w(85), t: B, d: 4.6, az: 22, el: 40 },
    { at: w(87) - 0.42, t: [0, 0.9, -0.2], d: 10, az: 24, el: 32 },
  ]),
  scene(w(88), KilnHot, [
    { at: w(88), t: [0, 0.6, 0.2], d: 5.8, az: 8, el: 26 },
    { at: w(92), t: [-0.78, 1.32, 0.42], d: 2.7, az: 6, el: 22 },
    { at: w(96), t: [0, 1.0, 0], d: 9, az: 26, el: 34 },
  ]),
  scene(w(97), StoveCompare, [
    { at: w(97), t: [0.7, 0.8, 0], d: 11, az: 20, el: 32 },
    { at: w(101) - 0.12, t: [2.25, 0.5, 0.35], d: 4.6, az: 18, el: 32 },
    { at: w(103), t: [0.9, 0.8, 0], d: 10.5, az: 12, el: 30 },
  ]),
  scene(w(105), SolidHeat, [
    { at: w(105), t: [0, 0.5, 0.2], d: 5.6, az: 10, el: 26 },
    { at: w(110), t: [0, 0.3, 0.3], d: 3.2, az: 6, el: 24 },
    { at: w(114), t: [-0.7, 0.6, 0.2], d: 6.6, az: -8, el: 28 },
  ]),
  scene(w(117), EvenHeat, [
    { at: w(117), t: [0, 0.45, 0.3], d: 3.4, az: 8, el: 30 },
    { at: w(123) - 0.05, t: [-0.8, 0.7, 0.2], d: 8, az: -6, el: 30 },
  ]),
  scene(w(126), Reveal, [
    { at: w(126), t: [0, 0.7, 0], d: 7.8, az: 22, el: 34, push: 0.06 },
    { at: w(129), t: [0, 0.3, 0], d: 4.2, az: 16, el: 46, push: 0.05 },
  ]),
  scene(w(133), Tossed, [
    { at: w(133), t: B, d: 5.4, az: 24, el: 40 },
    { at: w(137), t: [0, 0.3, 0], d: 3.9, az: 12, el: 50 },
    { at: w(142), t: [0.5, 0.3, 0], d: 7.4, az: 20, el: 36 },
  ]),
  scene(w(145), CrackStops, [
    { at: w(145), t: [0, 0.4, 0], d: 4.4, az: 20, el: 46 },
    { at: w(148) - 0.12, t: [-0.18, 0.4, 0], d: 2.4, az: 8, el: 62 },
  ]),
  scene(w(154), StillGood, [
    { at: w(154), t: [0, 0.4, 0], d: 5.8, az: 28, el: 38 },
  ]),
  scene(w(158), Cores, [
    { at: w(158), t: [0, 0.35, 0.3], d: 4.8, az: 22, el: 44 },
  ]),
  scene(w(162), Scale, [
    { at: w(162), t: [0, 0.6, 0], d: 9.6, az: 14, el: 32 },
  ]),
  scene(w(166), Lifts, [{ at: w(166), t: [0, 1.1, 0], d: 10, az: 16, el: 30 }]),
  scene(w(176), FirstRow, [
    { at: w(176), t: [0, 0.3, 0], d: 9.6, az: 26, el: 36 },
  ]),
  scene(w(180), Build, [
    { at: w(180), t: [0, 0.5, 0], d: 9.6, az: 24, el: 36 },
    { at: w(182) - 0.2, t: [0.5, 0.45, 0.2], d: 4.2, az: 30, el: 30 },
    { at: w(186), t: [0, 0.7, 0], d: 7, az: 18, el: 38 },
    { at: w(189), t: [0, 0.9, 0], d: 11, az: 26, el: 32 },
  ]),
  scene(w(191), Slide, [
    { at: w(191), t: [0, 0.9, -0.4], d: 11, az: 40, el: 30 },
    { at: w(194) - 0.15, t: [0, 1.3, -0.6], d: 5.2, az: 64, el: 26 },
    { at: w(197), t: [0, 0.8, 0.3], d: 9.4, az: 68, el: 26 },
  ]),
  scene(w(203), Tap, [
    { at: w(203), t: [0, 0.8, 0], d: 9.4, az: 24, el: 34 },
    { at: w(206) - 0.14, t: [0, 1.25, 0], d: 4.6, az: 16, el: 30 },
    { at: w(210), t: [0, ROW_Y(2) + 0.25, 0], d: 2.7, az: 6, el: 64 },
  ]),
  scene(w(216), Cutaway, [
    { at: w(216), t: [0, 0.7, 0], d: 9, az: 16, el: 22 },
    { at: w(222), t: [0.3, 0.68, 0.2], d: 3.5, az: 10, el: 20 },
  ]),
  scene(w(226), Planks, [
    { at: w(226), t: [0.2, 0.2, 0], d: 8, az: 24, el: 40 },
    { at: w(228) - 0.16, t: [0, 0.3, 0], d: 5.4, az: 14, el: 40 },
    { at: w(230), t: [0, 0.2, 0], d: 7.6, az: 28, el: 38 },
  ]),
  scene(w(231), Key, [
    { at: w(231), t: [0, 0.95, 0.2], d: 9.4, az: 16, el: 22, drift: -3 },
  ]),
  scene(w(237), Locked, [
    { at: w(237), t: [0, top3, 0], d: 3.8, az: 14, el: 56 },
    { at: w(243), t: [0, 0.9, -0.4], d: 9.6, az: 64, el: 26 },
  ]),
  scene(w(251), Strength, [
    { at: w(251), t: [0.3, top3, 0], d: 3.3, az: 20, el: 58 },
    { at: w(259), t: [0, 1.2, 0], d: 11.5, az: 26, el: 30 },
  ]),
  scene(w(262), Hero, [
    { at: w(262), t: [0, 0.95, 0], d: 11, az: 24, el: 28, drift: -2 },
  ]),
  scene(w(268), Send, [
    { at: w(268), t: [0, 1.1, 0], d: 9.4, az: 8, el: 30 },
    { at: w(275), t: [0, 1.0, 0], d: 11.5, az: 18, el: 30, drift: 2.5 },
  ]),
];
