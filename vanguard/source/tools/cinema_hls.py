#!/usr/bin/env python3
"""Package the cinema masters for progressive HLS, using PyAV 18 built with libx264.
Usage: python tools/cinema_hls.py --input feature.mp4 --name feature [--dry-run]
"""
import argparse
import io
import json
import math
import time
from contextlib import ExitStack
from fractions import Fraction
from pathlib import Path
import av

FPS = 24
HZ = 48000
DURATION = 4
RENDITIONS = [(854, 480, 540, 810, 5), (1280, 720, 1370, 2110, 8)]
BASE = Path(__file__).resolve().parent.parent
AUDIO = 112000


def make_output(dst, spec, stack):
    w, h, avg, peak, threads = spec
    dst.mkdir(parents=True, exist_ok=True)
    options = {
        "hls_time": str(DURATION), "hls_playlist_type": "vod",
        "hls_segment_type": "fmp4", "hls_fmp4_init_filename": "init.mp4",
        "hls_flags": "independent_segments", "hls_segment_filename": str(dst / "%04d.m4s"),
        "hls_list_size": "0"
    }
    out = stack.enter_context(av.open(str(dst / "index.m3u8"), "w", format="hls", options=options))
    video = out.add_stream("libx264", rate=FPS)
    video.width, video.height, video.pix_fmt = w, h, "yuv420p"
    video.bit_rate = avg * 1000
    video.time_base = Fraction(1, FPS)
    video.codec_context.thread_count = threads
    video.codec_context.colorspace = 1
    video.codec_context.color_trc = 13
    video.codec_context.color_primaries = 1
    video.codec_context.color_range = 1
    video.codec_context.gop_size = FPS * DURATION
    video.options = {
        "preset": "veryfast", "profile": "high", "level": "3.1",
        "x264-params": f"scenecut=0:open-gop=0:vbv-maxrate={peak}:vbv-bufsize={peak*2}:ref=2:bframes=3:b-adapt=1:force-cfr=1"
    }
    audio = out.add_stream("aac", rate=HZ)
    audio.layout = "stereo"
    audio.bit_rate = AUDIO
    out.start_encoding()
    return out, video, audio


def encode(src, root, seconds):
    start = time.monotonic()
    with ExitStack() as stack:
        movie = stack.enter_context(av.open(str(src)))
        iv, ia = movie.streams.video[0], movie.streams.audio[0]
        iv.thread_type = "AUTO"
        iv.thread_count = 5
        outputs = [make_output(root / str(r[1]), r, stack) for r in RENDITIONS]
        scales = [av.video.reformatter.VideoReformatter() for _ in outputs]
        vcount = acount = 0
        for frame in movie.decode(iv, ia):
            if isinstance(frame, av.VideoFrame):
                assert frame.pts * frame.time_base * FPS == vcount
                for i, (out, v, _) in enumerate(outputs):
                    f = scales[i].reformat(frame, width=v.width, height=v.height, interpolation="BICUBIC")
                    f.pts, f.time_base = vcount, Fraction(1, FPS)
                    f.pict_type = av.video.frame.PictureType.NONE
                    out.mux(v.encode(f))
                vcount += 1
                if vcount % (FPS * 30) == 0:
                    print(seconds, vcount // FPS, "elapsed", round(time.monotonic()-start, 2), flush=True)
            else:
                assert frame.pts == acount
                acount += frame.samples
                for out, _, a in outputs:
                    out.mux(a.encode(frame))
        assert vcount == int(seconds * FPS)
        assert 0 <= acount - seconds * HZ < 1024
        for out, video, audio in outputs:
            out.mux(video.encode())
            out.mux(audio.encode())


def master(root, seconds):
    manifest = ["#EXTM3U", "#EXT-X-VERSION:7", "#EXT-X-INDEPENDENT-SEGMENTS"]
    for w, h, *_ in RENDITIONS:
        dst = root / str(h)
        lines = (dst / "index.m3u8").read_text().splitlines()
        names = [s for s in lines if s and not s.startswith("#")]
        times = [float(s.split(":")[1].rstrip(",")) for s in lines if s.startswith("#EXTINF:")]
        sizes = [(dst / s).stat().st_size for s in names]
        assert len(times) == len(sizes) == math.ceil(seconds / DURATION)
        assert abs(sum(times)-seconds) < 0.05
        assert all(abs(t-DURATION) < 0.01 for t in times[:-1])
        peak = math.ceil(max(n * 8 / t for n, t in zip(sizes, times)))
        average = math.ceil(sum(sizes) * 8 / seconds)
        init = (dst / "init.mp4").read_bytes()
        offset = init.index(b"avcC") + 5
        codec = init[offset:offset+3].hex().upper()
        manifest += [
            f'#EXT-X-STREAM-INF:BANDWIDTH={peak},AVERAGE-BANDWIDTH={average},'
            f'RESOLUTION={w}x{h},FRAME-RATE={FPS:.3f},CODECS="avc1.{codec},mp4a.40.2"',
            f'{h}/index.m3u8'
        ]
    (root / "master.m3u8").write_text("\n".join(manifest)+"\n")


def verify(root, seconds):
    """Read each fMP4 independently. Check that every segment is seekable and switchable."""
    reference = None
    for w, h, *_ in RENDITIONS:
        dst = root / str(h)
        index = (dst / 'index.m3u8').read_text().splitlines()
        assert '#EXT-X-ENDLIST' in index and '#EXT-X-INDEPENDENT-SEGMENTS' in index
        init = (dst / "init.mp4").read_bytes()
        boundaries = []
        bytes_read = len(init)
        audio_next = video_next = None
        for t in range(0, seconds, DURATION):
            part = dst / f'{t // DURATION:04}.m4s'
            assert part.name in index
            data = part.read_bytes()
            bytes_read += len(data)
            with av.open(io.BytesIO(init + data), format='mp4') as source:
                v, a = source.streams.video[0], source.streams.audio[0]
                assert (v.width, v.height, a.rate, a.channels) == (w, h, HZ, 2)
                pts = []
                first_audio = None
                for packet in source.demux(v, a):
                    if packet.pts is None:
                        continue
                    if packet.stream == v:
                        if not pts:
                            assert packet.is_keyframe
                        pts.append(packet.pts)
                    else:
                        if first_audio is None:
                            first_audio = packet.pts
                        assert audio_next is None or packet.pts == audio_next
                        audio_next = packet.pts + packet.duration
                assert len(pts) == min(seconds - t, DURATION) * FPS
                start = pts[0]
                step = Fraction(1, FPS) / v.time_base
                assert step.denominator == 1 and (video_next is None or start == video_next)
                video_next = start + len(pts) * int(step)
                assert sorted(pts) == list(range(start, video_next, int(step)))
                boundaries.append((start * v.time_base, first_audio * a.time_base))
        if reference is not None:
            assert reference == boundaries
        reference = boundaries
        assert abs((audio_next - 1024) / HZ - (seconds + float(boundaries[0][0]))) < .022
        print(json.dumps({"height": h, "segments": len(boundaries),
                          "video_frames": seconds * FPS, "media_bytes": bytes_read}))


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--input", type=Path, required=True)
    ap.add_argument("--name", choices=["feature", "trailer"], required=True)
    ap.add_argument("--output", type=Path, default=BASE / "webmedia")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--manifest-only", action="store_true")
    ap.add_argument("--verify-only", action="store_true")
    args = ap.parse_args()
    root = args.output / args.name
    with av.open(str(args.input)) as src:
        v, a = src.streams.video[0], src.streams.audio[0]
        duration = int(v.duration * v.time_base)
        assert v.average_rate == FPS and v.frames == FPS * duration and v.format.name == "yuv420p"
        assert a.rate == HZ and a.channels == 2 and a.duration / HZ == duration
        print(json.dumps({"source": str(args.input), "output": str(root), "seconds": duration,
                          "renditions": RENDITIONS, "frames": v.frames}, ensure_ascii=False), flush=True)
    if args.dry_run:
        return
    if args.verify_only:
        return verify(root, duration)
    if not args.manifest_only:
        if root.exists() and any(root.iterdir()):
            raise FileExistsError(f"Choose a fresh output directory: {root}")
        encode(args.input, root, duration)
    master(root, duration)
    verify(root, duration)


if __name__ == "__main__":
    main()
