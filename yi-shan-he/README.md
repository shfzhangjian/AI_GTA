# 弈山河 · 中国象棋

[立即试玩](https://shfzhangjian.github.io/AI_GTA/yi-shan-he/) · [15 秒实录](https://shfzhangjian.github.io/AI_GTA/yi-shan-he/previews/gameplay.mp4) · [下载离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/yi-shan-he/index.html) · [Blender 工程](./art/ShanHe.blend) · [返回作品集](https://shfzhangjian.github.io/AI_GTA/)

[![垓下之战开局](./art/desktop.jpg)](https://shfzhangjian.github.io/AI_GTA/yi-shan-he/)

下载离线版后双击 HTML 文件，使用启用 WebGL 2 的 Chrome 或 Edge 打开。字体、画面、模型、音效程序和对弈引擎均在 HTML 内。游戏无需安装 Blender、Node 或服务器。

## 第一局

红方先行。点选棋子后，青点是可移动的位置，红圈是可吃的目标。再次点选可取消。想立即体验特写，可以点左侧红炮，再点同列最上方的黑马，黑炮正好充当炮架。在右上角的问号里可以关闭吃子特写，扬声器按钮控制音效。

- 人机模式由你执红。初级、中级、高级使用不同的搜索时间、深度和选着随机性。双人模式由两人在同一台设备上轮流操作。翻转键切换朝向。
- 提示会标出建议走法。人机模式悔棋退回上一次自己走棋前的局面，双人模式退一步。视角键依次切换立体、俯视、低角度。窄屏可点棋谱查看记录。
- 将死、困毙均判负。同一行棋方的相同局面第三次出现时判和。没有另行区分长将、长捉等赛事裁决。刷新页面将重置棋局。
- 点击当前战役名，先选标准开局或战役残局，再选战役。残局是以战役为灵感编排的一步取胜练习，可继续自由走棋。战场绘画、盔甲和特效均为艺术演绎。

|战役|红方与黑方|棋具和命中效果|残局|
|---|---|---|---|
|垓下之战|刘邦、项羽|暖木金边，剑光和金色碎片|四面楚歌|
|赤壁之战|周瑜、曹操|赤木纹、江船，火焰与爆裂声|火船破阵|
|长平之战|赵括、白起|青灰色棋具、雪山，长戈与寒冰碎甲|奇兵断后|

![长平之战吃子特写](./art/ice.jpg)

## 工程

- art/ShanHe.blend 包含开局棋盘、32 枚棋子、立体字模及三名披甲武将。按空格查看第 1 至 37 帧的动作。棋盘纹样、河界、镜头、光效、音效在浏览器运行时合成。每个战役共用一套武将骨架动作与对应造型，红黑双方换色。
- assets 里的 GLB 是网页实际加载的模型。棋盘 268 个三角面，棋身 3196 个，字模 280 至 652 个，三套武将分别 3016、3064、3032 个。每套有 7 根骨骼，分区刚性蒙皮。模型检查已消除重合甲片，棋盘和棋身的最低点分别在 -0.38 和 -0.033，因为工程以棋盘外框顶面为零点。字模和武将使用纯色材质，棋具顶面使用平面投影。
- src/rules.js 负责走法、将军检测和记谱。src/ai.js 使用带时间限制的迭代加深搜索。src/scene.js 负责三维场景和吃子动画。src/surface.js 生成棋面纹理，src/sound.js 通过 Web Audio 合成声音。
- 重新打包时在项目目录执行 npm ci 和 npm run build。规则验证用 npm test，已安装 Chrome 的环境可执行 node qa.js 做离线浏览器回归测试。测试会更新 art 目录下的 JPG。
- 若重建模型，在项目根目录执行 blender --background --factory-startup --python art/forge.py，然后执行 npm run build。已附字模轮廓 art/outlines.json。如需重新生成字库与轮廓，用安装了 fonttools、brotli 和 shapely 2.2 的 Python 依次运行 art/fonts.py、art/letters.py。
- 字体使用 Ma Shan Zheng 和 Zhi Mang Xing 子集。Three.js 与字体许可见 LICENSES.txt。战场和头像为本项目生成的插画。

## 验证

开局前 1、2、3 层分别有 44、1920、79666 个合法走法序列。自动测试还验证了将帅照面、将死、炮架、残局解法、三档电脑走棋，以及桌面与窄屏下的点选、切换战役、悔棋、提示、翻转、音效触发和静音。窄屏测试使用 Chrome 模拟视口。
