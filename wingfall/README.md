# 翼落 · WINGFALL VI

[完整试玩](https://shfzhangjian.github.io/AI_GTA/wingfall/) · [60 秒三城实机](https://shfzhangjian.github.io/AI_GTA/wingfall/video/gameplay.mp4) · [下载离线版](https://shfzhangjian.github.io/AI_GTA/wingfall/Wingfall.zip) · [游戏库](https://shfzhangjian.github.io/AI_GTA/)

从 2,430 米高空跳下，沿山谷飞过雪峰、岩缝和树梢。穿过隧道后，迎面是你选择的城市。飞越 19 道航标，在海岸开伞，向小岛着陆靶靠近。

| 头盔视角直达 | 航段 |
|---|---|
| [重庆 · 黄昏](https://shfzhangjian.github.io/AI_GTA/wingfall/?demo=chongqing) | 越过双层道路，沿穿楼单轨下方进入两岸吊脚楼之间，钻过红色斜拉桥。 |
| [香港 · 晴夜](https://shfzhangjian.github.io/AI_GTA/wingfall/?demo=hongkong) | 从楼群飞出，在维港掠过渡轮和红帆，沿中环天际线飞向观景轮。 |
| [深圳 · 雨夜](https://shfzhangjian.github.io/AI_GTA/wingfall/?demo=shenzhen) | 飞过平安金融中心与春笋风格的双塔，连续穿过玻璃连廊、车流和发光桥架。 |
| [北京 · 黄昏](https://shfzhangjian.github.io/AI_GTA/wingfall/?demo=beijing) | 国贸楼群、双高架和中式牌楼。 |
| [上海 · 雨夜](https://shfzhangjian.github.io/AI_GTA/wingfall/?demo=shanghai) | 陆家嘴、霓虹长街与钢桁架桥。 |
| [巴黎 · 晴昼](https://shfzhangjian.github.io/AI_GTA/wingfall/?demo=paris) | 铁塔、林荫大道与凯旋门。 |

[![翼落 · 由运输机跃入云海](../hub/art/wingfall.webp)](https://shfzhangjian.github.io/AI_GTA/wingfall/)

在桌面版 Chrome 或 Edge 中打开。重庆、香港和深圳的直达链接从 5.07 公里处的楼群上空开始。城市直达链接会停在第一帧，点击「开始俯冲」或按空格后起飞。按 Esc 可返回机舱。解压 **Wingfall.zip**，双击 **Wingfall.html** 即可离线游玩。游戏使用 WebGL 2。首次加载需要编译着色器并布置林海。画面不流畅时，点右上角「高清」切换到「流畅」。

## 快速体验

在机舱里选好装备后，按 **空格** 跑出机舱，或从以下两个练习点进入头盔视角。练习会根据当前翼装的物理模型推算切入时的速度和姿态，从当前航标开始计分，成绩不写入个人最佳。

- 按 **5** 进入「岩缝穿林」。从 1.83 公里处开始，右侧岩脊、树梢和对向岩壁接连逼近。按 **1** 可以看飞行员转弯压翼。
- 选 **重庆 → 黄昏**、**香港 → 晴夜** 或 **深圳 → 雨夜**，按 **6** 直接进入「闹市俯冲」。起点在 4.96 公里处。建议保留航线辅助，松开方向键，体验连续穿楼和下穿桥梁。重庆和香港会从楼缝飞向水面，深圳则沿车流继续下探。用 **G** 切成手动可自行控制高度。录像中的贴车镜头额外输入了俯冲，默认辅助留有更多空间。
- 六座城市都可以搭配晴昼、黄昏、晴夜或雨夜。天气在穿山隧道附近开始过渡，主要改变城市和海岸的天空、光照与降雨。前半程共用雪峰、峡谷与林海。选巴黎可穿过埃菲尔铁塔底部，沿林荫大道飞往凯旋门。
- 进入稳定滑翔后按 **2** 切到头盔，按住 **X** 或 **Shift** 低头，看两臂和充气翼膜。也可以用鼠标向下拖，再左右移动观察单侧翼尖。松手回正。按 **V** 隐藏仪表。

## 从机舱到岩缝

- 起点移到舱内约 4.3 米处。按空格会自动完成六步短助跑、摆臂蓄力、单脚蹬离、收膝前翻、转体和展翼。按 2 可以在助跑期间切进头盔视角。想看完整动作建议首次起跳保持默认跟拍，待展翼后切到头盔。
- 出舱翻身时将收膝程度与转速关联，用重心变化修正躯干轨迹。肩、肘先后打开，腕部和腿翼最后绷紧。转弯时视线先转向弯内，肩胸压低，髋部和脚随后跟进。大角度持续压翼时，内外侧手臂、膝盖和翼面保持不同的受力姿态，出弯时反向修正。动作由程序驱动，没有使用动作捕捉。
- 头盔跟随眼位，在弯道提前望向出口，进入稳定滑翔后对部分滚转作视野补偿。岩壁和树冠接近时，头盔内可以听到变化的风压声。低头时使用第一人称专用的广角投影，对共用的动态手臂和翼面网格做位置补偿，减少视野边缘裁切。此调整不影响第三人称或飞行物理。
- 航程约 1.71 至 2.75 公里之间有连续收窄的交错岩壁和冷杉林，出林后飞向铁路桥。3.3 至 3.7 公里之间，两侧岩面交错向内收紧。
- 翼装展开后，气流、动压和载荷同时控制肘、腕、膝、踝和充气翼面。左右翼膜和腿翼会发生不同步的小幅变形。气流在枝条和地表草丛上也会留下短暂扰动。

## 实拍参考与改编

动作和分镜参考了公开的实拍视频预览画面、作者说明与时间字幕。外部影片和原声均未嵌入游戏或成片。

- [Red Bull 阿格内尔峰](https://www.youtube.com/watch?v=tfRemL4KRgE)、[GoPro 瑞士山脊](https://www.youtube.com/watch?v=vnel-aTSQJw)和[弧线转体](https://jointheteem.com/videos/base-jumping-videos/red-bull-soul-flyers-wingsuit-base-jump-head-down-carve/)用于设计压翼时的躯干姿态与回正节奏。[穿越伦敦塔桥](https://www.redbull.com/us-en/videos/wings-through-tower-bridge-video)用于设计桥洞在头盔取景中的尺度变化。
- [Chris Finck 的助跑出舱与背飞](https://www.youtube.com/watch?v=w_ljGDGzuJA) 和 [Jarno Cordia 的 Skyvan 尾舱出跳](https://www.youtube.com/watch?v=Am-Z-Dyrtkk) 用于观察尾舱内外的位置关系和翼装形态。游戏中的六步节奏和转体翻身是编排的特技动作。
- [GoPro 霞慕尼穿林飞行](https://www.youtube.com/watch?v=RbcbjMhvjEs) 与 [勃朗峰全景飞行](https://www.youtube.com/watch?v=KWFnFHrM99w) 用于安排树冠、窄岩缝、开阔谷地之间的切换，以及近景掠过镜头时的视差。
- [Anton Squeezer 南针峰视频的时间字幕](https://commons.wikimedia.org/wiki/TimedText:Wingsuit_flight_Jump_from_Aiguille_du_Midi_2016_-_Chamonix.webm.en.srt) 分别标注离台、转弯、近地、翻滚与开伞，供剪辑节奏参考。

## 第一趟飞行

登机后，选一套翼装，按空格从 2,430 米高的运输机尾舱跳出。默认开启航线辅助，松开方向键可自动跟随航线并在海岸开伞。要自己掌握俯冲、转弯和开伞时机，按 G 切换到手动。开伞后还可以控制方向和下降速度。

航线全长约 6.47 公里，沿途有 19 道菱形航标。近地飞行和连续穿越航标都会加分。峡谷里要从列车桥下方穿过，接着对准黄色标线环绕的隧道口。飞离海岸后，目标是小岛中央的橙白色着陆靶。手动模式下，请在出现开伞提示后留意目标距离。过早开伞可能无法抵达小岛。

| 操作 | 按键 |
|---|---|
| 在机舱换装 | A / D 或 1、2、3 |
| 机舱中直接练习岩缝或闹市 | 5 或 6 |
| 头盔低头看翼 | 按住 X、Shift 或拖动画面 |
| 跳机，飞行中开伞 | 空格 |
| 左右压翼转向 | A / D 或左右方向键 |
| 俯冲、拉起 | W / S 或上下方向键 |
| 左横滚、右横滚 | Q / E，跳出 2.5 秒后可用 |
| 跟随、头盔、自由环绕、侧向跟拍 | 1 / 2 / 3 / 4，或用 C 轮换 |
| 独立第三人称镜头 | 按 3 后拖动，滚轮控制距离 |
| 辅助飞行、显隐仪表 | G、V |
| 暂停、飞行手册 | Esc 或 P、H |
| 全屏、静音 | F、M |
| 重新跳机 | R。飞行中断后可从已通过的检查点重试 |

触摸屏在头盔视角下，左半屏滑动控制转向和俯仰，右半屏滑动观察翼装，点侧边按钮切换视角、暂停或开伞。建议横屏并使用键鼠。

## 三套翼装

| 装备 | 翼面积 | 模型最佳升阻比 | 辅助试飞峰值 | 全程用时 |
|---|---:|---:|---:|---:|
| 橙红 · 猎隼 | 1.62 m² | 3.32 | 240 km/h | 151.3 秒 |
| 青蓝 · 雨燕 | 1.36 m² | 3.62 | 271 km/h | 136.3 秒 |
| 金黄 · 金雕 | 1.88 m² | 3.63 | 225 km/h | 161.1 秒 |

以上为本游戏默认航线和辅助模式下的测试数据，俯冲可超过表中的速度。猎隼压翼反应最快，雨燕速度更高，金雕低速升力较强。翼面积、外形、质量、阻力极线、最大升力系数、配平角和滚转响应同时变化。

飞行以每秒 120 步求解，依据动压计算升力和阻力，考虑重力、海拔对空气密度的影响、侧风、升降气流与滚转后的升力方向。辅助模式根据航线预测目标姿态。失速和横滚会减少有效升力。开伞以独立的充气与减速模型处理。碰撞和降落判定采用简化几何体。这里的空气动力学参数、地形与开伞时机均为游戏设计，不能用于现实飞行规划或训练。

## 场景与素材

六条航线共用前段山谷、部分楼群和海岸。街道尺度、地标方向和间距为飞行关卡重新设计，各城市均为虚构组合。城市里有玻璃幕墙、店铺灯牌、路灯、车灯和移动人群。雨夜增加了湿路倒影、镜片雨滴、路面水雾、车轮溅水和雨伞。北京、上海和深圳的街道场景各包含六类共 166 辆车和 372 名行人。重庆与香港使用独立的滨水场景。楼体、地标、桥、车流和部分路边设施参与碰撞，行人用于表现街道活动。

- **重庆** 借鉴[李子坝车站](https://www.ichongqing.info/attraction/liziba-more-than-a-subway-station/)和[千厮门大桥及洪崖洞的影像资料](https://chongqingtravel.com/image-credits/)，将单轨、临江民居和斜拉桥串在同一条飞行线上。
- **香港** 参考[香港旅发局的维多利亚港资料](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-victoria-harbour.html)，在水面渲染塔群、渡轮、红帆及观景轮的动态倒影。桥洞为游戏设计。
- **深圳** 借鉴[平安金融中心的建筑设计](https://www.kpf.com/project/ping-an-finance-centre)，为收分塔冠及圆形塔身加入发光外框，并在高楼间增设多层连廊。
- **北京** 从国贸高楼之间切入，沿双高架下方通过，最后穿过中式牌楼。建筑轮廓参考 [OMA 的央视总部方案](https://www.oma.com/projects/cctv-headquarters)、[KPF 的中国尊设计资料](https://www.kpf.com/news/kpf-design-team-headlines-citic-tower-forum-in-beijing)和[北京牌楼资料](https://www.bjwmb.gov.cn/wmdt/dcq/10086972.html)。
- **上海** 从陆家嘴风格的塔群斜切至霓虹长街，沿街穿桥，再穿过亮灯的钢桁架。东方明珠、上海中心、环球金融中心和金茂大厦的轮廓参考[上海高层建筑展览](https://www.sfomuseum.org/exhibitions/clone-shanghai-high-rise-architecture-and-remaking-chinas-gateway-world/gallery)。
- **巴黎** 从玻璃楼群滑入法式街区，沿六车道林荫大道穿越双地标。

沿途自然场景也采用了多个地点的特征。雪峰至山谷的长距离下滑取材于[瑞士少女峰与劳特布龙嫩的飞行记录](https://www.redbull.com/ca-en/longest-wingsuit-flight-wingsuit-foil)。穿山关卡借鉴[天门山穿洞飞行](https://www.redbull.com/th-th/videos/heavens-gate-jeb-corlisss-historic-flight-gopro-clip)的收窄视野，游戏里设计成了有航向灯的 120 米人造隧道。海岸段参考[挪威谢拉格](https://www.visitnorway.com/listings/hike-to-kjerag-in-the-lysefjord/238336/)与[吕瑟峡湾](https://www.visitnorway.com/places-to-go/fjord-norway/ryfylke/the-lysefjord-area/)。山谷、林海、铁路桥、隧道、小镇、灯塔和海岛均在程序中生成，没有采用真实高程地图。

岩壁、岩砾、草地、雪地与天空光照来自 Poly Haven 的 [Rock Face 03](https://polyhaven.com/a/rock_face_03)、[Aerial Rocks 02](https://polyhaven.com/a/aerial_rocks_02)、[Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock)、[Snow 02](https://polyhaven.com/a/snow_02)、[Kloofendal 48d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)，使用 [CC0 许可](https://polyhaven.com/license)。渲染器为 Three.js。Sound 生成了引擎、风噪、装备摩擦、金属舱板脚步、翼布受风、掠过、街道车流、雨夜环境声和开伞声，以及本版集锦的配乐。

## 工程与视频

仓库中包含网页入口 `index.html`、地形缓存 `mountain.bin` 和 `assets/`。在本目录执行 `python -m http.server 8075 --bind 127.0.0.1`，打开 <http://127.0.0.1:8075/>。也可访问 `/?demo=beijing`、`/?demo=shanghai` 和 `/?demo=paris`。浏览器不会在玩家确认前开始下落。

构建需要 Node.js 20 或更高版本，浏览器测试需要 Chrome。修改代码后依次执行 `npm ci`、`npm run build` 和 `npm test`。构建会同时生成在线入口与内嵌全部资源的 `Wingfall.html`。执行 `python -m zipfile -c Wingfall.zip Wingfall.html` 即可更新离线包。

### Blender 与场景

角色、飞机和岩石的 Blender 文件随仓库提供。出舱动画及两份城市地标工程由下列脚本按需生成。运行命令前请切换到本项目的 `wingfall/` 目录。

- `source/pilot.blend`、`source/plane.blend` 和 `source/granite.blend` 可在 Blender 5.3 打开。三份同名 Python 脚本可从空白场景重建源模型与 GLB。用独立的 Blender 后台进程执行，脚本会清空当前场景。
- 生成 `source/takeoff.blend` 后，按空格可在 Blender 中播放 115 帧、24 fps 的出舱动画。内含三台摄影机及角色逐帧形态键。它只展示机舱与人物动作。峡谷和飞行环境在 HTML 游戏里实时生成。要烘焙动画，先在项目根目录运行 `node source/takeoff.mjs`，再运行 `blender --background --factory-startup -P source/takeoff.py`。
- [三城 Blender 工程](./source/ports.blend)包含重庆、香港和深圳三个场景。可单独查看穿楼单轨、港湾渡轮、桥架和地标。在场景列表切换城市，按空格播放 300 帧穿越预览。每城有三台摄影机。预览使用简化材质和从试飞记录插值得到的摄影机高度，实际水面反射、霓虹窗格和天气由游戏实时渲染。重建时先运行 `node source/ports.mjs`，再运行 `blender --background --factory-startup -P source/ports.py`。
- `source/china.blend` 内有北京和上海两个独立场景，共七组可编辑的地标，每座城市设有三台摄影机和 300 帧的飞行预览。材质为预览版，完整车流、人群与天气在游戏运行时生成。重建时依次运行 `node source/china.mjs` 和 `blender --background --factory-startup -P source/china.py`。
- `source/avenue.blend` 是可编辑的双地标模型，包含铁塔钢架、凯旋门石构与浮雕，另附 240 帧的穿越摄影机和两台建筑摄影机。该文件单独展示两座地标，完整城市和动态车流在游戏中生成。用 `node source/avenue.mjs` 和 `blender --background --factory-startup -P source/avenue.py` 可依次导出、重建。
- 飞行员源模型保存展翼姿态。`src/exit.mjs` 定义助跑脚步与位移，`src/aero.js` 计算翻身和气流输入，`src/pilot.js` 实时驱动肢体、翼膜、换装与降落伞。`src/walls.js` 从岩面三角网格计算横向碰撞和贴壁距离。
- `src/flight.mjs` 为飞行模型及航线，`src/terrain.mjs` 和 `src/world.js` 控制地形及光照，`src/forest.js`、`src/granite.js` 和 `src/clouds.js` 分别生成树林、岩块与体积云。`src/post.js` 处理近景运动模糊与光影，`src/game.js` 控制交互、镜头和回放。
- `src/city.js` 和 `src/facades.js` 生成城市和楼宇立面，`src/ports.js`、`src/port-kit.js`、`src/china.js` 和 `src/paris.js` 生成六座城市的地标与港湾，`src/viaduct.js` 生成高架与钢桥，`src/rain.js` 处理雨和路面倒影，`src/street.js`、`src/sidewalk.js` 和 `src/traffic.js` 负责主街、广场、行人和车流。
- `node work/playtest.mjs` 检查换装、键盘起跳、视角切换、鼠标环绕、低头看翼、分段练习、暂停、重飞和画质切换。`node work/ports.mjs` 检查三座新城的九种城市与装备组合，输出各段头盔视角截图。

## 60 秒实机集锦

[观看《翼落 VI》](https://shfzhangjian.github.io/AI_GTA/wingfall/video/gameplay.mp4) · 1080p · 60 fps · 3,600 帧

三趟游戏内物理试飞都开启航线辅助。深圳航段用脚本追加俯冲，重庆、香港按默认辅助飞行。回放使用连续变速，三段头盔视角合计 2,597 帧，约 43.28 秒。

| 时间 | 机位和内容 |
|---|---|
| 00:00 – 00:06.20 | 运输机、助跑、收膝转体与展翼 |
| 00:06.20 – 00:25.25 | 猎隼飞入重庆，8.55 秒起连续 16.70 秒从楼群穿到跨江桥 |
| 00:25.25 – 00:41.12 | 雨燕飞入深圳，27.65 秒起连续约 13.47 秒穿过连廊与车流 |
| 00:41.12 – 00:56.70 | 金雕飞入香港，43.60 秒起连续 13.10 秒掠过渡轮与维港灯影 |
| 00:56.70 – 01:00 | 回望城市、海岸开伞与片尾 |

镜头与变速在 `video/reel.mjs`，三次飞行数据分别在 `video/chongqing.json`、`video/shenzhen.json` 和 `video/hongkong.json`。运行 `npm run reel` 可从 Chrome 导出 3,600 帧到 `work/frames6`。安装 FFmpeg 后，在 PowerShell 执行 `./video/encode.ps1` 混音并输出 1440p 母版，无 NVENC 时用 `./video/encode.ps1 -Cpu`。直接玩游戏不需要录制工具。
