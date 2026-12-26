# 经纬纪元　MERIDIAN · 三军版

中文单机全球战略游戏。2035 年，你从一座主城出发，通过建设、科技、贸易和军事行动完成经纬计划。可以选择 195 个国家，探索 1,345 个城市或行政中心。中、美、俄各有 6 款专属装备，合计 18 款。其他国家暂用美系通用游戏编制。

## 在 Windows 运行

完整解压 `Meridian-Forces-Windows-x64.zip`，进入 `Meridian` 文件夹，双击 **开始游戏.cmd**。启动器使用自带的 Windows x64 运行时，在默认浏览器打开 [本机游戏](http://127.0.0.1:18739/)。请使用支持 WebGL 2 和 DecompressionStream 的新版 Chrome 或 Edge，推荐开启硬件加速。无需安装开发工具或 Blender。

启动器只监听本机。保留控制台窗口，关闭它或按 Ctrl+C 即可结束服务。游戏资源均可离线读取，外部资料链接需要联网。直接打开 `dist/index.html` 会影响模型与地形数据加载。

战略行动与每月结算后自动保存。存档保存在当前浏览器配置文件的本机地址下，刷新可继续。清除网站数据、关闭隐私窗口或确认重新开局可能丢失进度。即时战场不保存中途进度，结束后结算战损。

## 先试一场

[在线开局](https://shfzhangjian.github.io/AI_GTA/meridian/) · [重庆陆空演习](https://shfzhangjian.github.io/AI_GTA/meridian/?demo=chongqing) · [旧金山海空演习](https://shfzhangjian.github.io/AI_GTA/meridian/?demo=bay) · [莫斯科陆空演习](https://shfzhangjian.github.io/AI_GTA/meridian/?demo=moscow) · [30 秒实机视频](https://shfzhangjian.github.io/AI_GTA/meridian/media/gameplay.mp4)

三个演习链接使用固定编制，点“进攻”或按 F 开始，不会覆盖战役进度。

- **陆空演习**　默认以中国开局。选中北京，进入“作战”并开始联合演习。用坦克和步兵战车沿地面路线推进，再选中直升机或战斗机下令。
- **海空演习**　选择上海或青岛，在“作战”中切换海空战，再开始演习。水面舰艇和潜艇沿可通行海域行动。演习使用标准编队，不消耗战略资源或现役单位。
- **装备图鉴**　在“军备”中切换国家与型号。拖动可旋转模型，滚轮或加减按钮可缩放，也可使用自转和动作演示。点实拍图可查看来源和署名。可查阅其他国家的装备，生产时须使用本国编制。
- **声音**　首次点按游戏界面后即可播放声音。“设置与存档”中可以分别调节背景音乐与战斗音效，也可关闭全部声音。战略地图和即时战场各有一首配乐。

## 观察车辆动作

进入“军备”，选中坦克或步兵战车，打开“动作演示”。拖到侧面放大，可以看到轮毂标记转动、履板循环和炮管俯仰后坐。战斗中各侧履带随行程与转向差速转动，车身跟随地形倾斜。炮塔单独追踪目标，转到目标方向后开火。六款车辆都有独立轮轴，每侧 66 片履板。

## 三军编制与战斗操作

数字键按类型选中当前出战的单位。每型最多 8 个单位，六型合计最多 24 个。

| 键 | 类型 | 中国 | 美国 | 俄罗斯 |
| --- | --- | --- | --- | --- |
| 1 | 主战坦克 | ZTZ-99A | M1A2 | T-90M |
| 2 | 步兵战车 | ZBD-04A | M2A3 | BMP-3 |
| 3 | 武装直升机 | 直-10 | AH-64E | Ka-52 |
| 4 | 战斗机 | 歼-20 | F-22A | 苏-57 |
| 5 | 水面舰艇 | 055 型南昌舰 | DDG-1000 朱姆沃尔特号 | 1164 型瓦良格号 |
| 6 | 潜艇 | 094 型晋级 | SSN-774 弗吉尼亚号 | 877 型基洛级 |

陆空战与近海海空战分开进行。近海城市默认以可玩区域内海面占比至少 12% 为选择条件，还需有足够大的连通海域。陆地不足的小岛使用海空战。湖泊和河道不计入海面占比。

- 左键点选或拖框，右键移动或攻击。触屏可先点选单位，再点目的地。也可使用下方编队和“进攻”按钮。
- 选择中立城市可部署战役行动。正式行动消耗 650 资金和 200 物资。消灭全部守军，或持续占领对方指挥部 6 秒即可获胜。获胜后接管城市，实际损失的单位需在“军备”中补充。
- 图鉴提供公开参数及出处，个别尺寸为公开估计。模型根据实拍简化并调整显示比例，各型不按实际相对大小展示。伤害、射程、移动、成本和兵力均采用游戏数值。

## 战场地形

每座城市以其地理坐标为中心，采样约 144 × 96 千米的区域。每张地图为 97 × 65 个采样点，间隔约 1.5 千米。高程来自 [NOAA ETOPO1 Ice Surface](https://www.ncei.noaa.gov/products/etopo-global-relief-model) 的 1 弧分网格，海岸、河流、湖泊和城市范围来自 Natural Earth 的 [1∶1,000 万自然地理图层](https://www.naturalearthdata.com/downloads/10m-physical-vectors/) 与 [城市范围图层](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-urban-area/)。

战场保留区域地形与海陆格局，并对高程进行平滑、夸张和缩放。实际可玩范围位于采样区域中部。道路、桥梁、据点与建筑由游戏生成，小岛、细河和狭窄海峡可能因分辨率而简化。城市建设界面仍使用共享的 Blender 港湾和街区场景，显示已开发的设施。详见 [地形说明](docs/terrain.md) 和 [城市与地名说明](docs/geodata.md)。

## 经营与胜利

1. 开局时间暂停。点“选择国家”查看其他国家，再点“以该国开局”并确认，可替换当前战役。左上角徽标返回本国。195 位虚构领导人共用 9 张原创立绘，有 6 类施政专长和 4 种方针。点击领导人，每月可调整一次方针。
2. 选择本国城市，进入城市后升级金融中心、工业园区、科研学院或指挥中心。右上角播放开始计时，1 倍速每 12 秒结算一个月。空格暂停，句号或双箭头推进一个月。
3. 研发遥感成像和低轨星座。在卫星视角每月可扫描一次。部署低轨星座还需 3,000 资金与 900 物资。
4. 在“外交”中签署贸易协定可增加收入，贸易伙伴间无法发起战斗。每半年出现边境袭扰，军力达到 1,200 可避免损失。
5. 城市发展总等级达到 12，贸易协定与接管城市合计达到 2，并完成低轨星座部署，即可达成战役目标。达成后可继续自由发展。

## 源码与构建

`Meridian-Forces-Source.zip` 包含源码、Blender 工程、模型与离线地图数据。安装 Node.js 22.12 或更新版本后，在源码目录运行 `npm ci` 和 `npm run dev`，打开终端列出的地址。

- `npm run build` 生成 `dist`。运行 `node tools/terrain-test.mjs` 检查城市战场与路线，`npm test` 使用本机 Chrome 测试构建产物。
- `src/catalog.js` 管理装备和游戏参数，`src/terrain.js` 处理地形和寻路，`src/landscape.js` 生成场景，`src/battle.js` 管理战斗，`src/audio.js` 处理配乐与音效。
- 模型可用 Blender 5.3 后台重建。例如执行 `blender -b --factory-startup --python tools/naval.py`。其余脚本为 `tools/arsenal.py`、`tools/ground.py`、`tools/air.py`、`tools/city.py`，输出位于 `art` 与 `public/models`。
- 重新生成战场地形时，需要 Python、NumPy 与 Shapely 2，并可访问源数据。运行 `python tools/geodata/terrain.py` 后再构建游戏。通常可直接使用 `public/geo/terrain` 的预生成数据。
- 需要重新发布 Windows 版时，将玩家包内的 `runtime` 文件夹放入源码根目录，构建后用 Python 3.10 或更新版本运行 `python tools/package.py`。脚本验证模型、实拍图片、地形、音频与压缩包完整性，并生成两个带 `Forces` 的 ZIP 文件，保留初版安装包。

## 复现 30 秒试玩

在构建完成的源码目录中运行 `node tools/record.mjs`。脚本通过 Playwright 在本机 Chrome 操作游戏，依次录制地球、三款装备及重庆、旧金山、莫斯科的联合演习。使用固定步长捕获每帧画面，并按时间记录游戏发出的声音事件。演习使用了游戏内的 2 倍速和 1 倍速。

安装 NumPy、FFmpeg 后运行 `python tools/mix.py`。脚本用游戏的两首配乐、军备展示镜头的拟音与战场事件音效混音，导出 1280 × 720、24 帧每秒、30 秒的 `Meridian-Forces-30s.mp4`。独立视频与 ZIP 分开发放，游戏运行时不需要录制工具。

## 资料与署名

装备实拍与参数可分别查阅 [陆军车辆](docs/ground.md)、[航空装备](docs/air.md)、[海军舰艇](docs/naval.md) 及 [美军首批三型装备](art/references/README.md)。公开影像的使用不代表相关机构或作者认可本游戏。

[地球与星空贴图](https://www.solarsystemscope.com/textures/) 来自 Solar System Scope，遵循 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，使用时经过缩放、格式转换与实时混色。高程资料引自 Amante 与 Eakins（2009）的 [ETOPO1 全球地形模型](https://doi.org/10.7289/V5C8276M)。地图与城市基础数据取自 [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) 等开放资料。地图仅用于游戏，未经测绘精度校验。

Three.js、Lucide、flag-icons 和 i18n-iso-countries 的许可见 `docs`，玩家包的 Node.js 许可见 `runtime/LICENSE`。
