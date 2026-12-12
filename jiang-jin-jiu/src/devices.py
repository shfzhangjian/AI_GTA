"""Select the first available Cycles backend, falling back to the CPU."""

import os
import bpy


def set_device(scene):
    mode = os.environ.get("JJJ_DEVICE", "AUTO")
    choices = ["METAL", "OPTIX", "CUDA", "HIP", "ONEAPI"] if mode == "AUTO" else [mode]
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for backend in choices:
        if backend == "CPU":
            break
        try:
            prefs.compute_device_type = backend
            prefs.refresh_devices()
        except (TypeError, ValueError, RuntimeError):
            continue
        if any(d.type == backend for d in prefs.devices):
            for d in prefs.devices:
                d.use = d.type == backend
            scene.cycles.device = "GPU"
            scene.cycles.denoising_use_gpu = True
            print("Cycles:", backend)
            return
    if mode not in ("AUTO", "CPU"):
        raise RuntimeError(f"No {mode} device found. Try --device AUTO or --device CPU.")
    scene.cycles.device = "CPU"
    scene.cycles.denoising_use_gpu = False
    print("Cycles: CPU")
