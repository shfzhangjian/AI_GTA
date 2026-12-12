# 落日飞驰 · SUNLINE

[立即试玩](https://shfzhangjian.github.io/AI_GTA/sunline/) · [39 秒实机演示](https://shfzhangjian.github.io/AI_GTA/sunline/previews/gameplay.mp4) · [下载单文件离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/sunline/index.html) · [返回作品索引](../README.md)

傍晚六点十七分，洛汐市。唱片店外停着一辆红色 K7，海边停机坪上有一架蓝白色的海鸥 H6。可以开车取件，也可以走向海边，直接开始飞行挑战。

**在电脑上打开[在线试玩页](https://shfzhangjian.github.io/AI_GTA/sunline/)，或[下载离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/sunline/index.html)后双击打开。** 建议使用开启硬件加速的 Chrome 或 Edge，支持 WebGL 2。单文件自带所有游戏资源，断网可玩。第一次按键或点击后开始播放声音。

[![海滨起点，点击开始试玩](./previews/start.jpg)](https://shfzhangjian.github.io/AI_GTA/sunline/)

## 落日急件

1. 按 **F** 上车，按住 **W** 沿海岸大道直行。穿过金色光圈自动取件。警车追来后，画面上方会出现后视镜。
2. 撞开橙白色路障。在下一个路口按 **D** 右转。靠近路口时会辅助减速，按住 Shift 可解除辅助。转正后松开 D，朝日落广场行驶。
3. 到广场后按住 **空格** 刹停，按 **F** 下车。瞄向带红色标记的拦截者，按住 **J** 或鼠标左键发射脉冲。近距离会自动辅助瞄准。
4. 回到车旁按 **F**，沿大道向东穿过终点。成功后可以自由漫游，按 G 重新挑战。在允许本地存储的浏览器中会记录最佳用时。

[![警车从后方追来，直升机飞过日落大道](./previews/town.jpg)](https://shfzhangjian.github.io/AI_GTA/sunline/)

| 撞开海岸路障 | 日落广场交火 |
| --- | --- |
| [![路障碎片飞散](./previews/smash.jpg)](https://shfzhangjian.github.io/AI_GTA/sunline/previews/gameplay.mp4) | [![下车迎战拦截者](./previews/combat.jpg)](https://shfzhangjian.github.io/AI_GTA/sunline/previews/gameplay.mp4) |

## 天际航线

从起点向左前方的海边走，小地图上的 H 代表停机坪。按 F 登机，按住空格升至约 30 米，按 W 沿海岸向北飞。按顺序穿过六个光圈，途中向东穿过楼群，最后到达北岸。左上角显示下一个光圈的高度，右下角显示当前高度。空中按 R 可以返回本机的初始停机坪。

![第一个飞行环](./previews/skyway.jpg)

## 操作

| 按键 | 作用 |
|---|---|
| WASD 或方向键 | 步行、驾驶，飞行时转向与前进后退 |
| F | 上下停放的车辆，登机或离机 |
| Shift | 奔跑或加速 |
| 空格 | 跳跃、刹车或升空 |
| C | 降低直升机高度。到开阔地面停稳后可按 F 离机 |
| 鼠标右键拖动、Q / E | 转动镜头 |
| 鼠标左键、J | 步行时发射脉冲 |
| B、V、H | 驾车回望、切换镜头距离、鸣笛 |
| M 或 Tab | 查看地图，左键设置路线，右键清除。白色小方块表示可驾驶的停放车辆 |
| G | 暂停或继续委托。完成后按 G 可重新开始 |
| R | 返回附近道路或初始停机坪。失败时重开 |
| P 或 Esc | 暂停与操作表 |
| T、N | 电台开关、全局静音 |
| L、X | 切换精细或流畅画质、全屏 |

## 规模与限制

这是原创的单人第三人称 3D 试玩版。可探索区域由 9 条横路和 9 条纵路组成，包含 64 个街区。提供一条短途委托、六环飞行挑战、自由漫游、车流、行人、三级追缉和原创合成配乐《Glass Horizon》。

人物使用真人比例的骨骼模型，路人和对手的细节较少。街头交火采用虚构的脉冲装置。撞击能破坏路障、路锥、木箱和短桩，碎片受惯性与重力影响。建筑与桥梁不可摧毁，店面没有可进入的室内，海湾大桥与外岛是远景。交通和驾驶采用简化物理，车辆偶尔会重叠。行驶中的背景车辆无法接管。游戏面向桌面键鼠，未适配手机触控。刷新页面会从起点开始。

## 工程和复现

仅试玩无需安装开发工具。修改源码时，在仓库的 `sunline/` 目录用 Node.js 22 和 npm 执行以下命令。

```sh
npm ci
npm run build
npm test
node tests/flight.mjs
node tests/keyboard.mjs
node tests/catalog.mjs
```

验证脚本需要本机 Chrome。索引测试在仓库内执行，会启动本地临时服务。游戏输入、追逐和任务在 [game.js](src/game.js)，街景在 [world.js](src/world.js) 和 [city.js](src/city.js)，飞行路线在 [skyway.js](src/skyway.js)。人物和车辆分别在 [people.js](src/people.js) 与 [fleet.js](src/fleet.js)。[资源说明](CREDITS.txt) 和 [人物素材说明](assets/people-credits.txt) 也内嵌在游戏文件中。

[39 秒实机预览](https://shfzhangjian.github.io/AI_GTA/sunline/previews/gameplay.mp4)采用游戏内脚本驱动按键与镜头，前段展示从取件到交付的完整委托，末段切换至海滨直升机的空中起点。仓库中的预览为 720p 网页版。需要重录时安装 FFmpeg，执行 `node tests/record.mjs`。录制按每秒 30 帧逐帧输出，不代表实际运行帧率。
