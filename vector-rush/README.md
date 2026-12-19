# 裂空竞速 · Vector Rush

[立即试玩](https://shfzhangjian.github.io/AI_GTA/vector-rush/) · [观看 12 秒实录](https://shfzhangjian.github.io/AI_GTA/vector-rush/previews/gameplay.mp4) · [下载 Windows 联机版](https://github.com/shfzhangjian/AI_GTA/releases/download/vector-rush-v1.0.0/VectorRush-Windows.zip) · [作品索引](../README.md)

在赤岩峡谷冲上垂直回环，穿过极光雪境的松林，或驶入星环矿区的小行星带。飞船会随拾取的装备改变外形。随时从座舱切换到俯视，比赛进度和技能状态都会保留。

[![矢量喷射启动后的赤焰](./previews/installed.jpg)](https://shfzhangjian.github.io/AI_GTA/vector-rush/)

## 开始游戏

**浏览器单人试玩**　点「单人竞速」即可出发。手机建议横屏，首次打开需加载飞船、赛道和材质。

**局域网多人**　下载 Windows 联机版并完整解压。在 Windows 电脑上双击「启动游戏.cmd」，浏览器打开 [游戏首页](http://localhost:8787/)。保留服务窗口，关闭窗口即可停服。打包版含 64 位 Windows Node.js 运行时，解压后可离线启动。开发目录使用本机 Node.js 24 和 npm。

## 比赛

- 右下角选赛道，右上角齿轮设置圈数、默认视角和画质。触屏设备默认使用流畅画质。
- 键盘 A / D 或方向键左右转向，W 或上键全速，S 或下键刹车，空格消耗能量加速。飞行器会自动推进。手机默认全速，支持同时按住方向键和加速或刹车。
- 按 C 或点相机切换 3D 追尾、3D 座舱、3D 高位、2D 俯视。2D 模式把回环展开。3D 需要 WebGL 2。Esc 或暂停按钮打开菜单，联机时比赛继续。
- 橙色箭头带来短时加速并补充能量。碰撞红色路障或护栏会减速。单圈纪录保存在当前设备的浏览器里。

![2D 俯视下的第一组附件](./previews/aerial.jpg)

## 飞船与附件

![机库中预览电磁脉冲附件](./previews/hangar.jpg)

点击首页左下角「机库」，或从联机的昵称输入页进入。拖动旋转模型，点不同机型和附件查看结构。确认选择会记住机型。附件需要开赛后在路上拾取。8 款飞船使用相同的基础操控参数，配件决定比赛中的能力变化。

第一组拾取点位于起跑线后 46 米。左侧橙色为矢量喷射，中间紫色为电磁脉冲，右侧蓝色为偏转护盾。每次拾取会恢复 15 点能量并替换原有部件。每名玩家都能独立拾取。按 E 或点击屏幕技能按钮主动释放，冷却 7 秒，重新装配可以立即释放。

| 附件 | 被动效果 | 主动技能 |
| --- | --- | --- |
| 矢量喷射 | 巡航速度上限增加 36 公里/小时 | 2 秒超速推进 |
| 偏转护盾 | 碰撞损失约减半 | 4 秒内免受路障、护栏减速和电磁干扰 |
| 电磁脉冲 | 能量每秒恢复 10 点 | 让前后 85 米内未开护盾的对手减速并受干扰 1.35 秒 |

## 局域网

同一局域网只需一台电脑启动服务。房主在主菜单选好赛道和圈数，点击「局域网联机」并创建房间。其他人用手机扫码或在浏览器打开房主显示的局域网地址，输入昵称并加入。房主点击「开始比赛」。每台设备有自己的画面和视角。最多 8 名真人，少于 6 人时自动补充 AI，掉线时由 AI 接管。所有真人完赛后约 5 秒回到房间。

仅在可信局域网使用。服务监听 TCP 8787。若连不上，核对手机和电脑是否在同一网络，避开开启客户端隔离的访客网络，检查 Windows 专用网络的防火墙提示。不要将端口映射到互联网。使用最新 Chrome、Edge 或 Safari。

## Blender 源文件

- models/Falcon07.blend 包含分件飞行器、材质、倒角、摄影机和灯光。
- models 下其余飞船依次为 Needle 蓝针、Bulldog 赤焰、Manta 金鳐、Halo 紫环、Specter 幽灵、Trident 海王、Atlas 擎天。Overdrive、Aegis、Volt 是独立的附件源文件。附件 GLB 导出右侧，游戏按左右对称方式装配。
- models/Gantry.blend 包含检查门。models/Circuits.blend 包含三个独立赛道集合，默认显示第一条。右侧大纲视图可切换可见性。
- public/Falcon07.glb、Gantry.glb 和 Circuit0.glb 至 Circuit2.glb 是游戏实际加载的网格。飞行器原点在机身内，Blender 坐标的 +Y 指向机头，+Z 朝上。赛道文件内以 SM_Asphalt 开头的对象为路面，边界宽度 22 米。
- 可使用 Blender 5.3 编辑源文件，选择指定网格导出为 GLB，保留材质名和坐标原点。修改源文件前建议另存副本。若改变路线，需同步调整 public/sim.mjs 的 course 函数和重新生成赛道，游戏的物理路径由该函数确定。
- models/build.py 会重新生成并覆盖同名源文件和模型。在工程根目录依次运行 node models/paths.mjs 和 blender -b --factory-startup --python-exit-code 1 -P models/build.py。游戏运行时不需要安装 Blender。

重新生成全部模型时，在 build.py 后依次通过 Blender 后台脚本运行 models/fleet.py、models/sprites.py、models/fleet-sprites.py 和 models/kits.py。后两组脚本会用 Cycles 渲染透明 PNG，供 2D 俯视模式使用。

## 网页发布与验证

在当前目录运行 `npm ci` 和 `npm run build`，生成 GitHub Pages 使用的 `index.html` 与 `public/rush.js`。保留相对路径，将整个目录放在 HTTP 服务器下。静态网站只提供单人竞速，房间由本地 `server.mjs` 提供。

`node pages-test.mjs` 在临时子路径下测试网页版，需安装 Chrome。加上 `--record` 会在 frames 目录中逐帧保存比赛画面，可用 FFmpeg 按 24 帧每秒编码。

```sh
ffmpeg -framerate 24 -i frames/%03d.jpg -c:v libx264 -crf 19 -pix_fmt yuv420p -movflags +faststart previews/gameplay.mp4
```


源码版使用 npm ci 安装开发依赖，npm start 启动，npm test 检查轨迹、回环、碰撞和完赛。另开终端运行 node browser-test.mjs，在本机 Chrome 中测试双客户端联机和触控。
