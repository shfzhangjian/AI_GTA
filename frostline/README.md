# 巅峰速降 · Frostline

[立即试玩](https://shfzhangjian.github.io/AI_GTA/frostline/) · [15 秒实机视频](https://shfzhangjian.github.io/AI_GTA/frostline/previews/Frostline.mp4) · [下载离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/frostline/index.html) · [查看源码](./source/) · [作品索引](../README.md)

从云顶雪峰出发，在落日下腾空转体，或回头看看雪崩追到了哪里。三条雪道都支持竞速、逃生和自由滑行，成绩按雪道和模式分别保存在当前浏览器。

[![点击进入巅峰速降主菜单](./previews/menu.jpg)](https://shfzhangjian.github.io/AI_GTA/frostline/)

## 选一场挑战

| 试玩入口 | 雪道 | 目标 |
| --- | --- | --- |
| [高山竞速](https://shfzhangjian.github.io/AI_GTA/frostline/?mode=race&course=summit) | 云顶雪峰 · 初级 · 1.6 km | 与三名电脑选手争夺第一。穿过蓝色双旗之间的空隙，可获得约 2.35 秒加速。 |
| [自由滑行](https://shfzhangjian.github.io/AI_GTA/frostline/?mode=freestyle&course=sunset) | 暮光松谷 · 中级 · 2.1 km | 冲上跳台，起跳上升时按左或右完成 360° 转体。连续落地最高可得 5 倍分，碰撞会打断连击。 |
| [雪崩逃生](https://shfzhangjian.github.io/AI_GTA/frostline/?mode=avalanche&course=storm) | 风暴山脊 · 高级 · 2.6 km | 赶在雪浪前冲线。右上后视窗显示实时距离，雪崩逼近到 19 米内时提示变红。 |

点击入口会预选对应模式与雪道。想先练习雪崩逃生，可以用主菜单右下角的箭头切回云顶雪峰，再按开始按钮。

[![高山竞速，向蓝色旗门加速](./previews/race.jpg)](https://shfzhangjian.github.io/AI_GTA/frostline/?mode=race&course=summit)

| [暮光松谷 · 腾空转体](https://shfzhangjian.github.io/AI_GTA/frostline/?mode=freestyle&course=sunset) | [雪崩逃生 · 回望雪浪](https://shfzhangjian.github.io/AI_GTA/frostline/?mode=avalanche&course=summit) |
| --- | --- |
| ![在跳台上空转体](./previews/freestyle.jpg) | ![按住 C 回望雪崩](./previews/avalanche.jpg) |

## 操作

倒计时结束后自动沿雪道下滑。尽量留在两条蓝线之间，边缘松雪会拖慢速度。遇到岩石可提前绕开或跳过，看到雪松要转弯避让。

| 动作 | 键盘 | 触屏 |
| --- | --- | --- |
| 转向 | ← → 或 A D | 左侧方向键 |
| 收身加速 | ↑ 或 W | 按住双上箭头 |
| 制动 | ↓ 或 S | 按住下箭头 |
| 跳跃 | 空格 | 点「跳」 |
| 回头看 | 按住 C | 雪崩模式按住右上后视窗 |
| 暂停与继续 | Esc 或 P | 右上角暂停按钮 |

[手机上可以同时转弯和加速](./previews/touch.jpg)。设置里可以切换跟随距离、镜头动效、音效与配乐。若画面卡顿，可关闭高清画质。离开游戏窗口会自动暂停。

## 离线游玩

把本目录的 [index.html](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/frostline/index.html) 保存到本地，用支持 WebGL 2 的浏览器打开。文件包含全部运行资源，无需安装 Blender、Node.js 或启动服务器。若浏览器直接显示代码，可使用「另存为」保存为 HTML。macOS 用户也可在完整项目内双击 `启动巅峰速降.command`。

## 源码与 Blender 工程

- [滑雪者模型](./source/art/skier/skier.blend)和[雪道模型](./source/art/alpine/alpine.blend)均由 Blender 5.2 制作，对应的生成脚本和 GLB 文件也已附上。可查看[姿势与对手配色](./source/art/skier/poses.png)及[场景模型](./source/art/alpine/alpine.png)。
- [滑行与计分](./source/src/simulation.js)采用固定步长计算。[角色骨架](./source/src/skier.js)控制转弯、收身和跳跃。[雪崩](./source/src/avalanche.js)使用分层雪雾与冰块粒子，音效和配乐由 [Web Audio](./source/src/audio.js) 实时合成。
- [封面与远山素材说明](./source/art/prompts.md)记录了生成方式。字体、Three.js 的授权文本位于 [licenses](./source/licenses/)，也嵌入了离线版。

在仓库根目录运行以下命令。开发与测试使用 Node.js 22，浏览器测试另需本机安装 Google Chrome。

```sh
cd frostline/source
npm ci
npm run dev
```

构建并验证离线版后，通过最后一条命令同步 Pages 入口。

```sh
npm run build
npm test
npm run test:browser
cp dist/index.html ../index.html
```

如需从脚本重新生成模型，在 `frostline/source` 下运行以下命令，然后重新构建。脚本会覆盖相应的 .blend 和 .glb 文件，请先另存手工修改过的模型。

```sh
blender -b --factory-startup --python art/skier/build.py
blender -b --factory-startup --python art/alpine/build_alpine.py
```
