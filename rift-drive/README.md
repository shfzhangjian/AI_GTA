# 裂空引擎 · RIFT DRIVE

[立即试玩](https://shfzhangjian.github.io/AI_GTA/rift-drive/) · [30 秒实机演示](https://shfzhangjian.github.io/AI_GTA/rift-drive/previews/gameplay.mp4) · [下载离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/rift-drive/index.html) · [返回作品索引](../README.md)

[![夕阳下的中央大道，超跑前方是巨像「烬灭者」](./previews/drive.jpg)](https://shfzhangjian.github.io/AI_GTA/rift-drive/)

开着超跑冲上中央大道。车轮向两侧翻开，机身抬升到路灯上方，迎面走来的是一台 61 米高的巨像。击破它的核心后，展开机翼，沿着金色航环飞出海港城。

这是一款单人第三人称 3D 变形动作游戏原型。三种形态共用一座城市，你可以随时改变路线，飞过楼顶再切回地面。

## 直接游玩

用支持 WebGL 2 的浏览器打开[试玩页](https://shfzhangjian.github.io/AI_GTA/rift-drive/)，或[下载单文件离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/rift-drive/index.html)后双击打开。游戏资源、模型、音乐合成器和渲染代码都在一个文件中，无需联网或启动服务器。首次按键或点击后开始播放声音。建议全屏横向游玩，画面卡顿时按 Esc 开启性能模式。

| [机甲迎战巨像](https://shfzhangjian.github.io/AI_GTA/rift-drive/) | [战机穿越航环](https://shfzhangjian.github.io/AI_GTA/rift-drive/previews/gameplay.mp4) |
| --- | --- |
| [![街口的机甲与巨像](./previews/titan.jpg)](https://shfzhangjian.github.io/AI_GTA/rift-drive/) | [![战机升空穿过金色航环](./previews/flight.jpg)](https://shfzhangjian.github.io/AI_GTA/rift-drive/previews/gameplay.mp4) |

## 第一次出击

1. 按住 W 沿中央大道前进。接近巨像后按 2 展开机甲。第一次直接冲到巨像近处也会触发变形。
2. 按住空格或鼠标左键连射，优先处理自动锁定的无人机。看到红圈时按 A 或 D 横移。敌人靠近后按 E 释放脉冲，建筑也会受到冲击。巨像核心降到半血附近会进入暴走形态。
3. 击破巨像后按 3 升空，穿越三座金色航环。松开方向键后战机会辅助对准下一环，手动操作可以改变轨迹。错过航环时按 R 重新对准。
4. 在结算页选择「自由探索」。切换形态后，导航会优先标记该形态尚未收集的核心。超跑驶近金色核心，机甲靠近蓝色核心后按 E，战机掠过紫色核心。集齐九枚可以无限推进。

| 按键 | 操作 |
| --- | --- |
| 1 / 2 / 3，或点击形态 | 超跑 / 机甲 / 战机 |
| F | 循环变形，可在变形中预选下一形态 |
| W / S | 加速和制动倒车，机甲前进后退，战机爬升俯冲 |
| A / D | 转向，机甲在巨像附近横移 |
| Shift | 消耗蓝色能量条推进，跑车可撞穿建筑 |
| 空格 / 左键 | 机甲和战机自动瞄准连射，跑车急刹 |
| E | 范围脉冲，冷却 5 秒 |
| 右键拖动 | 环绕观察，松开后自动回正 |
| R | 返回任务路线 |
| Esc / P | 暂停、操作说明、画质、震动与闪光设置 |
| M / V | 静音 / 全屏 |

触控版可点击形态、方向和动作键，在空白处拖动视角。错过航环时可点击航标回到航线。触控布局通过浏览器仿真检查，未在实体手机上测试。

## 设计和范围

- 三种形态共享车体、轮组、装甲和喷口等可动部件。关节按时间错开旋转、展开和锁定，镜头在约 1.55 秒内从路面高度拉到对应跟随距离。
- 海港城的陆地区域约 1.38 × 1.38 公里。约 18 米高的机甲和约 61 米高的巨像共用街道尺度。路灯、车道、树木和楼层提供比例参照。战机可以飞到近海，抵达飞行边界时自动返航。
- 341 栋可破坏建筑支持局部受损、楼体倾倒、外板飞散和瓦砾残留。破坏是程序动画，散落碎块不做独立碰撞。地图外圈的远山和远景城市为布景。
- 包含一场双阶段巨像战、空中穿环任务和通关后的九核收集。没有联网或跨次存档，重新开始或刷新页面会恢复整座城市。

## 源码与验证

开发环境使用 Node.js 22、Three.js 0.187.0、esbuild 和 Playwright。仓库已包含可直接游玩的 `index.html`。修改 `template.html` 或 `src/` 后，在 `rift-drive/` 目录下运行以下命令重新打包并验证。

```powershell
npm.cmd ci
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd test
node tests/handling.mjs
node tests/live.mjs
```

- [src/game.js](./src/game.js) 管理移动、任务进度、镜头和交战逻辑。[src/exploration.js](./src/exploration.js) 管理通关后的探索。
- [src/hero.js](./src/hero.js) 与 [src/enemies.js](./src/enemies.js) 生成机体和关节动画。[src/city.js](./src/city.js) 生成街区并处理楼体损伤。
- [src/world.js](./src/world.js) 与 [src/effects.js](./src/effects.js) 负责天空、水面、光照、粒子和后期。[src/audio.js](./src/audio.js) 实时合成音乐和声音。
- tests/play.mjs 检查主线成功、重试、重置与收集触发。收集测试直接定位到九个触发点，主线使用模拟键盘操作。tests/handling.mjs 检查高速变形、切换形态与画质。tests/live.mjs 检查实时操作、界面和触控布局。
- 如已安装 FFmpeg，可使用 `node tests/trailer.mjs` 以脚本操控真实游戏录制实机演示。录制采用固定时间步长，并以同一时间轴合成游戏内原声。

Three.js 的 MIT 许可文本随单文件游戏附带。
