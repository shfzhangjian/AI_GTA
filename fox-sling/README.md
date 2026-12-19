# 飞狐弹射 · 环球之旅

[第一人称试玩](https://shfzhangjian.github.io/AI_GTA/fox-sling/) · [2D 侧视](https://shfzhangjian.github.io/AI_GTA/fox-sling/?view=2d) · [3D 环绕](https://shfzhangjian.github.io/AI_GTA/fox-sling/?view=3d) · [下载离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/fox-sling/index.html)

[![第一人称瞄准埃菲尔铁塔](previews/draw.webp)](https://shfzhangjian.github.io/AI_GTA/fox-sling/)

**实机录像**　[00:00 侧视发射](https://shfzhangjian.github.io/AI_GTA/fox-sling/previews/gameplay.mp4#t=0) · [00:18 环绕观察](https://shfzhangjian.github.io/AI_GTA/fox-sling/previews/gameplay.mp4#t=18.3) · [00:42 第一人称瞄准](https://shfzhangjian.github.io/AI_GTA/fox-sling/previews/gameplay.mp4#t=42.17)

双击 **index.html** 即可离线游玩。文件已包含脚本、模型和音效生成逻辑。推荐用开启硬件加速、支持 WebGL 2 的 Chrome 或 Edge。手机横屏时场景更大。

点击左上角关卡名可跳到巴黎埃菲尔铁塔、旧金山金门大桥、罗马斗兽场、吉萨大金字塔或京都八坂塔。每一关的建筑都采用适合弹射玩法的卡通比例，建筑构件随支撑它们的刚体移动和坍塌。远景只作装饰。

## 怎么玩

默认使用第一人称。直接按住画面中的守塔怪、炸药箱或建筑构件，移动鼠标或手指微调。准星变黄时松手发射。按住约 0.85 秒即可蓄满，轻点也能发射。红色准星表示没有目标，松手取消且不消耗弹药。第一关可以先试试铁塔右下方的炸药箱。

在 2D 和 3D 外部视角，按住弹弓里的飞狐，向左下方拖动，根据白点预判飞行路线，松手发射。拖回原点再松开可以取消。击倒所有紫色守塔怪就能通关。

- 点左上角关卡按钮可以任选五关。左下角分别显示剩余的飞狐和守塔怪。
- 数字键 1、2、3 分别进入第一人称、2D 侧视和 3D 环绕。按 V 循环切换，飞行途中也能切换。3D 模式下可以拖动空白处旋转。第一人称通过射线选取可见模型表面，自动计算到选中位置的飞行弧线。2D 和 3D 从侧面发射，采用平面弹道碰撞。三种视角共用建筑倒塌、计分和弹药状态。
- R 重玩，Esc 暂停或继续，M 控制音效，F 切换全屏。
- 每只守塔怪 1000 分，冰块、木头、石头、炸药箱分别为 100、150、300、500 分。通关后每只未使用的飞狐额外奖励 500 分。保留两只或更多飞狐可拿三星。在浏览器允许本地存储时记录各关最佳星级。

## 五座地标，三种视角

| [2D 侧视试玩](https://shfzhangjian.github.io/AI_GTA/fox-sling/?view=2d) | [3D 环绕试玩](https://shfzhangjian.github.io/AI_GTA/fox-sling/?view=3d) |
| --- | --- |
| ![侧视弹道](previews/preview.webp) | ![环绕视角](previews/three.webp) |

[![五关的第一人称、2D 和 3D 画面](previews/world.webp)](previews/world.webp)

## 项目文件

| 文件 | 用途 |
| --- | --- |
| index.html | 可单独复制运行的游戏 |
| previews/gameplay.mp4 | 三种视角的实机合集，720p、30 帧每秒，含原游戏音效。运行 record.cjs 可在本地生成三段 1080p 原片 |
| first.js、aim-test.cjs、eye-test.cjs | 第一人称相机、前爪、准星、五关锁定与实射测试 |
| monuments.js、horizons.js | 三维地标和分层城市远景 |
| fx.js | 充能光环、飞行速度线、撞击光波、烟花和飘落的花瓣 |
| tour.cjs | 在 Chrome 中截取五关的三种视角 |
| Island.blend、cast.glb | Blender 角色源文件和网页模型 |
| cast.py | 用 Blender 5.3 生成角色、创建 UV 并导出 |
| shell.html、game.js | 中文界面、相机、输入、音效和游戏流程 |
| island.js、sky.js、props.js | Three.js 海岛和弹弓、分层远景、塔楼材质和碎片 |
| physics.js | Matter.js 关卡、碰撞、计分和弹道预测 |
| check.mjs、browser-test.cjs、view.cjs | 物理测试、Chrome 操作测试、画面检查 |
| build.cjs、record.cjs | 网页打包和实机录制 |
| demo.cjs | 运行 node demo.cjs 将三段录像合并为 demo.mp4 |

## 模型检查

Island.blend 中有两个独立角色网格，共 13,440 个三角面。以下尺寸按 Blender 的 X、Y、Z 顺序，单位为米。模型底部为原点高度，正面朝向负 Y。海岛和建筑由网页程序生成。

| 网格 | 三角面 | 材质槽 | 尺寸 |
| --- | ---: | ---: | --- |
| Kitsu 飞狐 | 8,032 | 10 | 1.344 × 0.964 × 1.100 |
| Imp 守塔怪 | 5,408 | 6 | 1.209 × 0.893 × 1.006 |

已补齐 UV 并清理未使用的材质槽。两份检查结果均为 0 个错误、0 个警告。详见 mesh-report.json。

## 修改和重建

只玩游戏无需安装依赖。开发使用 Node.js 24。进入本目录，运行 `npm ci` 后执行 `npm run build` 重新生成 index.html。运行 `npm test` 测试五关的稳定性、弹道、通关和失败条件。安装 Chrome 后可运行 `node browser-test.cjs` 检查切换视角和交互，运行 `npm run preview` 生成截图。重新录制演示需要 FFmpeg。

运行 `node aim-test.cjs` 检查五关的所有初始守塔怪与触屏点射，`node eye-test.cjs` 检查准星跟随、空白处取消和炸药箱通关。运行 `node record.cjs` 通过 Chrome 自动操作本地网页，逐帧捕获画面并按游戏时钟渲染 Web Audio 音效。附加参数 2D、3D 或 POV 可单独录制，使用 --check 可只演练操作。

修改现有模型时可通过 Blender 将两个角色按原名导出为 cast.glb，再执行网页构建。若要从程序重新生成初始角色，先备份手改的模型，再运行 `blender --background --factory-startup --python-exit-code 1 -P cast.py`。此命令会重写 Island.blend 和 cast.glb。可选环境变量 BLENDER_QA 指向含有 qa_check.py 的 Blender 模型检查脚本目录。
