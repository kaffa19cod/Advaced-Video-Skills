import { smooth } from "./kit";

// Frenada de un camión: llega, frena y se detiene en x = 0 a los `stop` segundos.
// Después la ola de leche golpea el frente y empuja el camión hacia delante (`shove` metros).
export type Stop = {
  stop: number; // segundo en que se detiene
  brakeDur?: number; // duración de la frenada
  speed?: number; // m/s antes de frenar
  wave?: number; // fuerza de la ola (0 = sin líquido suelto)
  period?: number; // medio periodo de la ola (s)
  decay?: number;
  shove?: number; // metros que la ola empuja el camión
  shoveDur?: number;
};

export type Motion = { x: number; pitch: number; wave: number; braking: number; speed: number };

export const stopMotion = (sec: number, s: Stop): Motion => {
  const T = s.brakeDur ?? 2;
  const v = s.speed ?? 8;
  const tau = s.stop - sec;
  let x = 0;
  let speed = 0;
  if (tau >= T) {
    x = -(v * T) / 2 - v * (tau - T);
    speed = v;
  } else if (tau > 0) {
    x = -(v * tau * tau) / (2 * T);
    speed = (v * tau) / T;
  }
  const braking = tau > 0 && tau < T ? 1 : 0;
  const A = s.wave ?? 1;
  const P = s.period ?? 0.9;
  const dec = s.decay ?? 1.6;
  // la ola: empieza a subir hacia el frente durante la frenada y golpea justo después de parar
  const t0 = s.stop - P * 0.35;
  const u = sec - t0;
  let wave = 0;
  if (u > 0) wave = A * Math.exp(-u / dec) * Math.sin((Math.PI * u) / P);
  wave += A * 0.35 * smooth(s.stop - T, s.stop - P * 0.35, sec) * (1 - smooth(t0, t0 + 0.3, sec));
  // empujón: dos golpes contra el frente (el segundo más débil)
  const sh = s.shove ?? 0;
  const hit1 = t0 + P * 0.5;
  const hit2 = t0 + P * 2.5;
  const sd = s.shoveDur ?? 0.7;
  const shove = sh * (smooth(hit1 - 0.2, hit1 - 0.2 + sd, sec) * 0.8 + smooth(hit2 - 0.2, hit2 - 0.2 + sd, sec) * 0.2);
  x += shove;
  const pitch = -0.025 * braking * A + 0.02 * wave;
  return { x, pitch, wave, braking, speed };
};

// Camión que avanza a velocidad constante
export const cruise = (sec: number, from: number, speed: number): Motion => ({
  x: (sec - from) * speed,
  pitch: 0,
  wave: 0.12 * Math.sin(sec * 2.3),
  braking: 0,
  speed,
});

// Nivel del líquido (altura sobre el eje) para una fracción de llenado de un círculo de radio r
export const levelFor = (fill: number, r: number): number => {
  let lo = -r;
  let hi = r;
  for (let i = 0; i < 30; i++) {
    const h = (lo + hi) / 2;
    const th = 2 * Math.acos(Math.max(-1, Math.min(1, -h / r)));
    const area = (r * r * (th - Math.sin(th))) / 2;
    if (area / (Math.PI * r * r) < fill) lo = h;
    else hi = h;
  }
  return (lo + hi) / 2;
};
