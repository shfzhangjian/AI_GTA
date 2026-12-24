# 钢铁前线 · 地球战役 VANGUARD 6.0

[网页多人联机](https://shfzhangjian.github.io/AI_GTA/vanguard/?mode=online) · [进入地球战役](https://shfzhangjian.github.io/AI_GTA/vanguard/?mode=earth&map=7) · [六波守塔](https://shfzhangjian.github.io/AI_GTA/vanguard/?mode=defense) · [海上遭遇战](https://shfzhangjian.github.io/AI_GTA/vanguard/?map=7) · [两段实机视频](https://shfzhangjian.github.io/AI_GTA/vanguard/guide.html) · [下载局域网版](https://shfzhangjian.github.io/AI_GTA/vanguard/Vanguard-LAN.zip)

在地球仪上选择战区，指挥海陆空部队，或接管一名士兵、一架战机、一艘军舰。支持键鼠和触屏，建议使用开启硬件加速、支持 WebGL 2 的浏览器。首次点击或按键后开启游戏声音。

[![在地球仪上选择战区](./media/earth.jpg)](https://shfzhangjian.github.io/AI_GTA/vanguard/?mode=earth&map=7)

## 从哪里开始

| 玩法 | 首次行动 |
| --- | --- |
| 地球战役 | 从八个战区任选一处进攻。夺取战区后，每个相邻己方战区为下一场战斗多提供 180 晶矿。进度保存在当前浏览器和站点。 |
| 遭遇战 | 先在苍松谷地练习采矿和生产，或去深蓝海峡接管舰队。八张预设地图和一张自定义战场均采用 21.6 × 16.2 公里的战场尺度。 |
| 守塔 | 开局有 40 秒布防。守住指挥中心并击退六波敌军，或提前摧毁敌方指挥中心。第三波和第六波有首领。 |

星盾联邦擅长经济扩张，熔铁机族耐久更高，灵能星裔机动更快。选好种族后，先看「后勤」里的运输车。晶矿运回指挥中心才能用于生产、升级科技或建设船坞。派侦察无人机标记目标，用反无人机阵地保护基地，派工程兵和医疗兵支援前线。

拖框选择部队，点地面移动或点敌人集火。选中可接管的单位按 **F** 切换第一视角，按住右键瞄准，左键开火。在有舰载机的地图按 **J** 登机、**L** 弹射。更多操作见[中文玩家手册](./source/README.md)。

[![舰队交锋，点击观看战役和守塔实录](./media/fleet.webp)](https://shfzhangjian.github.io/AI_GTA/vanguard/guide.html)

## 网页扫码联机

1. 房主用手机或电脑打开[多人联机](https://shfzhangjian.github.io/AI_GTA/vanguard/?mode=online)，选择「组队对抗」或「合作守塔」、地图和种族，点「创建房间」。
2. 好友可用系统相机打开房间二维码，也可以在联机页点「扫码加入」，使用摄像头或选择二维码截图。还可粘贴邀请链接或 16 位房间号。点「加入房间」后等待房主开战。
3. 组队对抗可选红蓝双方，每队最多两人。四人满员时房主可以与对方玩家互换。合作守塔的 2–4 人全在蓝方，共守六波。房主点「开始对战」。

**同队共享基地、资源、科技和部队。** 队内第一位指挥官决定种族。各人可以同时驾驶不同单位，队友下达的集体指令会跳过其他人正在驾驶的单位。

联机需要联网。游戏使用 [PeerJS Cloud](https://peerjs.com/client/faq) 协商 WebRTC 连接，房主浏览器负责模拟战局。请保持房主页面在前台，仅把邀请码发给队友。如果网络限制了连接，可让双方切换到同一 Wi-Fi，或使用下方独立局域网服务。短暂断线后保留原页面，游戏会尝试恢复座位。

## 独立局域网与离线游玩

解压[游戏包](https://shfzhangjian.github.io/AI_GTA/vanguard/Vanguard-LAN.zip)，直接打开 `index.html` 可离线单机游玩。

1. 多人局域网对战需接入同一网络。房主电脑安装 Node.js 18 或更高版本，解压后运行 macOS 的 `启动联机.command` 或 Windows 的 `启动联机.bat`，也可在解压目录执行 `node server.cjs`。
2. 房主打开[本机游戏](http://localhost:8717/)，点「联机」创建房间。其他人扫描房主的局域网二维码，或访问房主显示的地址并输入六位数字房间号。
3. 可选 2–4 人组队对抗或合作守塔。另有两人自动开战的「双人对战」和「守塔攻防」。对局期间保持终端运行。

## 从源码运行

在仓库根目录执行以下命令。生成的游戏包位于 `vanguard/source/dist/`。

```sh
cd vanguard/source
npm ci
npm run build
npm start
```

在源码目录执行 `npm test` 检查模拟和联机协议，安装 Google Chrome 后可执行 `npm run verify` 验证打包、桌面和触屏操作及局域网对局。另可执行 `npm run test:scanner` 检查模拟摄像头，`npm run test:web` 检查网页四人重连，`npm run test:web-ui -- --full` 实测四人扫码、换队和合作守塔。后两项需联网。

[源码与测试](./source/) · [素材来源](./source/TERRAIN-CREDITS.txt) · [返回游戏合集](../README.md)
