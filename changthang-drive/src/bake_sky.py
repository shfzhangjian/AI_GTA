#!/usr/bin/env python3
"""Bake assets/sky.webp: an 8192x4096 equirectangular Changthang snow-mountain sky.

Run:  .tools/bin/python bake_sky.py        (needs pillow numpy scipy opencv-python-headless)

Sources
  .tools/p2.jpg                 Everest range from Tibet, W. Mason Fuller, public domain
                                commons.wikimedia.org/wiki/File:Everestpanoram.jpg
  .tools/kloppenheim_06.jpg     Poly Haven, CC0 (golden clouds)
  .tools/skysrc/kloofendal_48d_partly_cloudy.jpg
                                Poly Haven, CC0 (big cumulus); downloaded if missing

Layout: centre column x=4096 is the initial heading, +x is to the right, horizon y=2048.
"""
import os
import urllib.request

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd

Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.path.join(ROOT, ".tools")
PREV = os.path.join(TOOLS, "prev")
OUT = os.path.join(ROOT, "assets", "sky.webp")

W, H = 8192, 4096
PPD = W / 360.0
HORIZON = 2048
FOG = np.array([181, 181, 178], np.float32)          # #b5b5b2
SUN_AZ, SUN_EL = -113.0, 28.0


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ramp(t, stops):
    xs = [s[0] for s in stops]
    return np.stack([np.interp(t, xs, [s[1][c] for s in stops]).astype(np.float32)
                     for c in range(3)], -1)


def load(path):
    return np.asarray(Image.open(path).convert("RGB"), np.float32)


def fbm(h, w, cells, seed):
    """Value noise, periodic in x."""
    rng = np.random.default_rng(seed)
    out = np.zeros((h, w), np.float32)
    amp, total = 1.0, 0.0
    for cx, cy in cells:
        g = rng.random((cy + 1, cx), np.float32)
        g = np.concatenate([g[:, -2:], g, g[:, :3]], 1)
        step = w / cx
        mx = np.tile((np.arange(w) / step + 2).astype(np.float32), (h, 1))
        my = np.tile(np.linspace(0, cy, h, dtype=np.float32)[:, None], (1, w))
        out += amp * cv2.remap(g, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        total += amp
        amp *= 0.55
    return out / total


# ---------------------------------------------------------------- sky gradient
def make_sky():
    el = (HORIZON - (np.arange(H, dtype=np.float32) + 0.5)) / PPD
    stops = [(-90, FOG), (0.0, FOG), (0.7, (176, 193, 200)), (2.0, (158, 198, 217)),
             (4.0, (123, 184, 216)), (6.5, (82, 160, 209)), (10, (48, 134, 196)),
             (15, (29, 108, 178)), (23, (22, 88, 158)), (40, (18, 68, 134)),
             (65, (14, 52, 108)), (90, (11, 42, 90))]
    col = ramp(el, stops)
    sky = np.repeat(col[:, None, :], W, 1)

    # sun glow from true angular distance, so it stays round and pole-safe
    az = ((np.arange(W, dtype=np.float32) + 0.5) / W * 360 - 180)
    ce, se = np.cos(np.radians(el)).astype(np.float32), np.sin(np.radians(el)).astype(np.float32)
    s0, c0 = np.sin(np.radians(SUN_EL)), np.cos(np.radians(SUN_EL))
    cd = np.cos(np.radians(az - SUN_AZ)).astype(np.float32)
    for y0 in range(0, HORIZON, 256):
        y1 = min(y0 + 256, HORIZON)
        cosd = se[y0:y1, None] * np.float32(s0) + ce[y0:y1, None] * np.float32(c0) * cd[None, :]
        d = np.degrees(np.arccos(np.clip(cosd, -1, 1))).astype(np.float32)
        fade = smooth(el[y0:y1], 0, 3)[:, None, None]
        part = sky[y0:y1]
        for amp, fall, rgb in ((0.20, 28.0, (150, 196, 232)), (0.42, 8.0, (250, 232, 200)),
                               (0.75, 1.8, (255, 240, 208))):
            a = (amp * np.exp(-(d / fall) ** 1.3))[..., None] * fade
            part += (np.array(rgb, np.float32) - part) * a
        disk = (1 - smooth(d, 0.38, 0.55))[..., None]
        part += (np.array((255, 250, 234), np.float32) - part) * disk
    return sky


# ---------------------------------------------------------------- clouds
class CloudSource:
    def __init__(self, path, rows=2000):
        self.img = load(path)[:rows]
        sat = (self.img[..., 2] - self.img[..., 0]) / np.maximum(self.img[..., 2], 1)
        clear = np.percentile(sat[:, ::8], 88, axis=1)
        self.clear = nd.gaussian_filter1d(clear, 40).astype(np.float32)
        self.sat = sat.astype(np.float32)

    def patch(self, box, lo_d=0.13, feather_l=0.11):
        x0, y0, x1, y1 = box
        rgb = self.img[y0:y1, x0:x1]
        ref = np.maximum(self.clear[y0:y1, None], 0.2)
        d = (ref - self.sat[y0:y1, x0:x1]) / ref
        a = smooth(d, lo_d, 0.80).astype(np.float32)
        lum = 0.3 * rgb[..., 0] + 0.55 * rgb[..., 1] + 0.15 * rgb[..., 2]
        lo, hi = np.percentile(lum[a > 0.6], [2, 99.3])
        t = np.clip((lum - lo) / (hi - lo), 0, 1)
        t = np.clip(t + 0.55 * (t - cv2.GaussianBlur(t, (0, 0), 14)), 0, 1)
        h, w = a.shape
        # ragged, noise-broken window so a cloud cut by the crop never shows a straight edge
        gx = np.arange(w, dtype=np.float32)
        gy = np.arange(h, dtype=np.float32)
        dx = np.minimum(gx / (feather_l * w), (w - 1 - gx) / (0.11 * w))
        dy = np.minimum(gy, h - 1 - gy) / (0.13 * h)
        d = np.minimum(dx[None, :], dy[:, None])
        n = fbm(h, w, [(9, 5), (24, 13), (64, 34)], x0 + y0)
        a *= smooth(d + (n - 0.5) * 2.2, 0, 1) * smooth(d, 0, 0.75)
        return a, t.astype(np.float32)


CLOUD_RAMP = [(0.0, (78, 112, 158)), (0.3, (108, 142, 184)), (0.55, (162, 179, 204)),
              (0.74, (217, 212, 210)), (0.88, (247, 230, 206)), (1.0, (255, 241, 219))]


def paint_cloud(canvas, patch, x, y, w, h, opacity=1.0, flip=False, warm=1.0, rim=1.0):
    a, t = patch
    interp = cv2.INTER_AREA
    a = cv2.resize(a, (w, h), interpolation=interp)
    t = cv2.resize(t, (w, h), interpolation=interp)
    if flip:
        a, t = a[:, ::-1].copy(), t[:, ::-1].copy()
    col = ramp(t, CLOUD_RAMP)
    col = col * (1 - 0.12 * (1 - warm)) if warm < 1 else col
    # gold rim on the edges that face the sun (upper left)
    soft = cv2.GaussianBlur(a, (0, 0), 1.2)
    m = np.float32([[1, 0, 6], [0, 1, 7]])
    edge = np.clip(soft - cv2.warpAffine(soft, m, (w, h)), 0, 1)
    edge = cv2.GaussianBlur(np.clip(edge * 1.6, 0, 1), (0, 0), 0.8)[..., None] * 0.48 * rim
    col += (np.array((255, 224, 168), np.float32) - col) * edge
    alpha = (a * opacity)[..., None]

    ys = np.arange(y, y + h)
    keep = (ys >= 0) & (ys < HORIZON)
    ys = ys[keep]
    xs = np.arange(x, x + w) % W
    col, alpha = col[keep], alpha[keep]
    el = (HORIZON - ys) / PPD
    air = (1 - smooth(el, 0.3, 7.0))[:, None, None].astype(np.float32)
    col = col + (np.array((178, 196, 208), np.float32) - col) * (0.75 * air)
    alpha = alpha * smooth(el, 0.0, 1.8)[:, None, None].astype(np.float32)
    idx = np.ix_(ys, xs)
    canvas[idx] = canvas[idx] * (1 - alpha) + col * alpha


# ---------------------------------------------------------------- mountains
SRC_TOP, SRC_BOT = 420, 1000


def skyline(img):
    g = nd.gaussian_filter(img, (0.8, 0.8, 0))
    w = np.array([1.2, 1.0, 0.8], np.float32)
    ema = g[420].copy()
    s = np.full(img.shape[1], SRC_BOT)
    cnt = np.zeros(img.shape[1], int)
    for y in range(421, SRC_BOT):
        d = np.sqrt((((g[y] - ema) * w) ** 2).sum(1))
        out = d > 12
        cnt = np.where(out, cnt + 1, 0)
        s[(cnt == 8) & (s == SRC_BOT)] = y - 7
        upd = (~out) & (s == SRC_BOT)
        ema[upd] += 0.12 * (g[y][upd] - ema[upd])
    return s


def prepare_mountains():
    """Matte p2 along its snow line and grade it. Returns premultiplied RGBA and skyline."""
    img = load(os.path.join(TOOLS, "p2.jpg"))
    s = skyline(img)
    s = nd.median_filter(s, 3)
    crop = img[SRC_TOP:SRC_BOT]
    crop = cv2.fastNlMeansDenoisingColored(crop.astype(np.uint8), None, 1.6, 2, 5, 15).astype(np.float32)
    h, w, _ = crop.shape
    cols = np.arange(w)
    sl = s - SRC_TOP
    rows = np.arange(h)[:, None]

    def at(off):
        return crop[np.clip(sl + off, 0, h - 1), cols]

    sky_c = np.median(np.stack([at(o) for o in range(-10, -4)]), 0)
    fg_c = np.median(np.stack([at(o) for o in (2, 3, 4)]), 0)
    v = fg_c - sky_c
    n2 = (v ** 2).sum(1)
    proj = ((crop - sky_c[None]) * v[None]).sum(2) / np.maximum(n2, 1)
    hard = (rows >= sl[None]).astype(np.float32)
    band = (rows >= sl[None] - 3) & (rows <= sl[None] + 1)
    alpha = hard.copy()
    use = band & (n2[None] > 500)
    alpha[use] = np.clip(proj[use], 0, 1)

    # replace blue fringe with the colour just inside the ridge
    fg = crop.copy()
    above = rows < sl[None] + 2
    inner = crop[np.clip(sl + 2, 0, h - 1), cols]
    fg[above] = np.broadcast_to(inner[None], fg.shape)[above]

    # ---- grade: dehaze, local contrast, warm light / cold shadow gradient maps
    yy = (np.arange(h) + SRC_TOP).astype(np.float32)
    air = np.array([146, 184, 232], np.float32)
    trans = np.interp(yy, [520, 700, 800, 1000], [0.74, 0.68, 0.70, 0.78]).astype(np.float32)
    j = (fg - air) / trans[:, None, None] + air
    lum = (0.33 * j[..., 0] + 0.55 * j[..., 1] + 0.12 * j[..., 2]) / 255.0

    mask = (rows >= sl[None] + 1).astype(np.float32)

    def local_mean(sig):
        num = cv2.GaussianBlur(lum * mask, (0, 0), sig)
        den = cv2.GaussianBlur(mask, (0, 0), sig)
        return np.where(den > 0.05, num / np.maximum(den, 0.05), lum).astype(np.float32)

    big, mid, fine = local_mean(28), local_mean(6), local_mean(1.3)
    tone = 0.50 + (big - 0.57) * 0.95 + (mid - big) * 1.45 + (lum - mid) * 1.55 + (lum - fine) * (0.8 + 0.9 * smooth(-big, -0.62, -0.42))
    tone = np.clip(tone, 0, 1.1).astype(np.float32)

    warmth = cv2.GaussianBlur(fg[..., 0] - fg[..., 2], (0, 0), 3)
    snow_col = ramp(tone, [(0.0, (34, 56, 98)), (0.28, (65, 96, 146)), (0.46, (108, 143, 190)),
                           (0.60, (158, 181, 210)), (0.72, (206, 204, 207)),
                           (0.86, (243, 222, 197)), (1.0, (251, 236, 212)), (1.1, (254, 244, 227))])
    rock_col = ramp(tone, [(0.0, (18, 30, 58)), (0.28, (38, 58, 98)), (0.45, (72, 94, 136)),
                           (0.60, (132, 131, 146)), (0.75, (200, 171, 151)), (1.0, (248, 220, 188))])
    hill_col = ramp(tone, [(0.0, (26, 30, 52)), (0.20, (44, 44, 66)), (0.36, (86, 66, 66)),
                           (0.52, (142, 102, 76)), (0.68, (188, 143, 103)), (1.0, (232, 196, 154))])

    line = np.interp(cols, [0, 1400, 2200, 3200, 4400, 5200, 6383],
                     [800, 800, 815, 800, 790, 800, 800]).astype(np.float32)
    snowy = smooth(cv2.GaussianBlur(tone, (0, 0), 1.0), 0.50, 0.70)
    low = smooth(yy[:, None] - line[None, :], -25, 45).astype(np.float32)
    col = rock_col + (snow_col - rock_col) * (snowy * (1 - 0.75 * low))[..., None]
    hill_w = (low * smooth(warmth, -62, -18) * (1 - 0.7 * snowy))[..., None]
    col = col + (hill_col - col) * hill_w
    hill_w2 = (smooth(yy, 835, 885)[:, None, None] * (1 - 0.6 * snowy[..., None])).astype(np.float32)
    col = col + (hill_col - col) * hill_w2

    rgba = np.dstack([col * alpha[..., None], alpha]).astype(np.float32)
    return rgba, s.astype(np.float32)


# source row -> output row for the main (front) massif; summit row 531 -> 1775 (12 deg)
def F(row):
    return np.interp(row, [480, 531, 700, 800, 870, 960, 1000],
                     [1736, 1780, 1924, 1976, 2006, 2052, 2080])


def compose_mountains(rgba, s):
    """Wrap the panorama around 360 degrees; ridge lines are warped together at joins."""
    s_fill = np.minimum(s, 800)
    y0, y1 = 1720, 2096
    ys = np.arange(y0, y1, dtype=np.float32)[:, None]
    sx = 0.80
    xs = np.arange(W, dtype=np.float64)

    # (x_start, x_end, source_x_at_start, direction, horizontal scale, vertical scale)
    main_x0 = int(round(4278 - (2198 - 450) * sx))
    main_x1 = int(round(4278 + (5650 - 2198) * sx))
    segs = [
        (main_x0, main_x1, 450.0, +1, sx, 1.00),
        (main_x1 - 260, 9200, 4700.0, -1, 0.86, 0.92),       # mirrored: sun is now to the right
        (8940, main_x0 + W + 260, 3300.0, -1, 0.84, 0.76),   # mirrored, shrunk: farther range
    ]
    feather = 260.0

    layers = []
    for x0, x1, src0, d, hs, vs in segs:
        u = (xs - x0) % W
        length = x1 - x0
        inside = u <= length
        wgt = np.where(inside, smooth(np.minimum(u, length - u) / feather, 0, 1), 0.0)
        wgt = np.where(inside, wgt + 1e-4, 0.0)
        src = np.clip(src0 + d * u / hs, 420, 5660)
        sk = np.interp(src, np.arange(len(s)), s_fill)
        base = 2040.0
        top = base - (base - F(sk)) * vs
        away = np.abs((xs - 4278 + W / 2) % W - W / 2)
        far = smooth(away, 70, 520)                     # loom higher away from the summit
        hgt = base - top
        tall = hgt * 1.30
        tall = np.where(tall < 160, tall, 160 + 72 * (1 - np.exp(-(tall - 160) / 72)))  # soft cap ~11.4 deg
        top = base - (hgt + (tall - hgt) * far)
        mid = base - (base - F(870.0)) * vs
        layers.append((wgt, src, sk, top, mid))

    total = sum(l[0] for l in layers)
    norm = [l[0] / total for l in layers]
    ridge = sum(n * l[3] for n, l in zip(norm, layers))

    acc = np.zeros((y1 - y0, W, 4), np.float32)
    for n, (wgt, src, sk, _, mid) in zip(norm, layers):
        knee_t = np.maximum(mid, ridge + 14)
        knee_s = np.maximum(870.0, sk + 30)
        t = ridge[None, :]
        a = sk[None, :] + (ys - t)                                   # above the ridge: 1:1
        b = sk[None, :] + (ys - t) * ((knee_s - sk) / (knee_t - t))  # ridge -> foothills
        c = knee_s[None, :] + (ys - knee_t[None, :]) * ((990 - knee_s) / (2085 - knee_t))[None, :]
        row = np.where(ys < t, a, np.where(ys < knee_t[None, :], b, c))
        mx = np.tile(src.astype(np.float32), (y1 - y0, 1))
        my = (row - SRC_TOP).astype(np.float32)
        smp = cv2.remap(rgba, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        acc += smp * n[None, :, None].astype(np.float32)

    alpha = np.clip(acc[..., 3], 0, 1)
    col = np.clip(acc[..., :3] / np.maximum(acc[..., 3:], 1e-3), 0, 255)
    col = np.clip(col + 0.40 * (col - cv2.GaussianBlur(col, (0, 0), 1.3)), 0, 255)   # crisp ridges
    return y0, y1, col, alpha


# ---------------------------------------------------------------- main
def perspective(img, az=0.0, pitch=-7.0, hfov=77.0, size=(1600, 900)):
    w, h = size
    f = (w / 2) / np.tan(np.radians(hfov / 2))
    u, v = np.meshgrid(np.arange(w) - w / 2 + 0.5, h / 2 - np.arange(h) - 0.5)
    p = np.radians(pitch)
    dy = v * np.cos(p) + f * np.sin(p)
    dz = f * np.cos(p) - v * np.sin(p)
    lon = np.arctan2(u, dz) + np.radians(az)
    lat = np.arctan2(dy, np.hypot(u, dz))
    mx = ((lon / (2 * np.pi) + 0.5) % 1.0 * W).astype(np.float32)
    my = ((0.5 - lat / np.pi) * H).astype(np.float32)
    return cv2.remap(img, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)


def main():
    os.makedirs(PREV, exist_ok=True)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    kf_path = os.path.join(TOOLS, "skysrc", "kloofendal_48d_partly_cloudy.jpg")
    if not os.path.exists(kf_path):
        os.makedirs(os.path.dirname(kf_path), exist_ok=True)
        urllib.request.urlretrieve(
            "https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/"
            "kloofendal_48d_partly_cloudy.jpg", kf_path)

    print("sky")
    canvas = make_sky()

    print("clouds")
    kf = CloudSource(kf_path)
    kp = CloudSource(os.path.join(TOOLS, "kloppenheim_06.jpg"))
    bank = kf.patch((40, 440, 2620, 1210))       # left cumulus cluster
    tower = kf.patch((5520, 330, 7800, 1110), 0.27, 0.34)    # big cumulus (clear of the sun glare)
    veil = kf.patch((60, 0, 4050, 530))          # long high sheet
    puffs = kf.patch((1350, 1140, 3750, 1660))   # mid puffs
    gold = kp.patch((2650, 780, 4950, 1620))     # golden cluster
    low = kp.patch((2300, 1400, 4500, 1930))     # low evening bank

    C = canvas
    # high sheets and upper sky
    paint_cloud(C, veil, 3350, 1545, 1900, 190, 0.55, rim=0.4)
    paint_cloud(C, veil, 6100, 1330, 2300, 300, 0.60, flip=True, rim=0.4)
    paint_cloud(C, veil, 500, 1180, 2100, 330, 0.55, rim=0.4)
    paint_cloud(C, tower, 5750, 1420, 1250, 340, 0.92)
    paint_cloud(C, bank, 1900, 1380, 1300, 340, 0.90, flip=True)
    paint_cloud(C, puffs, 100, 1520, 1200, 250, 0.90)
    paint_cloud(C, gold, 7500, 1600, 1300, 300, 0.90)
    # front composition: big banks pulled down behind the summit
    paint_cloud(C, gold, 3560, 1770, 800, 215, 0.95, flip=True)
    paint_cloud(C, bank, 2920, 1650, 1180, 250, 1.00)
    paint_cloud(C, tower, 4350, 1668, 1060, 275, 1.00)
    paint_cloud(C, puffs, 3830, 1668, 520, 105, 0.80)
    paint_cloud(C, low, 4300, 1855, 1100, 140, 0.85)
    paint_cloud(C, low, 2900, 1870, 980, 130, 0.80, flip=True)
    # horizon bands around the other directions
    paint_cloud(C, low, 5500, 1800, 1500, 190, 0.85)
    paint_cloud(C, bank, 6900, 1760, 1150, 230, 0.90)
    paint_cloud(C, tower, 250, 1720, 1100, 260, 0.95, flip=True)
    paint_cloud(C, gold, 1300, 1780, 1300, 230, 0.90)
    paint_cloud(C, low, 2250, 1850, 900, 140, 0.80)

    print("mountains")
    rgba, s = prepare_mountains()
    y0, y1, col, alpha = compose_mountains(rgba, s)

    # aerial perspective + milky blue low mist fading into the game fog colour
    yy = np.arange(y0, y1, dtype=np.float32)[:, None]
    noise = fbm(y1 - y0, W, [(40, 9), (110, 22), (320, 50)], 7)
    wob = (noise - 0.5) * 34 * (1 - smooth(yy, 2030, 2046))
    yn = yy + wob
    haze = np.interp(yn, [1780, 1900, 1970, 2008, 2032], [0.0, 0.025, 0.09, 0.23, 0.52]).astype(np.float32)
    haze_col = ramp(yn, [(1900, (112, 154, 204)), (1985, (142, 180, 217)), (2028, (182, 201, 218))])
    col = col + (haze_col - col) * haze[..., None]
    fogw = smooth(yy, 2024, 2049)
    fogw = (fogw * 0.96 + 0.04 * smooth(yy, 2048, 2090)).astype(np.float32)
    fogw = np.broadcast_to(fogw, alpha.shape)[..., None]

    band = canvas[y0:y1]
    band += (col - band) * alpha[..., None]
    band += (FOG - band) * fogw

    # thin wisps drifting across the foot of the range
    paint_cloud(C, puffs, 3000, 1960, 1150, 70, 0.34, rim=0.2)
    paint_cloud(C, low, 4200, 1970, 1250, 72, 0.38, rim=0.2)
    paint_cloud(C, puffs, 6400, 1958, 1400, 74, 0.32, flip=True, rim=0.2)
    paint_cloud(C, low, 700, 1963, 1500, 76, 0.34, rim=0.2)
    canvas[y1:] = FOG

    print("encode")
    rng = np.random.default_rng(3)
    out = np.empty((H, W, 3), np.uint8)
    for r in range(0, H, 512):
        part = canvas[r:r + 512]
        dither = rng.random(part.shape[:2], np.float32)[..., None] - 0.5
        flat = (np.abs(part - FOG).max(2, keepdims=True) < 0.5)
        out[r:r + 512] = np.clip(np.rint(part + np.where(flat, 0, dither)), 0, 255)
    del canvas
    Image.fromarray(out).save(OUT, "WEBP", quality=93, method=5)

    dec = np.asarray(Image.open(OUT).convert("RGB"))
    Image.fromarray(dec[1640:2100, 3050:5140]).save(os.path.join(PREV, "sky_crop.png"))
    Image.fromarray(perspective(dec)).save(os.path.join(PREV, "sky_view.png"))
    Image.fromarray(dec).resize((2048, 1024), Image.LANCZOS).save(os.path.join(PREV, "sky_full.jpg"), quality=92)
    turns = [perspective(dec, az=a, size=(800, 450)) for a in (-90, 90, 180, 145)]
    Image.fromarray(np.vstack([np.hstack(turns[:2]), np.hstack(turns[2:])])).save(
        os.path.join(PREV, "sky_around.jpg"), quality=92)
    seam = np.abs(dec[:, 0].astype(int) - dec[:, -1].astype(int)).mean()
    print("saved", OUT, os.path.getsize(OUT), "bytes; wrap diff", round(float(seam), 2),
          "; horizon mean", dec[2048].mean(0).round(1))


if __name__ == "__main__":
    main()
