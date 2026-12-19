# WindSprint · 人体动捕来源

- [CMU Graphics Lab](https://mocap.cs.cmu.edu/) 提供人体运动数据。BVH 由 Bruce Hahne 转换，取自 [una-dinosauria/cmu-mocap](https://github.com/una-dinosauria/cmu-mocap/tree/master/data)。工程内保留原始输入和下表的剪辑范围。
- [YaojieShen / hhtools Parkour Mocap](https://huggingface.co/datasets/YaojieShen/hhtools_parkour_mocap) 提供跑酷光学动捕。使用 [rxr1/parkour-mocap-glb 的骨架文件](https://huggingface.co/datasets/rxr1/parkour-mocap-glb/tree/main/skeleton) 作为中间输入，版本 af5c4786eafd529968a680bf2199691b3a1e8871。保留[来源说明](Optical/LICENSES.md)和 [Apache 2.0 许可](Apache-2.0.txt)。WindSprint 对骨架数据进行了剪辑、坐标转换、比例适配、重定向和量化。未使用数据集角色模型。

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

## 源帧索引

帧号从零开始，含首尾帧。表中名称描述游戏中的用途。同一条采集记录可拆分成多个片段。原始 BVH 采样率 120 Hz，GLB 输入为 60 Hz。

| 游戏动作 | 导出名称 | 源文件 | 帧范围 |
| --- | --- | --- | --- |
| 站立 | Idle | [back-flip-146](Optical/back-flip-146.glb) | 12–134 |
| 行走 | Walk | [07_01](Source/07_01.bvh) | 25–157 |
| 奔跑 | Run | [127_08](Source/127_08.bvh) | 50–126 |
| 窄梁平衡 | Balance | [balance-beam-150](Optical/balance-beam-150.glb) | 206–263 |
| 助跑跳 | Jump | [127_25](Source/127_25.bvh) | 48–158 |
| 原地跳 | Hop | [01_01](Source/01_01.bvh) | 183–309 |
| 俯身穿越 | Duck | [127_29](Source/127_29.bvh) | 37–148 |
| 跨步越台 | StepOver | [box-vault-mid-017](Optical/box-vault-mid-017.glb) | 294–370 |
| 安全翻越 | Safety | [box-vault-high-025](Optical/box-vault-high-025.glb) | 395–497 |
| 双手撑越 | Kong | [box-vault-high-036](Optical/box-vault-high-036.glb) | 204–282 |
| 单手速越 | Speed | [box-vault-high-028](Optical/box-vault-high-028.glb) | 290–339 |
| 飞撑翻越 | Diving | [trapezoid-vault-high-061](Optical/trapezoid-vault-high-061.glb) | 406–474 |
| 宽台支撑翻越 | Wide | [box-vault-high-wide-115](Optical/box-vault-high-wide-115.glb) | 313–406 |
| 宽台飞越 | RunningWide | [box-vault-high-wide-119](Optical/box-vault-high-wide-119.glb) | 316–372 |
| 撑手登台 | Climb | [trapezoid-slope-073](Optical/trapezoid-slope-073.glb) | 329–426 |
| 越台接滚翻 | DiveRoll | [box-vault-high-041](Optical/box-vault-high-041.glb) | 348–450 |
| 前滚翻 | Roll | [box-vault-high-041](Optical/box-vault-high-041.glb) | 384–455 |
| 悬挂摆腿 | Hang | [01_06](Source/01_06.bvh) | 971–1155 |
| 后空翻 | BackFlip | [back-flip-146](Optical/back-flip-146.glb) | 213–322 |
| 前空翻 | FrontFlip | [front-flip-148](Optical/front-flip-148.glb) | 230–334 |
| 侧空翻 | SideFlip | [side-flip-144](Optical/side-flip-144.glb) | 264–356 |
| 踺子接后空翻 | RoundOff | [round-off-back-flip-149](Optical/round-off-back-flip-149.glb) | 246–389 |
