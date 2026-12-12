"""江月 · Original score in the D yu mode. No recorded samples required.
Python 3.12, numpy, scipy, soundfile and ffmpeg. Run from any directory.
"""

from pathlib import Path
import numpy as np
from scipy import signal
import soundfile as sf
import subprocess, json, sys, time

tic = time.monotonic()
out = Path(__file__).resolve().parents[1] / "assets" / "score.wav"
S = 48000
N = S * 84
T = np.arange(N) / S
tau = 2 * np.pi
sin, cos, exp, clip = np.sin, np.cos, np.exp, np.clip
R = np.random.default_rng(7724)
u = R.uniform
Hz = lambda n: 440 * 2 ** ((n - 69) / 12)


def times(d, s=S):
    return np.arange(round(s * d)) / s


def env(x, points):
    return np.interp(x, *zip(*points))


def smooth(x):
    return 0.5 - 0.5 * cos(np.pi * clip(x, 0, 1))


def mask(t, a, r):
    return smooth(t / a) * smooth((t[-1] - t) / r)


def norm(x):
    return x / (np.mean(x * x) ** 0.5 + 1.0e-9)


def filt(x, f, mode="bandpass", n=2, s=S):
    return signal.sosfilt(signal.butter(n, f, btype=mode, fs=s, output="sos"), x, axis=0)


def breath(t, *f, s=S):
    return norm(filt(R.normal(size=len(t)), f, s=s))


def drift(t, d):
    return np.interp(t, np.arange(0, t[-1] + d, d), R.normal(size=len(np.arange(0, t[-1] + d, d))))


def phase(f, s=S):
    return np.cumsum(f) * (tau / s)


dry = np.zeros((N, 2))
room = dry.copy()


def put(start, x, amp, pan=0, send=0.5):
    a = round(start * S)
    n = min(len(x), N - a)
    if n < 1:
        return
    angle = 0.25 * np.pi * (1 + pan)
    for j, w in enumerate((cos(angle), sin(angle))):
        y = x[:n] * amp * w
        dry[a : a + n, j] += y
        room[a : a + n, j] += y * send


def reson(x, formants, s=S):
    y = x.copy()
    for f, q, a in formants:
        y += a * signal.lfilter(*signal.iirpeak(f, q, fs=s), x)
    return y


def qin(at, n, v=1, glide=(), style="q", pan=None, d=None):
    # Fretted pipa, unfretted sliding qin, and flageolet.
    p = style == "p"
    h = style == "h"
    if pan is None:
        pan = (0.2 if p else -0.27) + u(-0.09, 0.09)
    f = Hz(n)
    if d is None:
        d = 1.65 if p else 4.5
    t = times(d)
    base = env(t, glide) if glide else 0
    vib = (0.08 if glide else 0.014) * sin(tau * t * u(3.9, 5.1)) * smooth((t - 0.25) / 0.4)
    a = phase(f * 2 ** ((base + vib + u(0.035, 0.12) * exp(-t * 32) + u(-0.023, 0.023)) / 12))
    b = u(1.3e-5, 9e-5) * (1.5 if p else 0.75)
    pluck = u(0.064, 0.105) if p else u(0.115, 0.213)
    x = np.zeros_like(t)
    speed = (3.2 if p else 0.84) * (0.77 + 0.23 * f / 280)
    for k in range(1, min(40, int(8700 / f))):
        power = sin(k * pluck * np.pi) / (k ** (1.27 if p else 1.43) * sin(pluck * np.pi))
        power *= u(0.76, 1.1) * (0.2 if h and k > 1 else 1)
        release = exp(-t * (speed * (0.92 + k * 0.087) + 0.045 * k**1.7))
        x += power * release * cos(a * k * (1 + b * k * k) ** 0.5 + u(-0.14, 0.14))
    x *= smooth(t / (0.0017 if p else 0.003))
    x += breath(t, 620, 4900) * (0.7 if p else 0.35) * (exp(-t * 105) - exp(-t * 960))
    if glide:
        x += 0.013 * breath(t, 880, 2500) * np.minimum(np.abs(np.gradient(base)) * 5700, 1) * exp(-t)
    modes = (
        [(370, 5, 0.85), (590, 6, 0.5), (1320, 7, 1.3), (2180, 6, 0.75)]
        if p
        else [(109, 4, 0.87), (198, 7, 1.2), (385, 6, 0.74), (1130, 7, 0.54)]
    )
    x = reson(x, modes) * smooth((t[-1] - t) / (0.125 if p else 0.5))
    x = filt(x, 6500 if p else 4400, "lowpass")
    put(
        at,
        x / (0.24 + np.mean(x[:4500] ** 2) ** 0.5),
        v * (0.216 if p else 0.28),
        pan,
        0.56 if p else 0.75,
    )


def harp(at, notes, v=1, gap=0.048, style="q", pan=None):
    for i, n in enumerate(notes):
        qin(at + gap * i + u(0, 0.007), n, v * u(0.84, 1.1), style=style, pan=pan)


def roll(at, n, d, v):
    t = 0
    i = 0
    while t < d:
        qin(
            at + t,
            n,
            v * (0.7 + 0.3 * sin(t / d * np.pi)) * u(0.86, 1.06) * (1 if i % 2 == 0 else 0.73),
            style="p",
            d=0.64,
        )
        i += 1
        t += u(0.052, 0.071)


def xiao(at, n, d, v=1, glide=(), attack=0.075, off=0.164):
    # Xiao breath, a pitch pickup and a slow settling vibrato.
    t = times(d + 0.075)
    f = Hz(n)
    bend = env(t, glide) if glide else 0
    ah = mask(t, attack, off)
    vib = sin(phase(u(4.37, 5.14) + 0.12 * drift(t, 0.1)) + u(0, 6.28))
    vib *= smooth((t - 0.13) / 0.45)
    tip = -u(0.24, 0.86) * exp(-t * 36) - u(0.055, 0.22) * (1 - ah)
    cents = tip + bend + 0.15 * vib + 0.019 * drift(t, 0.06) + 0.002 * R.normal(size=len(t))
    a = phase(f * 2 ** (cents / 12))
    arc = (0.79 + 0.21 * sin(np.pi * t / t[-1]) + 0.043 * drift(t, 0.096) + 0.047 * vib) * ah
    x = (
        sin(a)
        + (0.35 + 0.20 * arc) * sin(2 * a - 0.34)
        + (0.19 + 0.068 * vib) * sin(3 * a + 0.83)
        + 0.07 * sin(4 * a + 1.3)
        + 0.026 * sin(5 * a)
    )
    x = (
        x * (0.93 + 0.05 * breath(t, 40, 110))
        + 0.075 * breath(t, 870, 4120)
        + 0.065 * breath(t, 1.5 * f, 2.3 * f)
    )
    x = x * arc + 0.18 * breath(t, 820, 5700) * exp(-t * 20) * smooth(t / 0.014)
    x = reson(x, [(1100, 2, 0.27), (2450, 3, 0.25)])
    put(at, x, 0.315 * v, -0.05, 0.99)


def melody(at, unit, notes, v=1):
    for e in notes:
        start, n, d, *extra = e
        xiao(
            at + start * unit + u(-0.022, 0.022),
            n,
            d * unit,
            v * (extra[0] if extra else 1),
            extra[1] if len(extra) > 1 else (),
            0.038 if d < 0.42 else u(0.055, 0.104),
            min(0.23, d * unit * 0.4),
        )


def strings(at, d, notes, v=1, attack=1.04, tail=0.75, tight=False):
    # Independent slightly detuned bows. Body resonances are applied to the section.
    s = 12000
    for i, n in enumerate(notes):
        f = Hz(n)
        t = times(d + tail, s)
        for side in (-1, 1):
            z = np.zeros_like(t)
            for j in range(3):
                speed = 2 ** (
                    (
                        drift(t, 0.17) * 0.032
                        + u(-0.104, 0.104)
                        + u(0.044, 0.139) * sin(tau * u(4.35, 5.9) * t + u(-3, 3))
                    )
                    / 12
                )
                a = phase(f * speed, s) + u(0, tau)
                x = np.zeros_like(t)
                for k in range(1, min(25, int(4350 / f))):
                    x += (k**-1.13) * sin(k * a + u(-0.1, 0.1)) * u(0.75, 1.17)
                z += x * (1 + drift(t, 0.17) * 0.09)
            z = reson(z, [(285, 5, 0.6), (520, 6, 0.6), (900, 3, 0.57), (1530, 4, 0.42)], s)
            z = norm(filt(z, 1690 if tight else 1220, "lowpass", 2, s))
            z += 0.032 * breath(t, 480, 2260, s=s)
            shape = mask(t, attack, tail + 0.21 * d)
            shape *= 0.84 + 0.16 * sin(t / t[-1] * np.pi)
            vol = (0.085 if f < 185 else 0.063) * v
            put(at + u(0.001, 0.072), signal.resample_poly(z * shape, 4, 1), vol, 0.69 * side, 0.72)
    t = times(d + tail)
    f = Hz(notes[0])
    if f > 82:
        f *= 0.5
    low = sin(tau * f * t) + 0.23 * sin(tau * f * 2 * t + 0.12)
    put(at, low * mask(t, attack * 0.7, tail + 0.18 * d), 0.176 * v, 0, 0.15)


def gong(at, n, v=1, pan=0.2, d=6):
    t = times(d)
    f = Hz(n)
    z = np.zeros_like(t)
    for k, w, r in zip(
        (0.5, 1, 1.19, 1.498, 2.01, 2.79, 3.93, 5.21, 7.03),
        (0.35, 1, 0.24, 0.15, 0.66, 0.25, 0.46, 0.28, 0.14),
        (0.51, 0.49, 0.7, 0.47, 0.6, 0.86, 1.5, 1.4, 2.5),
    ):
        z += w * exp(-t * r) * (sin(tau * f * k * t) + 0.53 * sin(tau * (f * k + u(0.17, 1.4)) * t))
    z *= mask(t, 0.007, 0.66)
    put(at, z, v * 0.13, pan, 1.35)


def drum(at, v=1, f=47, pan=0, mode=0):
    f *= u(0.984, 1.016)
    t = times(3 if mode == 0 else 1.15)
    a = phase(f * (1 + u(0.26, 0.59) * exp(-t * 42) + 0.19 * exp(-t * 7)))
    x = np.zeros_like(t)
    for k, r, w in zip(
        (1, 1.54, 1.99, 2.32, 2.65, 3.1, 3.48, 4.56, 5.4),
        (3, 5, 4, 5, 7, 8, 9, 13, 17),
        (1, 0.61, 0.44, 0.33, 0.21, 0.18, 0.2, 0.12, 0.11),
    ):
        x += w * exp(-t * r * (1 + mode * 0.67)) * sin(k * a + u(-1.1, 1.1))
    wood = breath(t, 112, 1100) * exp(-t * 32) + 0.65 * breath(t, 1360, 4500) * exp(-t * 95)
    x = np.tanh(x * 0.94 + wood * 0.52) * mask(t, 0.002, 0.07)
    put(at, x, 0.77 * v, pan, 0.36)


def shimmer(at, v, pan=0, d=1.7, rev=False):
    t = times(d)
    x = breath(t, 2230, 10320)
    x = reson(x, [(3610, 70, 1.3), (4620, 57, 1.8), (6633, 44, 1.9)])
    x *= mask(t, 0.002, 0.3 * d) * exp(-5.2 * t / d)
    put(at, x[::-1] if rev else x, 0.095 * v, pan, 0.85)


def flow():
    for side in (-1, 1):
        # Crossfading deep current, surface spray and cold air in the distance.
        wind = breath(T, 110, 420) + 0.5 * breath(T, 400, 1300)
        wind *= env(
            T,
            [
                (0, 0.6),
                (5, 0.84),
                (7, 1.38),
                (13, 1),
                (15, 1.1),
                (24, 0.36),
                (43, 0.13),
                (54, 0.73),
                (60, 0.96),
                (66, 0.17),
                (75, 0.56),
                (78, 1),
                (84, 0.65),
            ],
        )
        wind *= 0.84 + 0.22 * drift(T, 1.24)
        spray = breath(T, 420, 6420) + 1.3 * breath(T, 76, 290)
        spray *= env(
            T,
            [
                (0, 0.32),
                (4, 0.5),
                (5.6, 0.86),
                (6.6, 1.6),
                (10, 0.91),
                (12, 1.37),
                (14.8, 0.059),
                (22, 0.3),
                (33, 0.06),
                (46, 0.18),
                (53, 0.41),
                (63, 0.19),
                (74, 0.16),
                (77, 0.82),
                (82, 0.33),
                (84, 0.18),
            ],
        )
        spray *= 0.95 + 0.09 * drift(T, 0.15) + 0.13 * drift(T, 0.55)
        put(0, wind, 0.025, side * 0.94, 0.12)
        put(0, spray, 0.020, side * 0.91, 0.10)
    for start, d, count in [(0, 6, 35), (6, 7, 113), (21, 4, 24), (49, 6, 42), (56, 6, 19), (76, 7, 46)]:
        for j in range(count):
            t = times(u(0.029, 0.138))
            f = u(476, 2540)
            y = (
                sin(phase(f * (1 + u(0.02, 0.21) * t / t[-1])))
                * exp(-6 * t / t[-1])
                * mask(t, 0.003, 0.008)
            )
            put(start + u(0, d), y, 0.034 * u(0.13, 1.2), u(-0.84, 0.84), 0.53)


def crest(at, v, d=1.8):
    t = times(d + 2.6)
    shape = env(
        t,
        [
            (0, 0),
            (d * 0.53, 0.17),
            (d * 0.89, 0.61),
            (d, 1),
            (d + 0.27, 0.47),
            (d + 1.38, 0.11),
            (t[-1], 0),
        ],
    )
    for side in (-1, 1):
        y = breath(t, 42, 186) + 0.54 * breath(t, 190, 720) + 0.31 * breath(t, 1400, 6700)
        put(at - d, y * shape, 0.054 * v, side * 0.71, 0.36)
    shimmer(at - d, v * 0.56, 0.31, d, True)


def report(name):
    print(name, "%.1fs" % (time.monotonic() - tic), flush=True)


def river():
    flow()
    gong(0.48, 62, 0.66, 0.4)
    qin(0.92, 38, 1.1)
    qin(1.87, 57, 0.79)
    qin(2.29, 62, 0.71, style="h")
    qin(3.34, 55, 0.96, [(0, 0), (0.32, 0), (0.63, 2), (0.93, 2), (1.31, 0.16)])
    qin(4.95, 53, 0.88)
    harp(5.52, [38, 45, 50, 55, 57, 62, 67, 69, 74], 0.40, 0.049, "p")
    strings(0.2, 5.6, [38, 45, 52, 57], 0.53, 3.39, 1.46)
    crest(6, 1.54, 2.28)
    drum(6, 1.25, 43)
    drum(6.092, 0.61, 64, -0.41)
    strings(5.78, 4.2, [38, 45, 53, 60], 1.11, 0.78, 1.1)
    strings(9.84, 2.1, [36, 43, 52, 55], 1.05, 0.69, 1.42)
    strings(11.79, 2.95, [34, 41, 50, 57], 0.87, 0.94, 1.23)
    melody(
        6.08,
        1,
        [
            (0, 69, 1.08, 0.97, [(0, -1.82), (0.18, 0)]),
            (1.05, 72, 0.44, 0.87),
            (1.47, 74, 1.83, 1.08),
            (3.31, 72, 0.23, 0.76),
            (3.53, 69, 0.71, 0.84),
            (4.26, 67, 1.21, 0.91),
            (5.48, 65, 0.46, 0.82),
            (5.98, 62, 1.76, 0.86, [(0, 0), (1.15, 0), (1.62, -1.8)]),
        ],
    )
    qin(9.9, 48, 0.75)
    drum(11.55, 0.44, 76, -0.44, 1)
    drum(12, 0.87, 48)
    qin(12.23, 50, 0.76)
    shimmer(13.12, 0.36, -0.51)
    report("river")


def frost():
    gong(14.08, 74, 0.34, -0.35, 4.8)
    qin(14.53, 69, 0.81, style="h")
    qin(15.47, 67, 0.58, style="h")
    qin(15.92, 65, 0.76, style="h")
    qin(16.93, 50, 1, [(0, 2.74), (0.24, 0), (1.14, 0), (1.67, 0.54)])
    strings(14.42, 4, [38, 45, 53], 0.51, 1.37, 1.98)
    qin(18.29, 45, 0.8)
    qin(18.85, 48, 0.67)
    qin(19.69, 53, 0.86, [(0, -0.17), (0.37, 0), (0.86, 2)])
    strings(18.52, 2.53, [36, 43, 55, 60], 0.62, 1.21, 0.79)
    crest(20.8, 0.5, 1.18)
    report("frost")


def moon():
    harp(20.93, [41, 48, 53, 57, 60, 65], 0.63, 0.064, "q")
    gong(21.06, 65, 0.27, 0.31)
    strings(20.84, 3.73, [41, 48, 57, 60], 0.8, 0.86, 0.83)
    strings(24.37, 1.86, [43, 50, 58, 62], 0.84, 0.48, 0.62)
    strings(26.09, 1.77, [36, 43, 52, 60], 0.91, 0.45, 0.65)
    melody(
        21.29,
        0.875,
        [
            (0, 65, 0.49, 0.73),
            (0.47, 67, 0.48, 0.78),
            (0.94, 69, 1.87, 0.88, [(0, 0), (1.05, 0), (1.3, -1.45), (1.49, -1.68)]),
            (2.78, 65, 0.93, 0.75),
            (3.79, 62, 0.51, 0.84),
            (4.3, 65, 0.54, 0.82),
            (4.83, 67, 1.63, 0.91),
            (6.58, 69, 0.46, 0.81),
            (7.03, 72, 0.54, 0.87),
        ],
    )
    qin(23.46, 60, 0.76, style="p")
    qin(23.89, 57, 0.74, style="p")
    qin(24.55, 43, 0.83)
    qin(25.39, 50, 0.7)
    roll(26.13, 67, 0.84, 0.49)
    drum(27.12, 0.47, 69, 0.26, 1)
    drum(27.56, 0.72, 57, -0.33, 1)
    drum(27.79, 0.48, 87, 0.26, 1)
    crest(28, 0.8)
    report("moon")


def pulse(a, beat, group, v):
    for off, z in enumerate(group):
        if z == ".":
            continue
        f, p, w, m = {
            "D": (47, 0, 1.08, 0),
            "b": (67, -0.4, 0.57, 1),
            "d": (53, -0.1, 0.74, 0),
            "t": (112, 0.4, 0.44, 1),
            "r": (139, 0.37, 0.28, 1),
        }[z]
        drum(a + off * beat / 2 + u(-0.009, 0.011), v * w, f, p, m)
        if z == "D":
            drum(a + off * beat / 2 + 0.033, 0.56 * v, 78, 0.43, 1)
            shimmer(a + off * beat / 2, 0.42 * v, -0.58, 0.81)


def picking(a, beat, notes, v=1):
    for i, n in enumerate(notes):
        if n:
            qin(
                a + i * 0.5 * beat + u(-0.014, 0.014),
                abs(n),
                v * u(0.79, 1.08) * (1 if n > 0 else 0.58),
                style="p",
            )


def chords(a, beat, notes, v=1):
    for i, ch in enumerate(notes):
        strings(a + 2 * i * beat - 0.075, 2 * beat + 0.11, ch, v, 0.39, 0.56, True)


def feast():
    b = 0.875
    dm = [38, 45, 53, 57]
    bf = [34, 41, 50, 57]
    c = [36, 43, 52, 55]
    f = [41, 48, 53, 57]
    g = [31, 43, 50, 58]
    chords(28, b, [dm, bf, f, c], 1.14)
    chords(35, b, [dm, bf, g, c], 1.13)
    pulse(28, b, "D..b.tr.D.bd.tbb", 1)
    pulse(35, b, "D.tbdrb.Dtbd.trb", 1.02)
    melody(
        28,
        0.875,
        [
            (0, 74, 1.54, 1.22, [(0, -1.64), (0.15, 0)]),
            (1.53, 72, 0.45, 1),
            (2, 69, 1.46, 1.02),
            (3.5, 65, 0.44, 1),
            (4.01, 67, 0.56, 0.99),
            (4.57, 69, 1.16, 1.09),
            (5.69, 72, 1.39, 1.18),
            (7.06, 69, 0.44, 0.94),
            (7.5, 67, 0.48, 1),
            (8, 69, 1.53, 1.03),
            (9.5, 65, 0.46, 0.95),
            (10, 62, 1.21, 0.99),
            (11.26, 65, 0.59, 0.83),
            (11.99, 67, 0.84, 1),
            (12.81, 69, 0.2, 0.71),
            (13, 67, 0.42, 0.88),
            (13.43, 65, 0.52, 0.91),
            (14, 67, 1.53, 1.03, [(0, -2), (0.14, 0), (1, 0), (1.31, 1.45)]),
        ],
    )
    for i, seq in enumerate(
        [
            [50, -57, 62, -57, 53, -57, 62, 65],
            [53, -60, 65, 69, 55, -60, 64, -67],
            [50, 57, 62, 65, 53, -57, 62, 69],
            [55, -62, 67, -62, 55, 60, 64, 67],
        ]
    ):
        picking(28 + 4 * i * b, b, seq, 0.93)
    gong(34.98, 62, 0.41)
    roll(40.74, 72, 0.99, 0.62)
    harp(41.53, [48, 55, 60, 64, 67, 72, 76], 0.47, 0.049, "p")
    drum(41.56, 0.7, 54, -0.38, 1)
    drum(41.83, 0.6, 91, 0.27, 1)
    pulse(42, 0.75, "D...btr.D.b.drbb", 0.84)
    chords(42, 0.75, [dm, c, bf, c], 1.0)
    gong(42, 74, 0.56, -0.35)
    roll(42, 74, 0.94, 0.96)
    picking(43.1, 0.366, [72, -74, 72, 69, 67, 65, 62, 60, 57, 60], 1.11)
    roll(45.01, 62, 0.86, 0.86)
    qin(45.04, 46, 0.8)
    picking(45.92, 0.362, [65, -67, 69, 72, 74, 72, 69, 67, 65, 62, 60], 0.98)
    crest(47.86, 1.16, 1.45)
    report("feast")


def alone():
    drum(48, 1.1, 41)
    qin(48, 38, 0.88)
    gong(48, 50, 0.56)
    strings(47.88, 3.94, [38, 45, 53, 60], 0.98, 0.62, 1.52)
    strings(51.9, 3.94, [34, 41, 50, 57], 0.75, 1.12, 1.16)
    melody(
        48.49,
        1,
        [
            (0, 65, 1.59, 0.79, [(0, 0), (0.72, 0), (1.1, 1.95), (1.29, 1.94), (1.57, 0)]),
            (1.64, 62, 1.27, 0.82),
            (2.94, 60, 0.58, 0.69),
            (3.56, 57, 1.54, 0.77),
            (5.2, 60, 0.53, 0.74),
            (5.74, 62, 1.59, 0.75, [(0, 0.21), (0.4, 0), (1.1, -0.04), (1.59, -1.11)]),
        ],
    )
    qin(52.02, 41, 0.77)
    qin(53.56, 50, 0.82)
    gong(55.63, 69, 0.23, -0.43)
    qin(56.45, 45, 0.99)
    qin(57.4, 50, 0.92, [(0, 0), (0.57, 0), (0.92, 2.87), (1.66, 2.83), (2.1, 0)])
    qin(59.37, 38, 0.97)
    qin(60.48, 57, 0.69, style="h")
    qin(60.96, 62, 0.68, style="h")
    strings(56.73, 4.1, [38, 45, 52, 57], 0.52, 1.99, 1.46)
    strings(60.77, 2.1, [36, 43, 52, 60], 0.73, 1.08, 0.71)
    roll(61.31, 67, 1.13, 0.43)
    drum(61.73, 0.33, 62, 0, 1)
    drum(62.16, 0.52, 82, -0.36, 1)
    drum(62.6, 0.74, 56, 0.29, 1)
    crest(63, 1.04, 1.7)
    report("alone")


def finale():
    b = 0.875
    dm = [38, 45, 53, 57]
    bf = [34, 41, 50, 57]
    c = [36, 43, 52, 55]
    f = [41, 48, 53, 60]
    g = [31, 43, 50, 58]
    chords(63, b, [f, c, dm, bf], 1.15)
    chords(70, b, [g, bf, c, c], 1.22)
    pulse(63, b, "D..d.tb.Dtbbd.tr", 1)
    pulse(70, b, "D.tbdrb.DbdtD...", 1.04)
    for i, seq in enumerate(
        [
            [53, -60, 65, -69, 55, -60, 64, 67],
            [50, -57, 62, -65, 53, -57, 62, 65],
            [55, 62, 67, 69, 53, 57, 62, 69],
            [55, 60, 64, 67, 72, 0, 0, 0],
        ]
    ):
        picking(63 + 4 * i * b, b, seq, 0.99)
    melody(
        63,
        0.875,
        [
            (0, 69, 1.05, 1.04, [(0, -2.14), (0.16, 0)]),
            (1.03, 72, 0.46, 0.96),
            (1.48, 74, 1.44, 1.16),
            (2.95, 72, 0.48, 0.92),
            (3.44, 69, 0.49, 0.92),
            (4, 67, 0.43, 0.88),
            (4.47, 69, 1.32, 1.07),
            (6, 65, 1.36, 0.97),
            (7.47, 62, 0.5, 0.87),
            (7.99, 67, 1.08, 1.04),
            (9.07, 69, 0.47, 1),
            (9.55, 72, 0.45, 1),
            (10, 74, 1.54, 1.19),
            (11.53, 77, 0.51, 0.89),
            (12, 76, 0.53, 0.85),
            (12.51, 74, 0.52, 0.97),
            (13, 72, 1.89, 1.11),
        ],
    )
    gong(70, 62, 0.52)
    roll(71.94, 74, 0.77, 0.46)
    roll(73.58, 72, 1.28, 0.61)
    crest(75.27, 0.77, 1.34)
    shimmer(75.25, 1.07, -0.36, 2.74)
    # A breath of silence before the last verse.
    qin(76.93, 38, 1.19)
    drum(77, 0.86, 41)
    gong(77, 50, 0.39, 0.35)
    strings(76.92, 3.63, [38, 45, 52, 57], 0.76, 0.6, 2.34)
    qin(77.8, 57, 0.74, style="h")
    qin(78.56, 55, 0.63, style="h")
    qin(79.03, 53, 0.73, style="h")
    qin(80.13, 50, 0.88, [(0, 0.31), (0.43, 0)])
    report("finale")


def measure(x):
    r = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-f",
            "f32le",
            "-ar",
            str(S),
            "-ac",
            "2",
            "-i",
            "-",
            "-af",
            "loudnorm=I=-16:TP=-1.7:LRA=12:print_format=json",
            "-f",
            "null",
            "-",
        ],
        input=x.astype("<f4").tobytes(),
        capture_output=True,
        check=True,
    )
    z = r.stderr.decode()
    j = json.loads(z[z.rfind("{") : z.rfind("}") + 1])
    return float(j["input_i"]), float(j["input_tp"]), float(j["input_lra"])


def mix():
    t = times(5)
    wet = np.zeros_like(dry)
    for k in (0, 1):
        # Late reflections disperse, with a shorter high-frequency tail.
        ir = filt(R.normal(size=len(t)), [210, 5200]) * exp(-t * 2.29)
        ir += filt(R.normal(size=len(t)), [90, 900]) * exp(-t * 1.67)
        ir += 0.31 * filt(R.normal(size=len(t)), [6100, 10700]) * exp(-t * 6.8)
        ir *= smooth((t - 0.036) / 0.078) * smooth((5 - t) / 0.8)
        ir *= 0.48 / np.sqrt(np.sum(ir**2))
        for offset, gain in zip(
            (0.042, 0.077, 0.105, 0.151, 0.232, 0.392, 0.56, 0.937),
            (0.14, -0.12, 0.095, 0.08, -0.075, 0.078, 0.059, 0.041),
        ):
            ir[int(S * (offset + u(-0.009, 0.009)))] += gain
        wet[:, k] = signal.oaconvolve(0.64 * room[:, k] + 0.36 * room[:, 1 - k], ir)[:N]
        delay = int((0.434 if k == 0 else 0.656) * S)
        wet[delay:, k] += 0.1 * filt(room[:-delay, 1 - k], (280, 3200))
    z = filt(dry + wet, 30, "highpass")
    z += 0.08 * filt(z, (2200, 6900))
    z *= mask(T, 0.68, 2.91)[:, None]
    z *= env(
        T,
        [
            (0, 1.28),
            (4, 1.13),
            (6, 0.97),
            (12, 0.99),
            (14, 1.22),
            (19, 1.19),
            (21, 1.09),
            (28, 0.95),
            (41, 0.92),
            (44, 1.06),
            (48, 1),
            (54, 1.13),
            (57, 1.18),
            (60, 1.19),
            (63, 0.95),
            (73, 0.995),
            (77, 1.14),
            (80, 1.35),
        ],
    )[:, None]
    # Gentle linked bus compression and soft peak protection.
    rms = filt(np.mean(z * z, axis=1), 3, "lowpass")
    rms = signal.sosfiltfilt(signal.butter(1, 6, fs=S, output="sos"), rms)
    gain = np.maximum(rms / 0.085, 1) ** -0.095
    z *= gain[:, None]
    z = np.tanh(z * 0.41)
    report("mix")
    lufs, peak, lra = measure(z)
    print("raw", lufs, peak, lra, flush=True)
    z *= 10 ** ((-16 - lufs) / 20)
    for i in range(2):
        excess = np.maximum(np.abs(z) - 0.65, 0.0)
        z = np.sign(z) * (np.minimum(np.abs(z), 0.65) + 0.175 * np.tanh(excess / 0.175))
        lufs, peak, lra = measure(z)
        print("master", lufs, peak, lra, flush=True)
        if abs(lufs + 16) < 0.12 and peak < -1.4:
            break
        z *= 10 ** (min(-16 - lufs, -1.65 - peak) / 20)
    print("dBFS / 1s", np.round(10 * np.log10(np.mean(z.reshape(84, S, 2) ** 2, axis=(1, 2))), 1))
    sf.write(out, z, S, subtype="PCM_24")
    report("export")


if __name__ == "__main__":
    river()
    frost()
    moon()
    feast()
    alone()
    finale()
    mix()
