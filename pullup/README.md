# 引力少年 · 引体向上破零计划

[立即试玩](https://shfzhangjian.github.io/AI_GTA/pullup/) · [观看 44 秒介绍](https://shfzhangjian.github.io/AI_GTA/pullup/media/intro.mp4) · [下载安卓测试版](https://shfzhangjian.github.io/AI_GTA/pullup/PullUp.apk) · [返回作品索引](https://shfzhangjian.github.io/AI_GTA/)

还没拉起过第一个引体向上？从徒手动作开始，跟 3D 教练把双臂从 Y 形慢慢拉成 W 形。每关都可以先看示范，第一次打开不需要单杠、账号或摄像头。

[![手机首页、全身动作教学和双键节奏游戏](./media/preview.jpg)](https://shfzhangjian.github.io/AI_GTA/pullup/)

## 第一次试玩

- **看示范**　打开「关卡」，任选一关，拖动模型换角度，用「慢放」和「暂停」看清动作。全身 3D 需要 WebGL 2，设备不支持时会显示上半身简图。
- **玩一局**　打开「音游」，坐稳后选一首音乐。音符到达判定线时点左右键，电脑可以按 F / J 或方向键。每局 24 个音符，满分 2400。
- **跟练**　请熟悉青少年训练的教练或体育老师在场指导。在右上角试听中文口令，检查地面和器械，热身后再练。语音依赖设备的中文语音包。练习时无需操作手机，疼痛或头晕应立即停下并告诉大人。
- **看记录**　完成后和教练一起确认动作，选择通过、下次再练或停止练习。两次力量训练至少间隔一个完整日历日。恢复日可以预习或玩音游。

| 关卡 | 练习 | 观察重点 |
| --- | --- | --- |
| 01 | 肩胛唤醒 | 徒手练习，肩颈放松，身体不后仰 |
| 02 | 握杠适应 | 双脚踩实，握杠稳定 |
| 03 | 肩胛下沉 | 保持直臂，身体只升一点 |
| 04 | 辅助半程 | 脚帮忙，慢慢放回 |
| 05 | 辅助全程 | 不仰头，控制下降 |
| 06 | 首个引体 | 由教练确认准备好后再尝试一次 |

## 三种训练模式

在「AR 体感」或开练前选择。识别结果仅供参考，不自动通关或计入排名。漏计时不用补做。

| 模式 | 需要什么 | 能看到什么 |
| --- | --- | --- |
| 手动 | 手机或电脑 | 动作示范、计时、音乐和语音口令 |
| 相机 AR | 固定正面机位，双手至髋部均入镜 | 本机绘制关节点，按肘部屈伸、左右一致性、躯干偏移等估算参考分，配有音效 |
| 口袋 | 第 4–6 关，设备有加速度计 | 放进贴身拉链口袋，准备时静止 3 秒，估算起落节奏。每个动作时段最多计一次 |

相机与传感器模式依赖浏览器、设备和授权。建议使用 HTTPS 试玩链接或安卓安装包。光线、遮挡、衣物和额外动作会影响识别。相机不能判定真实受力或下巴是否过杠，口袋模式不能测量绝对高度或评判姿势。宣传片中的相机输入来自 Blender 动画，口袋输入、训练记录与榜单为演示数据。真人训练准确率未经验证。

## 局域网排行榜

**GitHub Pages 试玩版**把进度保存在当前浏览器。清除网站数据可能丢失记录。公开试玩不向服务器同步训练记录。

**局域网版**需要一台电脑运行 Python 3.10 或更新版本。在本项目目录执行以下命令。

```sh
python -m pip install -r requirements.txt
python phone.py
```

同一路由器下的手机打开终端显示的地址或扫描生成的 `phone.png`。Windows 也可在安装依赖后双击「手机扫码启动.cmd」。多网卡电脑可以在命令后加本机局域网 IPv4 地址。保持服务运行，按 Ctrl+C 停止。普通 HTTP 页面可能无法启用体感功能。

**安卓测试版**需要 Android 8 或更新版本及支持 WebAssembly 的 WebView。默认单机，若要同步，在「设置 → 局域网服务器」中输入电脑的内网 IPv4 地址。网页版和安装包使用各自的匿名身份，无法自动互相迁移。

在「成就」或「音游」打开好友排行榜，选择加入或退出。音游榜按单局最高分排序，闯关榜按顺序通过的关数排序，同分并列。公开的仅有代号、最高分和通关数。

局域网版使用 SQLite，数据位于 `data/training.sqlite3`。同步内容包含时间、关卡、完成情况、音游次数和最高分等。摄像头画面、加速度原始数据和体感分数留在设备上。局域网同步使用明文 HTTP，仅供可信网络内熟人使用，请勿暴露到公网。成绩由客户端提交，不适合正式竞赛。

## 源码和制作

- [网页源码](./src/) · [体感算法](./src/sense.js) · [局域网服务](./phone.py) · [安卓封装](./android/) · [宣传片字幕](./media/intro.srt)
- [Blender 5.3 工程](./model/PullUp.blend)保留了六段动作。起始帧为 1、211、421、631、841、1051，每段 180 帧。用 [coach.py](./model/coach.py) 重新生成姿势数据后，可用下方命令打包模型和网页。只改界面时运行最后一行即可。
- 仓库已含构建产物。直接打开 `index.html` 可离线使用手动模式和音游。相机模式还需要同目录的 `ar/` 文件夹和支持相机授权的运行环境。

```sh
npm install --no-save --package-lock=false three@0.180.0 esbuild@0.25.12
npx esbuild model/viewer.js --bundle --minify --outfile=src/viewer.js
python build.py
```

构建 Android 包时设置 `ANDROID_SDK_ROOT` 和 `PULLUP_JDK`，准备 Android SDK 35、Build Tools 35.0.1 和 JDK 17，执行 `python android/build.py`。自行构建将在本机生成新的签名密钥，不可直接覆盖其他密钥签名的安装包。

运行时包含 [Three.js](./src/THREE.txt)、[得意黑](./src/LICENSE.txt) 与 [MediaPipe Tasks Vision](./src/MediaPipe-LICENSE.txt)。姿态模型为 [Pose Landmarker Lite](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker)。训练安全设计参考 [Mayo Clinic](https://www.mayoclinic.org/healthy-lifestyle/tween-and-teen-health/in-depth/strength-training/art-20047758) 与 [美国儿科学会](https://www.healthychildren.org/English/healthy-living/sports/Pages/Strength-Training.aspx)。关卡和训练量为游戏设计，请由教练按实际情况调整。
