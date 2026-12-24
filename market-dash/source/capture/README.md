# 实机录制与剪辑

游戏运行画面由 Chrome 与 Playwright 采集。长版为 1350 帧，短版为 1050 帧。固定时间步为每秒 30 帧，每次录制都从实际游戏首页进入。单人片段通过键盘控制急转、掉落、拾取、购买与结账，分屏片段操作游戏中的角色、换位、价格和机台按钮。各局独立录制。

在项目根目录运行以下命令可重新录制 JPEG 图像序列并生成剪辑。原录制所用电脑安装了 Chrome、FFmpeg、Node.js 22 及 ffmpeg-skill。跨平台重跑时，请调整 sequence.py 和 render.sh 中的技能脚本路径。图形渲染、中文字体及速度与运行设备有关。

```sh
node capture/record.mjs solo
node capture/record.mjs staff
node capture/record.mjs intro
node capture/edit.mjs
node capture/edit.mjs --promo
node capture/mix.mjs
cd capture
python3 sequence.py --dir frames --pattern '%04d.jpg' --start-number 0 --fps 30 --quality 16 --preset fast -o picture.mp4
python3 sequence.py --dir promoFrames --pattern '%04d.jpg' --start-number 0 --fps 30 --quality 16 --preset fast -o promo.mp4
cd ..
zsh capture/render.sh
node capture/subtitle.mjs
```

请在新的工程副本中输出，保留成片。配乐、口播与现场音效均从 public/audio 加载。时间线按真实操作事件定位音效，中文片内标题在画面剪辑时添加，四条广播字幕以可选字幕轨封装。源码包不含逐帧缓存和未剪辑录像。

## 局域网联机版宣传片

`lan/` 是单独录制的新一局。电脑房主观战，三个独立的 Chrome 触屏浏览器模拟手机，分别操作采购员、理货员和收银员。脚本从房主页截图识别二维码，取得临时局域网地址并校验六位房间号。宣传片里的手机外框、取景框、扫线与点击提示是后期制作的，演示房间在录制结束时关闭。

录制主机沿用游戏的 Node.js 房间服务、WebSocket、计价、队列和结账判定。录制程序按帧驱动服务与渲染时钟，每帧推进 3 次 1/90 秒模拟，收到对应的服务器快照后才保存各端画面。购物、改价和验票都通过游戏界面操作。剪辑切换同一局的不同机位，加入局部放大和价格提示，开头先揭示异常收据。音轨使用游戏原有的春节配乐、广播、购物车和扫码声重新混音。

在源代码目录准备好 Chrome、Node.js 22、FFmpeg、Python 3 和 ffmpeg-skill。默认读取 `$HOME/.codex/skills/ffmpeg-skill`，可通过环境变量 `FFMPEG_SKILL_DIR` 修改。首次使用请执行 `npm ci`，保留足够的逐帧缓存空间，连接具有私网 IPv4 地址的网络。

```sh
npm run build
node capture/lan/record.mjs
node capture/lan/edit.mjs
node capture/lan/mix.mjs
zsh capture/lan/render.sh
node capture/lan/edit.mjs --hub
zsh capture/lan/encode.sh preview
node capture/lan/edit.mjs --stills
```

成片输出到 `dist/`。原始机位帧、工作视频和中间音频不随源码分发。重录时检查 `lan/work/events.json`，必要时根据实际拿货、付款和错行位置调整 `lan/edit.mjs` 与 `lan/mix.mjs` 中的时间点。片中二维码仅示范进房，游玩时请扫自己房主电脑上的二维码。
