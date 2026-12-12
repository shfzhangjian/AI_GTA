# 星轨弹珠 · Astral Pinball

[立即试玩](https://shfzhangjian.github.io/AI_GTA/astral-pinball/) · [实机视频](https://shfzhangjian.github.io/AI_GTA/astral-pinball/preview/gameplay.mp4) · [下载离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/astral-pinball/index.html) · [下载 Blender 工程](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/astral-pinball/blender/AstralPinball.blend) · [返回作品索引](../README.md)

每局三颗弹珠。用挡板接住落球，连续撞击发光的星核。瞄准五颗菱形晶石，集齐它们就能触发连环爆炸，开启 10 秒双倍得分。

| [星穹圣殿](https://shfzhangjian.github.io/AI_GTA/astral-pinball/?scene=sky) | [深海秘境](https://shfzhangjian.github.io/AI_GTA/astral-pinball/?scene=sea) | [熔岩之心](https://shfzhangjian.github.io/AI_GTA/astral-pinball/?scene=lava) |
| --- | --- | --- |
| [![蓝金罗盘和三颗星核](preview/sky.jpg)](https://shfzhangjian.github.io/AI_GTA/astral-pinball/?scene=sky) | [![碧绿漩涡和回旋轨道](preview/sea.jpg)](https://shfzhangjian.github.io/AI_GTA/astral-pinball/?scene=sea) | [![赤金日冕和五颗星核](preview/lava.jpg)](https://shfzhangjian.github.io/AI_GTA/astral-pinball/?scene=lava) |

## 开始游戏

- **在 Mac 的 Blender 中玩**　双击本目录下的 `启动Blender版.command`。它会新开 Blender，加载 `blender/AstralPinball.blend` 并运行文件里的 `PLAY.py`。已在 macOS 的 Blender 5.2.1 LTS 上测试。
- **在 Blender 中编辑**　直接打开 `blender/AstralPinball.blend`。三个场景分别叫 World 1、World 2、World 3。要在编辑器里玩，进入 Scripting 工作区，在文本编辑器选择 `PLAY.py` 后点击运行三角。按 Esc 返回编辑。模型、插画、音乐、音效与脚本都打包在工程内。
- **浏览器离线版**　双击 `index.html`，无需安装依赖或启动服务。可以单独复制这一个文件。首次按键或点击后开启声音。手机上请用支持本地 HTML 和 JavaScript 的浏览器打开，系统文件预览可能无法运行游戏。

## 操作

| 操作 | 键盘 | 网页触控 |
| --- | --- | --- |
| 蓄力发射 | 按住空格，松开发射 | 按住发射键或右侧发射槽，松手 |
| 左右挡板 | ← → 或 A D | 按住两侧按钮或台面左右两半 |
| 轻推 | Z | 球在场时按轻推键 |
| 切换球台 | 1、2、3 | 点击对应场景 |
| 暂停或继续 | P | 暂停按钮 |
| 静音或恢复 | M | 喇叭按钮 |
| 重新开局 | Blender 按 R，网页暂停后选择重新开局 | 暂停后选择重新开局 |
| 结束试玩 | Blender 按 Esc | 网页可直接关闭 |

网页版按 F 可在支持的桌面浏览器中切换全屏。网页版在本次打开期间为每台保留进度，并尝试用浏览器本地存储保存最高分。Blender 版切场时重新开局。两个版本各自实时计算碰撞，发射力度和反弹轨迹有差异。

## 计分和场景

| 场景 | 台面 | 机关 |
| --- | --- | --- |
| 星穹圣殿 | 蓝金星图与罗盘 | 三颗星核，五枚晶石排成弧线 |
| 深海秘境 | 碧绿漩涡与水母 | 四颗星核，额外的左右回旋轨道 |
| 熔岩之心 | 赤金日冕与火山 | 五颗星核，晶石分布在更密的弹射区 |

- 每次发射后的 4.5 秒内，底部护盾可以救回一次漏球。
- 撞击星核得 100 分，收集晶石得 250 分。2.3 秒内接续命中可累加连击，倍率最高五倍。每五连击触发爆炸并额外加 500 分。
- 集齐五颗晶石，星核爆发加 3000 分，接下来 10 秒得分翻倍。倒计时结束后晶石重新出现。

## 开发与验证

[22.8 秒实机演示](https://shfzhangjian.github.io/AI_GTA/astral-pinball/preview/gameplay.mp4) 由定时按键驱动网页版录制。三张球台由 Blender 建模，Cycles 输出台面和活动件。网页版使用同一正交投影，在 Canvas 上绘制实时运动的翻板、弹珠、粒子与冲击波。Blender 版在三维视图中操纵模型。

- [球台数据](src/layout.json) 描述轨道、挡板、撞击器和晶石。原点在左上，横轴向右，纵轴向下。每 100 个单位对应 1 个 Blender 单位。
- [Web 物理](src/physics.js)、[特效](src/fx.js)、[计分与输入](src/game.js) 和 [合成音乐](src/sound.js) 各自独立。游戏运行不需要网络或 Node.js。
- [建模脚本](blender/build.py) 与 [Blender 游戏脚本](blender/live.py) 分别负责几何和运行时交互。工程已嵌入 6 幅贴图和 15 段声音。[场景背景与提示词](art/prompts.md) 记录了三幅背景的来源。

以下命令从 `astral-pinball/` 运行。开发环境为 Node.js 22、Chrome 和 Blender 5.2.1。

```bash
npm ci
npm run build                    # 从 art/web/ 与 src/ 生成可离线运行的 index.html
npm test                         # 物理模拟、护盾、挡板和不同帧率
node tools/test-browser.mjs      # 桌面、模拟触屏、三球结算与本地最高分
```

如需改造模型，请先另存手工编辑过的工程。`tools/render.command` 会从现有工程解包缺失的图片和声音，绘制星盘，再按脚本重建并覆盖同名工程、渲染文件和网页。设置 `BLENDER` 可指定其他安装位置。

```bash
export BLENDER="/Applications/Blender.app/Contents/MacOS/Blender"
"$BLENDER" -b --factory-startup --disable-autoexec blender/AstralPinball.blend --python-exit-code 1 -P tools/test-native.py
# 仅在需要导出原始图片和音频时运行
"$BLENDER" -b --factory-startup --disable-autoexec blender/AstralPinball.blend --python-exit-code 1 -P blender/restore.py
# 修改录音、模型或游戏脚本后重建
node tools/bank.mjs
./tools/render.command
```
