# Sky Raiders — Metal Storm HD

[立即试玩](https://shfzhangjian.github.io/AI_GTA/skyraiders/) · [离线版下载](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/skyraiders/index.html) · [全部作品](https://shfzhangjian.github.io/AI_GTA/)

第三人称 3D 街机空战：驾驶 Red Jackal、Yellowjacket 或 Iron Tusk，在 Brass Bay 上空击毁巡逻机、高射炮台与装甲飞艇 Dreadjaw，穿越金色赛门，保护货运飞艇，或依次猎杀 Black Aces 王牌编队。全部内容打包在单个 HTML 文件中，双击即可离线运行，也可直接部署为静态站点。

[![标题画面：兽人飞行员与红色拼装战斗机在 Brass Bay 待命](preview/title.webp)](https://shfzhangjian.github.io/AI_GTA/skyraiders/)

## 第一次出击

1. 打开页面后默认选中 **METAL STORM** 任务，左侧选择难度与机体，右侧选择特殊武器。
2. 点击 **TAKE OFF**，倒计时 3 秒后自动进入追尾视角。鼠标移动控制俯仰与倾侧，左键机炮，右键发射当前特殊武器，滚轮切换特殊武器。
3. 按 **F** 或点击 PURSUE 按钮自动追踪目标；中键点按翻滚，长按加速。键盘可用 **WASD/方向键**、**Space** 开火、**X** 特殊、**C/1-4** 切武器、**Q/E** 翻滚、**Shift** 加速。
4. 左上角显示护甲与备用机，左下是速度/热量/武器冷却，右下雷达，中上目标与进度提示。按 **Esc** 暂停。

| 装甲飞艇 Dreadjaw | 风暴夜战 |
| --- | --- |
| [![击毁四座引擎暴露反应堆](preview/metal.webp)](preview/metal.webp) | [![雨幕、闪电与敌机剪影](preview/storm.webp)](preview/storm.webp) |
| **Black Aces 护盾连线** | **穿越金门 Gate Crash** |
| [![首领与僚机的发光连线](preview/aces.webp)](preview/aces.webp) | [![高速穿越金色赛门](preview/gate.webp)](preview/gate.webp) |

## 任务

- **METAL STORM**：清理三波巡逻机，摧毁三座高射炮台，击坠装甲飞艇 Dreadjaw。
- **GATE CRASH**：连续穿越 12 道金色赛门，正中通过奖励时间。
- **SKY FREIGHT**：保护蓝色货运飞艇完成三段航程，抵御多方向轰炸机进攻。
- **BLACK ACES**：猎杀 Red Fang、Iron Maw、Volt Viper，先摧毁护盾僚机才能暴露首领。

三种难度（Rookie / Raider / Ace）分别影响敌机数量、压力与追击辅助强度。每任务每难度最多 3 星，累计 36 星；2/5/9 星解锁 Turbo、Gyro、Rack 三种机体特长。进度保存在浏览器本地存储。

## 操作

| 输入 | 动作 |
| --- | --- |
| 鼠标移动 | 俯仰 / 倾侧（中心死区，边缘渐进） |
| 左键 / Space | 机炮 |
| 右键 / X | 发射特殊武器 |
| 滚轮 / C / 1-4 | 切换特殊武器 |
| 中键点按 / Q·E | 翻滚 |
| 中键长按 / Shift | 加速 |
| F / PURSUE 按钮 | 自动追击目标（有冷却/恢复） |
| Esc | 暂停 |

手机横屏游玩时，左侧虚拟摇杆控制方向，右侧按钮分别对应开火、特殊武器、翻滚、加速与追击。

## 飞机与武器

| 机体 | 护甲 | 手感 | 机炮 |
| --- | --- | --- | --- |
| Red Jackal | 110 | 全能均衡 | 双联重机枪，射速 9.5/s，单发 11 伤害 |
| Yellowjacket | 84 | 敏捷高速 | 六管加特林，射速 16.5/s，单发 5.6 伤害 |
| Iron Tusk | 152 | 重装甲低速 | 双联重炮，射速 4.5/s，单发 23 伤害 |

四种特殊武器起飞即全可用：Rocket Swarm（制导火箭）、Tesla Cannon（连锁眩晕）、Flamethrower（锥形点燃）、Magnetic Harpoon（钩拉近身）。

机炮可在 Gun Range 试射；第一扇区后可选 Heavy Bore / Belt Drive / Scattergun，第二扇区后可选 Arc Rounds / Blast Caps / Frost Core，共九种组合。

## 运行与开发

用新版 Chrome / Edge 打开 `index.html` 即可游玩，无需服务器。页面内嵌 Three.js r158、Bangers / Barlow Condensed 字体与全部许可证文本，离线无网络请求。

源码位于 `src/`，本地构建需要 Node.js 22：

```sh
npm ci
node build.mjs
```

构建产物为根目录的 `index.html`。测试脚本在 `.scratch/skyraiders/test/`（开发工作区），运行 `node test/missions.mjs` 等可验证任务矩阵、输入、触控与实时浸泡。

场景、飞机与特效均由 Three.js 程序化生成；飞行员、飞艇与武器为虚构设定。第三方库和字体的许可信息已随单文件一并提供。
