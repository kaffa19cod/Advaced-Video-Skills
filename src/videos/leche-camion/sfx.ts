import { EV, SHOTS } from "./shots";
import { AUDIO_DURATION_SEC, w } from "./timing";

export type Sfx = { at: number; src: string; vol: number; dur?: number; loop?: boolean };

const S = (n: string) => `leche-camion/sfx/${n}.wav`;
export const SFX: Sfx[] = [];

// motor en ralentí de fondo, muy bajo
SFX.push({ at: 0, src: S("engine"), vol: 0.045, dur: AUDIO_DURATION_SEC, loop: true });

// whoosh suave al cambiar de escena
for (let i = 1; i < SHOTS.length; i++) {
  if (SHOTS[i].key !== SHOTS[i - 1].key) SFX.push({ at: SHOTS[i].at - 0.1, src: S("whoosh"), vol: 0.09 });
}

const ev = (at: number, n: string, vol: number) => SFX.push({ at, src: S(n), vol });
// hit = momento en que la ola golpea el frente
const hit = (stop: number, period = 1.2) => stop - period * 0.35 + period * 0.5;

// frenos de aire en cada alto
[EV.hook, EV.cut, EV.half, EV.hatch, EV.ice, EV.anita, EV.cmp, EV.final].forEach((e) => ev(e.stop - 0.15, "airbrake", 0.16));
// chapoteo de la ola
ev(hit(EV.hook.stop, 1.2) - 0.1, "slosh", 0.32);
ev(hit(EV.replay.stop, 1.1) - 0.1, "slosh", 0.28);
ev(hit(EV.cut.stop, 1.25) - 0.1, "slosh", 0.34);
ev(hit(EV.cut.stop, 1.25) + 1.25, "slosh", 0.2);
ev(hit(EV.cut.stop, 1.25) + 2.5, "slosh", 0.22);
ev(hit(EV.half.stop, 1.3) - 0.1, "slosh", 0.34);
ev(hit(EV.hatchHit.stop, 1.4) - 0.1, "slosh", 0.36);
ev(hit(EV.ice.stop, 1.4) - 0.1, "slosh", 0.3);
ev(hit(EV.cmp.stop, 1.25) - 0.1, "slosh", 0.3);
ev(w(456), "slosh", 0.2);
ev(w(91) + 0.4, "splash", 0.18);
ev(w(250), "splash", 0.16);
ev(w(382), "splash", 0.22);
ev(w(383), "splash", 0.18);
// crujidos del camión empujado
ev(hit(EV.hook.stop, 1.2), "creak", 0.18);
ev(hit(EV.hatchHit.stop, 1.4) + 0.2, "creak", 0.22);
ev(hit(EV.ice.stop, 1.4) + 0.3, "creak", 0.22);
// ronquidos
ev(w(66), "snore", 0.2);
ev(w(262), "snore", 0.18);
ev(w(350), "snore", 0.14);
ev(w(520), "snore", 0.24);
ev(w(522) + 1.2, "snore", 0.18);
// lavado, sello, volcadura, lancha
ev(w(424), "spray", 0.2);
ev(w(420), "stamp", 0.35);
ev(w(304) + 1.0, "thud", 0.3);
ev(w(137) - 0.05, "water", 0.16);
// tic del velocímetro y pops de rótulos y números
[w(275), w(309), w(314)].forEach((t) => ev(t, "tick", 0.25));
[w(26), w(22), w(39), w(44), w(46), w(61), w(62), w(63), w(86), w(96), w(111), w(146), w(155), w(169), w(217), w(287), w(295), w(299), w(327), w(333), w(354), w(373), w(378), w(383), w(402), w(413), w(428), w(440), w(482)].forEach((t) =>
  ev(t, "pop", 0.14),
);
