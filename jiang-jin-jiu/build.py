"""Rebuild the editable film, render selected frames, or master the full cut."""

import argparse
import os
from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
BLEND = ROOT / "将进酒.blend"
SRC = ROOT / "src"
WORK = ROOT / "work"
AUDIO = ROOT / "assets" / "score.wav"
SKY = ROOT / "assets" / "霜天.hdr"
LAST = 2016


def spans(value):
    ranges = []
    for piece in value.split(","):
        left, _, right = piece.partition("-")
        if not left.isdecimal() or not (right or piece).isdecimal():
            raise argparse.ArgumentTypeError("Example: --frames 69,505-510,1849")
        a, b = int(left), int(right or piece)
        if not 1 <= a <= b <= LAST:
            raise argparse.ArgumentTypeError(f"Use frame numbers 1 through {LAST} in ascending order")
        ranges.append(f"{a}-{b}")
    return ",".join(ranges)


def run(*command, **settings):
    subprocess.run(command, cwd=ROOT, env={**os.environ, **settings}, check=True)


def build(args):
    blender = args.blender or shutil.which("blender")
    mac = Path("/Applications/Blender.app/Contents/MacOS/Blender")
    if not blender and mac.is_file():
        blender = mac
    if not blender:
        raise SystemExit("Blender 5.2 is required. Specify --blender PATH.")
    command = [blender, "--factory-startup", "-b", "--python-exit-code", "1"]
    env = dict(JJJ_DEVICE=args.device, JJJ_SAMPLES=str(args.samples))
    if not BLEND.is_file() or args.rebuild:
        for script, output in [("sky.py", SKY), ("score.py", AUDIO)]:
            if args.rebuild or not output.is_file():
                run(sys.executable, SRC / script)
            if not output.is_file():
                raise SystemExit(f"Asset generation failed: {output}")
        run(*command, "-P", SRC / "film.py", **env)
    if not BLEND.is_file():
        raise SystemExit("Blender did not write the project")
    print(f"Project: {BLEND}", flush=True)
    if args.frames:
        run(*command, BLEND, "-P", SRC / "render.py", JJJ_FRAMES=args.frames, **env)


def finish():
    for f in range(1, LAST + 1):
        image = WORK / "frames" / f"{f:04}.jpg"
        if not image.is_file():
            raise SystemExit(f"Missing {image}. Run with --frames 1-2016 first.")
    if not AUDIO.is_file():
        run(sys.executable, SRC / "score.py")
    run(sys.executable, SRC / "finish.py", "1", str(LAST), "4")
    run(
        "ffmpeg",
        "-hide_banner",
        "-loglevel",
        "warning",
        "-y",
        "-framerate",
        "24",
        "-start_number",
        "1",
        "-i",
        WORK / "master" / "%04d.png",
        "-i",
        AUDIO,
        "-t",
        "84",
        "-vf",
        "scale=out_color_matrix=bt709,setsar=1",
        "-c:v",
        "libx264",
        "-preset",
        "fast",
        "-crf",
        "16",
        "-pix_fmt",
        "yuv420p",
        "-colorspace",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-movflags",
        "+faststart",
        WORK / "film.mp4",
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--blender", default=os.environ.get("BLENDER"), help="Blender executable")
    parser.add_argument(
        "--frames", type=spans, help="Single numbers or inclusive ranges, e.g. 69,505-510"
    )
    parser.add_argument("--samples", type=int, default=8, help="Cycles samples per pixel")
    parser.add_argument(
        "--device",
        type=str.upper,
        default="AUTO",
        choices=["AUTO", "CPU", "METAL", "CUDA", "OPTIX", "HIP", "ONEAPI"],
    )
    parser.add_argument(
        "--rebuild", action="store_true", help="Regenerate assets and overwrite the editable .blend"
    )
    parser.add_argument(
        "--finish", action="store_true", help="Grade the full frame sequence and write work/film.mp4"
    )
    args = parser.parse_args()
    if args.samples < 1:
        parser.error("--samples must be positive")
    (ROOT / "assets").mkdir(exist_ok=True)
    WORK.mkdir(exist_ok=True)
    if args.finish or args.rebuild or not (BLEND.exists() or AUDIO.exists()):
        if not shutil.which("ffmpeg"):
            parser.error("ffmpeg is required in PATH to create the score or encode the film.")
    build(args)
    if args.finish:
        finish()


if __name__ == "__main__":
    main()
