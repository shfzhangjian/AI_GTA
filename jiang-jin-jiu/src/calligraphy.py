"""Poem cue sheet and transparent typography. Coordinates in scope frame."""

from pathlib import Path
import numpy as np, cv2, glob, os
from PIL import Image, ImageFont, ImageDraw

R = Path(__file__).resolve().parents[1]
lines = [
    (6.02, "君不见　黄河之水天上来"),
    (10.18, "奔流到海不复回"),
    (14.04, "君不见　高堂明镜悲白发"),
    (17.87, "朝如青丝暮成雪"),
    (21.02, "人生得意须尽欢"),
    (24.47, "莫使金樽空对月"),
    (28.02, "天生我材必有用"),
    (31.46, "千金散尽还复来"),
    (35.01, "烹羊宰牛且为乐"),
    (38.38, "会须一饮三百杯"),
    (41.75, "岑夫子　丹丘生"),
    (44.61, "将进酒　杯莫停"),
    (47.86, "与君歌一曲　请君为我倾耳听"),
    (52, "钟鼓馔玉不足贵　但愿长醉不愿醒"),
    (56.12, "古来圣贤皆寂寞"),
    (59.50, "惟有饮者留其名"),
    (63, "陈王昔时宴平乐"),
    (65.91, "斗酒十千恣欢谑"),
    (68.76, "主人何为言少钱　径须沽取对君酌"),
    (72.39, "五花马　千金裘"),
    (74.55, "呼儿将出换美酒"),
    (77.42, "与尔同销万古愁"),
    (82.72, ""),
]


def timecode(sec):
    ms = round(sec * 1000)
    return f"00:{ms // 60000:02}:{ms // 1000 % 60:02},{ms % 1000:03}"


def write_srt():
    (R / "assets/将进酒.srt").write_text(
        "\n".join(
            f"{i + 1}\n{timecode(t)} --> {timecode(lines[i + 1][0] - 0.06)}\n{l.replace('　', '，')}\n"
            for i, (t, l) in enumerate(lines[:-1])
        ),
        encoding="utf-8-sig",
    )


def font(n, s, index=0):
    """Prefer the original fonts. A user-supplied CJK font can replace any face."""
    key = "JJJ_FONT_" + n.upper()
    custom = os.environ.get(key) or os.environ.get("JJJ_FONT")
    if custom:
        return ImageFont.truetype(custom, s, index=int(os.environ.get(key + "_INDEX", "0")))
    matches = glob.glob(
        "/System/Library/AssetsV2/com_apple_MobileAsset_Font*/*/AssetData/" + n + ".ttc"
    ) or glob.glob("/System/Library/Fonts/Supplemental/" + n + ".ttc")
    if matches:
        return ImageFont.truetype(matches[0], s, index=index)
    for src, face in [
        (Path("C:/Windows/Fonts/simsun.ttc"), 0),
        (Path("/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc"), 2),
        (Path("/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"), 2),
    ]:
        if src.is_file():
            return ImageFont.truetype(str(src), s, index=face)
    raise FileNotFoundError("Set JJJ_FONT to a Simplified Chinese .ttf, .otf or .ttc file.")


def glyph(c, ft, sw=0):
    img = Image.new("L", (1200, 1200))
    ImageDraw.Draw(img).text((500, 500), c, 255, font=ft, anchor="mm", stroke_width=sw)
    return img.crop(img.getbbox())


def stamp(w, h):
    rng = np.random.default_rng(7)
    seal = Image.new("L", (w, h))
    d = ImageDraw.Draw(seal)
    d.rounded_rectangle((1, 1, w - 1, h - 1), radius=8, fill=246)
    d.rounded_rectangle((5, 5, w - 6, h - 6), radius=5, outline=0, width=2)
    for j, k in enumerate("李白"):
        g = glyph(k, font("Libian", 97)).resize((w - 21, (h - 34) // 2), Image.Resampling.LANCZOS)
        seal.paste(0, (11, 13 + j * (h // 2 - 4), 11 + g.width, 13 + j * (h // 2 - 4) + g.height), g)
    arr = np.asarray(seal).copy()
    arr[rng.random(arr.shape) < 0.069] = 0
    return arr


def title():
    rng = np.random.default_rng(943)
    m = Image.new("L", (320, 702))
    for i, (c, cy, w, h, theta) in enumerate(
        [("将", 142, 211, 198, 4), ("进", 335, 241, 163, 7), ("酒", 531, 207, 188, 6)]
    ):
        g = glyph(c, font("Xingkai", 610)).resize((w * 2, h * 2), Image.Resampling.LANCZOS)
        g = g.rotate(theta, Image.Resampling.BICUBIC, expand=True)
        x = [168, 147, 170][i]
        g = g.resize((g.width // 2, g.height // 2), Image.Resampling.LANCZOS)
        m.paste(
            255,
            (
                x - g.width // 2,
                cy - g.height // 2,
                x - g.width // 2 + g.width,
                cy - g.height // 2 + g.height,
            ),
            g,
        )
    arr = np.asarray(m).copy()
    # Broken ink edge, dry brush grain and a mineral-gold wash
    g = rng.standard_normal(arr.shape).astype("f")
    gx = cv2.GaussianBlur(g, (7, 7), 1.04)
    y, x = np.indices(arr.shape, dtype="f")
    mask = cv2.remap(arr, x + 0.32 * g + 0.82 * gx, y + 0.65 * gx, cv2.INTER_LINEAR).astype("f") / 255
    mask[g > 2.26] *= 0.39
    seal = stamp(44, 85).astype("f") / 255
    s = np.zeros_like(mask)
    s[535:620, 12:56] = seal
    noise = cv2.resize(
        rng.standard_normal((14, 6)).astype("f"), (320, 702), interpolation=cv2.INTER_CUBIC
    )
    rgb = np.clip(
        np.array([164, 216, 249], dtype="f")
        + (g * 6 + gx * 29 + noise * 14 - y * 0.05 + 25)[:, :, None]
        * np.array([1.39, 0.73, 0.41], dtype="f"),
        0,
        255,
    )
    rgb[s > 0] = [33, 45, 205]
    return rgb, np.maximum(s, mask)


def caption(l, last):
    sf = 3
    size = 53 if last else 45
    ft = font("Songti", size * sf, 1)
    tracking = 24 if last else 9
    gap = (size + tracking) * sf
    h = 144
    w = 1248
    a = Image.new("L", (w * sf, h * sf))
    x0 = w * sf // 2 - (len(l) - 1) * gap // 2
    for i, c in enumerate(l):
        if c == "　":
            continue
        g = glyph(c, ft)
        x = x0 + i * gap - g.width // 2
        y = h * sf // 2 - g.height // 2
        a.paste(g, (x, y))
    mask = np.array(a.resize((w, h), Image.Resampling.LANCZOS)).astype("f") / 255
    mask = np.clip(mask * 1.055, 0, 1)
    shadow = cv2.GaussianBlur(cv2.dilate(mask, np.ones((3, 3), "uint8")), (19, 19), 3.4)
    glow = cv2.GaussianBlur(mask, (69, 69), 13.3)
    shade = np.clip(0.99 * shadow + glow * 1.79, 0, 0.87)
    return mask, shade


if __name__ == "__main__":
    write_srt()
