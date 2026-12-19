# 旋风网球 · Smash Island

[立即试玩](https://shfzhangjian.github.io/AI_GTA/smash-island/) · [手机挥拍](https://shfzhangjian.github.io/AI_GTA/smash-island/#mobile) · [观看 13 秒实机剪辑](https://shfzhangjian.github.io/AI_GTA/smash-island/island-tour.mp4) · [下载单文件离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/smash-island/index.html) · [全部作品](https://shfzhangjian.github.io/AI_GTA/)

选一名球员，在三座岛屿挑战其余三名对手。点「快速开赛」按空格发球，长按自动回击。想拿满九颗星，就从「海岛巡回赛」的晴浪湾出发。

[![三岛航线地图与关卡目标](previews/map-final.jpg)](https://shfzhangjian.github.io/AI_GTA/smash-island/)

在线版可直接玩键盘、触屏和受设备支持的体感模式。单文件离线版包含普通对战与巡回赛，摄像头识别还需同目录的 `ar-pack.js`。若要让手机充当电脑球拍，请下载本项目完整目录，安装 Node.js，在目录中先运行 `npm ci`，再运行 `npm run phone` 或双击「手机联机.cmd」。

双击 **index.html**，用支持 WebGL 2 的 Edge 或 Chrome 打开。页面包含插画、3D 引擎和游戏逻辑，可以离线单独使用。战绩和球员偏好保存在当前浏览器本地。更换文件位置、浏览器或清除站点数据可能导致记录不可见。

## 体感网球

主页选「体感网球」，或在一场比赛的暂停菜单里切换。体感模式会开启辅助跑位，稍微放慢来球，保留原有拍面碰撞。看到「现在挥拍」后挥一次。轻挥放短，正常挥动平击，快速挥动重击，满能量时力度达到 88% 会触发专属必杀。手臂或手机回到静止状态后才能触发下一拍。暂停时可关闭体感并恢复普通操作。

### 电脑球场 + 手机球拍

1. 电脑和手机连同一个可信局域网。电脑双击「手机联机.cmd」，等待浏览器显示配对码。联机期间保持启动窗口和比赛页打开。多网卡时在码下选手机所在网段的地址。
2. 手机扫码，用系统浏览器打开手柄页。点「开启挥拍感应」，在浏览器中允许运动权限，握稳片刻再试挥。握紧手机，留出空间，小幅挥腕即可。传感器没有数据时，可在手柄触控区点按、左右滑动、上滑或按专用按键。
3. 电脑显示已连接后点「体感开赛」。挥一次发球，等待下一次来球。手柄页会显示比分、挥拍提示和必杀能量。断线后电脑会暂停。结束时关掉启动窗口即可停止服务。
4. 如果只想在手机上玩，在手柄页底部选「在手机上直接玩」。也可将 index.html 和 ar-pack.js 放在自己的可信 HTTPS 站点，手机直接访问。手机模式使用设备加速度和角速度估算力度，左右方向按握持方向估算，可调灵敏度。

默认联机使用临时自签 HTTPS 证书。一些手机会拦截连接或不开放传感器。可用环境变量 SMASH_TLS_CERT 和 SMASH_TLS_KEY 指向与所选局域网 IP 匹配、手机信任的 PEM 证书和私钥，再运行启动器。请勿关闭系统安全检查。受访客网络隔离、设备策略或防火墙限制时，扫码可能不可用。联机启动器需要 Node.js 和本项目依赖，直接双击 index.html 不会启动联机服务。浏览器存储按来源隔离，联机页和本地文件的存档独立，启动器使用临时端口。

### AR 姿势

保留和 index.html 同目录的 ar-pack.js，选「AR 姿势 → 打开摄像头」。让双肩、手肘和手腕入镜。看到骨架与虚拟球拍后点「体感开赛」。侧挥变线，向上挑过肩膀打高吊。画面镜像显示，左右手都能用。光线不足、人物太小或手腕被遮挡会影响识别。AR 是实景动作叠加和姿势控制，主球场仍是第三人称 3D 视角。

识别在本机 Web Worker 中进行，不录制或上传视频，也不申请麦克风。暂停期间摄像头继续在本机识别，以便恢复。关闭体感、退出到主页或离开网页会释放摄像头。扫码服务只交换配对状态、击球指令、提示、能量和比分。配对码只给自己的设备使用。

浏览器和模型参考 [MDN 运动权限](https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent/requestPermission_static)、[摄像头权限](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)、[MediaPipe Pose Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker/web_js)。本地包使用 @mediapipe/tasks-vision 和 [Pose Landmarker Lite](https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task)。node input-qa.cjs 使用浏览器模拟运动数据和测试视频流，可用 checks/pose.jpg 中的 [MediaPipe 测试图](https://storage.googleapis.com/mediapipe-assets/pose.jpg) 验证骨架识别。

## 第一局

点「快速开赛」。按空格发球，长按空格会自动挥拍。默认开启辅助跑位。对手出球后可以提前点按一次击球，指令会保留到本次接球。已准备挥拍或临近触球时，按住 A 或 D 可瞄准对面边角，不会打断自动追球。只开辅助、不挥拍，仍会漏球。按左上角头像能查看战绩。

| 操作 | 键盘 |
|---|---|
| 左右移动、变线 | A / D 或左右方向键 |
| 上网、后撤 | W / S 或上下方向键 |
| 发球、平击 | 空格或 J |
| 轻挡、放短 | U |
| 蓄力重击 | 按住 I，按角色需 0.33 至 0.47 秒蓄满 |
| 高吊 | K |
| 专属必杀 | 满能量按一次 L，锁定下一拍 |
| 冲刺 | Shift |
| 暂停、继续 | Esc |

触屏可用左右键、冲刺、必杀、高吊、轻挡、重击和击球，横屏视野更大。前后跑位需用键盘。比赛为单人对战电脑，采用街机抢分制。平击时迎球点按有速度奖励。第七拍开始进入风暴回合。

## 球场声音与看台

主页右上角的扬声器控制总音效。暂停菜单里还可以分别开关「喝彩语音」和「看台音效」。静音时观众仍会跟着比赛做动作。扫码球拍模式的比赛声音由电脑播放。

- 引拍末段会有挥拍声。发球、轻挡、抽击、重击和高吊各有独立触球声，只有命中球拍才会播放。球落地时随场地变化，踩中星标另有提示音。冲刺和急停也有不同声音。
- 看台上的观众会转头追球。精彩回球、救球、必杀和得分会触发鼓掌、举手、跳跃或挥动应援棒。喝彩有间隔，避免每一拍都重复播报。
- venue.mp4 是带声音的七拍实机演示。node venue-preview.cjs 使用固定输入与浏览器离线音频渲染生成视频。node sound-qa.cjs 检查触屏播放、静音和单独开关。
- stadium.js 负责 Web Audio 混音，crowd.js 负责观众实例动画，sounds.json 存放打包音频。普通构建只需 npm run build。重新制作声音素材时，在 Windows 上用 pwsh -File calls.ps1 调用本机中文合成语音，再执行 python foley.py 和 npm run build。生成脚本使用 NumPy、SoundFile 和 FFmpeg。

## 四名球员

在主页点「切换球员」可以对比体型、动作和能力。选择会自动保存。自由对战可以指定其他三人之一作为对手。巡回赛每站都会遇到一名不同的对手。

| 球员 | 体型和步法 | 打法与专属技能 |
|---|---|---|
| 阿焰 · 赤狐 | 沉肩转髋，重击蓄力最快 | 烈焰穿场压低弧线，落地加速。等对手偏向一边时打另一侧。 |
| 米露 · 雪兔 | 身材小巧，碎步快，冲刺恢复只需 1.26 秒 | 弦月回旋在空中绕向反侧，落地向边线拐。适合拉开对手。 |
| 竹丸 · 熊猫 | 宽站姿，低重心，加长拍 | 竹影短切以双手卸力，低弹放短。对手站在底线时效果最好。 |
| 星遥 · 长颈鹿 | 高个长臂，步幅大，高球拦截范围最大 | 星落天际高弧越顶，深落点、高反弹。对手上网时使用。 |

除巡回赛的霓虹港决赛外，每场从 35% 能量开始，发球、回球、完美击球及命中星标都可蓄能。满能量时按 L 或点「必杀」，可在发球时直接发动，或在接球前提前锁定。球拍触球才消耗能量。漏接后保留能量，下一分需重新按键。辅助跑位开启或使用触屏时，会主动上前接短球和竹丸的短切。按 W / S 可接管前后移动。

`node skills-preview.cjs` 用同一来球渲染四名球员的必杀预览帧。演示在固定来球时设为满能量，使用游戏内的挥拍和球路计算。

## 玩法

- 晴浪湾的星标加速回球并奖励额外能量。翠叶岛的星标会让球横向拐弯。霓虹港的星标可触发高速弹射。
- 海岛巡回赛从航线地图选关。点击未解锁的岛也能查看对手、事件和目标。
- 自由对战可选择球场、对手、难度以及抢三、五或七分。

## 海岛巡回赛

每站先拿到 5 分就能过关并获得一颗星。进入第二、三站前各选一次强化。开场对阵动画可以跳过。获胜后球员举拍庆祝，结算页逐颗展示本场获得的星星。

以下为选择阿焰时的对手。换球员后，三站会依次安排其余三名角色出战。

| 关卡 | 对手 | 场地事件 | 球技星 | 必杀星 |
| --- | --- | --- | --- | --- |
| 晴浪湾 | 米露 | 烈日充能，重击力度达到 83% 额外回复 25% 能量 | 打出两记这样的重击 | 发动一次专属必杀 |
| 翠叶岛 | 竹丸 | 山谷季风，每分风向反转，轻挡或高吊额外回复 20% 能量 | 轻挡或高吊共两次 | 看风向提示，朝逆风侧打出必杀 |
| 霓虹港 | 星遥 | 护盾让对手加速。我方满能量开场，每分回复 25% 能量 | 在同一回合打满 6 拍 | 用两次必杀击碎两层护盾 |

球技星和必杀星分别结算，输球也可以获得，每颗首次获得时奖励 25 XP。可以重挑战补星。当前浏览器按球员分别保存通关进度、强化和星星。通关后选择「新巡回赛」会重置该球员的关卡进度和强化，保留已获得的星星。

[海岛赛实机剪辑](https://shfzhangjian.github.io/AI_GTA/smash-island/island-tour.mp4) 展示首站选关、开场、第一分和制胜分、庆祝与结算。运行 `node tour-preview.cjs` 可使用预设输入重新生成。

![晴浪湾开场对阵](previews/tour-intro.jpg)

![霓虹港双层护盾与击球力度条](previews/tour-shield.jpg)

## 击球力度

- U 用短促的推挡把球放在网前，适合调动站在底线的对手。
- 空格或 J 保持常规抽击，长按仍可连续自动回击。
- 按住 I 直到触球，蓄力时移动会变慢。建议先跑到球的侧后方。冲刺、低位救球和极限伸拍都会削弱发力。发球时也可以直接按住 I。
- 左上方的力度条在比赛中常驻。按住 I 或触屏「重击」可实时查看蓄力百分比，白线标出 83% 门槛。击球后短暂显示实际击法和力度，独立的能量条用于 L 必杀。
- `node power-preview.cjs` 渲染三种力度的对比帧，依次展示正手、反手和发球。

## 球员动作

- 按下击球键发球，球员会用空手抛球，蹬地后在高点击球。按住方向键可以选边。
- 回球时先跑到球的侧后方。角色按来球位置预判正手、反手或高位截击，只有球接触拍面才能回击。长按击球可以自动引拍，关键时刻可用 Shift 抢球。
- 按 W 提前上网截击，面对高吊球按 S 回撤。冲刺有冷却时间，适合救边线球。

### 动画实现

profiles.js 定义身体比例、移动、蓄力和技能球路。showcase.js 的选人预览与比赛共用模型和挥拍逻辑。每名球员使用 25 根 Three.js 骨骼，stroke.js 根据击球意图、蓄力和站位计算力度，rig.js 负责骨骼、挥拍轨迹和双关节逆向运动学，steps.js 在模拟更新时安排双脚落点，uniform.js 加载 Blender 输出的顶点和蒙皮权重。球员局部坐标的 +Z 指向对手，-X 对应持拍手。球拍挂在右腕，strings 骨骼标记拍网中心。碰撞检测将球心转入该骨骼的局部空间，再检查网面距离和椭圆边界。肩、胯、腿和非持拍手跟随引拍、触球和随挥阶段移动。

`node motion-check.cjs` 用固定时间步和模拟输入渲染动作测试画面。

`node compare.cjs` 用 `checks/v1` 中保留的旧版代码渲染两版动作的对比帧。可用 `node continuity.cjs` 查看击球前后的拍头速度和支撑脚偏移。

## Blender 工程

SmashAthletes.blend 里包含四名球员和每人十三段可编辑的动作。打开工程后可在大纲视图显示骨架，选择对应角色，在动作编辑器中切换 Signature、Serve、Forehand、Backhand、WideSave、Sprint、SoftBlock、PowerForehand、PowerBackhand、PowerServe、Lob、Smash 和 Volley。跑步动作是原地采样。实际游戏用同一组骨骼和动作曲线实时适配球的位置和跑速。

有需要时可在工作目录中先运行 `node poses.mjs`，再用 Blender 5.3 后台运行 `athletes.py`。它会重新生成 athletes.json 和 SmashAthletes.blend。请将手工编辑的 Blender 工程另存，避免被重建覆盖。Blender 动作是游戏动作的可编辑副本，手工编辑不会自动回写网页。

~~~powershell
node poses.mjs
$blender = 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe'
& $blender -b --factory-startup --python-exit-code 1 -P athletes.py
& $blender -b SmashAthletes.blend --python-exit-code 1 -P check-blend.py
npm run build
~~~

## 重建

AR 包使用 [MediaPipe Tasks Vision](https://www.npmjs.com/package/@mediapipe/tasks-vision)，随附 [Apache 2.0 许可](./Apache-2.0.txt)。预览脚本需要本地 Chromium 与 FFmpeg。仓库仅附海岛赛剪辑，其余预览脚本按各节说明输出视频或帧序列。

安装 Node.js 后在此目录执行 `npm ci` 和 `npm run build`。菜单与比赛逻辑在 app.js，实时场景在 world.js，界面在 shell.html 和 style.css。主菜单插画为生成素材，Three.js 的许可随构建嵌入 HTML。

`node assist-test.cjs` 覆盖固定来球、提前点按、瞄准、体感、手动跑位和不挥拍的情况。设置环境变量 `LONG_ASSIST=1` 可额外统计三档难度的连续回合。

运行 `npm test` 可检查蒙皮权重、关节长度、触球与未命中，验证四人在三座球场的必杀发球和接发，再模拟不同难度与策略的比赛并检查巡回赛。inspect.cjs、qa.cjs 和 finish.cjs 是本机 Chromium 截图与流程检查脚本，依赖本机的 Playwright Chromium 1248。
