# 极光湾 · 冰雪大世界

[进入乐园](https://shfzhangjian.github.io/AI_GTA/frostlight/) · [35 秒单人实录](https://shfzhangjian.github.io/AI_GTA/frostlight/media/gameplay.mp4) · [下载离线与联机版](https://shfzhangjian.github.io/AI_GTA/frostlight/Frostlight.zip) · [完整游玩指南](./play/游玩指南.txt) · [返回游戏库](https://shfzhangjian.github.io/AI_GTA/)

[![从雪人和摩天轮之间出发，沿着冰面走向冰宫](./media/park.webp)](https://shfzhangjian.github.io/AI_GTA/frostlight/)

第一次来，可以沿着广场走到冰宫，也可以直接按 **M** 打开地图，选中项目后点「开始体验」。在园内找齐六片金雪花会点亮烟花秀。每完成一个项目，就能在本机收集一枚印章。

## 挑战八个项目

| 项目 | 玩法 |
| --- | --- |
| 超级冰滑梯 | 从 27 米高处出发，前倾加速，沿 521 米冰道俯冲。按 R 切到第一人称。 |
| 山林雪圈 | 预判雪圈的惯性，在 300 米起伏雪坡上穿过金色拱门。 |
| 双板滑雪 | 沿 372 米雪道左右刻滑，按 E 起跳，按 S 制动。漏过一个旗门加两秒。 |
| 极光冰场 | 按住 W 沿线前进，按 E 蹬冰。穿过 24 个光环，滑完两圈。 |
| 雪花摩天轮 | 乘坐一圈约 50 秒，按 A 或 D 环顾冰宫和广场。 |
| 森林转马 | 跟随驯鹿上下起伏，按住 E 挥手。 |
| 冰壶挑战 | 左右瞄准，前后改变旋向，按住 E 蓄力后松手，投出后再按住 E 扫冰。三壶累计计分。 |
| 雪球靶场 | 左右瞄准，按住 E 观察抛物线，松手瞄准移动雪人投掷，限时 45 秒。 |

| 双板腾空 | 冰场过弯 |
| --- | --- |
| ![双板滑雪](./media/ski.webp) | ![极光冰场](./media/skate.webp) |

## 单人和同屏

使用支持 WebGL 2 的桌面浏览器，推荐开启硬件加速。网页版可直接选择 1 至 4 人。多人按 M 后可给某一人选项目，或按「全员一起玩」同时出发。支持标准手柄，键盘同时按键受限时可以混用手柄。

| 玩家 | 前 / 左 / 后 / 右 | 动作 | 退出项目 | 视角 |
| --- | --- | --- | --- | --- |
| P1 | W A S D | E | Q | R |
| P2 | ↑ ← ↓ → | 回车 | 右 Shift | / |
| P3 | I J K L | O | U | P |
| P4 | T F G H | Y | V | B |

- **C** 轮换跟拍角度，**Z** 切换人脸特写。按 **1–4** 单独跟拍其中一人，**0** 恢复分屏。
- 游园时 P1 按空格跳跃，左 Shift 慢走。靠近游客按动作键打招呼，在项目入口按动作键进入。
- 滑雪和滑冰时轻碰会摇晃，重撞后会摔倒、滑行、撑地起身。四位选手有各自的动作节奏和表情。碰撞轮廓按关节与器材近似计算，拥挤或网络延迟时可能短暂穿插。

![四名选手的同屏体验](./media/four.webp)

## 局域网开房比赛

1. 将 2 至 4 台电脑连到同一局域网。房主在 Windows 安装 Node.js 20 或更新版本，解压 [Frostlight.zip](https://shfzhangjian.github.io/AI_GTA/frostlight/Frostlight.zip)，双击 `局域网启动.cmd`，保留服务窗口。
2. 在自动打开的页面填写昵称，点「创建房间」和「复制邀请」。若浏览器没有自动打开，在房主电脑上访问 [本机大厅](http://127.0.0.1:38727/?lan=1)。
3. 朋友在浏览器打开房主分享的链接，输入昵称加入。也可以在同一个大厅输入六位房间号。每台电脑使用 P1 按键。
4. 按 **L** 查看房间，选项目并邀请比赛。至少两人报名后由发起人开始，倒计时四秒一起出发。未报名的人可以继续游园。

GitHub Pages 提供静态试玩与下载。房间由房主电脑运行，建议在可信的家庭或校园局域网使用。只玩单机或同屏时，解压后双击 `冰雪大世界.html` 即可离线运行。

## 建模、源码与构建

- [冰宫](./art/palace.py) 和 [雪人、企鹅](./art/mascot.py) 用 Blender 脚本生成，游戏直接读取 [GLB 模型](./public/models/)。在 Blender 中运行脚本可重新生成工程。重新构建网页无需安装 Blender。
- [游园场景](./src/park.js)、[游乐设备](./src/machines.js)、[雪道](./src/tracks.js)、[运动和计分](./src/sports.js)、[冰壶](./src/curling.js) 由 Three.js 渲染和更新。
- [人物与姿势](./art/pose.md) 使用 33 点骨架、[表情](./src/faces.js)、[碰撞检测](./src/clearance.js) 和 [摔倒反应](./src/falls.js)。选用体感时，MediaPipe 在本机处理摄像头画面。普通游玩不需要摄像头。
- [房间服务](./server/rooms.cjs)、[浏览器大厅](./src/lan.js) 和 [远端角色](./src/remotes.js) 使用 WebSocket 同步。
- [单人实录脚本](./qa/record-solo.mjs) 在浏览器中发送操作按键，采集实际游戏画面和声音。[剪辑脚本](./qa/cut-solo.mjs) 按 [镜头清单](./qa/solo-shots.json) 选取 35 秒。重录时可根据实际过门时间调整切点。

进入 `frostlight/`，使用 Node.js 24 与 npm。

```sh
npm ci
npm run dev
```

开发入口是 `dev.html`。构建和测试可分别运行以下命令，浏览器检查需要桌面版 Chrome。

```sh
npm run build
npm run qa
npm run qa:motion
npm run qa:impacts
npm run qa:lan
```

[构建脚本](./build.mjs) 生成供 Pages 使用的 `index.html` 和 `web/game.js`，并在 `play/` 生成内嵌模型与音效的单文件版及联机服务。重新发布下载包时，将 `play/` 下的文件及其子目录一起压缩为 `Frostlight.zip`。

[Three.js 许可](./play/THREE-LICENSE.txt) · [ws 许可](./play/WS-LICENSE.txt) · [MediaPipe 许可](./public/pose/LICENSE) · [第三方声明](./public/pose/NOTICE)。游戏环境音、脚步、滑行与撞击等音效由 Sound 生成。
