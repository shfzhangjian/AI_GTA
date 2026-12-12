# 远洋纪元 · Ocean Dynasty

一款中文单人海洋经营游戏。从 1500 年的广州港出发，用一艘红帆商船建立全球商路，发展到拥有舰载航空和未来水翼船的远洋舰队。

**[在线试玩](https://shfzhangjian.github.io/AI_GTA/ocean-atlas/) · [下载离线单文件](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/ocean-atlas/远洋纪元.html) · [舰船图鉴](./preview/舰船图鉴.png) · [手机画面](./preview/手机海图.png) · [返回作品集](https://shfzhangjian.github.io/AI_GTA/)**

[![从广州港选择目的地，点击开始游戏](./preview/海图预览.png)](https://shfzhangjian.github.io/AI_GTA/ocean-atlas/)

## 直接试玩

直接打开上方「在线试玩」，用鼠标拖动地球或用双指缩放。想直接看飞机起飞，可以在「战役 → 海空演习」中选择航母编队。

双击 **远洋纪元.html**，建议使用开启图形加速、支持 WebGL 2 的 Chrome。这个文件已包含地图、模型、插画和游戏逻辑，可断网运行。无需安装 Blender 或 Node.js。

存档自动保存在当前浏览器的本地存储中。更换浏览器、移动 HTML 文件、使用隐私模式或清除站点数据都可能使存档无法继续。手机布局支持触控，实际运行需要支持 WebGL 2 的浏览器。直接预览附件的文件管理器可能无法执行脚本。

## 第一趟生意

1. 在广州打开「交易所」，选择丝绸，购入 40 件或按「全部」装满 80 件。留出航行的补给费用。
2. 关闭交易所，点菲律宾附近的马尼拉，或按「规划航线」查找。核对航期和预计净利，点击「确认起航」。
3. 航行时可切换 1×、2×、4× 速度，也可点「随船视角」观察编队。第一次航行不会触发劫掠船。
4. 靠港后进入交易所，在「卖出」页成交。以初始满载为例，广州购入价 109，到港卖价 152。扣除 93 金币补给，净赚 3,347 金币。后续价格随日期和当地库存变化。
5. 打开「日志 → 商会成就」领取首笔盈利奖励。继续运货、探索新港或赢得战役，在「科技」中消耗金币和科研点推进时代。

![广州开往马尼拉的红帆商船](./preview/航行预览.png)

## 航海与发展

- 海图拖动旋转，滚轮或双指缩放，罗盘定位。出航后空格暂停，数字 1、2、4 切速。Esc 关闭面板或退出随船视角。停泊时日期暂停。
- 32 个港口交易 8 种商品。航线表的预计净利按所有已装货物的持仓均价、预计抵港售价和补给费用计算。风险海域可能触发遭遇战，绕行增加 3 天，实际售价也会变化。
- 船坞支持旋转查看 10 款船，建造、转售、维修和最多 4 艘船混编。最慢的船决定整队航速。资金不足 1,500 且空舱时，可在交易所承接 7 天的港内运输赚取 1,500 金币。
- 提升声望可减少补给支出。最终目标是进入星海时代并到访 32 港，达成后仍可自由经营。

| 时代 | 舰型 | 航海变化 |
| --- | --- | --- |
| 大航海时代 | 广式福船、远洋大帆船 | 按海峡和绕岬航路探索 |
| 蒸汽时代 | 飞剪商船、蒸汽铁甲舰 | 苏伊士航道开放 |
| 航空时代 | 远洋货轮、舰队航母 | 巴拿马航道开放，双翼机参战 |
| 信息时代 | 集装箱船、远洋巡洋舰 | 喷气式舰载机与大宗运输 |
| 星海时代 | 极光水翼船、星穹旗舰 | 高速运力与未来舰队 |

## 海空战役

「战役」中有 3 档实战和 2 种独立演习。可以从开局直接进入航空时代或星海时代的演习，结果不影响经营存档。实战损伤会保留，战败损失 6% 金币，获救舰船至少保留 1 点耐久。战后可在港内维修。

| 操作 | 功能 |
| --- | --- |
| 点击敌舰、拖动海面 | 选择目标、旋转视角 |
| Q / W / E | 集中齐射、紧急规避、应急抢修 |
| R | 航空时代起呼叫空中支援 |
| C / 空格 | 切换视角、暂停战斗 |

![航空时代的航母、双翼机与实时海面](./preview/海空战预览.jpg)

## Blender 工程

- [Earth.blend](./game/blender/Earth.blend) 包含带高程的地球网格、地表纹理、独立动画云层、相机和灯光。云层在实体编辑视图隐藏，渲染可见。用 F12 查看渲染。
- [Fleet.blend](./game/blender/Fleet.blend) 包含 10 艘船和 2 架飞机的可编辑部件与展台。游戏使用由这些模型导出的 GLB。船型采用风格化比例，统一长度便于展示和编队。
- 浏览器端用 Three.js 实时绘制云层、地表光照、海面、倒影、尾流和交战特效。船体依海浪高度调整升沉与姿态。海上近景为程序生成的场景。地球仪使用真实地理资料，港口为近岸锚点，航线为引导点网络。年代、价格和战力均为游戏设定，不能用于现实导航。

## 开发与验证

使用 Node.js 22。以下命令从 AI_GTA 仓库根目录执行。

```sh
cd ocean-atlas/game
npm ci
npm run dev
npm test
npm run pages
npm run check-ui
```

- `npm run build` 输出相对路径的站点到 `dist/`，`npm run offline` 额外打包单文件。开发入口是 `game/index.html`。
- `npm run pages` 重新生成上级目录的在线入口 `index.html` 和离线文件 `远洋纪元.html`。在线版按需加载 `game/public/` 下的资源。可在仓库根目录用 `python3 -m http.server 8080` 启动后访问 [本地预览](http://localhost:8080/ocean-atlas/)。
- `npm test` 检查 5 个时代全部 4,960 种跨港行程、运河、日期变更线、交易约束、战损、奖励、船坞和完整发展路径。
- `npm run check-ui` 通过 Playwright 启动本机 Chrome，断网验证单文件、存档、实际交易、巡航、海空演习和移动布局。

如要从脚本重新生成模型，请先另存手工修改的场景。在 `ocean-atlas/game/` 内执行以下命令会重新写入同名 .blend 和 GLB 文件。

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P blender/earth.py
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P blender/fleet.py
npm run pages
```

## 图像、数据与许可

- 地表与海底地貌使用 [NASA Earth Observatory 的 Blue Marble Next Generation](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/) 2004 年 8 月合成图。高程来自 [NASA Earth Observatory 与 GEBCO 的全球地形数据](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/topography-bathymetry-maps/)。地球按 WGS84 椭球比例建模，地形起伏夸张 7 倍以便观察。
- 云纹来自工作区已有的 [Live Cloud Maps](https://github.com/matteason/live-cloud-maps) 快照。云层动画为视觉模拟。
- [港口插画与商品图标的生成记录](./game/ART.md) 保存了三幅内置 image_gen 生成图的完整提示词，素材见 `game/public/art/`。港口按地域共用背景插画。
- [Three.js 与 Lucide 许可](./game/THIRD_PARTY.txt) 也内嵌于游戏设置。
