# 余烬之海 · EMBER TIDE

[单人试玩](https://shfzhangjian.github.io/AI_GTA/ember-tide/?mode=solo) · [双人同屏](https://shfzhangjian.github.io/AI_GTA/ember-tide/?mode=duo) · [游戏主页](https://shfzhangjian.github.io/AI_GTA/ember-tide/) · [下载离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/ember-tide/余烬之海-离线版.html) · [下载联机包](https://shfzhangjian.github.io/AI_GTA/ember-tide/ember-tide-lan.zip) · [作品索引](https://shfzhangjian.github.io/AI_GTA/)

失踪三年的姐姐突然发来讯息，警告你别让十二座灯塔同时亮起。从落日港出发，跟随烬和汐穿过荧光林、月影庭院和星轨天梯，找回澜，赶上明早六点的船。

[![余烬之海主界面，点击进入游戏](./previews/title.png)](https://shfzhangjian.github.io/AI_GTA/ember-tide/)

这是一款像素横版动作冒险游戏。12 个章节各有一名守关首领。你可以跃过迎面袭来的冲击波，也可以贴近敌人，一刀将弹幕反送回去。每关都有三枚记忆碎片，藏在高台、升降梯和随时会塌落的栈桥上。

## 开始游玩

- **网页版**　[单人试玩](https://shfzhangjian.github.io/AI_GTA/ember-tide/?mode=solo) 直接进入当前章节，首次从「落日港」开始。[双人同屏](https://shfzhangjian.github.io/AI_GTA/ember-tide/?mode=duo) 先显示两人的按键，选择「一起出发」即可开始。两种模式都能玩完十二章。可从[游戏主页](https://shfzhangjian.github.io/AI_GTA/ember-tide/)选择已解锁的章节或调整设置。
- **单人和同屏**　直接用浏览器打开「余烬之海-离线版.html」。可以单独复制这一个文件，也可以在完整目录中打开 index.html。进入「章节选择」选定起点后，再选模式。

## 局域网联机

两台设备一起玩的房间由房主的电脑提供。GitHub Pages 提供单人和同屏试玩。下载的单个 HTML 文件不包含房间服务。

**快速开始**　房主[下载联机包](https://shfzhangjian.github.io/AI_GTA/ember-tide/ember-tide-lan.zip)，解压并打开 EmberTide 文件夹。使用 Node.js 18 或更新版本在此处运行 `node server.cjs`。Mac 用户也可以双击「启动余烬之海.command」。队友只需浏览器。

<details>
<summary>从 GitHub 获取源码并启动</summary>

只取本项目时，可以在空目录执行以下命令。已下载完整仓库的玩家可直接进入 `ember-tide` 目录。

```sh
git clone --depth 1 --filter=blob:none --sparse https://github.com/shfzhangjian/AI_GTA.git
cd AI_GTA
git sparse-checkout set ember-tide
cd ember-tide
node server.cjs
```

</details>

- 房主在浏览器打开终端显示的本机地址。默认端口为 9186，启动脚本会尝试复用现有游戏服务，遇到端口冲突会尝试后续端口。
- 房主选择「联机合作」和「创建房间」。队友使用同一局域网，扫码后点击「加入房间」，也可打开房主画面中列出的地址，进入「联机合作」并手动输入四位房间号。由房主开始冒险、重试和推进章节。两端共享镜头、敌人、道具与暂停状态。
- 保留房主浏览器和终端窗口。按 Control + C 可停止服务。连接中断后需重新组队。若扫码无法访问，检查两台设备是否在同一网络，路由器是否隔离访客，Mac 是否允许 Node 接受局域网连接。建议只在信任的局域网使用。未提供公共匹配服务。

## 操作

[![向左跳跃时自动瞄准右侧的敌人，点击进入单人试玩](./previews/auto-aim.png)](https://shfzhangjian.github.io/AI_GTA/ember-tide/?mode=solo)

| 动作 | 1P 烬 | 本地 2P 汐 | 标准布局手柄 |
| --- | --- | --- | --- |
| 移动 | A / D | ← / → | 左摇杆 / 方向键 |
| 跳跃、空中再跳 | W / 空格 | ↑ | A |
| 下穿薄平台 | S | ↓ | 下 |
| 按住射击，默认自动瞄准 | J | 逗号 / 数字小键盘 1 | X / RT |
| 手动朝左、右射击 | I / O | [ / ] | 右摇杆 |
| 自动连射开关 | F | N | — |
| 挥刀反弹 | K | 句号 / 数字小键盘 2 | Y |
| 无敌冲刺 | L | 斜杠 / 数字小键盘 3 | B |
| 满能量爆发 | U | M / 数字小键盘 0 | RB |
| 暂停 | Esc / P | Esc / P | Start |

**自动瞄准**　按住 J，或按一次 F 开启连射。角色会瞄准画面内、射程中的近处敌人，背对敌人逃跑和空中跳跃时也能跟踪。目标周围的金色和蓝色方框分别代表 1P 和 2P。距离接近时优先保留当前目标。联机双方可以各自在主菜单的「游戏设置」中关闭自动瞄准，关闭后按住 J 可锁定朝向，F 连射则跟随移动方向。

**手动瞄准**　单人或联机时，按住 D 和 ← 就能向右跑、向左射击。方向键支持八个方向，按下即射击，也可在设置里切回移动和跳跃。同屏时方向键保留给 2P 移动，2P 还可以用数字小键盘 4、6、8、5 组合射击。按住鼠标左键、推动手柄右摇杆或拖动触屏射击键可以自由瞄准。手动瞄准优先，松开后只要仍在射击就会恢复自动瞄准。

**边跑边射时跳跃**　按住 D 和 J，按空格起跳。空中松开空格再按一次，或改按 W，都能二段跳。冲刺和跳跃可以同时按。若键盘无法同时识别三个按键，按一下 F 开启自动连射，松开 J 后只需控制方向和跳跃。再次按 F 关闭。本地双人时 2P 使用 N 切换，返回主菜单会关闭连射。

联机时双方都可以用 1P 键位。键盘可用上下键选菜单、回车确认、Esc 返回。手机推荐横屏。触屏按键控制本机玩家，双人同屏第二位需要键盘或第二只手柄。手柄支持取决于浏览器与设备，推荐本机地址或 HTTPS。

## 战斗和存档

- 近身挥刀伤害高，可以反弹普通弹幕。看清首领闪光、红线和地面预警，利用二段跳或冲刺躲开。能量满时释放爆发，可以清屏并伤害附近敌人。
- 每关有三枚金色记忆碎片。集齐会恢复全队生命与能量，过关后解锁一段额外回忆。绿十字可回复三格生命。双人模式倒下后，队友靠近约一秒即可救援。队友存活时，五秒后也会自动复起。
- 通过关中旗帜时自动回复。全队倒下可在起点、最近的旗帜或首领战重试。检查点仅在本次游玩中有效。通关会在当前浏览器保存解锁章节、最佳碎片数和时间。离线版、本机地址及不同设备的存档分别保存。
- 右上角齿轮可切换轻松、标准、挑战三种难度，也可关闭音乐、音效或震屏。第一章从「落日港」出发，第十二章「日心之门」完成后选择「尾声」查看结局。

## 实机画面

| 落日港 · 同屏配合 | 荧光林 · 移动平台 |
| --- | --- |
| [![同屏射击和跳跃](./previews/coop.png)](https://shfzhangjian.github.io/AI_GTA/ember-tide/?mode=duo) | ![荧光林跳跃](./previews/forest.png) |

<details>
<summary>查看全部章节和最终首领</summary>

![十二章选择界面](./previews/chapters.png)

![日心之门首领战](./previews/finale.png)

</details>

## 工程

原生 Canvas 2D、Web Audio 和 WebSocket。逻辑以每秒 60 步运行。房主维护世界状态，队友端在相邻的网络帧之间插值。

- `npm start` 启动服务。也可通过环境变量 PORT 设置端口。
- `npm test` 验证自动瞄准、手动切换方向、跳跃组合键、连续射击、命中停顿，并运行十二关单人和双人模拟通关、三种重试路径及队友救援测试。
- `npm run build` 重新生成独立离线文件。无需下载依赖。
- `npm run pack:lan` 使用 Python 3 标准库生成 `ember-tide-lan.zip`。运行联机服务只需 Node.js。
- sim.js 负责关卡、剧情与战斗。world.js 和 sprites.js 绘制分层环境和角色。view.js 绘制特效与界面。game.js 管理输入、菜单、存档与同步。audio.js 生成音乐和音效。server.cjs 和 net.js 负责双人房间。

主视觉由图像生成工具创作，像素角色、首领、场景、标题字和音频为本作编写。Fusion Pixel 字体的许可见 assets/pixel-license.txt。二维码使用 Kazuhiko Arase 的 QR Code Generator，许可见 vendor/qrcode-LICENSE.txt。WebSocket 使用 ws，许可见 vendor/ws/LICENSE。
