# 地球 Online · Earth Online

**[进入地球总览](https://shfzhangjian.github.io/AI_GTA/earth-online/dist/)**　·　[全球战略与海战](https://shfzhangjian.github.io/AI_GTA/earth-online/dist/?mode=global&field=naval)　·　[步兵第一视角](https://shfzhangjian.github.io/AI_GTA/earth-online/dist/?mode=pilot)　·　[下载离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/earth-online/dist/index.html)　·　[双人联机](#双人联机)

从地球仪上选一座城市或一片海域，指挥部队建造基地、争夺据点。选中单位按 **F** 进入第一视角，按 **M** 返回地球争夺轨道中继。你在舰桥上航行时，基地仍会生产，对手也会继续争夺据点。

[![地球总览，以上海为中心查看机场、航线和卫星轨迹](./preview/atlas.jpg)](https://shfzhangjian.github.io/AI_GTA/earth-online/dist/)

## 选一个场景开始

点击下方实机截图即可开局。网页版支持单人探索和 AI 对战，建议使用支持 WebGL 2 的桌面浏览器。首次打开需加载约 13 MB 的游戏和地图数据。

| [全球战略](https://shfzhangjian.github.io/AI_GTA/earth-online/dist/?mode=global) | [香港空投跟拍](https://shfzhangjian.github.io/AI_GTA/earth-online/dist/?mode=battle&city=香港&demo=lift) |
| --- | --- |
| [![三维地球与轨道中继](./preview/global.jpg)](https://shfzhangjian.github.io/AI_GTA/earth-online/dist/?mode=global) | [![跟随运输机飞越香港](./preview/lift.jpg)](https://shfzhangjian.github.io/AI_GTA/earth-online/dist/?mode=battle&city=香港&demo=lift) |
| 选择中继站后按 **X** 争夺，点击倒计时切换跟拍。 | 跟随投送模块降落，按 **Esc** 返回指挥。 |
| [**上海陆战**](https://shfzhangjian.github.io/AI_GTA/earth-online/dist/?mode=battle) | [**舰队海战**](https://shfzhangjian.github.io/AI_GTA/earth-online/dist/?mode=naval) |
| [![陆地基地与建设区域](./preview/land.jpg)](https://shfzhangjian.github.io/AI_GTA/earth-online/dist/?mode=battle) | [![海上基地与舰队](./preview/naval.jpg)](https://shfzhangjian.github.io/AI_GTA/earth-online/dist/?mode=naval) |
| 框选部队，右键移动到据点，按 **B** 查看基地。 | 选中航母生产舰载机，按 **F** 进入舰桥。 |

[![从舰桥观察上海滨海战场，点击进入舰桥视角](./preview/bridge.jpg)](https://shfzhangjian.github.io/AI_GTA/earth-online/dist/?mode=bridge)

## 单机运行

下载 [离线 HTML](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/earth-online/dist/index.html) 后直接用浏览器打开。已克隆仓库的玩家也可以打开 `earth-online/dist/index.html`。内置区域和 AI 对战均可离线使用。要从源码重新构建，进入 `earth-online` 目录运行 `npm ci`、`npm test` 和 `npm run build`。

## 双人联机

GitHub Pages 提供单机版。两人对战时，房主在装有 Node.js 的电脑上进入仓库的 `earth-online` 目录，启动内置的 WebSocket 服务。以下命令以 macOS 或 Linux 为例，建议使用 Node.js 22。

```sh
npm ci
HOST=0.0.0.0 npm start
```

1. 房主打开 `http://127.0.0.1:4177/`，选择地点，点击「进入战场」或「舰队海战」，再点「多人房间」创建房间。
2. 在同一局域网中，把邀请链接发给另一位玩家。也可以让对方访问房主的局域网地址和 4177 端口，输入五位房间码。
3. 对方加入后开始 1 对 1 对战。两位玩家可独立切换视角，任意一方退出即关闭本局。

跨网络对战需要把服务器部署在双方都能访问的地址。如使用反向代理，须为 `/earth-room` 转发 WebSocket 升级请求。

## 区域地貌

选择位置和战场类型后，入口会显示对应区域的影像。战场左上角可查看取景来源。以上海为例，陆战以城区为中心，舰队模式向附近水域调整取景。地形根据影像的色彩、水陆分布和高程网格生成。地面部队和建筑贴合地表，地图上的海岸、移动与选址使用同一份网格。

- 区域影像采用 [EOxCloudless](https://cloudless.eox.at) by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 & 2017)，使用 [2016 版](https://cloudless.eox.at/documentation/faq)，许可为 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。游戏对影像进行区域裁切和采样。
- 地形来自 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)，包含陆地高程和海底地形。参见 [Tilezen 数据提供者署名](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) 和游戏内「地貌参考」。
- 预装上海、香港、东京、新加坡、北京、重庆、开罗、迪拜、巴黎、悉尼、旧金山、开普敦和里约热内卢周边的 104 张图块。运行 `node tools/read-terrain.mjs` 可以恢复丢失的图块。服务器版为其他位置按需请求相应区域的 EOX 和 Mapzen 图块，请求中包含图块编号。离线文件不会请求网络。
- 只有影像时按地表色彩估计起伏。无高分辨率影像或位于极区时使用内置 NASA 和 Natural Earth 区域概览。房间使用房主提供的压缩地貌网格，双方的可通行区域一致。
- 场景将区域压缩至 72 × 44 格，保留主要地貌轮廓。取景可能在相邻区域微调。建筑、道路、基地和交通线由游戏生成，起伏比例、基地周边与连接通道经过调整。海陆条件不适配时使用模拟水位。场景未做逐栋建筑的实景摄影测量。

## 基地和跟拍

在「建造」选择前哨基地或海上基地，移动鼠标预览位置。绿色表示可建。点击放置后按 B 进入施工镜头。新基地可生产单位、提供电力并扩大建造范围。

Y 打开基地空投，按 1 / 2 / 3 对应 A / B / C 中继。运输机飞抵后会投下基地模块，镜头跟随降伞和施工。T 跟拍最近的投送，也可以点右上角对应的倒计时。拖动环视、滚轮缩放、C 切换角度、Esc 返回指挥。多人对局中每位玩家可独立切换镜头。

## 舰队海战与战略支援

从地球上选中地点，点击「舰队海战」即可选择 AI、第一视角或多人房间。「进入战场」中也可以切换陆战和海战。海洋和港口默认选择海战。海战地图包含三个海上中继，海岸和岛屿随取景变化，舰船可以绕岛航行，舰载机可以飞越岛屿。水面单位在没有敌方舰船争夺的中继驻留四秒即可占领。

| 按键 | 海战默认编组 |
| --- | --- |
| 1 | 驱逐舰 |
| 2 | 航母 |
| 3 | 舰载机 |
| 4 | 巡逻艇 |

造船厂生产舰船，航母生产舰载机。选择具体的航母后点击「生产」中的「舰载机」，飞机会从该舰甲板升空。选中舰船按 F 可进入舰桥，按 G 可让其他选中的舰船跟随。

## 全球战略

在地球总览点「全球战略」或按 M 开始 AI 对战。也可以用 `?mode=global` 直接进入，`?mode=global&field=naval` 会同时开启海战。选择地点后再进入，局部地图使用当前地点。

对战中按 M 在地球和陆战或海战之间切换。点击顶部的 A、B、C 可直接回到相应据点。对局在切换时持续推进，物资、部队、建设进度和胜负均保留。联机玩家可以独立切换。左上角的 × 会退出整局。

- 地球视角中，Z 使用洲际光弹，扣除对方轨道核心 100 点能量。核心初始能量为 300。
- 点击晨星、天穹、暮光，或用 1、2、3 选中轨道中继，按 X 使用星弧导弹夺取该站。每座中继每秒提供 2 物资。
- V 使用相位拦截。局部视角只提示来袭，按 M 返回地球才可拦截。
- 点击光弹、右侧倒计时或按 T 可跟拍。再次按 T 或 Esc 返回全景。
- 光弹与中继都是虚构游戏元素，不能选择现实坐标或局部战场单位作为目标。AI 会在首次进入全球战略后参与轨道争夺。

## 操作

| 场景 | 操作 |
| --- | --- |
| 地球总览 | 拖动旋转，滚轮或捏合缩放。点击球面选择坐标，用 `/` 搜索地点、机场代码或经纬度。 |
| 地月系统 | 切换真比例总览与月面特写。总览用同一比例显示两个天体和平均中心距离。 |
| 战场视角 | WASD 平移，Q 或 E 旋转，滚轮缩放，空格定位所选部队。点击上方 A、B、C 或小地图上的地点可移动镜头。单机按 P 暂停。 |
| 小队指挥 | 左键点击或拖框选择，Shift 加选。数字键 1、2、3 分别选取步兵、履带装甲、飞行器。Ctrl 加数字键 1 至 4 可保存编组。 |
| 即时战略 | 右键地面移动，右键可见的敌方单位攻击，也能右键小地图派遣。推进时遇敌停下交战，撤回可在基地恢复状态。灌木地带提供掩护，步兵受压制时移动减慢。 |
| 建造和生产 | 通过右下角建造和生产页签放置设施或生产单位。补给中继扩展建造范围，能量站为装配站供电。 |
| 第一视角 | 选中单位按 F 或双击接管。WASD 移动，鼠标转向，右键聚焦，左键或空格攻击。步兵用 Shift 冲刺，C 切换蹲伏，飞行器用 Q / E 升降。多人编组时按 G，让所选队友跟随或停下。按 F 返回战略视角，结束跟随。 |
| 取胜 | 地面单位驻守四秒占领中继。持有两座以上中继可累积胜利点数。率先获得 100 分、摧毁对方指挥中心或让对方轨道核心归零均可获胜。 |

游戏通过 `?mode=battle`、`?mode=pilot`、`?mode=naval` 和 `?mode=bridge` 分别进入陆战、步兵、海战和舰桥的 AI 对战。

在上述地址后加 `&city=香港&demo=lift` 可以直接观看香港地区的空投开局。加 `&demo=base` 使用基地镜头开局。战场、基地、单位与装备属于虚构游戏设定。两种战斗视角使用相同的单位、地形、生命和目标进度。

运行 `node --test simulation.test.js` 可以验证两种战场的占领、跟随、建造和生产、技能结算、AI 与胜负判定。

## 地图数据与覆盖范围

- 地表为 NASA Earth Observatory [Blue Marble: Next Generation](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/)，夜间灯光为 [Black Marble 2016](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/)。月面采用 NASA SVS [CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/)，地月比例来自 [NASA 月球数据](https://science.nasa.gov/moon/by-the-numbers/)。云层源自 [Live Cloud Maps](https://github.com/matteason/live-cloud-maps) 的一个快照。
- [Natural Earth](https://www.naturalearthdata.com/) 包含 242 个国家与地区轮廓、1,251 个城市和 22,559 段通用比例尺主要道路。内置 18 处地标的位置标记，其中 7 处支持旋转查看简化 3D 模型。边界展示 Natural Earth 数据版本中的画法。
- [OpenFlights 历史航线](https://openflights.org/data) 与 [OurAirports](https://ourairports.com/data/) 民用机场和跑道数据交叉筛选后，得到 3,020 座机场和 34,964 条历史直飞航线。总览展示部分航线，其他航线可在机场档案内查看。飞行状态为模拟，总览对飞行高度做了可视化放大。
- 航运由 [SeaRoute](https://github.com/eurostat/searoute) 航运网络和 [Python 实现](https://pypi.org/project/searoute/) 计算，包含 26 座港口和 31 条样例航线。船位为游戏模拟。
- 129 条公开民用卫星轨道根数来自 [CelesTrak](https://celestrak.org/NORAD/elements/)，游戏使用 [satellite.js](https://github.com/shashwatak/satellite-js) 从各自历元进行 SGP4 轨道回放。项目未接入实时跟踪服务。
- 上海照片为 BLloydT 的 [Pudong skyline at dusk](https://commons.wikimedia.org/wiki/File:Pudong_skyline_at_dusk.jpg)，遵循 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)，进行了裁剪与缩放。

`assets/` 中保存了可复现构建所需的快照，预装区域支持离线游玩。`tools/prepare-data.py` 将上游数据压缩、筛选为浏览器可使用的文件。
