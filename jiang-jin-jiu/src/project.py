# Pack the editable score and the source files. The video master includes additional typography and grade.
S.render.use_sequencer = False
seq = S.sequence_editor_create()
track = seq.strips.new_sound("琴曲 · 江水", str(R / "assets/score.wav"), 1, 1)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == "VIEW_3D":
            space = area.spaces.active
            space.clip_end = 3600
            space.region_3d.view_perspective = "CAMERA"
            space.region_3d.view_camera_zoom = 7
            space.overlay.show_overlays = False
            space.shading.light = "STUDIO"
            space.shading.color_type = "MATERIAL"
for file in sorted((R / "src").glob("*.py")):
    bpy.data.texts.load(str(file), internal=True)
notes = bpy.data.texts.new("读我 · 江月")
notes.write("""将进酒   唐 · 李白
江月  /  Blender 5.2  /  1920 × 804  /  24 fps

场景收录全部三维资产、动画、主摄影机、15 个镜头标记及原声。按数字键盘 0 进入镜头，空格播放，F12 试渲染。为了方便自由改编，3D 场景保持无字。成片里的诗文、题字、调色与淡入淡出由后期合成。
场次起始帧   1  /  145  /  337  /  505  /  673  /  841  /  945  /  1009  /  1153  /  1249  /  1345  /  1513  /  1681  /  1777  /  1849
渲染器为 Cycles，构建时自动检测图形设备，可在偏好设置中重新选择。""")
