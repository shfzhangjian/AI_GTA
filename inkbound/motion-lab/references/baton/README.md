# 单手短棍实拍动作

两份骨骼数据均从 DVIDS 公开播放器逐帧取样。游戏中的短棍伸缩、轴向、接触和力度需要另行计算。人物、服装、录音和原片均未放进数据文件。

| 文件 | 真人素材和时间 | 动作相位 | 复核结果 |
|---|---|---|---|
| [track.json](track.json) | [Balikatan 18: Baton Drills](https://www.dvidshub.net/video/599446/balikatan-18-baton-drills) 30.880–31.922 秒，固定长度白色训练短棍 | 从第 0 帧的低位到第 8 帧抬手，第 13 帧回切经过身体中线，第 25 帧回到预备姿势 | 24 Hz，26 帧均通过全身筛选。右腕原始平均可见度 0.661，左右踝 0.753、0.574 |
| [draw.json](draw.json) | [Security forces train to protect and defend using non-lethal force](https://www.dvidshub.net/video/856919/security-forces-train-protect-and-defend-using-non-lethal-force) 29.650–30.942 秒，ASP 训练中的开棍动作 | 第 0 帧持握，第 6 帧抬手，第 12 帧向侧面换向，第 17 帧上提，第 23–31 帧收成预备式 | 24 Hz，32 帧中 28 帧通过全身筛选。第 2、3、6、7 帧插值。右腕平均可见度 0.951，左右踝 0.645、0.651 |

所有内部帧号从 0 开始。两段都是空挥，未发生击中目标的事件。主轨 hit = 13/25，开棍轨 hit = 12/31，仅供动画节奏与程序控制器对齐。开棍片段中的杆件部分被挡，无法逐帧量出实际伸长量。主轨使用固定长度短棍作为单手姿势替代。

## 提取和质量

用项目内 MediaPipe Pose Lite 的 CPU 视频模式离线解析，调用 motion-lab/src/mocap.js 的 loadDetector、measure 和 reconstruct。每帧为 16 个三维点，世界坐标为相对相机的米制估计，Y 向上，Z 向镜头。forward 是从实拍估计的水平朝向，hand = R。单目深度、位置、脚底高度和肘部弯曲方向都有误差，可见度不是位置准确率。脚部可能略有滑动，尤其开棍镜头中脚尖部分出画。不要将采样结果当作已锁足的成品动画。

- [quality.json](quality.json) 保留主轨 20 组右肘腕二维人工校准点。每项依次为裁剪序列帧号、肘 x/y、腕 x/y。裁剪序列从原片 28.38 秒起，选取第 60–85 帧。原始画幅 1024×576，从 x=410、y=0 取 430×576，亮度乘 1.65。前景遮挡和双臂重合导致检测器将前景动作误作演员手腕，故对 20 帧可见或部分可见的肘腕位置作人工估计，另外 6 帧线性插值。用固定 0.31 和 0.255 米作为上臂、前臂长度，结合肩点与二维投影估算手臂深度，保留人工点上的运动节奏。左侧肘腕在重叠的第 3–11 帧插值。修正后右腕单步最大变化 0.190 米。
- [draw-quality.json](draw-quality.json) 记录开棍片段帧号及可见度。原始画幅 3840×2160，从 x=1370、y=610 取 1470×1548，按一半分辨率取样，再选 x=100 起宽 550 的区域。持械手可见，手中道具端点并不总是清晰。
- 两份文件中每帧 16 个三维点均通过有限值检查。未做多机位真值对照或真人动作精度声明。

## 本地复核

在本目录运行。需要 Chrome、Playwright 和项目已有的 esbuild、本地 MediaPipe 依赖。输入为自行合法取得的这两个原始片源，按说明分辨率和完整起始时间匹配。脚本不发网络请求。中间画面在 work 中，仅供复核。重新打包会重写本目录两份轨道和质量记录，建议在副本中执行。

```sh
node extract.cjs /path/to/856919.mp4 /path/to/599446.mp4
node solve.cjs main 0 31 100 550 draw
node solve.cjs drill 0 121 0 430 drill
node pack.cjs
```

## 来源与限制

- 主轨由 Sgt. Natalie Guidone 经 III Marine Expeditionary Force 发布于 DVIDS，2018-05-10，VIRIN 180510-M-YL007-0001。署名按该页 Media Attribution 栏。
- 开棍轨由 Master Sgt. Arthur Wright 经 113th Wing D.C. Air National Guard 发布于 DVIDS，2022-09-10，VIRIN 220910-F-PL327-621。

两页均标注 PUBLIC DOMAIN，按美国公有领域资料记录。参考 [DVIDS 使用说明](https://www.dvidshub.net/about/copyright)。不得暗示官方背书。个人肖像、商标、徽章或第三方内容另有权利限制。本目录保留骨骼数据、复核记录与脚本，不含政府标识、肖像或声音。
