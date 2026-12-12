# 街角车队

打开 `fleet.blend` 查看六辆车，按 Z 切换到“材质预览”可查看全部贴字。每辆车放在独立集合中，用 Garage_ 开头的空物体整体移动。车身按材质合并，进入编辑模式后悬停在一个零件上按 L 可选取该零件的连通网格。轮圈和轮胎放在同一个独立物体内，绕局部 X 轴转动。

模型依据生活中的车型特征创作，保留实际车辆的大致比例，适合实时渲染。它们没有对应具体厂牌和型号。车漆、轮毂、车窗和饰件使用顶点颜色，标语牌和车牌使用标贴图集。车辆的单位为米，Blender 内沿 +Y 车头朝前，导出后沿 -Z 朝前。

## 重新生成

使用 Blender 5.3，在此目录运行以下 PowerShell 命令。第一条生成命令会重建 `fleet.blend` 与上级目录 `assets` 中的六个 GLB。编辑过的版本请先另存。

```powershell
$blender = 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe'
& $blender -b --factory-startup -t 4 --python-exit-code 1 -P build_fleet.py
& $blender -b fleet.blend -P render_fleet.py
& $blender -b fleet.blend -P inspect_models.py -- trike micro sedan medic tow van
```

第二条渲染车队合照 `fleet.png`。第三条在 `inspections` 中生成每辆车的前、后斜视图，也可以只给出部分车型名。

`marks0.png` 至 `marks5.png` 为已准备好的标贴图集，已经嵌入交付的 Blender 文件和 GLB。若要修改车牌或标语，编辑 `draw_atlas.py` 后先用安装了 Pillow 的 Python 运行 `python draw_atlas.py`，再重新生成模型。默认使用 Windows 微软雅黑粗体，可用环境变量 `JIEJIAO_FONT` 指定其他中文字体文件。
