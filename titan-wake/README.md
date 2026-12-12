# 重霄 · TITAN WAKE

[立即试玩](https://shfzhangjian.github.io/AI_GTA/titan-wake/) · [观看 23 秒实机演示](https://shfzhangjian.github.io/AI_GTA/titan-wake/previews/gameplay.mp4) · [下载单文件离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/titan-wake/index.html) · [返回作品索引](../README.md)

[![在 TW–07 驾驶舱内面对机械兽「裂颚」，点击进入游戏](./previews/TitanWake.jpg)](https://shfzhangjian.github.io/AI_GTA/titan-wake/)

驾驶 42 米高的 TW–07 从澜港 06 区升空。越过高架列车，在摩天楼之间穿过三道校准环，到广场迎战六足机械兽「裂颚」。当核心熄灭，别急着离开座舱。

这是一个第一人称单人短篇。机体沿主干道自动前飞，进入广场后自动悬停。你控制高度、横移和推进，决定何时躲避、何时攻击。结尾有三秒剧情演出，巨型机甲没有独立战斗关卡。

| [穿过澜港上空的校准环](https://shfzhangjian.github.io/AI_GTA/titan-wake/) | [在广场迎战「裂颚」](https://shfzhangjian.github.io/AI_GTA/titan-wake/previews/gameplay.mp4) |
| --- | --- |
| ![飞行中的全景座舱与校准环](./previews/flight.jpg) | ![横移避开锁定，瞄准发光核心](./previews/battle.jpg) |

## 第一次出击

使用支持 WebGL 2 的浏览器打开[试玩页](https://shfzhangjian.github.io/AI_GTA/titan-wake/)。也可以下载约 3 MB 的 `index.html`，双击离线游玩。声音在启动引擎或观看演示后开启。

1. 选择「启动引擎」。升空后跟随金色方向提示，穿过青色圆环。每成功校准一次，脉冲伤害提高 14%，漏环仍可继续。
2. 进入广场后对准「裂颚」胸前的橙色核心。持续开火会过热，等温度降下来便可再次攻击。
3. 看见锁定警报就持续横移或升降，直到出现「已脱离锁定」。三次受击会耗尽装甲。

| 键鼠 | 操作 |
| --- | --- |
| Enter / V | 启动引擎 / 观看完整演示 |
| A、D / W、S | 左右横移 / 上升下降，也可使用方向键 |
| Shift | 加速推进 |
| 鼠标 / 按住左键 | 飞行时环视，迎战时瞄准 / 脉冲连发 |
| 按住空格 | 辅助锁定核心并连发 |
| P 或 Esc / R | 暂停与继续 / 暂停或结算后重新出击 |
| M / F | 切换声音 / 切换全屏 |

触屏设备请横屏游玩。左侧摇杆控制横移和升降，按住右侧按钮在飞行时加速，在迎战时自动瞄准并发射脉冲。

<details>
<summary>查看最后三秒的巨像登场画面</summary>

[![高楼之间的未知机体](./previews/arrival.jpg)](https://shfzhangjian.github.io/AI_GTA/titan-wake/previews/gameplay.mp4#t=20)

</details>

## 源码与复现

[飞行与战斗](./src/flight.js) · [输入和镜头](./src/game.js) · [全景座舱](./src/cockpit.js) · [城市与车流](./src/city.js) · [机甲动画](./src/giants.js) · [音效](./src/sound.js)

使用 Three.js、WebGL 2、Canvas 2D 和 Web Audio。模型由代码生成，云层贴图已包含在工程中。模拟以 120 Hz 固定步长运行，演示模式使用预设操控输入。视频在第 20 秒进入终幕，手动游玩时由击毁核心的时刻触发。

如要修改源码，在本目录使用 Node.js 22 运行以下命令。只玩游戏无需安装开发工具。

```sh
npm ci
npm run build
npx playwright install chromium
npm test
npm run test:live
```

构建会更新单文件 `index.html`。测试覆盖首次起飞、穿环、暂停、失败重试、通关、屏幕适配和演示计时。安装带 libx264 的 FFmpeg 后，执行 `npm run capture` 可录制 1080p 60 帧母版，生成截图和 30 帧的 [网页实录](./previews/gameplay.mp4)。如需重新烘焙天空，可在构建前执行 `node tests/sky.mjs 6144 11`。
