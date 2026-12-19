# 采集数据与重定向

[采集来源与帧表](SOURCES.md)列出了所有片段。Source 存放 CMU BVH，Optical 存放 hhtools 的 GLB 源骨架。capture.py 读取骨架层次及全身姿态，转换坐标系和朝向，按 60 Hz 提取动作，并生成 clips.json 与 Source/WindSprint/Captures.h。游戏内的角色蒙皮采用 23 个节点，四肢长度固定，手脚通过双段 IK 在接近障碍时修正。

WindSprintFox.glb 是带绑定网格和 22 段动画的角色。FBX/SK_WindSprintFox.fbx 是绑定模型，22 个 AS 文件为动画。要在 UE 中编辑，可先导入模型，再把动画导入同一个 Skeleton，颜色取自 Vertex Color。片段以前进方向原地播放，运行时负责水平位移、跳跃轨迹、动作混合与接触。游戏直接使用 C++ 采样，修改导出的 FBX 不会影响运行时动作。工程内没有导入后的 uasset 或动画蓝图。

在工程根目录执行。Python 需要 NumPy 和 SciPy，网页构建工具见上级 README。Blender 脚本已在 5.2.1 验证。

```sh
python3 Motion/capture.py
(cd Preview && npm ci && node build.mjs --rig)
BLENDER="/Applications/Blender.app/Contents/MacOS/Blender"
"$BLENDER" -b --factory-startup --python-exit-code 1 --python Motion/export_fbx.py
"$BLENDER" -b --factory-startup --python-exit-code 1 --python Tests/verify_fbx.py
```
