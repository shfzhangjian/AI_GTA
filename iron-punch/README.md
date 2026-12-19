# 决战拳台 · IRON PUNCH

[在线试玩](https://shfzhangjian.github.io/AI_GTA/iron-punch/) · [12 秒实机视频](https://shfzhangjian.github.io/AI_GTA/hub/previews/iron-punch.mp4) · [源代码](https://github.com/shfzhangjian/AI_GTA/tree/main/iron-punch/src) · [下载离线版](https://shfzhangjian.github.io/AI_GTA/iron-punch/IronPunch.zip) · [返回游戏大厅](https://shfzhangjian.github.io/AI_GTA/)

[![决战拳台主视觉](../hub/art/iron-punch.webp)](https://shfzhangjian.github.io/AI_GTA/iron-punch/)

## 玩法

面对拳手凯，在 60 秒内击倒他。左右交替出拳可以累计连击分。看到红色预警时先护脸，成功格挡后有短暂的反击机会。倒计时归零时比较双方剩余血量比例，相同则平局。

| 动作 | 体感 | 键盘 | 触屏 |
| --- | --- | --- | --- |
| 左拳、右拳 | 单手向前轻打并收回 | A、D 或左右方向键 | 点左拳或右拳 |
| 格挡 | 双拳靠拢护脸 | 按住空格 | 按住格挡 |
| 灵敏度 | 体感模式可选标准或高 | S | 点灵敏度按钮 |
| 暂停及继续 | 使用屏幕按钮 | P 或 Esc | 点暂停，再点继续 |

![第一人称对战](gameplay.jpg)

## 操作与试玩

解压离线包后，在电脑上用新版 Chrome 打开「决战拳台.html」。离线版内嵌模型和运行文件，浏览器需要支持 WebGL 2。在线版可直接用手机或电脑访问，只有选择体感模式才会请求摄像头权限。

在当前 Mac 上双击「手机试玩.command」可打开扫码页。手机与电脑连接同一 Wi-Fi，电脑保持脚本运行。局域网使用临时自签名证书，浏览器可能显示证书提示或禁用相机。若出现限制，可用电脑本机体验。对外部署需要把 dist 目录完整放在有受信任 HTTPS 证书的静态站点。使用 Control+C 停止本地服务。

- Mac 上可先点「体感开战 → 先试拳 · 不计时」。让头、肩、手肘和两只手都入镜。双拳举到脸旁，稳住约半秒，看到「抱架已校准」就可以出拳。试拳时不会受到攻击。
- 先试左手向前轻打、收回，再换右手。直拳和摆拳都按出拳侧计入「左拳」或「右拳」。双手靠拢护脸时会显示「格挡中」，可以从这个姿势直接出拳。按 S 或点灵敏度按钮切换标准与高灵敏度。高灵敏度更容易识别短拳，也可能把其他手部动作算作出拳。
- 体感开战时，把设备固定在胸口附近高度。正对镜头，确保光线充足、双肩和手腕入镜。给挥拳留出空间，不要碰到设备。双拳在脸旁保持一秒，倒计时结束后交替向前轻打并收回。红色提示出现时双手护脸，挡住后可以反击。
- 手动试玩可触屏，或用 A 和 D 出拳，按住空格格挡，P 暂停。
- 一局 60 秒，先耗尽血量的一方落败。时间到时比较双方剩余血量比例。
- 镜头画面在本机处理，不上传或录像。最高分、灵敏度及静音设置保存在浏览器。单摄像头判断依赖姿势、光照和帧率，不能精确测量力度。

## 拳手与动画

model/Kai.blend 在 Blender 5.2.1 制作。选中骨架进入姿态模式可编辑。按空格播放默认组合拳，动作编辑器可切换以下七段动画。普通左脚在前的正架，动作由程序计算后烘焙到姿态骨，未使用真人动捕。

- Guard 基础抱架与呼吸
- Jab 左手刺拳
- Cross 后手直拳
- Cover 高位防守
- Recoil 受击回弹
- Knockdown 倒地
- OneTwo 刺拳、直拳和回防

assets/Kai.glb 是游戏用的带蒙皮模型。model/Kai.mp4 为正面及两侧动作视频，7.2 秒，864 × 864，30 fps，无音轨和字幕。

## 技术与本地运行

Three.js 通过 WebGL 2 绘制拳台和第一人称拳套，加载 Blender 导出的带骨骼 GLB。MediaPipe Pose Landmarker Lite 在浏览器里跟踪肩、肘、腕，按肩宽归一化动作幅度。Web Audio 生成出拳、格挡和倒计时音效。对战逻辑在 [fight.js](src/fight.js)，姿势判定和画面变化检测分别在 [motion.js](src/motion.js) 与 [flow.js](src/flow.js)。

在仓库根目录运行以下命令，建议使用 Node.js 22。

```sh
cd iron-punch
npm ci
npm run build
npm test
npm start
```

终端会打印本机网址。首次使用「手机试玩.command」前需先安装依赖。运行 `npm run pack:offline` 可在装有 zip 命令的系统重新生成离线包。浏览器端测试 `node test/browser.js` 使用 Chrome 的模拟摄像头。

GitHub Pages 直接提供本目录的 `index.html`。部署时保留 `assets/` 子目录，体感模式从相对路径加载本地模型、JavaScript 和 WebAssembly。大厅从 `hub/art/`、`hub/thumbs/` 和 `hub/previews/` 加载同名背景、封面和 12 秒静音预览。预览为手动模式的浏览器实录，包含连拳、格挡、反击和击倒。

执行 model/run.sh 会从 model/build.py 和 model/animate.py 重新生成并覆盖 Kai.blend 与 Kai.glb。已有手工修改请另存。若仅在 Blender 内调整模型，导出带动作的 GLB 到 assets/Kai.glb 并重新运行 npm run build 即可。保留原拳套节点及动作名称。

可用 Blender 后台打开 model/Kai.blend 并执行 model/reel.py，生成 /tmp/kai-reel/ 下的测试帧。node test/pose.js 使用自带 MP4 测试半身和全身取景下不同帧率的识别。node test/camera.js 将该片段作为浏览器模拟摄像头，验证试拳和比赛计分。两项测试都不访问真实摄像头。

第三方组件和许可说明见 [licenses](licenses/README.md)。

## 体感识别回放测试

动作识别器会在双手举稳后分别记录左右手的位置，用最近几帧的中位数减少关节点抖动。出拳时结合手肘抬升、手腕相对肩膀和胸口的移动、深度变化判断。伸手后需收回才能再次用同一只手计数。退出摄像头或长时间丢失姿态后会清除校准数据。

如需复现真人回放测试，将下列参考文件按原名放入同一个本地文件夹，运行 `node test/pose.js /参考文件夹的绝对路径`。这些素材仅用于验证，游戏和压缩包均不包含第三方视频，运行游戏时也不会下载它们。

- [pose-corrector-lab 的正面动作片段](https://github.com/hmassareli/pose-corrector-lab/tree/main/experiments/sparring_capture_20261002) 中的 jab_left.mp4、straight_right.mp4、hook_left.mp4 和 hook_right.mp4。每段先保持首帧一秒，再以 15 和 30 帧每秒、原取景和上半身取景分别回放。每次须只计一拳，且左右正确。
- [BoxingPunchDetection 的连续出拳片段](https://github.com/AniketTiwari09/BoxingPunchDetection/blob/main/video.mp4) 中的 video.mp4。以两种取景和两种帧率回放，逐次核对从右拳开始的九次交替出拳。
- [ACM40960 的防守示范](https://github.com/ACM40960/Boxing/tree/main/app/static/video) 中的 orthodoxblock.gif 和 southpawblock.gif。分别读取每段示范中的四个画面，确认防守时没有多计出拳。

这些检查覆盖固定素材，包含同一动作在不同取景和帧率下的重复回放。实际表现受摄像头角度、遮挡、光线和推理帧率影响。游戏主要为正面机位设计，侧身角度过大时容易漏拳。
