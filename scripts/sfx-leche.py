"""Sintetiza los efectos de sonido del video de la leche (motor, frenos de aire, chapoteo...).
Uso: python scripts/sfx-leche.py public/leche-camion/sfx
"""
import os
import sys

import numpy as np
import soundfile as sf

SR = 48000
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(7)


def t(d):
    return np.arange(int(SR * d)) / SR


def lowpass(x, fc):
    # filtro de un polo, aplicado dos veces
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.zeros_like(x)
    for _ in range(2):
        acc = 0.0
        for i in range(len(x)):
            acc = (1 - a) * x[i] + a * acc
            y[i] = acc
        x = y.copy()
    return y


def bandnoise(d, lo, hi):
    n = rng.standard_normal(int(SR * d))
    spec = np.fft.rfft(n)
    f = np.fft.rfftfreq(len(n), 1 / SR)
    spec[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(spec, len(n))
    return y / (np.abs(y).max() + 1e-9)


def env(d, a, r, shape=1.0):
    tt = t(d)
    e = np.minimum(1, tt / max(a, 1e-4)) * np.clip((d - tt) / max(r, 1e-4), 0, 1) ** shape
    return e


def save(name, x, gain=0.8):
    x = x / (np.abs(x).max() + 1e-9) * gain
    fade = int(0.01 * SR)
    x[:fade] *= np.linspace(0, 1, fade)
    x[-fade:] *= np.linspace(1, 0, fade)
    sf.write(os.path.join(out, name), x.astype(np.float32), SR)
    print(name, f"{len(x) / SR:.2f}s")


# Motor diésel en ralentí (6 s, se repite sin corte)
d = 6.0
tt = t(d)
f0 = 31.0
x = np.zeros_like(tt)
for k, a in [(1, 1.0), (2, 0.6), (3, 0.35), (4, 0.25), (6, 0.12)]:
    x += a * np.sin(2 * np.pi * f0 * k * tt + k)
puff = 0.5 + 0.5 * np.sin(2 * np.pi * (f0 / 2) * tt) ** 8
x = x * (0.7 + 0.3 * puff) + 0.25 * bandnoise(d, 60, 400) * puff
save("engine.wav", x, 0.7)

# Freno de aire: «pssshh»
d = 1.1
x = bandnoise(d, 2500, 9000) * env(d, 0.02, 0.8, 1.6)
x += 0.3 * bandnoise(d, 800, 2500) * env(d, 0.01, 0.4, 2)
save("airbrake.wav", x, 0.7)

# Chapoteo grande: ola que golpea
d = 1.6
tt = t(d)
x = bandnoise(d, 120, 1800) * env(d, 0.05, 1.2, 1.5)
gl = np.zeros_like(tt)
for i in range(14):
    c = rng.uniform(0.05, 1.2)
    fq = rng.uniform(250, 700)
    g = np.exp(-((tt - c) ** 2) / (2 * 0.012**2))
    gl += g * np.sin(2 * np.pi * fq * (tt - c) * (1 + 3 * (tt - c)))
x = 0.8 * x + 0.9 * gl / (np.abs(gl).max() + 1e-9)
x[: int(0.02 * SR)] *= 0.2
thump = np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 9)
x += 0.7 * thump
save("slosh.wav", x, 0.75)

# Salpicaduras pequeñas
d = 0.9
tt = t(d)
gl = np.zeros_like(tt)
for i in range(10):
    c = rng.uniform(0.02, 0.7)
    fq = rng.uniform(500, 1300)
    g = np.exp(-((tt - c) ** 2) / (2 * 0.006**2))
    gl += g * np.sin(2 * np.pi * fq * (tt - c) * (1 + 6 * (tt - c)))
x = gl + 0.15 * bandnoise(d, 800, 4000) * env(d, 0.02, 0.6)
save("splash.wav", x, 0.6)

# Crujido metálico (el camión empujado)
d = 1.2
tt = t(d)
fm = 95 + 25 * np.sin(2 * np.pi * 3 * tt)
ph = 2 * np.cumsum(np.pi * fm / SR)
x = (np.sin(ph) + 0.5 * np.sin(2.01 * ph) + 0.3 * np.sin(3.7 * ph)) * env(d, 0.1, 0.6)
x *= 0.6 + 0.4 * (rng.random(len(tt)) > 0.5)
x = lowpass(x, 1500)
save("creak.wav", x, 0.55)

# Ronquido (inhala con ronquido grave, exhala suave)
d = 2.4
tt = t(d)
ins = (tt < 1.1) * np.sin(np.pi * np.clip(tt / 1.1, 0, 1))
exh = (tt >= 1.3) * np.sin(np.pi * np.clip((tt - 1.3) / 1.0, 0, 1))
buzz = np.sign(np.sin(2 * np.pi * 38 * tt)) * 0.5 + np.sin(2 * np.pi * 76 * tt)
x = lowpass(buzz * ins, 700) * 1.2 + 0.35 * bandnoise(d, 300, 2500) * exh
save("snore.wav", x, 0.6)

# Aspersor de lavado
d = 1.4
x = bandnoise(d, 3000, 12000) * env(d, 0.08, 0.5) * (0.85 + 0.15 * np.sin(2 * np.pi * 14 * t(d)))
save("spray.wav", x, 0.45)

# Sello: golpe seco
d = 0.35
tt = t(d)
x = np.sin(2 * np.pi * 110 * tt) * np.exp(-tt * 22) + 0.4 * bandnoise(d, 200, 3000) * np.exp(-tt * 40)
save("stamp.wav", x, 0.8)

# Tic de aguja (velocímetro)
d = 0.12
tt = t(d)
x = np.sin(2 * np.pi * 2400 * tt) * np.exp(-tt * 60)
save("tick.wav", x, 0.5)
