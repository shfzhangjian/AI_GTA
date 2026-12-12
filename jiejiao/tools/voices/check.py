"""Check that every subtitle has a unique, decodable, audible clip."""
from pathlib import Path
from array import array
import math, json, subprocess

root = Path(__file__).resolve().parents[2]
lines = json.loads(subprocess.check_output([
    'node','--input-type=module','-e',
    "import {dialects} from './src/dialect.js'; process.stdout.write(JSON.stringify(dialects))"
],cwd=root))
assert len(lines)==10
clips = {}
lengths = []
for city,pairs in lines.items():
    assert len(pairs)==5
    for i,(line,gloss) in enumerate(pairs):
        path = root / 'assets' / 'voices' / f'{city}{i}.mp3'
        assert path.is_file() and line and gloss, path.name
        sound = subprocess.check_output([
            'ffmpeg','-v','error','-xerror','-i',str(path),'-ar','24000','-ac','1','-f','s16le','pipe:1'
        ])
        assert sound not in clips, path.name
        clips[sound]=path.name
        samples = array('h',sound)
        length = len(samples)/24000
        peak = max(abs(v) for v in samples)/32768
        rms = math.sqrt(sum(v*v for v in samples)/len(samples))/32768
        assert .5<length<4 and .03<rms<.35 and peak<1, (path.name,length,rms,peak)
        lengths.append(length)
print(f'PASS   {len(clips)} distinct clips. {min(lengths):.2f} to {max(lengths):.2f} seconds, {sum(lengths):.2f} s total.')
