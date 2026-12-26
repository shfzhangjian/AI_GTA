# 齐眉棍动作参考 · 转身沉步下截

取材自 [Kettukaripayattu](https://commons.wikimedia.org/wiki/File:Kettukaripayattu.webm)，作者 adhithya kiran，2020 年 4 月 2 日。来源页注明 Gangadharan Gurukkal 与弟子 Raji 进行印度卡拉里帕亚特长棍对练，作品采用 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。参考右侧白衣表演者的持棍步法和下截节奏，未认定为中国武术套路。项目没有使用原音轨。

![上架开步](frame-57.jpg)
![沉身下截](frame-63.jpg)

## 读帧

原视频为 400 × 224，约 23.976 fps。两张静帧保留原始取景，Lanczos 放大两倍。视频帧编号从 0 开始。骨架保留第 45–73 帧，两端均包含。

| 原片时间 | 原帧 | 轨道相位 | 观察 |
| --- | --- | --- | --- |
| 1.884 秒 | 45 | 0% | 双手收在胸前，准备换步 |
| 2.384 秒 | 57 | 42.9% | 向左上方架起，开步扩大支撑 |
| 2.635 秒 | 63 | 64.3% | 棍端下探，作为游戏节奏参考点 |
| 3.052 秒 | 73 | 100% | 双腿保持低位，提回前手 |

## 数据和局限

[track.json](track.json) 每时点 16 个位置，单位为估算米，Y 向上，Z 朝向相机。动作朝向及第 63 帧的近似交会由画面判断，未测得器械接触。hand 采用可见的左前手，不代表表演者的惯用手。腕点只描述人体，棍轴、双手握把和碰撞仍需游戏约束。

[quality.json](quality.json) 中 29/29 时点通过全身有效性检查。各点分数取可见性和存在概率的较小值。左腕均值 0.701，侧背遮挡的右腕均值仅 0.207，不能精确推断后手。第 54、55、56、59 帧左右腿识别不稳定，膝、踝及脚尖用邻帧插值。第 58 帧起逐步稳定落脚，最强时按 87% 混入末段脚位中值。最后对所有点做三帧加权平滑。骨盆中心用于观察重心起伏，不等于精确人体质心。

## 复现

使用项目内 motion-lab 的依赖、Chrome、Playwright、FFmpeg、curl 和 Node.js，进入本目录运行 `node extract.cjs`。可通过 PLAYWRIGHT 指定已有的模块路径。首次运行从 Wikimedia Commons 读取 CC0 原片，保存无声画面，并取得 [MediaPipe Pose Landmarker Full float16 v1](https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task)。本地缓存位于 .local/，不随资料发布。

[extract.cjs](extract.cjs) 在离线 Chrome 内复用项目的 mocap.js，使用第 37–83 帧作前后缓冲。裁切起点 (166,26)，大小 128 × 166，四倍放大到 512 × 664，按顺序一帧对应一帧送入 24 Hz 读取器。检测和存在阈值分别调整为 0.25 和 0.36。输出仅取中间 29 帧并沿用原时间。相同机器二次提取对比，全部 464 个坐标点四位小数一致。解码器或平台差异可能使结果有小幅变化。
