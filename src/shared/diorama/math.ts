import { Easing, interpolate } from "remotion";

export type V3 = [number, number, number];

export const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const mix3 = (a: V3, b: V3, t: number): V3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// 0 -> 1 entre dos segundos, con frenado largo
export const sm = (sec: number, from: number, to: number): number =>
  interpolate(sec, [from, Math.max(to, from + 0.001)], [0, 1], {
    ...CLAMP,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

// 0 -> 1 simétrico (arranca y frena suave)
export const io = (sec: number, from: number, to: number): number =>
  interpolate(sec, [from, Math.max(to, from + 0.001)], [0, 1], {
    ...CLAMP,
    easing: Easing.bezier(0.65, 0, 0.35, 1),
  });

export const lin = (sec: number, from: number, to: number): number =>
  interpolate(sec, [from, Math.max(to, from + 0.001)], [0, 1], CLAMP);

// Entrada con resorte suave: pasa un poco de 1 y se asienta
export const pop = (sec: number, at: number, duration = 0.55): number => {
  const t = clamp01((sec - at) / duration);
  if (t <= 0) {
    return 0;
  }
  return 1 - Math.exp(-6 * t) * Math.cos(9 * t) * (1 - t);
};

// Un solo pulso 0 -> 1 -> 0
export const pulse = (sec: number, at: number, duration = 0.6): number => {
  const t = (sec - at) / duration;
  if (t <= 0 || t >= 1) {
    return 0;
  }
  return Math.sin(Math.PI * t) * (1 - t * 0.35);
};

// Azar con semilla fija: el render es determinista
export const rng = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export type Pose = { p: V3; l: V3; fov?: number };
export type CamKey = { at: number; p: V3; l: V3; move?: number; fov?: number };

// Cámara por encuadres dentro de un escenario: viaja en `move` s para llegar en `at`,
// y entre viajes empuja despacio hacia el sujeto con una deriva lateral
export const track = (sec: number, keys: CamKey[], push = 0.014): Pose => {
  let index = 0;
  for (let i = 1; i < keys.length; i++) {
    if (sec >= keys[i].at - (keys[i].move ?? 0.5)) {
      index = i;
    }
  }
  const key = keys[index];
  const settle = (k: CamKey, at: number): Pose => {
    const f = Math.min(0.16, Math.max(0, at - k.at) * push);
    return { p: mix3(k.p, k.l, f), l: k.l, fov: k.fov ?? 34 };
  };
  let pose = settle(key, sec);
  if (index > 0) {
    const start = key.at - (key.move ?? 0.5);
    const t = io(sec, start, key.at);
    if (t < 1) {
      const from = settle(keys[index - 1], start);
      pose = {
        p: mix3(from.p, pose.p, t),
        l: mix3(from.l, pose.l, t),
        fov: lerp(from.fov ?? 34, pose.fov ?? 34, t),
      };
    }
  }
  const dist = Math.hypot(
    pose.p[0] - pose.l[0],
    pose.p[1] - pose.l[1],
    pose.p[2] - pose.l[2],
  );
  const local = sec - keys[0].at;
  return {
    p: [
      pose.p[0] + Math.sin(local * 0.5) * dist * 0.018,
      pose.p[1] + (1 - Math.cos(local * 0.37)) * dist * 0.008,
      pose.p[2],
    ],
    l: pose.l,
    fov: pose.fov,
  };
};
