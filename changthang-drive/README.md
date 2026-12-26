# 羌塘无人区 · Changthang Drive

[在线试玩](https://shfzhangjian.github.io/AI_GTA/changthang-drive/) · [下载离线版](https://github.com/www222fff/changthang-drive/releases/latest)

![从经幡旁出发，沿湖驶向北岸垭口](src/preview.jpg)

从山坡的风马旗出发，沿右手边的湖岸行驶，穿过垭口的经幡。路面以外的砂石会降低抓地力；入弯前收油，回到车辙后再加速。路线约 2.4 公里，为虚构场景，海拔和距离仅用于游戏。

## 开始驾驶

直接在线玩，或下载 Release 附件中的 HTML 文件，双击用支持 WebGL 2 的浏览器打开。离线版无需联网、安装或启动服务器。源码中的 `src/index.html` 是构建模板，不是游戏入口。

| 操作 | 按键 |
| --- | --- |
| 加速 / 刹车、倒车 | W / S 或 ↑ / ↓ |
| 转向 | A / D 或 ← / → |
| 手刹 / 回到路面 | 空格 / R |
| 车内、车外切换 | C |
| 车外环视 / 调整距离 | 鼠标拖动 / 滚轮 |
| 显示或隐藏仪表 / 全屏 | H / F |
| 声音 / 暂停 | M / P 或 Esc |

## 修改与验收
使用 Node.js 22 或更高版本。在 [src](./src/) 目录运行 `npm ci`，再运行 `npm run build` 生成可独立分发的 HTML。`npm test` 需要本机 Chrome，检查驾驶方向和相机、暂停、复位及抵达终点，并在本地留存游戏画面。

路线以米为单位，`s = -z`，右侧为世界坐标 +X，湖面高度为 0。`route.js` 定义路程和中心线，`terrain.js` 中 `heightAt(x,z)` 是地面高度的统一入口。加长路线时，同时检查地貌覆盖、地标与终点位置、远景接缝及导航里程。车辆、驾驶与声音、相机、仪表分别在 `vehicle.js`、`drive.js`、`main.js` 与 `ui.js`。

## 素材来源
- [Everestpanoram.jpg](https://commons.wikimedia.org/wiki/File:Everestpanoram.jpg)，W. Mason Fuller，公有领域。
- [Kloppenheim 06](https://polyhaven.com/a/kloppenheim_06)，Greg Zaal / Poly Haven，CC0。
- 云层：[Kloofendal 48d Partly Cloudy](https://polyhaven.com/a/kloofendal_48d_partly_cloudy)，Poly Haven，CC0。
- 地表：[Dry Ground Rocks](https://polyhaven.com/a/dry_ground_rocks)、[Rocky Trail](https://polyhaven.com/a/rocky_trail)、[Gravelly Sand](https://polyhaven.com/a/gravelly_sand)、[Cliff Side](https://polyhaven.com/a/cliff_side)、[Brown Mud Rocks 01](https://polyhaven.com/a/brown_mud_rocks_01)，Poly Haven，CC0。

远景为照片经选取、拼接和调色后的游戏环境贴图，并非对某一具体地点的测绘还原。构建时直接使用烘焙后的贴图，不需要原始照片。

## 来源与发布

收录自 [www222fff/changthang-drive](https://github.com/www222fff/changthang-drive/tree/6059aba)，调整了湖面反射着色器的初始化。重新构建后，将生成的 HTML 复制为本目录的 `index.html` 即可更新试玩页。
