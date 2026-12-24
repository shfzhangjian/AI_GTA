# 钢铁前线 · 地球战役 VANGUARD 5.0

[进入地球战役](https://shfzhangjian.github.io/AI_GTA/vanguard/?mode=earth&map=7) · [六波守塔](https://shfzhangjian.github.io/AI_GTA/vanguard/?mode=defense) · [海上遭遇战](https://shfzhangjian.github.io/AI_GTA/vanguard/?map=7) · [两段实机视频](https://shfzhangjian.github.io/AI_GTA/vanguard/guide.html) · [下载局域网版](https://shfzhangjian.github.io/AI_GTA/vanguard/Vanguard-LAN.zip)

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

## 单机和双人联机

GitHub Pages 提供单机版。也可以解压[游戏包](https://shfzhangjian.github.io/AI_GTA/vanguard/Vanguard-LAN.zip)，直接打开 `index.html` 离线游玩。

1. 双方接入同一局域网。房主电脑安装 Node.js 18 或更高版本，解压游戏包后运行 macOS 的 `启动联机.command` 或 Windows 的 `启动联机.bat`，也可在解压目录执行 `node server.cjs`。
2. 房主打开 [本机游戏](http://localhost:8717/)，点「局域网」，选地图和种族并创建房间。对局期间保持服务运行。
3. 另一位玩家用电脑或手机扫码，或访问房主显示的局域网地址并输入六位房间号。双人守塔时，房主守蓝方基地，加入者指挥红方部队配合进攻。

## 从源码运行

在仓库根目录执行以下命令。生成的游戏包位于 `vanguard/source/dist/`。

```sh
cd vanguard/source
npm ci
npm run build
npm start
```

在源码目录执行 `npm test` 检查模拟和联机协议，安装 Google Chrome 后可执行 `npm run verify` 验证打包、桌面和触屏操作以及双人对局。

[源码与测试](./source/) · [素材来源](./source/TERRAIN-CREDITS.txt) · [返回游戏合集](../README.md)
