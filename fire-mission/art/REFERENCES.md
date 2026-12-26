# 远程火力装备建模参考

下列照片用于观察比例、表面、机械结构与轮廓。游戏里的四款装备是原创、简化的通用外观模型。部分战役复用模型，造型不对应特定部队或时间。未将照片粘贴到模型或包含在分发包内。

- 牵引式榴弹炮参考 [美国陆军 M198 照片](https://jpeoaa.army.mil/Project-Offices/PL-TAS/Products/M198/)、[Military.com 的 M198 图集](https://www.military.com/equipment/m198-howitzer) 及 [美国国家档案馆藏 M198 照片](https://nara.getarchive.net/media/a-us-marine-corps-usmc-m198-155mm-towed-howitzer-assigned-to-foxbattery-battalion-c8f8b9)，着重观察长身管、分离式大架、重型车轮和炮尾。
- 迫击炮参考 [USNI 的野外训练照片](https://www.usni.org/magazines/proceedings/2020/july/mortars-sea-control) 和 [M252 图片集](https://tvd.im/small-arms/4565-m252-81mm-mortar.html)，着重观察底座、脚架及管口。
- 轮式火箭炮参考 [波兰托伦炮兵博物馆展品 BM-21 照片](https://www.zabytki-techniki.org.pl/index.php/muzeum-artylerii-w-toruniu-wirtualny/248-artyleria-rakietowa-torun/1686-122-mm-polowa-wyrzutnia-rakietowa-bm-21) 和 [BM-21 图片集](https://tvd.im/land-systems/2232-bm-21-grad.html)，着重观察越野车辆、驾驶室和成排的发射管。

- 长津湖的老式八二迫击炮参考 [军博收藏的志愿军二十式八二迫击炮照片](https://www.mod.gov.cn/gfbw/gfjy_index/js_214151/4873508.html) 和 [战时冬装与二十式外观照片](https://www.sohu.com/a/282210326_100194368)。[长津湖参战老兵回忆](https://www.mod.gov.cn/gfbw/gfjy_index/xjdx/4901374.html) 提到参战部队装备的迫击炮。军博所藏实物来自上甘岭，仅作为同期造型参考，尚无资料能确定游戏所设分队在长津湖使用的具体型号。

## 使用 Blender 修改和重新导出

使用 Blender 5.3 打开对应的 .blend 即可编辑，分件按动画需要合并成网格，进入编辑模式后用 L 选择鼠标下的连通部件。GLB 设置为 Y 轴向上，炮口朝 +Z。Muzzle 是特效定位点，Recoil 是牵引式榴弹炮的可动炮身，Rack 是火箭炮的发射架。

也可在本目录执行以下命令重建全部模型。该命令会覆盖同名的 .blend 和游戏模型。程序使用 Blender 自带 Python 与 NumPy，直接生成几何、顶点色、UV 和平铺磨损纹理。

    blender -b --factory-startup --python-exit-code 1 -P build_models.py -- howitzer mortar rocket legacy

## 预览和检查

在此目录使用以下命令可从已保存的 Blender 源文件重新渲染四张装备预览。

    blender -b --factory-startup --python-exit-code 1 -P preview.py -- legacy rocket howitzer mortar

| 文件 | 三角面数 | 图形绘制调用 | 游戏内节点 |
| --- | ---: | ---: | --- |
| [老式迫击炮](legacy_check.png) | 6,788 | 1 | Type20 |
| [现代迫击炮](mortar_check.png) | 8,256 | 1 | Mortar |
| [牵引榴弹炮](howitzer_check.png) | 19,692 | 2 | Carriage 16,336 / Recoil 3,356 |
| [轮式火箭炮](rocket_check.png) | 28,392 | 2 | Truck 17,392 / Rack 11,000 |

四项游戏资产检查均通过，检查记录见同名 .qa.json。模型共用平铺纹理，因此 UV 有意重叠。每个独立零件保留平面多边形和封口，导出时自动三角化。机械接缝处的重合顶点与内部背靠背封口用于保留各零件独立编辑能力。炮架和车轮最低点埋入地表不到 5 毫米。该模型以实时显示为目的。
