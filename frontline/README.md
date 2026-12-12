# 裂城 · FRONTLINE

[立即试玩](https://shfzhangjian.github.io/AI_GTA/frontline/) · [20 秒实机演示](https://shfzhangjian.github.io/AI_GTA/frontline/previews/gameplay.mp4) · [下载离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/frontline/Frontline.html) · [返回作品索引](../README.md)

[![晴湾大道，第一人称跟随友军坦克向 A 点推进](./previews/avenue.jpg)](https://shfzhangjian.github.io/AI_GTA/frontline/?map=city&view=first)

## 开始游戏

用电脑上的 Chrome 或 Edge 打开[试玩页](https://shfzhangjian.github.io/AI_GTA/frontline/)，选择地图和初始视角，等资源加载完成后点击「进入战场」。右上角可切换全屏。游戏需要 WebGL 2 和键盘鼠标。手机上可以直接[观看实录](https://shfzhangjian.github.io/AI_GTA/frontline/previews/gameplay.mp4)。

离线游玩时只需下载 [Frontline.html](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/frontline/Frontline.html)（约 27.5 MiB），双击打开即可。

你和三名 AI 队友、友军坦克协同作战。前往橙色菱形 A 标记，进入旗帜周围的圆环，守到进度 100% 即可获胜。敌方进入圆环后占领变慢，离开后进度会回落。每局限时四分钟，初始出场外还有两次增援机会。阵亡时等三秒即可重新部署。

| 地图 | 场景 |
| --- | --- |
| [晴湾大道 · 第一人称](https://shfzhangjian.github.io/AI_GTA/frontline/?map=city&view=first) | 白昼市中心，宽阔街道、玻璃高楼、棕榈树和路障 |
| [赤岩前哨 · 第三人称](https://shfzhangjian.github.io/AI_GTA/frontline/?map=outpost&view=third) | 日照开阔地、连绵山脊、风力机和低矮哨站 |
| [暮港码头 · 第一人称](https://shfzhangjian.github.io/AI_GTA/frontline/?map=port&view=first) | 黄昏货运区，龙门吊、堆叠集装箱与仓房 |

| [赤岩前哨 · 第三人称推进](https://shfzhangjian.github.io/AI_GTA/frontline/?map=outpost&view=third) | [暮港码头 · 仓房坍塌](https://shfzhangjian.github.io/AI_GTA/frontline/?map=port&view=first) |
| --- | --- |
| [![风机与山脊间的开阔地](./previews/outpost.jpg)](https://shfzhangjian.github.io/AI_GTA/frontline/?map=outpost&view=third) | [![暮港吊机旁的爆破效果](./previews/port.jpg)](https://shfzhangjian.github.io/AI_GTA/frontline/?map=port&view=first) |

## 操作

| 按键 | 游戏动作 |
| --- | --- |
| WASD、鼠标 | 移动、转动视角 |
| 左键、按住右键 | 射击、举镜 |
| Shift + W、空格、按住 C | 冲刺、跳跃、蹲伏 |
| R、G | 换弹、投掷手雷 |
| Q | 标记目标，呼叫空中支援，冷却 14 秒 |
| V | 第一人称和第三人称切换 |
| H | 隐藏或显示界面 |
| Esc / P | 暂停、设置、返回大厅 |

脱离交火数秒后生命会逐渐恢复。备用弹药不足时可以在 A 点区域补给。蓝色标识为友军，红色为敌军。战场上的低矮哨站、商站和仓房可以逐段破坏，墙体脱落后能穿过，主体损坏后屋顶会坍塌。远景高楼和大型机械保留原状。坦克与直升机由 AI 驾驶。

## 画面与声音

「设置」可调鼠标灵敏度、垂直视野、镜头震动、音量和渲染精度。卡顿时建议先把渲染精度设为 70% 至 80%。若浏览器阻止鼠标锁定，重新点击游戏画面，也可按住鼠标拖动视角。游戏包含频繁闪光、爆炸和镜头震动。

这是桌面端单人 3D 游戏原型。士兵使用带骨骼动作的模型，佩戴面罩和护目镜。场景采用 HDR 天空、动态阴影、PBR 贴图、程序化建筑与粒子烟火。音效由 Web Audio 实时合成。实机演示由脚本在游戏内控制角色并录制，剪辑组合了三张地图的画面和游戏原声。

## 项目文件

- `src/main.js` 管理主菜单、输入与渲染，`src/battle.js` 管理战斗、寻路和占点。
- `src/world.js`、`src/art.js`、`src/ridge.js` 负责场景、贴图和地形。
- `src/actors.js`、`src/viewmodel.js`、`src/vehicles.js` 负责士兵、第一人称模型和载具。
- `src/grade.js`、`src/fx.js`、`src/sound.js` 负责后处理、特效和音效。
- 在项目目录使用 Node.js 22 和 npm，运行 `npm ci` 后执行 `npm run dev` 启动开发环境，开发入口为 `template.html`。执行 `npm run build` 会更新在线版 `index.html`、`runtime.js` 和离线版 `Frontline.html`。发布在线版时保留 `public/` 及其中的资源目录。
- `npm test` 检查射击计时、碰撞遮挡、视野与数值。安装 Chrome 后可执行 `node qa/verify.mjs` 做离线交互回归，`node qa/play.mjs` 检查三图与视角，`node qa/mission.mjs` 运行自动对局。

## 素材说明

人物使用改造后的 Mixamo 基础模型与动作，详见[角色来源](./public/actors/CREDITS.txt)。主菜单的[原创封面](./public/cover.png)用内置 imagegen 生成，[生成提示词](./cover-prompt.txt)随项目保存。

场景使用 Poly Haven 的 [Kloofendal 48d Partly Cloudy](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)、[Qwantani Dusk 2](https://polyhaven.com/a/qwantani_dusk_2_puresky)、[Aerial Asphalt 01](https://polyhaven.com/a/aerial_asphalt_01)、[Concrete Wall 007](https://polyhaven.com/a/concrete_wall_007)、[Rocky Terrain 02](https://polyhaven.com/a/rocky_terrain_02)、[Burned Ground 01](https://polyhaven.com/a/burned_ground_01)，依照 [CC0](https://polyhaven.com/license) 许可提供。Three.js 的 MIT 许可、Barlow Condensed 字体的 SIL Open Font License 和角色来源说明都包含在离线 HTML 文件内。
