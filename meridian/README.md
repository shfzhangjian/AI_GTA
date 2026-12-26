# 经纬纪元 · MERIDIAN 三军版

[在线试玩](https://shfzhangjian.github.io/AI_GTA/meridian/) · [观看 30 秒实机视频](https://shfzhangjian.github.io/AI_GTA/meridian/media/gameplay.mp4) · [下载 Windows x64 离线版](https://shfzhangjian.github.io/AI_GTA/meridian/Meridian-Forces-Windows-x64.zip) · [游戏源码](./_source/) · [Blender 工程](./_source/art/)

[![经纬纪元，点击观看实机演示](../hub/art/meridian.webp)](https://shfzhangjian.github.io/AI_GTA/meridian/media/gameplay.mp4)

从 195 个国家中选择一个开局。升级城市的金融中心和工业园，签订贸易协定，建设低轨卫星星座。转入即时战斗后，可以拉近镜头查看车轮、履带、炮塔和旋翼的动作。国家领导人均为虚构人物。

## 直接上场

演习使用标准编队，与原战役存档分开。点击下方链接进入部署画面，按 **F** 或点 **进攻** 开始。第一次交互会启用配乐和战斗音效。

| 战场 | 地貌 | 我方编队 |
| --- | --- | --- |
| [重庆 · 陆空协同](https://shfzhangjian.github.io/AI_GTA/meridian/?demo=chongqing) | 山地、河谷和桥梁 | 99A、ZBD-04A、直-10、歼-20 |
| [旧金山 · 海空联战](https://shfzhangjian.github.io/AI_GTA/meridian/?demo=bay) | 海湾与半岛 | 朱姆沃尔特号、弗吉尼亚级、AH-64E、F-22A |
| [莫斯科 · 陆空协同](https://shfzhangjian.github.io/AI_GTA/meridian/?demo=moscow) | 平原与河道 | T-90M、BMP-3、Ka-52、苏-57 |

左键点选或框选，右键移动或指定目标，滚轮缩放。数字键 1 到 6 按兵种选择，A 全选，S 待命，空格暂停。歼灭全部对手或持续控制敌方指挥部 6 秒获胜。

## 装备和地图

军备中心可旋转缩放 18 款模型、查看实拍、比较公开参数并播放动作演示。部分尺寸为公开估值。其他国家暂用美系通用编制。战斗属性和生产成本为游戏设定。

1,345 座城市各有区域战场，463 座支持海空战。高程和水系来自 NOAA ETOPO1 与 Natural Earth。网格间距约 1.5 公里，建筑、道路、桥梁与据点由游戏生成。

[装备与操作手册](./_source/README.md) · [美军首批三型](./_source/art/references/) · [陆军](./_source/docs/ground.md) · [海军](./_source/docs/naval.md) · [航空装备](./_source/docs/air.md) · [战场地形](./_source/docs/terrain.md)

## 运行与开发

- 在线版推荐使用启用硬件加速的新版 Chrome 或 Edge。战略进度保存在当前浏览器。
- Windows 版需完整解压，进入 Meridian 文件夹后双击 **开始游戏.cmd**。游戏只监听本机地址。
- 此目录为 GitHub Pages 发布版本。可在仓库根目录执行 `python -m http.server 8080 --bind 127.0.0.1`，访问 [本地试玩](http://127.0.0.1:8080/meridian/)。
- 开发需要 Node.js 22.12 或以上版本。进入 `meridian/_source`，依次执行 `npm ci` 和 `npm run dev`。执行 `npm run build` 后可用 `npm test` 测试。发布时将 `dist` 中的内容复制到此目录。视频与 Windows 包单独保留。
