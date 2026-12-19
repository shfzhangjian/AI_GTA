# 逐风疾跑 · WINDSPRINT

[在线试玩](https://shfzhangjian.github.io/AI_GTA/wind-sprint/) · [12 秒实机视频](https://shfzhangjian.github.io/AI_GTA/wind-sprint/media/gameplay.mp4) · [源代码](https://github.com/shfzhangjian/AI_GTA/tree/main/wind-sprint) · [下载离线版](https://shfzhangjian.github.io/AI_GTA/wind-sprint/WindSprint.zip) · [游戏大厅](https://shfzhangjian.github.io/AI_GTA/)

[![天际公园的单手撑越，点击在线试玩](../hub/art/wind-sprint.webp)](https://shfzhangjian.github.io/AI_GTA/wind-sprint/)

## 运行方式

下载离线版并解压，双击 **index.html** 即可离线游玩，使用支持 WebGL 2 和 WebAssembly 的浏览器。角色进场后原地站立。没有计时赛、固定路线、自动前进或演示接管。场地有九块主要屋顶、下层庭院、窄梁、横杆、矮台和可登顶的平台。远处的建筑是背景。

## 第一次试玩

出生点正前方有一座橙色矮墙。按 W 走到墙前松手，再按 E 试一次安全翻越。按 R 回到起点，同时按 W、Shift、E 试一次单手速越。也可以只按 W，在离墙一两步时按空格，自己决定起跳点。用 S 转身回跑，同一面墙可以从另一侧通过。

| 操作 | 键盘和鼠标 |
| --- | --- |
| 按镜头方向自由移动 | W、A、S、D，可组合斜行，松开减速停步 |
| 慢走、冲刺 | 按住 Q 慢走，按住 Shift 冲刺 |
| 镜头 | 鼠标按住拖动或方向键旋转、俯仰 |
| 跳跃 | 空格，空中可修正方向。上窄梁自动切换平衡步态 |
| 与障碍互动 | 迎向障碍时按住 E。根据距离、朝向、速度、障碍高度、厚度和落点选择动作。双手悬挂时保持按住 E，松开落地或按空格脱杠 |
| 低身、翻滚 | C。跑动时滚翻，靠近低门可俯身通过。落地前按住可接滚翻 |
| 翻腾 | F。原地后空翻、前进时前空翻、横移时侧空翻、冲刺时踺子接后空翻。面对适合的矮墙可越台接滚翻 |
| 暂停、重置 | P 暂停和继续，R 回起点 |

触屏版左侧摇杆控制方向和速度，推到外圈冲刺。右侧拖动镜头，可同时按住借力。小地图朝北固定，绿色箭头是身体朝向，扇形是镜头方向。掉下屋顶后可从场地最外圈的阶梯侧面逐层爬回去。

## 动作与边界

22 个动作片段都有对应真人采集源，包含站立和移动。网页右上角「动捕库」可逐帧检查、变速、切换视角、叠加骨骼，片段下方显示数据集和源帧范围。角色保留原有狐狸造型。所有招式在采集动作上进行骨骼重定向、时间混合、接触点修正，位移由角色控制器和碰撞检测共同决定。尾巴、围巾和耳朵等非人体部件不属于真人采集数据。动作一旦进入撑越或翻腾阶段，会跟随该段的位移完成落点。松手可停止后续助跑。

场地物体使用轴对齐碰撞盒。只有合适高度、角度及落点空间才允许借力。没有可验证动捕素材的旧招式，例如侧墙跑和双次猫扑，已从本版移除。角色体形与演员不同，极端角度下可能有脚滑、配件与障碍相交或短暂遮挡。

## 技术与实机录制

[控制器](Source/WindSprint/SprintRace.h)按 120 Hz 固定步长计算移动、起跳、碰撞和障碍探测。角色根据输入方向、接近速度、障碍宽度与落点空间选择动作。[骨骼求解器](Source/WindSprint/SprintRig.h)把采集姿态混合到狐狸的 23 个骨骼节点，靠近障碍时修正手脚接触。浏览器通过 [WebAssembly 接口](Preview/bridge.cpp)读取角色与场景，由 Three.js 绘制，入口 HTML 内嵌脚本、字体和游戏数据。

[12 秒实录](media/gameplay.mp4)由 Chrome 实际运行网页游戏录制，通过键盘输入完成冲刺、翻越、平衡、登台与空翻。录制时只采集游戏的 WebGL 画布，按 30 帧每秒保存 360 帧，剪为五个连续镜头。大厅使用 720p 静音循环版本，实录入口提供 1080p。大厅[背景](../hub/art/wind-sprint.webp)与[方形封面](../hub/thumbs/wind-sprint.webp)是根据小狐狸角色制作的宣传插画。

[![网页实机画面](media/gameplay.jpg)](media/gameplay.mp4)

## UE5 与构建

工程目标为 UE 5.8。安装匹配的引擎、Xcode 和 Metal 工具链后，用 Unreal Editor 打开 WindSprint.uproject 并构建 C++ 模块，点击 Play 并聚焦视口。Mac 也可以使用 Launch-UE.command 或设置 UE_ROOT 后执行该脚本。入口地图在 Play 时生成。游戏使用共享 C++ 控制器、采样器和蒙皮，浏览器使用 Three.js 和 WebAssembly 渲染，UE 端使用 ProceduralMeshComponent。网页额外提供小地图、音效、触摸按钮和动捕库。当前机器未安装 Unreal Editor，尚未验证 UE 模块编译、引擎内画面或打包。

- [动作数据与来源](Motion/SOURCES.md)
- [重建动捕和 FBX](Motion/README.md)
- [测试结果与截图](Tests/Results/README.md)

在工程目录执行以下命令可复测共享核心和构建离线版。网页需要 Node.js、支持 wasm32 的 clang++ 和 wasm-ld，必要时可设置 CXX 和 WASM_LD。

```sh
clang++ -std=c++20 -O2 -Wall -Wextra -Wshadow -Werror Tests/free.cpp -o /tmp/windsprint-free
/tmp/windsprint-free
(cd Preview && npm ci && node build.mjs)
```
