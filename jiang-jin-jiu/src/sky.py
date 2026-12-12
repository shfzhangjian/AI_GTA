"""Paint a cylindrical floating point environment using fractal noise and light scattering."""

import cv2, numpy as np
from pathlib import Path

R = Path(__file__).resolve().parent.parent
rng = np.random.default_rng(303)
W, H = 8192, 3456


def noise(n, r=1):
    src = rng.standard_normal((int(H / n * r) + 3, int(W / n) + 3), dtype=np.float32)
    return cv2.resize(src, (W, H), interpolation=cv2.INTER_CUBIC)


def fbm(n, l, p=0.58, r=1):
    return sum(noise(n / 2**i, r) * p**i for i in range(l))


def c(rgb):
    return np.array(rgb, np.float32)


def mix(a, b, t):
    t = np.clip(t, 0, 1)[..., None]
    return a * (1 - t) + b * t


def color(col, t):
    return c(col) * t[..., None]


x = np.linspace(-1.45, 1.45, W, dtype=np.float32)[None, :]
y = np.linspace(1.07, -0.153, H, dtype=np.float32)[:, None]
d = np.hypot(x - 0.078, y - 0.143)
# flowing clouds
r = fbm(690, 9, 0.6, 2.9)
coords = np.indices((H, W), dtype=np.float32)
s = fbm(320, 8, 0.55, 1.5)
q = cv2.remap(r, coords[1] + s * 30, coords[0] + s * 28, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
del coords, r
sky = mix(c([0.006, 0.014, 0.043]), c([0.055, 0.181, 0.273]), np.exp(-np.maximum(y, 0) * 6.1))
sky = mix(sky, c([0.57, 0.62, 0.56]), np.exp(-np.maximum(y, 0) * 20))
sky = sky + color([0.54, 0.431, 0.264], np.exp(-d * 6))
sky += color([0.125, 0.201, 0.226], np.exp(-d * 1.9))
sky += color([0.06, 0.09, 0.10], np.exp(-abs(y - 0.21 - 0.14 * x) * 10) * np.clip(s * 0.4, 0, 1))
wisps = (fbm(420, 8, 0.63, 5) + q) * 0.6
sky += color(
    [0.08, 0.138, 0.155], np.clip(wisps * 0.65 - 0.25, 0, 0.85) * np.exp(-np.maximum(y, 0) * 3.5)
)
sky += color([0.16, 0.19, 0.18], np.clip(q + 0.45, 0, 0.8) * np.exp(-d * 4))
stars = rng.random((H, W), dtype=np.float32)
glints = np.clip((stars - 0.99952) * 2100, 0, 1) ** 5 * 6 * np.clip((y - 0.075) * 10, 0, 1)
glints = cv2.GaussianBlur(glints, (5, 5), 0.73)
sky += color([0.84, 0.93, 1], glints)
# pale mineral moon, a little tarnished around the limb
radius = 0.075
m = fbm(130, 7, 0.64)
mare = np.clip((m - 0.22) * 0.9, 0, 1)
moon = color([2.7, 2.08, 1.32], (1 - 0.41 * mare + 0.057 * s - 0.16 * np.minimum(d / radius, 1) ** 3))
sky = mix(sky, moon, (radius - d) * 2400 + 0.5)
sky += color([0.48, 0.337, 0.181], np.exp(-np.abs(d - radius) * 53))
sky += color([0.31, 0.235, 0.132], np.exp(-np.maximum(d - radius, 0) * 13))
# cirrus crossing moon
shadow = (
    np.clip((q - 0.39) * 0.59 + 0.1, 0, 1)
    * np.clip((y - 0.01) * 13, 0.0, 1)
    * np.clip((d - 0.06) * 7 + 0.1, 0.08, 1)
)
shadow += np.clip(wisps * 1.2 - 0.2, 0, 0.7) * np.clip((0.115 - y) * 23, 0, 0.88)
sky = mix(sky, c([0.012, 0.039, 0.065]) + color([0.16, 0.24, 0.27], np.exp(-d * 3.8)), shadow * 0.86)
sky += color([0.08, 0.09, 0.09], np.clip(wisps * 0.2 - 0.08, 0, 0.9) * np.exp(-d * 3.7))
moonlit = np.clip(np.exp(-np.maximum(d - 0.068, 0) * 10) * 0.55 + np.clip((0.076 - d) * 900, 0, 1), 0, 1)
sky *= np.array([0.13, 0.27, 0.405], np.float32) + moonlit[..., None] * np.array(
    [1.22, 0.68, 0.19], np.float32
)
sky += color([1, 1, 1], noise(2) * 0.0015)
ok, encoded = cv2.imencode(".hdr", sky[:, :, ::-1])
if not ok:
    raise RuntimeError("Cannot encode Radiance HDR")
(R / "assets/霜天.hdr").write_bytes(encoded.tobytes())
