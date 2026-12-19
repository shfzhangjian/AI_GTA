# 钢铁前线 · Iron Front

[**立即试玩**](https://shfzhangjian.github.io/AI_GTA/iron-front/) · [观看 66 秒实录](https://shfzhangjian.github.io/AI_GTA/iron-front/guide.html) · [下载离线与局域网版](https://shfzhangjian.github.io/AI_GTA/iron-front/IronFront-LAN.zip) · [完整操作手册](./source/README.md) · [作品索引](../README.md)

双击一辆坦克，指挥同型车队沿公路推进。前线一交火，按 **4** 就能接管交战点附近的己方单位，亲自瞄准射击。想看看侧翼的空降兵落在哪儿了？按 **1** 回到指挥视角，战斗一直在继续。

[![松林隘口的指挥视角，点击进入游戏](media/command.jpg)](https://shfzhangjian.github.io/AI_GTA/iron-front/)

## 先选一种玩法

| 玩法 | 从哪里开始 | 目标 |
| --- | --- | --- |
| 单人对电脑 | [打开网页版](https://shfzhangjian.github.io/AI_GTA/iron-front/)，无需安装 | 守住南方基地，摧毁北方指挥中心 |
| 双人合作 | [下载联机版](https://shfzhangjian.github.io/AI_GTA/iron-front/IronFront-LAN.zip)，房主选择「双人合作」 | 共用一座基地。一人采矿、建造和派兵，一人驾驶直升机掩护 |
| 双人对抗 | 房主选择「双人对抗」 | 双方从南北两端出发，各自管理部队、经济和视野 |

网页版和离线版需要支持 WebGL 2 的浏览器。建议电脑使用新版 Chrome，iPad 横屏操作。载具采用简化驾驶模型，战机可以悬停和垂直起降。联网对局限同一局域网内两名玩家，目前不支持断线重连。

## 第一局，抢下中路

1. **先看矿车。** 按 **L** 定位矿车，等它把矿石送进精炼厂。按 **N** 选机枪碉堡，在基地路口找到绿色预览位置后落地。
2. **派步兵夺点。** 按 **I** 选中步兵，按 **C** 后点补给站 **B**。夺下后持续驻守 12 秒，可完成驻守任务。双击坦克，再按 **X** 点中路，让车队沿途迎敌。
3. **到前线接手。** 选一名步兵，按 **2** 进入第一人称，用鼠标瞄准，左键开火。靠近驻防楼或战壕时按 **E** 进出。墙体可以挡住直射火力，掩体也可能被摧毁。
4. **从侧翼突破。** 按 **1** 返回指挥。按 **T** 向侧翼空降四人小队。按 **O** 侦察，再按 **J** 选择打击位置，按 **R** 调整航向。留意敌方防空阵地。
5. **摧毁敌方指挥中心。** 补给站能持续提供资金。用收入补充工兵和装甲车，守住本方矿区，推进到敌方基地。瞄准已探明的目标时，也可按 **Y** 呼叫远程导弹。

| 步兵第一人称 | 武装直升机 |
| --- | --- |
| ![步兵第一人称](media/rifle.jpg) | ![驾驶直升机](media/flight.jpg) |
| **运输机空降** | **空袭选点** |
| ![运输机投送伞兵](media/drop.jpg) | ![在指挥视角调整空袭方向](media/strike.jpg) |

## 操作速查

| 操作 | PC |
| --- | --- |
| 指挥 / 第一人称 / 第三人称 / 前线接管 | **1 / 2 / 3 / 4** |
| 单选、框选、追加、全选同型 | 左键点选或拖框，按住 Shift 追加，双击己方单位选中全图同型单位 |
| 移动、集火、进驻或撤离 | 右键点地面或敌方，**K** 下达进驻或撤离指令 |
| 移动镜头、旋转、缩放 | **WASD**、中键拖动或 **Q / E**、滚轮 |
| 训练和建设、修建防御 | **B / N** |
| 直接驾驶、飞行、射击 | **WASD** 驾驶，**G** 接管飞机，**Q / E** 降低或升高，左键开火，右键变焦 |
| 步兵技能 | **R** 发动突击兵压制、反装甲兵破甲弹或工兵抢修 |
| 界面和设置 | **Shift + U** 切换简洁 / 完整，**U** 隐藏界面，**H** 查看帮助，**P** 调节鼠标和画质 |

**iPad** 在指挥视角下单指拖动平移地图，双指捏合或张开缩放。轻点单位再点空地下令。右下角可展开「任务」「支援」「建造」，进入载具后会显示触屏驾驶按钮。

## 地图与开局

按 **M** 选择松林隘口、落枫高地、白脊山麓、霜石峡谷、赤砂荒原或灼日盆地。每张地图有 280、350、600 和 1,000 米四档边长。初始资金可设为 0 至 99,999，默认 4,800。电脑有新兵、标准和精锐三档难度。

点「自定义地图」选择地貌和种子，拖动双方基地、三个补给站和四处矿区。地图能保存在本机，也可导出 JSON。联机时由房主同步地图，合作双方共享战争迷雾下的视野。

![自定义地图编辑器](media/editor.jpg)

## 离线和局域网

解压 [IronFront-LAN.zip](https://shfzhangjian.github.io/AI_GTA/iron-front/IronFront-LAN.zip)，打开其中的 `IronFront` 文件夹。**单人离线**直接打开 `dist/index.html`。**双人联机**只需房主安装 Node.js 18 或更高版本。

1. Mac 双击 `启动局域网.command`。Windows 和 Linux 在解压后的 `IronFront` 目录打开终端，执行 `node lan/ironfront.cjs`。
2. 房主打开终端给出的本机地址，点「局域网」选择模式、战区、尺寸和资金，创建房间。保持终端开启。
3. 队友在同一网络的电脑或 iPad 上打开房主分享的局域网地址，点「局域网」输入四位房间码。队友使用房主的内网地址，`127.0.0.1` 只供房主本机访问。
4. 结束后在房主终端按 **Ctrl + C**。如果无法连接，请确认两台设备能互访，防火墙允许本地网络访问 TCP 8787 端口。

## 源码和测试

从仓库根目录执行以下命令。开发环境建议使用 Node.js 22。

```sh
cd iron-front/source
npm ci
npm test
npm run build
npm run lan
```

- `npm run dev -- --port 5198` 可预览单人模式。`npm run build` 生成 `dist/index.html` 和 `lan/ironfront.cjs`。在 `source` 目录运行 `python3 ../package.py` 可刷新上级目录中的静态试玩页和联机压缩包。
- [游戏模拟](source/src/sim.js) · [视角和渲染](source/src/view.js) · [地图编辑器](source/src/editor.js) · [局域网服务](source/lan/server.js) · [测试用例](source/checks/)
- [Blender 工程](source/art/FieldKit.blend) · [模型生成脚本](source/art/build.py) · [素材来源与许可](source/NOTICES.txt)
- [实录 MP4](https://shfzhangjian.github.io/AI_GTA/iron-front/media/guide.mp4) · [中文字幕](media/guide.srt) · [操作、费用、技能冷却和测试说明](source/README.md)
