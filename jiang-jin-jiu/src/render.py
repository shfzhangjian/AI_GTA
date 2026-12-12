"""Blender entry point for rendering a series of disjoint frame ranges."""

import bpy, sys, os
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from devices import set_device

scene = bpy.context.scene
set_device(scene)
out = Path(bpy.data.filepath).parent / "work" / "frames"
out.mkdir(exist_ok=True, parents=True)
scene.render.filepath = str(out) + "/"
scene.render.use_persistent_data = True
scene.cycles.samples = int(os.environ["JJJ_SAMPLES"])
scene.render.use_overwrite = True
scene.render.resolution_percentage = 100
for span in os.environ["JJJ_FRAMES"].split(","):
    begin, end = map(int, span.split("-"))
    scene.frame_start = 1
    scene.frame_end = end
    scene.frame_start = begin
    bpy.ops.render.render(animation=True)
