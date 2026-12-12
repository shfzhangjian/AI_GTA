# 星野漫行 · Sidereal Drift

[在线试玩](https://shfzhangjian.github.io/AI_GTA/starfall/) · [从 19:15 看完整夜](https://shfzhangjian.github.io/AI_GTA/starfall/?start=19:15) · [20 秒预览](https://shfzhangjian.github.io/AI_GTA/starfall/previews/night.mp4) · [下载离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/starfall/index.html) · [全部作品](https://shfzhangjian.github.io/AI_GTA/)

北纬 36°，窗前的松枝随风轻晃。拖动时间轴，看看屋里哪一扇窗先暗下来，银河穿过哪一座雪峰，又是什么时候，河面重新映出晨光。

[![银河越过小屋与积雪的山脊，点击进入星野漫行](./previews/valley.jpg)](https://shfzhangjian.github.io/AI_GTA/starfall/)

## 第一次观星

打开时是 21:15，默认以 120× 播放。选择「视角预设」会暂停并跳到对应的时间和机位。选择「余晖」再按播放，4 分 55 秒就能看完从 19:15 到次日 05:05 的整夜。到达终点后自动循环。

| 19:15 · 暮光 | 00:00 · 深夜 | 05:05 · 黎明前 |
| --- | --- | --- |
| [![炊烟与雪峰上的余晖](./previews/dusk.jpg)](./previews/dusk.jpg) | [![最后一盏灯熄灭后的山谷](./previews/midnight.jpg)](./previews/midnight.jpg) | [![厨房窗和门上气窗重新亮起](./previews/dawn.jpg)](./previews/dawn.jpg) |

- **找流星**　把时间拖到 22:31 或 02:05，选 30× 再播放。第一颗从左上方划过，第二颗从画面上方往左下方移动。
- **观察地球自转**　在右下角关闭「视差」，固定相机。恒星和银带依然一起绕天极转动。开启视差，再比较近处树枝、小屋和远山的相对位置。
- **观察尘埃**　切到「银色裂谷」，调低尘埃浓度，再慢慢升高。注意银带中的暗纹及其泛红的边缘。也可分别调节银河强度、宽度、倾斜角度和泛光。
- **保存画面**　点相机图标导出不含控件的 PNG。点画面可隐藏或恢复界面。

| 按键 | 操作 |
| --- | --- |
| 空格 | 播放或暂停 |
| ← / → | 后退或前进 5 分钟 |
| H | 隐藏或恢复控件 |
| F | 切换全屏 |
| S | 保存 PNG |

推荐开启硬件加速的 Chrome 或 Edge，需支持 WebGL 2 和浮点颜色缓冲。离线版只需保存并打开 [index.html](./index.html)。网页运行时不会请求外部纹理、照片、星表或视频。上方截图和短片仅供预览。

## 实现与复测

[TypeScript 源码](./source/src/) · [银河着色器](./source/src/sky.frag.glsl) · [场景时钟](./source/src/frame.ts) · [浏览器测试](./source/tests/verify.mjs) · [本机验证记录](./verification.json)

天球按恒星日角速度绕高度 36° 的天极旋转。68,500 颗前景恒星和银道面共享一个旋转矩阵。银带由七层旋转噪声、微星、局部 Hα 发射区和反射星云叠加而成。尘埃用 Beer–Lambert 消光，衍射尖刺在视图空间绘制。星位与山谷由固定种子生成，适合演示视运动，不能据此查找指定日期的真实星位。

雪岭、云杉、石墙、板岩屋顶和窗棂由几何体生成。河面读取实时 HDR 天空立方体贴图。后处理采用 EffectComposer、UnrealBloomPass、Neutral 色调映射和最终抖动。默认泛光半径 0.86，阈值和强度均为 0.46。

使用 Node.js 22.20 和 npm，从仓库根目录进入源码目录。

```sh
cd starfall/source
npm ci
npm run dev
```

在同一目录中运行以下命令，构建并测试可独立打开的 HTML。测试使用本机安装的 Chrome 和硬件 WebGL2，截图与报告保存在 `captures/verification/`。

```sh
npm run build
npm run verify
```

发布前，在 `starfall/source/` 下运行 `npm run build -- --pages` 更新上一级的试玩入口。要重新生成四张截图及 20 秒、60 FPS 的 H.264 预览，安装 FFmpeg 后在同一目录执行 `node scripts/preview.mjs`。

渲染目标为 60 FPS。RTX 5090 在 1920 × 1080 下关闭测试浏览器垂直同步后，暮光、午夜和黎明前三段均约为 60 FPS。实测午夜大气背景最高线性通道值为 0.02919。实际显示帧率受显卡、浏览器及屏幕刷新率影响。
