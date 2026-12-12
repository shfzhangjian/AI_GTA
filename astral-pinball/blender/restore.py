"""Restore the originals from this project's packed data. Preserve local edits."""
import bpy
from pathlib import Path

dest = Path(__file__).resolve().parents[1] / 'art'
(dest/'audio').mkdir(exist_ok=True,parents=True)
def extract(data, path):
    if path.exists():
        return
    assert data.packed_file, 'Missing embedded resource: '+data.name
    path.write_bytes(data.packed_file.data)
for stem in ('world', 'dial'):
    for i in range(3):
        name=f'{stem}{i}.png'
        extract(bpy.data.images[name], dest / name)
for key in ['music0','music1','music2','launch','flip','nudge','wall','sling','bumper','gem','drain','blast','bonus','over','scene']:
    extract(bpy.data.sounds['Astral.'+key], dest/'audio'/(key+'.wav'))
