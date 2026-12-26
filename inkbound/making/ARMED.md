# 火柴人三兵拆招

[白板序幕](https://shfzhangjian.github.io/AI_GTA/inkbound/) · [练习侧翼接应](https://shfzhangjian.github.io/AI_GTA/inkbound/#cross) · [三兵合演](https://shfzhangjian.github.io/AI_GTA/inkbound/#troupe) · [逐帧看四段动作](https://shfzhangjian.github.io/AI_GTA/inkbound/motion-lab/takes/) · [45 秒实机](../media/gameplay.mp4)

## 先试一招

在主菜单按 G，或点「玩法指南」中的「侧翼拆招」。你在侧面，搭档在正面。等对方出棍，搭档精准格挡打出金色火花后，按 F 或轻点战场接应。用 1、2、3 换兵器，按 O 重新站位。红缨枪适合远一点的站位，甩棍最好提前靠近。联机时正面玩家需要亲自按 L 格挡。敌人变向、队友挡路、攻击落空都会让配合失败。

## 动作设计

- [齐眉棍](../motion-lab/references/staff/README.md)用真人踏步下截时的骨盆下沉、开步与转肩驱动横扫。保留较清楚的左手，副手沿杆身找可达的握点。
- [红缨枪](../motion-lab/references/spear/README.md)用另一段长杆前送的步幅、肩线与手腕轨迹做进身突刺。真人演练的是木杆，红缨、枪头和滑把在游戏中模拟。
- [甩棍](../motion-lab/references/baton/README.md)先采样 ASP 开棍的外摆换向，随后衔接训练短棍回切。两段为空挥。棍节伸缩、目标接触点、受力方向均由游戏计算。

四段共 110 帧骨架，每帧 16 个估计位置。开棍有 4 帧全身检测不足，用邻帧插值补齐。其他轨道也包含个别关节遮挡和校正。可在各目录查看时间、许可与可见度。每段的 `hit` 标出动作相位，游戏使用实时扫掠决定是否命中。站姿出招由真人轨迹驱动，格挡反击混入较小权重。空中动作、斗篷与首领处决仍用原有程序动画。

多人打法参考[《五郎八卦棍》的群战与棍斗分析](https://kungfukingdom.com/the-eight-diagram-pole-fighter-blu-ray-version/)、[《突袭 2》导演访谈](https://www.flicks.co.nz/features/interview-the-raid-2-berandal-director-gareth-evans/)和[动作与反应同框的剪辑分析](https://www.youtube.com/watch?v=Z1PCtIaM_GQ)。两人对一人时，挡招者承住正线，队友沿侧面跨步。镜头先容纳三人，再沿同一侧压低，命中后才触发短暂停顿。三对三时把长兵分到外侧，三次格反分开进行，中路挑空再交给两翼。片段和招式为本游戏编排，未使用电影音画。

## 复核

在 `inkbound` 目录运行以下命令。前五项使用 Node.js 即可，浏览器测试另需 Chrome 和 Playwright。游戏运行时不依赖动作识别模型。

```sh
node making/bake-armed.cjs
node build.mjs
node motion-lab/takes/build.cjs
node making/armed-check.cjs --full
node making/trio-handoff.cjs
node making/armed-browser.cjs
node making/troupe-check.cjs
```

这次检查覆盖三种兵器、正反两侧、普通招式、重招和反击，共 18 组。每组按 1/400 动作时长采样，核对武器轴到头、躯干和双腿的余量与相邻帧尖端位移。联机主机另测 30 组，包括无遮挡、未按键、过远、无法接应和有障碍。两种测试都没有涵盖所有站位。四个首领战在缠兵、破势、连击、处决和落地阶段共检查 4,324 个模拟帧，67,342 组杆身与身体配对。真实受击时允许最多 2 个场景单位的表面压入。红缨、布料边缘和网络抖动不在这组断言范围内。

## 实机录制

```sh
node making/armed-run.cjs 0123 722 1 --save
node making/armed-film.cjs
node making/forge-sound.cjs armed
```

录制另需支持 WebCodecs 的 Chrome、Playwright 和 Mediabunny。主机从输入包跑完四场首领战。剪辑在客户端通过原有消息处理器重播其中两场的选段。普通对练与合演直接运行游戏。操作由脚本控制，未在视频里叠加命中或修改角色血量。音轨沿用游戏原有配乐和当前录制的音效事件。未提交本地回放流与无损中间文件。

| 成片时间 | 内容 |
| --- | --- |
| 0–11.80 秒 | 白板苏醒和灵宠亮相 |
| 11.80–18.10 秒 | 齐眉棍、红缨枪、甩棍分别出招和格反 |
| 18.10–20.90 秒 | 正面接棍，侧翼出枪 |
| 20.90–27.97 秒 | 三路格反、四击空中接力、落地破坏 |
| 27.97–31.57 秒 | 斗篷缠兵、拳脚衔接与夺兵 |
| 31.57–45 秒 | 雪地破防、竹林合力处决 |

[剪辑帧号](armed-edit.json)从 0 起算，每秒 30 帧，区间不含结束帧。
