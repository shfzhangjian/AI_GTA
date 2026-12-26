"""Encode the 24 fps browser capture with the game's own audio and combat event timing."""
from pathlib import Path
import json
import subprocess
import wave
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
CAP = ROOT / 'cache/replay'
OUT = ROOT / 'Meridian-Forces-30s.mp4'
HZ = 48000
FPS = 24
DURATION = 30
N = HZ * DURATION


def decode(name):
    data = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(ROOT / 'public/audio' / (name+'.mp3')),
                                    '-ar', str(HZ), '-ac', '2', '-f', 'f32le', '-'])
    return np.frombuffer(data, '<f4').reshape(-1, 2)


def layer(dst, time, file, offset, duration, gain, pan=0., rate=1., end=DURATION, fade=.14):
    data = sources[file]
    start = int(round(time*HZ))
    stop = min(round(end*HZ), start+round(duration*HZ/rate), N)
    if stop <= start:
        return
    pos = np.arange(stop-start, dtype='f8')*rate + offset*HZ
    lower = np.floor(pos).astype(int)
    valid = lower < len(data)-1
    lower = lower[valid]
    f = (pos[valid]-lower)[:, None]
    raw = data[lower]*(1-f) + data[lower+1]*f
    n = len(raw)
    if not n:
        return
    tail = min(n, int(HZ*fade))
    head = min(n, int(HZ*.003))
    raw[:head] *= np.linspace(0, 1, head)[:, None]
    raw[-tail:] *= np.linspace(1, 0, tail)[:, None]
    dst[start:start+n] += gain*raw*np.sqrt([1-pan, 1+pan])


def db(x):
    return round(10*np.log10(np.mean(x*x)+1e-10), 2)


assert all((CAP/f'{i:04d}.jpg').stat().st_size > 5000 for i in range(FPS*DURATION))
sources = {k: decode(k) for k in ('war','strategy','boom','pass','wake','effects')}
fx = np.zeros((N,2))
bg = np.zeros_like(fx)
# Cross from the campaign theme to the battle score at the armor reveal.
layer(bg, 0, 'strategy', 10, 2.84, 1.33, fade=.5)
layer(bg, 2.47, 'war', 0, 27.53, 1.15, fade=.86)
# Foley under the three gallery closeups, from the same sound bank.
layer(fx, 2.49, 'effects', 21.1, 2.8, .66, -.13)
layer(fx, 4.68, 'effects', 0, 2.75, .78, -.21)
layer(fx, 4.98, 'wake', .37, 3, 1.02, .21, fade=.81)
layer(fx, 6.96, 'pass', .1, 3.55, .83, -.08, fade=.82)
count = 0
for name, cut in [('land',396), ('sea',564), ('final',720)]:
    events = json.loads((CAP/(name+'.json')).read_text())
    for e in events:
        time = e['frame']/FPS
        mult = dict(boom=1.32, cannon=2.2, naval=1.55, burst=1.17, track=1.45, rotor=1.57,
                    wake=1.82, **{'pass':1.62})[e['name']]
        layer(fx,time,e['file'],e['offset'],e['duration'],e['gain']*mult,e['pan'],e['rate'],
              min(DURATION,cut/FPS+.17),min(.34,e['duration']*.13,max(.05,cut/FPS-time+.08)))
        count += 1
print(count, 'combat sounds')
print('Music / FX in dBFS', [(db(bg[i*HZ:(i+5)*HZ]),db(fx[i*HZ:(i+5)*HZ])) for i in range(0,30,5)])
mix = bg + fx
mix[-HZ//3:] *= np.linspace(1,0,HZ//3)[:,None]
mix = .86*np.tanh(mix*1.42)
print('Master average and peak', db(mix), db(np.max(abs(mix))))
with wave.open(str(CAP/'mix.wav'),'wb') as w:
    w.setparams((2,2,HZ,N,'NONE','PCM'))
    w.writeframes((mix*32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg','-v','error','-y','-framerate',str(FPS),'-start_number','0',
                '-i',str(CAP/'%04d.jpg'),'-i',str(CAP/'mix.wav'),'-t',str(DURATION),
                '-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
                '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
                '-c:v','libx264','-preset','fast','-crf','16','-c:a','aac','-b:a','192k',
                '-ar',str(HZ),'-movflags','+faststart',str(OUT)],check=True)
print(OUT, OUT.stat().st_size)
