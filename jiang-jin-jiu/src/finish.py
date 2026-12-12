"""Grade rendered scope frames and print the timed verse."""

import cv2
import numpy as np
from calligraphy import R, title, caption, lines, write_srt
from concurrent.futures import ThreadPoolExecutor
import sys

cv2.setNumThreads(1)
W, H = 1920, 804
yy, xx = np.indices((H, W), dtype="f")
vig = (
    1.039
    - 0.148 * (((xx - 960) / 1040) ** 2 + ((yy - 402) / 566) ** 2) ** 1.12
    - 0.32 * np.clip((yy - 558) / 246, 0, 1) ** 1.63
).astype("f")
vignette = cv2.merge([vig, vig, vig])
i = np.arange(256)
tone = (
    np.stack(
        [
            np.interp(i, [0, 19, 54, 112, 172, 220, 255], v)
            for v in [
                [8, 27, 57, 113, 170, 216, 251],
                [5, 22, 56, 112, 171, 220, 253],
                [3, 16, 47, 101, 173, 233, 255],
            ]
        ],
        1,
    )
    .round()
    .astype("uint8")[None, :, :]
)
tg, tm = title()
tg = cv2.resize(tg, (264, 579), interpolation=cv2.INTER_AREA)
tm = cv2.resize(tm, (264, 579), interpolation=cv2.INTER_AREA)
tx, ty = np.indices(tm.shape, dtype="f")
inkshadow = cv2.GaussianBlur(tm, (63, 63), 14.0)
titleShade = np.exp(-(np.maximum(0, xx - 77) ** 2) / 285**2) * 0.703
rng = np.random.default_rng(156)
reveal = (
    tx
    + 0.085 * ty
    + cv2.resize(rng.standard_normal((38, 19)).astype("f") * 11, (264, 579))
    + rng.standard_normal(tm.shape).astype("f") * 4
)
caps = [caption(l, t > 77) for t, l in lines[:-1]]


def ease(a):
    v = np.clip(a, 0, 1)
    return v * v * (3 - 2 * v)


def grade(img, no, no_text=False):
    f = (no - 1) / 24
    # staged soft glow from bright areas only
    base = cv2.LUT(img, tone)
    sm = cv2.resize(base, (480, 201), interpolation=cv2.INTER_AREA)
    highlights = cv2.subtract(sm, (126, 144, 134))
    core = cv2.GaussianBlur(highlights, (23, 23), 4.2)
    far = cv2.GaussianBlur(cv2.resize(highlights, (120, 51)), (27, 27), 5.81)
    far = cv2.resize(far, (480, 201))
    streak = cv2.GaussianBlur(highlights, (103, 11), 22, sigmaY=1.76)
    bloom = cv2.addWeighted(
        core, 0.254 if f < 35 or f >= 48 else 0.12, far, 0.56 if f < 35 or f >= 48 else 0.22, 0
    )
    bloom = cv2.addWeighted(bloom, 1, streak, 0.108, 0)
    out = cv2.multiply(base, vignette, dtype=cv2.CV_32F)
    if 35 <= f < 48:
        out = cv2.multiply(out, (0.985, 0.958, 0.883, 1))
    glow = cv2.resize(bloom, (W, H)).astype("f")
    spare = cv2.subtract((255, 255, 255, 255), out)
    out = cv2.add(out, cv2.multiply(glow, spare, scale=0.0043))
    if f < 6 and not no_text:
        gain = ease(f / 0.76) * ease((5.85 - f) / 0.83)
        out *= 1 - gain * titleShade[:, :, None]
        view = out[104:683, 74:338]
        view *= 1 - gain * 0.83 * inkshadow[:, :, None]
        alpha = gain * tm * ease(((f - 0.49) * 352 - reveal) / 105)
        view[:] = view * (1 - alpha[:, :, None]) + tg * alpha[:, :, None]
    if not no_text:
        for j, (start, l) in enumerate(lines[:-1]):
            end = lines[j + 1][0]
            if start <= f < end:
                last = j == len(caps) - 1
                g = ease((f - start) / (0.74 if last else 0.245)) * ease(
                    (end - f) / (0.73 if last else 0.207)
                )
                m, sh = caps[j]
                y0 = 620 if last else 644
                p = out[y0 : y0 + m.shape[0], 336:1584]
                a = (m * g)[:, :, None]
                p[:] = p * (1 - sh[:, :, None] * g) * (1 - a) + a * np.array(
                    [190, 228, 253] if last else [218, 239, 251], dtype="f"
                )
                break
    amount = ease((f + 0.01) / 1.05) * ease((83.81 - f) / 1.87)
    grain = np.random.default_rng(no * 32).standard_normal((H, W), dtype="f") * 1.42
    out = cv2.add(out, cv2.merge([grain] * 3))
    return cv2.convertScaleAbs(cv2.max(out, 0), alpha=amount)


def make(fno):
    src = R / f"work/frames/{fno:04}.jpg"
    dst = R / f"work/master/{fno:04}.png"
    data = src.read_bytes()
    if not data.endswith(b"\xff\xd9"):
        raise ValueError(f"Frame {fno} is incomplete. Re-render with --frames {fno}.")
    im = cv2.imdecode(np.frombuffer(data, dtype=np.uint8), cv2.IMREAD_COLOR)
    if im is None or im.shape != (H, W, 3):
        raise ValueError(f"Invalid frame {fno}")
    out = grade(im, fno)
    ok, encoded = cv2.imencode(".png", out, [cv2.IMWRITE_PNG_COMPRESSION, 1])
    if not ok:
        raise RuntimeError(dst)
    temp = dst.with_suffix(".partial")
    temp.write_bytes(encoded.tobytes())
    temp.replace(dst)
    if fno % 120 == 0:
        print("Graded", fno, flush=True)


if __name__ == "__main__":
    (R / "work/master").mkdir(exist_ok=True, parents=True)
    write_srt()
    with ThreadPoolExecutor(max_workers=int(sys.argv[3]) if len(sys.argv) > 3 else 4) as pool:
        list(pool.map(make, range(int(sys.argv[1]), int(sys.argv[2]) + 1)))
