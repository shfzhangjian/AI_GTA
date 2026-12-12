# 潮境 · Pelagos

[从海面出发](https://shfzhangjian.github.io/AI_GTA/pelagos/) · [从水下开始](https://shfzhangjian.github.io/AI_GTA/pelagos/?view=reef) · [观看实录](https://shfzhangjian.github.io/AI_GTA/pelagos/previews/dive.mp4) · [下载离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/pelagos/Pelagos.html) · [返回作品集](https://shfzhangjian.github.io/AI_GTA/)

拖动镜头看金色波光，潜入清澈的浅海，在鱼群上方看光斑掠过沙床。选择自动巡游可以跟随镜头从海面往返珊瑚礁，也能随时切换到漂浮或下潜，自行调整视角和深度。

建议使用开启图形加速、支持 WebGPU 的 Chrome 或 Edge。下载后可直接双击 `Pelagos.html` 离线体验，着色器、天空和海底材质都已内嵌。

## 从海面到珊瑚礁

[![夕阳下的海面与远岛，点击开始巡游](./previews/surface.jpg)](https://shfzhangjian.github.io/AI_GTA/pelagos/)

[![从鱼群旁开始体验](./previews/reef.jpg)](https://shfzhangjian.github.io/AI_GTA/pelagos/?view=reef)

[![仰望穿透海水的光束，点击播放实录](./previews/light.jpg)](https://shfzhangjian.github.io/AI_GTA/pelagos/previews/dive.mp4)

网页版实录长 42 秒，分辨率为 1280 × 720，30 帧/秒，含立体声环境音。设备不支持 WebGPU 时也可以直接观看。

## 看海与下潜

初始镜头在海上随浪漂浮，第 9 秒左右入水，下降到约 5.9 米。沿沙槽看过鱼群后，镜头慢慢仰起，在第 35 秒左右浮出水面。每 42 秒重复镜头路线，海浪和鱼群会持续运动。环境声默认关闭。

| 操作 | 功能 |
| --- | --- |
| 1 / 2 / 3 | 自动巡游 / 漂浮 / 下潜 |
| 鼠标或单指拖动、方向键 | 环顾四周 |
| 滚轮、双指上下滑动 | 退出自动巡游，手动调深度，向下为下潜，最深 6.25 米 |
| 双击画面、R | 视角回正 |
| 空格 | 暂停或继续，暂停时仍能环顾 |
| M / F | 环境声 / 全屏 |
| H | 隐藏或恢复界面，也可点画面恢复 |
| ? | 操作指南 |

右上角的调节按钮可以改变浪高、时间流速、曝光和渲染精度。自动模式按帧耗时调节分辨率。

## 项目结构

- `src/waves.js`、`shaders/fft.wgsl`、`shaders/surface.wgsl` 通过两组 256 × 256 逆 FFT 计算时变海面，按距离分配网格密度，用折射网格叠加生成焦散。
- `src/camera.js` 从长波频谱采样漂浮高度。进入水下时逐渐解除波面跟随，让镜头在礁石之间保持平稳。
- `src/reef.js` 和 `src/fish.js` 生成沙床、珊瑚、海草与三类鱼群。鱼群沿不同的路线游动，摆尾与转向由顶点着色器控制。
- `shaders/light.wgsl` 结合水面、海底深度和镜头近裁面的位置计算水线、菲涅耳反射、折射、全反射以及水下吸收与散射。为保证实时性能，水底折射使用屏幕空间近似，画面之外的折射细节以水体和沙床颜色补足。远岛由程序化地形预渲染。
- `src/audio.js` 使用 Web Audio 合成海浪、气泡和水下环境声。
- `index.html` 是开发入口。要修改源码，可在这个目录执行 `python -m http.server 8174 --bind 127.0.0.1`，访问 [本机开发页面](http://127.0.0.1:8174/)。首次重新打包前运行 `npm ci`，之后用 `npm run build` 更新独立文件。

## 素材

天空来自 Sergej Majboroda 与 Jarod Guest 的 [Wasteland Clouds (Pure Sky)](https://polyhaven.com/a/wasteland_clouds_puresky)。海床与礁石使用 Rob Tuytel 的 [Aerial Beach 01](https://polyhaven.com/a/aerial_beach_01)、[Rock 3](https://polyhaven.com/a/rock_3) 和 [Coral Mud 01](https://polyhaven.com/a/coral_mud_01) 纹理。上述素材均来自 [Poly Haven，CC0](https://polyhaven.com/license)。
