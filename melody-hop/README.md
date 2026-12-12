# 星糖跑酷 · Melody Hop

[**立即试玩**](https://shfzhangjian.github.io/AI_GTA/melody-hop/) · [下载离线单文件](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/melody-hop/index.html) · [Blender 工程](./art/) · [返回作品索引](https://shfzhangjian.github.io/AI_GTA/)

带奶糖兔、橘子喵或布丁熊跑上云端钢琴。主旋律每响起一个音符，跑道上就有一次拾取机会。沿着旋律换道，攒满能量冲刺八拍，在两段副歌里躲开蝙蝠王的突袭。

[![星糖跑酷，奶糖兔站在云端钢琴跑道上，点击试玩](./preview/Home.jpg)](https://shfzhangjian.github.io/AI_GTA/melody-hop/)

## 离线试玩

双击根目录的 **index.html**，用支持 WebGL 2 和 Web Audio 的浏览器打开。推荐先选「云端钢琴」和 108 BPM 的「云端序曲」，点击「开始跑酷」。这个文件包含模型、音乐程序、字体和游戏逻辑，单独复制到电脑上也能离线玩。

## 怎么跑

角色自动前进，起跑时有四拍倒计时。跟随星星换道，看见红色横杆提前跳。保留至少一颗爱心跑到曲末即可过关。

| 操作 | 键盘 | 触屏 |
| --- | --- | --- |
| 向左或向右换一道 | ←、→ 或 A、D | 左右滑动，或点左右箭头 |
| 跳跃 | 空格、↑ 或 W | 轻点跑道、上滑或点跳跃键 |
| 暂停与继续 | Esc 或 P | 右上角暂停键 |
| 开始 | 主页按空格 | 开始跑酷 |

- 星星触发与主旋律音高相配的铃音。连续拾取会提高连击分数。
- 棒棒糖补充更多冲刺能量。热气球会触发弹跳，并恢复一颗爱心。气球弹跳期间仍可按跳跃调整时机。
- 能量满时自动冲刺 8 拍，跑速提高 48%，自动吸附道具，撞碎路障，拾取分数翻倍。
- 进度条上的两个紫色菱形标出蝙蝠王出现的乐段。紫色区域提示攻击方向。遇到并排的紫色方块可以换到空道，横跨全路的障碍需要跳过。
- 主页奖杯可查看分曲最高分。存档使用浏览器本地存储，切换设备、浏览器或文件位置可能会形成独立记录。

## 自选搭配

场景、曲目与角色可独立组合。点击「音乐」里的试听按钮可循环试听，点歌曲名选用。点击「角色」可选奶糖兔、橘子喵或布丁熊。拖动预览旋转角色，调整脸型、眼睛、耳朵、毛色、上衣和耳机，最后点「选好啦」保存。

| 曲目 | 速度 | 时长 | 蝙蝠王登场拍点 |
| --- | --- | --- | --- |
| 云端序曲 | 108 BPM | 80 秒 | 48、112 |
| 果冻派对 | 122 BPM | 约 79 秒 | 48、128 |
| 星夜疾驰 | 140 BPM | 约 75 秒 | 64、144 |

三首曲子均使用内置原创乐谱和浏览器合成音色。每次拾取机会来自主旋律的一个音符。游戏支持六条跑道，分别是云端钢琴、彩虹天路、汽水键盘、风琴花园、果冻海湾、草莓蛋糕。风琴花园的设计来自手风琴的琴键、风箱与低音钮。

## 实机画面

| 彩虹天路 | 蝙蝠王来袭 |
| --- | --- |
| ![橘子喵在彩虹天路拾取星星](./preview/Rainbow.jpg) | ![躲避蝙蝠王的紫色障碍](./preview/Boss.jpg) |
| [角色造型与配色](./preview/Studio.jpg) | [手机竖屏试玩画面](./preview/PhoneRun.jpg) |

## Blender 工程

用 Blender 5.2.1 制作。直接打开以下文件即可编辑模型或渲染，游戏运行入口仍为根目录的 index.html。

| 文件 | 用途 |
| --- | --- |
| [StarCandy.blend](./art/StarCandy.blend) | 完整的钢琴跑道封面场景，包括灯光、相机、角色和道具 |
| [animals.blend](./art/animals.blend) | 三个角色的可编辑模型，头、耳、眼、四肢等有独立动画轴心 |
| [props.blend](./art/props.blend) | 星星、热气球、棒棒糖、音符、蝙蝠王和草莓纸杯蛋糕 |
| [tracks.blend](./art/tracks.blend) | 六个可复用跑道集合，沿 Y 轴每 8.64 个单位重复一段 |
| [封面](./art/Cover.jpg) · [六条跑道](./preview/Tracks.png) · [实机截图](./preview/) | Blender 渲染和游戏截图 |

角色和道具从 Blender 导出到 public/animals.glb 与 public/props.glb。要把改动带回游戏，请保留层级和对象名称，重新导出同名 GLB，执行下方构建命令。浏览器运行时根据节拍动态拼接弯曲路段，路面细节在 src/landscape.js 中调整。封面与六段赛道样板可在 Blender 中独立编辑。

art 下的 Python 脚本用于从头重建对应工程，会覆盖同名文件，手动编辑后请先另存副本。生成顺序为 animals.py、props.py、tracks.py、cover.py。在项目根目录可用 blender --background --factory-startup --python art/animals.py 这类命令运行。

## 修改与测试

仅修改源码时需要 Node.js 22 和 npm。构建时若有 FontTools 的 pyftsubset，会重新提取中文字体子集。缺少该工具时会沿用 public 内已打包的字体。

```sh
npm ci
npm run build
npm test
npm run verify
```

- src/music.js 定义乐谱、合成音色与音频时钟。src/game.js 根据同一份谱面安排拾取、障碍和 Boss，并负责碰撞与计分。
- src/assets.js 与 src/stage.js 负责模型、动画、灯光、特效和角色预览。src/main.js、src/ui.js、src/style.css 与 src/index.html 负责菜单、输入和存档。
- npm test 验证 GLB 节点，模拟 24 至 144 FPS 的 18 次完整跑酷和 3 次无操作失败。
- npm run verify 需要本机安装 Chrome，覆盖离线启动、音乐试听、换装、手机视口触摸、暂停继续、键盘通关、失败重开及存档。全曲键盘测试使用可控时钟，实时音乐另行验证。测试会更新 preview 里的游戏截图。

Three.js 与字体授权说明见 THIRD_PARTY.txt，也已包含在独立网页中。
