# 霓虹裂隙 · NEON RIFT

[在线试玩](https://shfzhangjian.github.io/AI_GTA/neon-rift/) · [17 秒实录](https://shfzhangjian.github.io/AI_GTA/neon-rift/previews/gameplay.mp4) · [下载单文件离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/neon-rift/index.html) · [返回作品索引](https://shfzhangjian.github.io/AI_GTA/)

一款原创的单人第三人称射击游戏。雨夜的新京市第 07 区被封锁，六台守卫维持着巨型机甲「破城者」的防护。先清除街上的双足机兵和无人机，再击毁六足首领，夺回街区。

[![霓虹裂隙标题画面，点击开始游戏](./previews/title.png)](https://shfzhangjian.github.io/AI_GTA/neon-rift/)

## 直接试玩

双击 `index.html`，用支持 WebGL 2 的浏览器打开。画面、模型、字体、配乐和音效都在本地运行，无需安装、联网或开服务器。建议使用桌面 Chrome。移动端建议横屏，使用虚拟摇杆和右侧按键。若设备帧率偏低，可在「系统设置」切换到「流畅」。

## 操作

| 动作 | 键鼠 | 触控 |
| --- | --- | --- |
| 移动 | W A S D | 左侧摇杆 |
| 转动视角 | 移动鼠标 | 在右侧滑动 |
| 射击 | 按住左键 | 按住射击键，滑动可同时转向 |
| 精确瞄准 | 按住右键 | 触屏自带较大的辅助瞄准范围 |
| 换弹 | R 或弹匣耗尽自动换弹 | 自动换弹 |
| 跳跃、二段跳、下坠重击 | 依次按空格 | 依次点跳跃 |
| 定向冲刺 | 移动方向 + Shift | 摇杆 + 冲刺 |
| 超频 | 充满后按 Q | 点亮后按超频 |
| 暂停 | Esc 或 P | 右上角暂停键 |

## 战斗提示

- 冲刺有两次储能，空中也能使用。二段跳后再按跳跃可向下重击，击碎掩体，并对附近的机器人造成范围伤害。
- 橙红色独眼是弱点。连续命中时，数字显示短时间内对同一目标造成的累计伤害。击毁敌人可回复生命值，几秒未受击后护盾会逐渐恢复。
- 超频持续五秒，减缓敌人和弹体的速度，补满护盾，免去换弹。首领半血后会召唤无人机、提高攻击频率。离开红色落点，用跳跃或冲刺越过震荡波。
- 金属箱和路边灯箱可被击碎或撞毁。建筑与高架桥构成街区边界。湿路面反射街景和飞车，战斗单位用实时光效及接触阴影表现。
- 完成或失败后均可重新挑战。设置和最高分保存在浏览器本地。使用隐私窗口或移动游戏文件可能影响记录的保留。

## 实机画面

[观看战斗实录](https://shfzhangjian.github.io/AI_GTA/neon-rift/previews/gameplay.mp4) · 通过脚本模拟玩家输入，在浏览器中实时录制，含游戏原声。

| 第 07 区街头的机械守卫 | 破城者进入第二阶段 |
| --- | --- |
| [![街头交战](./previews/street.png)](./previews/street.png) | [![超频期间击中破城者的发光独眼](./previews/boss.png)](./previews/boss.png) |

## 工程

`index.html` 是自包含构建产物。要修改游戏，在项目目录中使用 Node.js 22 和 npm。

```sh
npm ci
npm run build
npm test
```

自动化测试使用 Playwright 和本机 Chrome。也可通过环境变量 `CHROME_PATH` 指向 Chromium 可执行文件。测试包括离线打开、菜单与设置、键鼠组合、触屏模拟、二段跳与重击、冲刺破坏、弹药、失败、完整首领战和重开。测试脚本在系统临时目录写入截图。

- `src/main.js` 负责菜单、输入与状态切换。
- `src/game.js` 负责第三人称镜头、移动、射击、碰撞、敌人行为和关卡循环。
- `src/city.js` 包含程序化城市、广告图集、湿路面着色器、倒影和空中交通。
- `src/runner.js` 与 `src/mechs.js` 包含人物及机械模型、骨骼运动和动画。
- `src/effects.js` 包含可破坏物件、粒子、弹体、灯光和天气。
- `src/hud.js` 与 `src/audio.js` 负责战斗界面及实时合成音乐、音效。
- `art/wordmark.svg` 为手绘矢量字标。标题背景由内置 image_gen 生成，原图为 `art/original.png`，游戏中嵌入的是 `art/cover.webp`，完整提示词见 `art/prompt.txt`。
- Three.js 使用 MIT 许可证，Oxanium 和 Rajdhani 字体使用 SIL OFL。相关许可文本附在 `index.html` 末尾。
