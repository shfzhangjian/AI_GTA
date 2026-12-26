# 落日球场 · Sunset Hoops

[选择玩法](https://shfzhangjian.github.io/AI_GTA/sunset-hoops/) · [扣篮试玩](https://shfzhangjian.github.io/AI_GTA/sunset-hoops/?demo=dunk) · [4 秒扣篮实录](https://shfzhangjian.github.io/AI_GTA/sunset-hoops/previews/dunk.mp4) · [双人对战实录](https://shfzhangjian.github.io/AI_GTA/sunset-hoops/previews/gameplay.mp4) · [下载离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/sunset-hoops/index.html) · [返回作品索引](../README.md)

**快速上手**　打开[扣篮试玩](https://shfzhangjian.github.io/AI_GTA/sunset-hoops/?demo=dunk)直接站到篮下，按 **K** 或点手机右侧的「扣篮」按钮。首次出手开始计时，余下时间可以自由跑位、跳投和扣篮。要换成单挑，暂停并选择「返回选模式」。

[![落日球场五种玩法](./previews/menu.png)](https://shfzhangjian.github.io/AI_GTA/sunset-hoops/)

双击 index.html，用支持 WebGL 2 的 Chrome 或 Edge 打开。游戏、模型、场景和 Three.js 都内嵌在该文件中。可单独复制 HTML，离线游玩。[13 秒实机预览](./previews/gameplay.mp4)没有声音，游戏内有音效。

## 玩法

在主菜单点击玩法，或用 1 至 5 选模式，按回车开始。人机单挑可以选择新秀、职业、精英三档。Esc 或 P 暂停，M 切换音效。暂停后可以重开或返回菜单。

|模式|规则|
|---|---|
|人机单挑|你控制白衣 07 号，电脑控制蓝衣 23 号。先得 11 分获胜。|
|双人对战|在同一台电脑上共用键盘，双方同时移动、攻防。无网络联机。|
|五点三分|5 个点，每点 3 球。每点前两球各 1 分，最后一球 2 分。满分 20 分。|
|限时挑战|首次蓄力或扣篮开始计时，60 秒自由走位投篮。按住 Shift 加速。可从[篮下开局](https://shfzhangjian.github.io/AI_GTA/sunset-hoops/?demo=dunk)。|
|三命生存|投失扣一条命，命中后自动换点，绿区随命中次数逐步缩小。|

### 单挑操作

![白队持球，蓝队贴防](./previews/duel.png)

|动作|白队 P1|蓝队 P2|
|---|---|---|
|移动|WASD|方向键|
|蓄力投篮 / 防守盖帽|空格|回车|
|突破 / 防守抢断|J|斜杠 /|
|近筐单手扣篮|K|L|

**练习扣篮**　选择「限时挑战」，按住 Shift + W 冲向篮筐。进入篮筐 3 米范围后，K 键提示会亮起，点按 K 就能收球起跳，无需蓄力。手机用左侧摇杆跑到篮下，点亮起的「扣篮」按钮。

人机单挑和双人对战也能扣篮。持球时可先突破再扣篮，防守方能在进攻球员收球起跳时封盖。球从篮筐上方穿过才计 2 分。五点三分和三命生存保留定点投篮。

球员自动朝向篮筐。进攻时按住投篮键，白色指针到达绿色区域后松开。贴身干扰会降低容错。按方向和突破键可快速变向，蓄力时按突破键可以假投骗跳。防守时靠近持球侧，在球弹起前伸手抢断。盖帽需要挡住投篮路线，并在对手起跳出手时腾空。

每回合 12 秒。线外 3 分，线内 2 分。进球或超时后重新发球。投失后跑向落点，球落地时更靠近球的一方获得篮板和新进攻时间。抢断后可直接投篮。比赛结束时显示双方抢断、盖帽和篮板数。

手机可用左侧摇杆和右侧按钮玩人机与三种单人挑战。双人同屏需要实体键盘。部分键盘不支持特定的多键同时按下。

## 工程

- West07.blend 是 Blender 5.3 中的分件球员，15 个网格，8 种使用中的材质，总计 31,224 个三角形。通过 athlete.py 生成模型和浏览器用的 player.json。游戏中背号和场地由代码绘制。
- 人物动作在 motion.js 中实时计算。dunk.js 控制扣篮的助跑、起跳、出手和镜头。关节用双骨骼逆向运动学定位，配合抬脚、躯干前倾、肩髋旋转、屈膝、起跳、压腕、落地缓冲。分件随关节运动，快速变向时偶尔可见滑步或关节交叠。没有采用真人动捕。Blender 文件中没有烘焙动作。
- world.js 生成球场、篮架、灯光和环境。panorama.cjs 生成 sunset.jpg。game.js 负责输入、计时和单人模式。duel.js 管理对抗、电脑策略与球权。physics.js 负责飞行和篮圈碰撞。shell.html、menu.css 是界面源文件。两名球员共用同一个 Blender 模型，运行时分配不同球衣和动作。
- 复建时在项目目录运行 npm ci，然后运行 npm run build。重建球员时先运行 blender -b --factory-startup -P athlete.py，重建全景时先运行 node panorama.cjs。生成脚本会写入同名产物，手动编辑模型前请另存副本。
- 测试环境为 Windows、Node.js 24 和 Chrome。npm test 运行浏览器玩法检查，node touch.cjs 验证触控，npm run review 对离线成品截图。node capture.cjs 需要 ffmpeg 在 PATH 中，用游戏输入录制预览。运行 node capture.cjs dunk 可录制扣篮演示。
- 浏览器渲染库 Three.js 的 MIT 许可已写入 index.html。

## 模型检查

|部位|三角形数|尺寸，单位为米，按 Blender XYZ 排列|
|---|---:|---|
|jersey|2420|0.432 × 0.296 × 0.710|
|waist|356|0.410 × 0.302 × 0.184|
|head|18484|0.254 × 0.275 × 0.325|
|thighL / thighR|1140 / 1140|0.248 / 0.251 × 0.284 × 0.516|
|shinL / shinR|760 / 760|0.134 × 0.182 × 0.509|
|shoeL / shoeR|1372 / 1372|0.146 × 0.333 × 0.141|
|armL / armR|712 / 524|0.180 × 0.186 × 0.459|
|foreL / foreR|616 / 472|左 0.126 × 0.138 × 0.367，右 0.118 × 0.128 × 0.367|
|handL / handR|548 / 548|0.130 × 0.091 × 0.216|

已修正手指重合顶点、手臂与球裤的共面问题。按 0.02 毫米阈值检查通过，无悬空或闪烁面。模型用材质色导出，跳过 UV 检查。头部内部保留两对背靠背的隐藏面，不影响外轮廓或游戏镜头，避免破坏封闭网格。
