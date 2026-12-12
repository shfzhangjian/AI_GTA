# BEATSHIFT · 律动天台 3.0

[立即试玩](https://shfzhangjian.github.io/AI_GTA/beat-shift/) · [跑酷](https://shfzhangjian.github.io/AI_GTA/beat-shift/#run) · [滑板竞速](https://shfzhangjian.github.io/AI_GTA/beat-shift/#skate) · [街舞接力](https://shfzhangjian.github.io/AI_GTA/beat-shift/#street) · [下载离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/beat-shift/BeatShift.html)

[![四位角色在各自的舞台上跟拍对战](preview/party.png)](https://shfzhangjian.github.io/AI_GTA/beat-shift/)

第一次玩可以先选「节奏挑战」和「简单」，点播放键试听。音符进框时点下方同色舞步，或按 D、F、J、K。手机横屏适合两个人同时操作。想自己编舞，点「自由演奏」录制八拍。

[观看游戏演示](https://shfzhangjian.github.io/AI_GTA/beat-shift/preview/BeatShift-Modes.mp4) · [同屏与联机说明](#选角色一起上场) · [自选音乐](#跟着自己的音乐玩) · [部署房间服务](server/README.md)

双击 **BeatShift.html**，在支持 WebGL 2 和 Web Audio 的浏览器里玩。Mac 也可以双击 **开始游戏.command**。游戏本体包含模型、背景、字体和合成器，离线可用。首次点按钮或按键后开始发声。

iPhone 和 iPad 版请参阅 [iOS 安装与编排导出说明](ios/README.md)。工程位于 `ios/BeatShift.xcodeproj`。

## 选角色，一起上场

点首页难度下方的「角色」即可换人。角色共用同一套动作和判定规则，选择会保存在这台设备上。每位角色都能参加四种玩法，也能随八拍编排一起导出到 Blender。

| 角色 | 外观 | Blender 源文件 |
| --- | --- | --- |
| 橘焰 FLUX | 橙色短夹克、黑色面罩与包耳式耳机 | [Dancer.blend](blender/Dancer.blend) |
| 霓猫 NEKO | 薄荷色发光猫耳、白色运动装和电缆尾巴 | [Neko.blend](blender/Neko.blend) |
| 磁带 BASS | 复古电视、粉色音量表情、唱片项链和背部磁带 | [Bass.blend](blender/Bass.blend) |
| 疾风 AERO | 荧光黄绿赛车服、双翼头盔与 7 号装甲 | [Aero.blend](blender/Aero.blend) |

[选角界面](preview/crew.png) · [四人同台](preview/party.png) · [同屏滑板](preview/split.png) · [音乐校准](preview/music.png)

先选玩法、音乐和难度，再点「多人对战」。

- **同屏双人**　两人分别点左右头像选角。左侧用 D、F、J、K，右侧用 ←、↑、↓、→。触屏可同时操作两组按键，赛道模式还能在各自半屏滑动。节奏挑战和街舞接力共用拍格，各自计分。跑酷比总分，滑板比冲线时间。
- **联网 2–4 人**　在 Mac 双击「启动联机.command」。其他设备用同一 Wi-Fi 打开终端里的地址，iOS 应用可以在「联机房间」点「搜索」。选好角色后，由一人创建房间，其他人用六位房间号加入。全员点「准备」后房主开始。房主可在结算后重赛。联机比赛的计时一直继续，切到后台会离开比赛。
- **异地联机**　需要可访问的 WSS 服务。项目附带服务端，详见 [联机部署和数据说明](server/README.md)。没有预设公用服务器。

## 跟着自己的音乐玩

1. 点「选音乐」→「本地音乐」，选择 4 秒至 10 分钟、最大 32 MB 的单声道或立体声文件。MP3、WAV、M4A 等格式取决于设备解码支持。点「网络音乐」可粘贴能直接下载音频的 HTTPS 链接。网页版还需要音频网站允许跨域读取。歌单、分享页和加密流媒体无法直接使用。
2. 游戏在设备上估算速度和首拍。点「听节拍」检查提示音是否和鼓点重合。可以连续点「点按测速」或修改 BPM，在波形上选第一拍，再用 ±50 ms 微调。稳定节拍的曲子效果较好，速度范围为 70–180 BPM，暂不跟踪中途变速。
3. 点「使用这首歌」。游戏从首拍取最多 128 拍，较短的曲子按完整小节循环。节奏挑战会根据音频中的重音生成谱面。其他玩法跟随这首歌的速度和首拍，滑板竞速持续播放到冲线。返回首页可随时切回三首内置曲。自由演奏和八拍导出使用内置曲。
4. 联机用自选音乐时，每位玩家都要加载**同一份音频文件**。房间核对文件指纹，统一使用房主的节拍，传递曲名和节奏数据。音频、文件路径和下载链接不会发到房间服务器。重新打开游戏时需要重新选择音乐。

## 选一种玩法

在主菜单点模式名称或按数字键 **1–4**，用左右方向键选歌，再选难度。空格开始或暂停，Esc 暂停，M 静音。所有模式均支持点击屏幕下方的动作按钮。

| 模式 | D | F | J | K | 目标 |
| --- | --- | --- | --- | --- | --- |
| 1 节奏挑战 | 踢步 | 挥臂 | 跃起 | 旋转 | 音符进框时按键，争取满分 |
| 2 天台跑酷 | 左移 | 翻越 | 滑铲 | 右移 | 在 512 米内收集蓝色音晶，连续过障得高分 |
| 3 滑板竞速 | 左移 | 翻板 | 踩拍加速 | 右移 | 与两名电脑选手比拼，率先滑完 480 米 |
| 4 街舞接力 | 弹震 | 电流 | 扫腿 | 头旋 | 看四拍示范，按相同节奏跟跳四拍 |

**天台跑酷**　遇到橙色矮栏或屋顶缺口，提前约半拍至一拍按 F。紫色横梁前按 J 滑过。红色路障需要换道避开。碰撞会中断连击。

**滑板竞速**　左右灯条在中央汇合时按一次 J。持续跟着鼓点按，才能保持高速。驶过金色箭头和成功翻板都能补充动力。红色路障要绕开，撞上会减速。结算时显示名次和用时。

这两个赛道模式也可以用方向键或在赛道上滑动。向左、上、下、右分别对应 D、F、J、K。

**街舞接力**　每首歌共 16 轮。前四拍听音乐、看示范，出现「轮到你」后照着亮起的拍格跟跳。空拍时无需按键，扫腿和头旋只需按一次。想自己编舞，回到此模式的选曲页点「街舞编排」。

[观看滑板、跑酷和街舞演示](preview/BeatShift-Modes.mp4) · [查看九张游戏画面](preview/BeatShift-Modes_sheet.png)

## 先试一个八拍

在「节奏挑战」选中 Overdrive，点「自由演奏」。每听到一拍，依次按 **D、F、J、休息、K、D、J、F**。第九拍开始，角色就会重复这段编舞，音乐和灯光也会跟着重放。

| 按键 | 舞步 | 同时触发的音乐 |
| --- | --- | --- |
| D | 踢步 | 底鼓与低音 |
| F | 挥臂 | 军鼓与拍手声 |
| J | 跃起 | 上行琶音 |
| K | 旋转 | 快速扫过的合成器和弦 |

「自由演奏」和「街舞编排」分别保存，每拍录入一个动作，输入会对齐最近的一拍。想改动作，在那一拍按其他键。想删动作，在同一拍重按相同键，或直接点对应的拍格。「只听回放」会锁住八拍，此时仍能在上面即兴演奏。「清空」清除当前曲目的八拍。

动作输入来自键盘或触屏。游戏不采集摄像头和麦克风。本机保存静音偏好、两位玩家的角色选择、联机昵称和服务地址、单人最佳成绩与内置曲的八拍编排。隐私模式、浏览器限制或移动离线文件可能影响存档，喜欢的编排可以随时导出。

## 节奏挑战

用左右方向键选曲，点曲名下的播放键可以试听。从「简单」开始熟悉节拍。按空格开始，四拍倒数结束后，等彩色字母中心进入橙色框，再按对应按键或点舞姿按钮。空格或 Esc 暂停，M 静音。暂停菜单支持继续、重开或回到选曲。

| 曲目 | BPM | 时长 | 简单 | 普通 | 困难 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Overdrive | 120 | 64.0 秒 | 64 | 103 | 155 |
| Afterglow | 100 | 76.8 秒 | 64 | 96 | 151 |
| Redline | 144 | 53.3 秒 | 64 | 107 | 179 |

每首曲子有 32 小节，每小节 4 拍。表中最后三列为音符数。Perfect 得满分，Good 得 65%，错键和漏按记 Miss 并中断连击。每张谱面满分 999999。每局结束会显示等级、准确率、最高连击和三类判定数。声音和音符共享 Web Audio 时钟。蓝牙耳机如果有明显延迟，使用设备扬声器或有线耳机更容易踩准。

## 把舞步带回 Blender

- **街舞示例**　打开 `blender/Street.blend`，按空格播放 4 秒的 Overdrive 八拍。工程包含 6 个动作标记、240 帧动画和内嵌的立体声配乐。拖动时间轴到第 208 帧查看头旋。
- **滑板模型**　打开 `blender/Board.blend` 可修改板面、轮轴和轮子。跑酷与竞速的动作由游戏实时计算，八拍导出仅适用于两种舞蹈编排。
- **经典示例**。打开 `blender/BeatShift.blend`，在时间轴按空格。工程内嵌了 8 秒配乐，包含 240 帧、12 个动作标记、15 个可调关节、灯光和摄像机。按 F12 可渲染当前帧。游戏使用城市天台背景，Blender 工程配的是独立的三维录影棚舞台。
- **把自己的八拍变成工程**。在「街舞编排」或「自由演奏」里点「导出」。Mac 上双击项目里的 **把八拍导入Blender.command**，选刚刚保存的 ZIP。脚本会在 ZIP 旁边新建独立目录，生成并打开带舞台、关键帧和内嵌配乐的 BeatShift.blend。脚本使用本机 Blender 5.2 和项目自带的角色模板。请保留脚本与 blender 目录的相对位置。
- **手动导入**。解压游戏导出的 ZIP，里面有含角色动画的 `Dancer.glb`、配套的 48 kHz 立体声 `loop.wav`、关节采样 `motion.json` 和导入说明。在 Blender 里先把帧率调到 60 fps，再导入 glTF 2.0 文件。把 WAV 添加到视频序列编辑器，对齐动作的第一帧。导出的内容是当前保存的八拍，临时即兴音和画面特效不包含在内。

## 工程与验证

- 四套角色使用一致的 15 个关节。`src/crew.js` 从 `public/` 加载角色并渲染头像。游戏在 Three.js 里实时计算动作、腿部逆运动学、光环、拖尾和台面。
- `src/course.js` 负责街舞轮次、赛道判定、电脑对手与竞速。滑板来自 `public/board.glb`，`src/athlete.js` 控制跑酷和滑板动作，`src/track.js` 与 `src/city.js` 渲染赛道和夜景。
- `src/breaking.js` 定义街舞动作，`src/dance.js` 定义经典舞步。`src/audio.js` 定义音色、三首原创曲目和八拍伴奏。`src/rhythm.js` 控制谱面与判定。`src/export.js` 将同一组舞步导出为动画和音乐。
- `preview/BeatShift-Modes.mp4` 演示滑板竞速、天台跑酷、街舞接力，共 24.27 秒。录制脚本为 `node tools/capture.mjs /tmp/bs-modes-film --modes`，会在指定目录生成画面序列和音频。
- `preview/BeatShift.mp4` 是 16 秒演示。前 8 秒先录制、再回放，后 8 秒是按谱演奏。脚本按预设的时间触发游戏按键，逐帧录制并合成同一音频引擎生成的配乐。
- `public/skyline.png` 为内置 image_gen 生成的城市背景，完整提示词在 `tools/skyline-prompt.txt`。其他界面图标、舞姿、角色与舞台均由项目代码绘制或建模。第三方依赖授权文本见 `licenses/`。

### 开发和测试

日常游玩不用安装依赖。修改源码时可用 Node.js 22 和 npm。在该目录内运行以下命令。

```sh
npm ci
npm run dev
```

`dev.html` 是 Vite 开发入口。构建时会生成相同的 `index.html`（Pages 入口）和 `BeatShift.html`（离线与 iOS 版），修改源文件后请将两者一起更新。要重新生成单文件游戏和运行测试，执行以下命令。浏览器测试使用本机安装的 Google Chrome。

```sh
npm run build
npm test
node tools/interaction-test.mjs
node tools/modes-test.mjs
node tools/round-test.mjs
node tools/export-test.mjs
node tools/beatmap-test.mjs
node tools/split-test.mjs
node tools/party-test.mjs
node tools/quartet-test.mjs
node tools/crew-export-test.mjs --blender
```

### 从源码重建示例

以下命令会重新生成角色和滑板的源文件、GLB、经典舞步采样和经典示例工程。街舞示例可通过前文的八拍导入流程自行制作。请先另存自己修改过的版本。游戏用的模型调整后，再运行一次 `npm run build`。

```sh
BLENDER=/Applications/Blender.app/Contents/MacOS/Blender
"$BLENDER" -b --factory-startup --python-exit-code 1 --python blender/dancer.py
for role in neko bass aero; do
  "$BLENDER" -b --factory-startup --python-exit-code 1 --python "blender/$role.py"
done
"$BLENDER" -b --factory-startup --python-exit-code 1 --python blender/board.py
npm run motion
"$BLENDER" -b blender/Dancer.blend --python-exit-code 1 --python blender/bake_show.py
```
