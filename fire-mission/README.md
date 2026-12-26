# 火线支援 · FIRE MISSION

[在线试玩](https://shfzhangjian.github.io/AI_GTA/fire-mission/) · [长津湖 · 志愿军视角](https://shfzhangjian.github.io/AI_GTA/fire-mission/#chosin) · [观看 30 秒实录](https://shfzhangjian.github.io/AI_GTA/hub/previews/fire-mission.mp4) · [下载 Windows 离线版](https://shfzhangjian.github.io/AI_GTA/fire-mission/FireMission-Windows.zip) · [游戏库](https://shfzhangjian.github.io/AI_GTA/)

雪地里的担架队正在等你放烟。你是志愿军第九兵团的迫击炮班班长，接到前沿呼叫后，在地图上确认目标，切换弹种，掩护队友穿过公路。点击下图直接从长津湖开始。

[![长津湖关卡的志愿军迫击炮阵地](chosin.webp)](https://shfzhangjian.github.io/AI_GTA/fire-mission/#chosin)

## 选择战场

默认从巴赫穆特开始。点击左上角战役名称即可切换七个关卡，或选择限时挑战。长津湖关卡使用年代相符的迫击炮。现代关卡可从无人机上查看落点，切换迫击炮、榴弹炮和火箭炮，并在暴露后选择隐蔽或转移。

[![现代战场的炮班、来电与战术地图](start.webp)](https://shfzhangjian.github.io/AI_GTA/fire-mission/)

## 开始游戏

推荐使用电脑键鼠和已开启硬件加速的 Chrome 或 Edge，浏览器需要支持 WebGL 2。首次操作后启用声音。网页版需要通过 HTTP 或 HTTPS 访问。

Windows 离线版请完整解压，再双击 **火线支援.exe**。双击同目录下的 **长津湖·志愿军.cmd** 可直接进入长津湖。启动程序只监听本机随机端口，关闭游戏页面约两分钟后自动退出。离线版无需安装 Node 或 Blender。重新启动 EXE 后端口可能改变，已通关标记和音量可能重置。

## 第一场任务

收到第一条电台呼叫后，可以直接按空格观察一次完整的发射、飞行和毁伤过程。后续呼叫需先确认目标并选弹。摧毁装甲用高爆弹，掩护撤离用烟幕弹。剩余车辆可继续请求支援。所有任务完成即过关。阵地耐久降至零或弹药耗尽会失败。

| 操作 | 效果 |
| --- | --- |
| 点击左上角战役名 | 查看简报、切换战役或开启限时挑战 |
| 1、2、3 | 切换阵地、俯瞰、前沿镜头。现代无人机侦察画面可查看车辆状态 |
| 鼠标拖动、滚轮 | 旋转镜头、缩放 |
| M | 切换战术地图大小。点击地图或俯瞰地面可改落点 |
| 点击电台金色目标 | 确认或重新锁定呼叫位置 |
| 点击底部装备、弹种、发射模式 | 选择可用武器，切换高爆与烟幕、单发与多发覆盖 |
| 空格 | 确认目标、开火，或在镜头跟拍时暂停与继续 |
| R | 回看最近一次射击。可切换 0.5、1、2 倍速及自动、炮位、落点镜头 |
| 按住 V 或话筒 | 录制本地通话，松开结束。点耳机回听，最近一条在内存保留，最长 12 秒 |
| H、Esc | 操作指南、暂停游戏。跟拍时 Esc 跳过 |
| 右下角阵地控制 | 隐蔽可降低暴露并减轻损伤，解除后才能发射。转移需 5 秒。现代关卡可干扰无人机 |

首次录音需同意浏览器麦克风权限。录音不会上传，无联机电台或语音指令识别。呼叫由浏览器中文语音引擎播报，缺少中文语音时可以看电台文字。普通模式没有每条呼叫的时间限制。限时挑战中每条呼叫有 36 秒的操作时间，观察镜头与回放不占用此时间。

## 工程与验证

- [战役与史料](战役与史料.md) 介绍七个历史背景与创作取舍。[武器参考](art/REFERENCES.md) 包含实物照片链接。四个 Blender 5.3 工程在 `art` 目录。
- 使用 Node.js 22.12+ 或 Node 24。在 `fire-mission/` 执行 `npm ci`，然后用 `npm run dev` 开发，`npm test` 做游戏逻辑检查。源码入口是 `src/index.html`。
- 用 `npm run pages` 更新当前目录下的 `index.html` 和 `assets/`，线上资源位于 `public/`。用 `npm run build` 生成独立的 `dist/`，然后在有 .NET Framework 4.x 的 Windows 上用 PowerShell 7 执行 `& ./pack/build.ps1` 生成启动程序。
- 运行 `npm run dev -- --port 5127` 后，可在另一个终端执行 `node qa/run.mjs` 进行 Chrome 实机流程检查，包含模拟麦克风输入。运行 `node qa/levels.mjs` 验证长津湖入口与七场限时挑战。若要测试已启动的 EXE，可将 `GAME_URL` 环境变量设为浏览器显示的本机根地址。
- [第三方许可](public/NOTICE.txt) 包含 Three.js 和 Lucide 许可，环境材质来源见 [场景说明](landscape-notes.md)。

本作是历史题材游戏原型。各关卡共享部分地图和任务，炮位转移在同一场景中简化表现。爆炸、地表变形、车辆毁伤和建筑坍塌基于实时特效和预设规则。回放能复现弹着点和毁伤结果，烟尘、火星与碎片形态会有变化。
