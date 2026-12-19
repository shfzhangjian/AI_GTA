# 方块狂飙 · BLOCK RUSH

**[🏁 立即试玩](https://shfzhangjian.github.io/AI_GTA/block-rush/)** · [好友联机](#好友联机) · [按键与手势](#操作) · [iOS 工程](./iOS/) · [全部作品](https://shfzhangjian.github.io/AI_GTA/)

在一场像素落块生存赛中，和最多 98 名 AI 抢最后一个席位。每次消行都会叫来不同的搭档。用赛车清掉一行，或攒齐四行，让战机、忍者和赛车一起出击。

[![方块狂飙游戏大厅，点击进入试玩](./docs/lobby.jpg)](https://shfzhangjian.github.io/AI_GTA/block-rush/)

## 99 人生存赛

[12 秒实机视频](https://shfzhangjian.github.io/AI_GTA/hub/previews/block-rush.mp4) · [工程下载](https://shfzhangjian.github.io/AI_GTA/block-rush/Block-Rush.zip) · [浏览源码](https://github.com/shfzhangjian/AI_GTA/tree/main/block-rush/public)

[![99 人场实机画面，点击播放 12 秒预览](./docs/match.jpg)](https://shfzhangjian.github.io/AI_GTA/hub/previews/block-rush.mp4)

先把方块铺平，留一条竖井等长条。金框标出当前攻击目标，红框标出正在瞄准你的对手。局势紧张时先消一行解围，空间充足再争取四行合击。单人试玩可直接在 GitHub Pages 打开，联机则需要下方的房间服务。

## 开始游戏

- **在线试玩**　打开上方链接，选择「单人挑战」，可选 2、9、25、99 人场和三档 AI 难度。想先看看消行动画，点大厅下方的「消除特效」。
- **离线游玩**　[下载单文件 index.html](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/block-rush/index.html)，用浏览器打开。图片、字体、音效和 AI 都在文件内。
- **iPhone / iPad**　可直接用浏览器试玩，或按 [iOS 说明](./iOS/README.md) 用 Xcode 安装原生外壳。横屏和[竖屏](./iOS/Preview/竖屏对局.png)都能玩。

## 好友联机

GitHub Pages 和离线 HTML 提供单人挑战。多人对战需要一台电脑运行房间服务，只有房主需要安装 Node.js 22 或更高版本。其他玩家可以直接使用浏览器加入。

1. 在电脑上取得完整的 `block-rush` 目录，进入该目录运行以下命令。也可以双击 `macOS.command` 或 `Windows.cmd`，首次运行会安装联机依赖。

   ```sh
   npm ci
   npm start
   ```

2. 保持终端开启。房主打开[本机大厅](http://localhost:8796/)，选「联机对战」→「创建房间」。
3. 其他玩家连入同一 Wi-Fi，用手机扫描房间二维码，或打开邀请链接。也可以访问终端显示的局域网地址，输入 6 位房间号。iOS 应用可直接粘贴邀请链接。
4. 到齐后由房主开始。每间房支持 2–8 位真人，双人场不补 AI，9、25、99 人场的空位由 AI 补齐。

对局中不能加入或暂停，断开连接按退出处理。房主离开后，下一位成员接任。真人全部出局后直接结算，房主可以重开。切换网络后请重新获取邀请地址。昵称、设置和战绩保存在各自的设备上。

## 操作

![横屏对局中左侧为直落和移动，右侧为旋转与软降](./iOS/Preview/横屏对局.png)

手机左手区上排是黄色「直落」，下排是「左移」「右移」。右手区上排是两个旋转键，下排是「软降」。

| 动作 | 电脑 | 手机 |
| --- | --- | --- |
| 左右移动 | ← → 或 A D | 按钮，或在棋盘横滑 |
| 右旋 / 左旋 | ↑ 或 X / Z | 点棋盘右旋，或点旋转按钮 |
| 软降 | ↓ 或 S | 按住软降，或慢慢向下拖 |
| 直落 | 空格 | 快速下划，或点直落 |
| 暂存 | C 或 Shift | 上划，或点暂存区 |
| 更换目标 | Tab 或点对手棋盘 | 点目标区或对手棋盘 |
| 暂停单人 / 联机退出确认 | Esc 或 P | 右上角按钮 |

每个方块可暂存一次。金框表示你的目标，红框表示正在瞄准你的对手。小屏会根据可用空间显示目标棋盘或多名对手。

## 消行与对抗

| 同时消除 | 触发动画 | 基础攻击 |
| --- | --- | --- |
| 1 行 | 极速飞驰 · 红色赛车 | 1 行 |
| 2 行 | 空中连射 · 蓝色战机 | 2 行 |
| 3 行 | 疾风飞踢 · 像素忍者 | 4 行 |
| 4 行 | 全员出击 · 星爆合击 | 6 行 |

攻击优先抵消待接收的障碍行。每连续两次消行增加 1 行攻击，最多增加 3 行。预警结束后，在未消行的落块时升起障碍。2 分钟后地面开始周期性上升，最后留下的玩家获胜。大厅下方「消除特效」可以单独预览动画。

## 公网与部署

默认在本机及可达局域网运行。跨网络游玩需要把联网版运行在所有参与者都能访问的主机上。服务监听 `0.0.0.0`，默认端口为 8796，可设置环境变量 `PORT`。Node 服务同时提供静态资源和 `/ws` WebSocket。若有反向代理，请保留原始 Host 并支持 WebSocket 升级。网页使用 HTTPS 时会自动建立 WSS 连接。房间仅保存在单个进程内，部署时保持单实例。仅上传静态文件无法运行房间服务。

可选容器启动命令

```sh
docker build -t block-rush .
docker run --rm -p 8796:8796 block-rush
```

## 技术实现与运行方式

单文件入口 `index.html` 内嵌游戏资源，可从任意子目录或本地文件打开。联机版复用 `public/engine.js` 的落块规则和 AI，由 Node.js 通过 WebSocket 同步房间状态。画面使用 Canvas 2D 绘制，音效通过 Web Audio 播放。

下载并解压工程包后，在包含 `package.json` 的目录运行以下命令（Node.js 22+）。

```sh
npm ci
npm start
```

打开 [本机大厅](http://localhost:8796/)。只想玩单人模式时，直接双击解压后的 `index.html` 即可。

## 修改与测试

- `public/engine.js` 在浏览器和服务端复用方块规则与 AI。多人房间由 `server.js` 计算并推送增量状态。
- `public/arena.js` 管理画面、触控和键盘。`public/effects.js` 管理像素精灵、粒子、音乐和音效。`public/app.js` 管理大厅、房间和结算。
- `npm test` 运行规则与 WebSocket 集成测试。
- `public/` 是网页源码。修改后请重建 `index.html` 并一起提交。GitHub Pages、离线版与 iOS 工程使用同一份文件。

```sh
npm ci --prefix qa
npm run build:offline
```

浏览器回归测试需要本机安装 Chrome。保持 `npm start` 在另一个终端运行，从 `block-rush` 目录执行以下命令。

```sh
mkdir -p work
node qa/check-offline.mjs
node qa/solo-ui.mjs
node qa/net-ui.mjs
node qa/pages-smoke.mjs https://shfzhangjian.github.io/AI_GTA/
```

## 素材与依赖

[美术记录](./ARTWORK.md)包含插画生成说明。像素字体使用 [Fusion Pixel](./public/assets/pixel-license.txt)，房间二维码使用 [qrcode-generator](./public/assets/qrcode-license.txt)，服务端使用 [ws](https://github.com/websockets/ws)。
