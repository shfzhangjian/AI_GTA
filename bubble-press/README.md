# 捏泡泡 · Bubble Press

[立即试玩](https://shfzhangjian.github.io/AI_GTA/bubble-press/) · [颜色找不同](https://shfzhangjian.github.io/AI_GTA/bubble-press/?challenge=color) · [形状找不同](https://shfzhangjian.github.io/AI_GTA/bubble-press/?challenge=shape) · [30 秒实机视频](https://shfzhangjian.github.io/AI_GTA/bubble-press/media/gameplay.mp4) · [下载离线版](https://shfzhangjian.github.io/AI_GTA/bubble-press/BubblePress.zip)

按住一颗泡泡，看着反光跟着手指陷下去。按到一半松手，薄膜会回弹。继续加压，听一声脆响，原地只剩一小片皱起的塑料。

[![捏泡泡游戏封面](../hub/art/bubble-press.webp)](https://shfzhangjian.github.io/AI_GTA/bubble-press/)

## 五种玩法

| 玩法 | 怎么玩 |
| --- | --- |
| 自由捏 | 轻点、长按、两指合捏或一口气划过整排。可以换颜色、选大小，随时换一张。 |
| 找形状 | 只捏下方指定的形状。捏齐后自动切换，也可以点目标提前换。找齐五种就过关。 |
| 找不同 | 选「形状」或「颜色」，每关只有一颗能捏破。选错会弹回，横划不能扫出答案。两种挑战各 10 关，最后统计一次就找对的关数。 |
| 记忆捏 | 记住金色泡泡的位置，等金色消失后再捏。五关从 3 颗增加到 7 颗，点错可再看一次。 |
| 限时捏 | 30 秒内追着金色泡泡捏，捏错扣 1 秒。整张捏完自动补纸，本机保留最高分。 |

**颜色挑战**中所有泡泡都用同一个圆形模具和相同的光照。随着泡泡越来越密，唯一一颗异色泡泡也越来越接近周围的颜色。左下角可切换晴空蓝、蜜桃粉、薄荷绿或香芋紫，关卡和目标位置不变。

## 操作和离线游玩

- 鼠标和普通触屏按住越久，压力越大。支持压感的触控笔可以直接控制压力。支持振动的浏览器会在捏爆时提供短促反馈。
- 键盘用 Tab 聚焦泡泡纸，方向键选位置，空格或回车捏破。右上角可以静音，在支持全屏的浏览器中还可以切换全屏。
- 解压离线版后双击 `index.html`。游戏、音效、字体和材质都在这个文件里，运行时无需安装依赖或联网。

## 源码与验证

使用 Node.js 20 或更高版本。构建只依赖 Node.js 内置模块，在当前目录运行 `node build.mjs` 即可生成独立页面。

| 位置 | 内容 |
| --- | --- |
| [src/game.js](src/game.js) | 鼠标、触摸和笔输入，压力、回弹、振动与粒子反馈 |
| [src/modes.js](src/modes.js) | 关卡、目标判定、倒计时和计分 |
| [src/render.js](src/render.js) | WebGL 2 薄膜变形和反光，Canvas 2D 兼容渲染 |
| [src/audio.js](src/audio.js) | 内嵌的爆裂声和薄膜声，按位置、力度和泡泡大小调整声音 |
| [qa/](qa/) | 浏览器交互测试、逐关色差采样及实机录制 |

运行浏览器测试时安装 Playwright 和 Chromium。

~~~sh
npm install
npx playwright install chromium
npm run build
npm test
npm run test:cpu
~~~

30 秒视频从自由连捏开始，再切换到颜色挑战。录制脚本从实际画面采样颜色，用浏览器鼠标事件完成十关，并按游戏时间同步录制 Web Audio 音效。手形指针标出操作位置。运行 `npm run record -- --proof` 可试跑。安装 FFmpeg 后运行 `npm run record`，视频会保存到 `qa/recording/gameplay.mp4`。

数字字体 Archivo Black 按 [SIL Open Font License 1.1](assets/OFL.txt) 分发。泡泡纸材质和封面由图像生成工具制作，薄膜与爆裂音效由 Sound 生成并切分。
