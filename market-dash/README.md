# 超市大作战 · MARKET DASH

[网页试玩](https://shfzhangjian.github.io/AI_GTA/market-dash/) · [观看 45 秒联机实录](https://shfzhangjian.github.io/AI_GTA/market-dash/guide.html) · [下载局域网版](https://shfzhangjian.github.io/AI_GTA/market-dash/MarketDash-LAN.zip) · [下载 MP4](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/market-dash/media/market-dash-lan.mp4)

[![春节年货局，点击播放 45 秒联机实录](./media/cover.jpg)](https://shfzhangjian.github.io/AI_GTA/market-dash/guide.html)

清单上只有一颗苹果，收银台却扫了两次。你能在朋友的捣乱下抢到特卖、守住预算，带着正确的小票离开吗？

**1–4 人**。网页可以单人游玩或同机分屏。想用手机各玩各的视角，房主请下载 [局域网版 ZIP](./MarketDash-LAN.zip)，在电脑开房。

## 手机怎样进房

1. 房主在装有 Node.js 18 或更高版本的电脑上解压。Mac 运行 `启动联机.command`，Windows 运行 `启动联机.bat`。保持窗口开启，在电脑打开 [房主入口](http://127.0.0.1:5417/#host)。
2. 手机连上同一个 Wi-Fi，用相机扫**电脑大厅里本局的二维码**，在浏览器打开并填写昵称。也可以手动输入大厅显示的地址和六位房号。手机需要支持 WebGL 2。
3. 房主可布置 1–5 层超市、调货架和标价，选择春节、圣诞或日常主题，下达清单采购、限定单价与预算或自由配货任务。房主也可以仅观战。
4. 大家选好身份、人物、推车和导航方式，确认任务并点「我准备好了」。至少留一名采购员，理货员和收银员各限一位。房主点「开始营业」。
5. 采购员买齐后推车到一楼南侧的收银台。遇到排队可以换台。点小票上的错行纠正，再确认付款，才算完成采购。

![三名玩家在各自的手机端选择身份和人物](./media/roles.jpg)

## 谁在捣乱

| 身份 | 这一局能做什么 |
| --- | --- |
| 采购员 | 按清单挑商品，入车时锁价。留意特卖倒计时和推车容量，提防急转弯甩掉商品。 |
| 理货员 | 趁对手在别处采购，交换货架商品，或在对方拿货前临时改价。 |
| 收银员 | 选择机台，给正在排队的采购员加价或重复扫码。采购员可以核对购物车和小票。 |

| 理货员调价 | 采购员查错 |
| --- | --- |
| ![苹果改价](./media/restock.jpg) | ![小票上同一颗苹果被收了两次钱](./media/receipt.jpg) |

## 这段实录怎样拍的

房主和三个独立的触屏浏览器客户端连接同一局域网房间。录制程序解码房主页面的二维码，使用浏览器模拟手机屏幕和触控，按固定帧率操作实际游戏。画面里的手机外框、扫码提示和点击标记为剪辑标注。配乐、超市广播和扫码声取自游戏内的春节音频。视频为 1920 × 1080、30 帧每秒，附可开关的普通话广播字幕。

[录制与剪辑脚本](./source/capture/lan/) · [复现步骤](./source/capture/README.md) · [广播字幕](./media/broadcast.vtt)

## 源码和模型

在 `market-dash/source` 下使用 Node.js 22 运行开发版。

```sh
npm ci
npm test
npm start
```

运行 `npm run build` 可生成离线单文件和联机版。需要更新静态网页时运行 `node pages.mjs`，再将 `dist/site/` 中的三个文件复制到本项目目录。网页从同级的 `source/public/` 加载模型和音频。

[完整操作与测试说明](./source/README.md) · [房间服务](./source/src/host.js) · [Blender 场景、角色、商品、推车与节庆模型](./source/art/) · [运行时资源](./source/public/) · [依赖许可](./source/licenses/)
