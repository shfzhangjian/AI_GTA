# SLIPSTREAM · 逐风 FPV

原创四旋翼飞行游戏。机体在 Blender 中建模，浏览器以 Three.js / WebGL 2 实时渲染，联机用同一台 Node.js 服务提供游戏页面与 WebSocket 房间。

[在线试玩](https://shfzhangjian.github.io/AI_GTA/slipstream/) · [海岸自由练习](https://shfzhangjian.github.io/AI_GTA/slipstream/?scene=coast&mode=free) · [战区救援](https://shfzhangjian.github.io/AI_GTA/slipstream/?scene=zone&mode=rescue) · [联机包](https://shfzhangjian.github.io/AI_GTA/slipstream/slipstream-lan.zip) · [源码](source/) · [Blender 工程](source/art/SL-01.blend)

[![飞行大厅，点击在线试玩](previews/lobby.jpg)](https://shfzhangjian.github.io/AI_GTA/slipstream/)

## 网页试玩

打开上面的试玩链接，在大厅选择地图与模式，点「开始飞行」。第一次玩建议试试自由练习。按住 W 前进，松开后自动刹车，按 R 回到上个目标。支持 WebGL 2 的手机可用双摇杆。网页版可以直接玩完三个单人模式，改装和最佳时间保存在当前浏览器中。

[![海岸穿门，点击挑战风岬海岸](previews/coast.jpg)](https://shfzhangjian.github.io/AI_GTA/slipstream/?scene=coast&mode=race)

## 局域网联机

先在房主电脑[下载联机包](https://shfzhangjian.github.io/AI_GTA/slipstream/slipstream-lan.zip)并完整解压。只需房主安装 Node.js 22 或更高版本，其他飞手用浏览器加入。

- **Mac** 上安装 Node.js 22 或更高版本后，双击 `启动逐风.command`。本机默认地址是 [http://127.0.0.1:5188/](http://127.0.0.1:5188/)。需要局域网联机时，保持电脑唤醒、服务运行，并允许浏览器和 Node 访问本地网络。
- **手机** 与电脑接入同一个 Wi-Fi，在大厅点「手机扫码」。打开后可以直接自由飞行。页面支持横竖屏，推荐横屏，旧设备可在设置中选「流畅」。
- **好友同飞** 先在大厅选地图和模式，再点「多人联机」创建房间。好友扫描房间内的邀请二维码，或打开同一个服务器、输入六位房间码。2–6 人都加入后房主点「同步起飞」。房主可以让所有飞手一起回房间。联机菜单打开时仍在计时。
- **其他系统** 在工程根目录运行 `node server.mjs --production`。完整压缩包包含已构建的网页和运行所需的 ws。若从纯源码开始，先进入 [source](source/) 目录，再运行 `npm ci` 和 `npm run build`。请通过服务器打开游戏，直接双击 HTML 无法启动模型加载和联机。
- 双击 `停止逐风.command` 或在运行服务的终端按 Control+C 可停止服务。局域网受访客网络隔离时，请切换到互通的同一网段。电脑更换网络后，请重新生成二维码。

## 起飞

| 操作 | 键盘 | 手机双摇杆 | 标准手柄 |
| --- | --- | --- | --- |
| 前进与后退 | W / S 或上下键 | 右杆上下 | 右杆上下 |
| 左右转向 | A / D 或左右键 | 左杆左右 | 左杆左右 |
| 左右平移 | Q / E | 右杆左右 | 右杆左右 |
| 上升与下降 | 空格 / C | 左杆上下 | 左杆上下 |
| 短时加速 | 按住 Shift 并前进 | 按住加速并前进 | A 或右扳机 |
| 第三人称与第一人称 | F | 相机按钮 | Y |
| 复位到上个目标 | R | 环形箭头 | X |
| 暂停或菜单 | Esc / P | 暂停按钮 | 菜单键 |

默认使用自稳和定高。松开移动输入会自动刹车，风让机体有轻微漂移。加速条会自动恢复。电量耗尽会换电并复位。电脑上的手柄使用浏览器 Gamepad API，建议用 localhost 或 HTTPS，按一下手柄按键唤醒。首次播放声音需要点按页面。

## 三张地图

- **云脊峡谷** 有 12 道赛门，沿山溪穿过森林和高架桥。开始先按住 W，接近转弯时松开前进，用 A 或 D 对准下一道橙色赛门。
- **风岬海岸** 有 14 道赛门，经过灯塔、码头和海上风机。注意顺风漂移和水面高度。
- **灰烬战区** 是虚构的废城。选择战区救援后，依次进入 5 个绿色补给点，靠近圈心、降到约 6 米高度，速度降至 14 km/h 以下，悬停 1.25 秒。第 3 个点到第 4 个点之间需要绕开楼群，也可以先升高再下降。

自由练习不限时，可离开引导路线探索。竞速通过橙色目标门，浅蓝色提示下一道门。救援和竞速的航线辅助仅在朝目标前进时微调航向与高度，可以在设置中关闭。游戏采用简化的速度响应和自稳飞行模型，建筑与地标采用简化碰撞体，部分树冠、叶片、烟火和装饰石块仅作视觉表现。

![峡谷实机飞行](previews/ridge.jpg)
![废城救援](previews/rescue.jpg)

## 改装机库

拖动机身即可旋转观察。动力、桨叶、电池各有三种配置，另有六种涂装。改装会影响外观、极速、操控响应和续航。续航数值以正常持续前进为基准，频繁加速会缩短续航。飞手档案、改装、设置和个人纪录保存在当前浏览器，等级每累计三分钟飞行升一级。

![机库](previews/workshop.jpg)

## 运行范围

游戏素材均随包分发。本版本默认在电脑的 5188 端口启动 HTTP 服务，可供可信局域网内好友同玩。没有部署公网账号、匹配平台或反作弊服务。服务器负责房间、起飞时间和完赛顺序，各端计算自己的飞行轨迹、上报进度和涂装，其他玩家显示为轻量机体。房间存在于服务器内存，房主退出后自动转交，最后一人离开即清空。两台设备不在同一网络时，需要自行部署同一台可访问的 Node 服务并为 /ws 做 WebSocket 转发。

## 开发与验证

从本仓库根目录进入 `slipstream/source`。开发服务和生产服务默认都用 5188 端口，请分开运行。前者用 `npm run dev`，后者在 `npm run build` 后用 `npm start`。

```sh
npm ci
npm run build
npm test
node tests/menu-ui.mjs
node tests/pages.mjs
# 以下两项测试需另开终端运行 npm run dev
node tests/room-ui.mjs
node tests/gamepad-ui.mjs
```

- `npm test` 运行地形、飞行、改装和房间集成测试。UI 测试需要 Chrome 或 Playwright Chromium。菜单测试在 5191 端口启动临时生产服务。双端测试默认使用 5188，可通过 URL 变量覆盖。虚拟手柄全程测试使用开发服务读取飞行状态。
- 发布时将 `source/dist/` 内的静态文件复制到 `slipstream/`。运行 `sh package-lan.sh` 可重新打包联机版，复制生成的 ZIP 到 `slipstream/`。
- `tests/ios.html` 是开发模式下供 iOS 模拟器自动进入起飞画面的测试页。[iPhone 模拟器截图](previews/iphone.png)展示了 Safari 下的竖屏双摇杆。
- 源模型在 [art/SL-01.blend](source/art/SL-01.blend)，可直接打开编辑，F12 渲染。执行下方脚本会从参数重新生成并覆盖同名模型及 GLB，请先另存手动编辑的版本。

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b -t 4 -P art/drone.py
```

生成的机体通过 [src/drone.js](source/src/drone.js) 加载，飞行模型、地图和联机分别在 [src/flight.js](source/src/flight.js)、[src/world.js](source/src/world.js)、[server.mjs](source/server.mjs)。

## 美术及授权

大厅三个背景由内置 image_gen 生成，见[原始提示词和文件路径](source/art/landscapes.md)。飞行使用实时渲染的地形、建筑和水面。场景采用 Poly Haven 的 [Rocky Terrain 02](https://polyhaven.com/a/rocky_terrain_02)、[Aerial Rocks 02](https://polyhaven.com/a/aerial_rocks_02)、[Brown Mud Rocks 01](https://polyhaven.com/a/brown_mud_rocks_01) 和 [Kloppenheim 06 Pure Sky](https://polyhaven.com/a/kloppenheim_06_puresky) 素材，适用 [CC0](https://polyhaven.com/license)。第三方字体与组件许可保存在 [licenses](source/licenses/)。
