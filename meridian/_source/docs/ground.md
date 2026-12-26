# 中俄陆军模型与资料

游戏使用四款现役车型的公开外观资料。Blender 工程位于 `art/ground.blend`。在源码目录用 Blender 5.3 执行 `blender -b --factory-startup -P tools/ground.py` 可以重新生成模型，脚本会复用 `tools/arsenal.py` 的网格生成和检查函数。

## 实拍照片与署名

图片从 Wikimedia Commons 原图链接下载，按游戏资源名重命名，内容和像素保持原样。玩家包位于 `dist/photos/`，源码目录位于 `public/photos/`。各图片保留原许可。摄影者、机构及照片中的人员没有参与游戏制作。

| 游戏资源 | 作品与作者 | 许可 | 外形观察 |
| --- | --- | --- | --- |
| chn-tank.jpg | [ZTZ-99A tank 20170919.jpg，Tyg728](https://commons.wikimedia.org/wiki/File:ZTZ-99A_tank_20170919.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 楔形炮塔前脸、两侧矩形储物箱、折线裙板、分段迷彩炮管 |
| chn-ifv.jpg | [ZBD-04A front left view 20170919.jpg，Tyg728](https://commons.wikimedia.org/wiki/File:ZBD-04A_front_left_view_20170919.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 斜坡车首、六轮上方的波浪形裙板、车尾弧形储物栏、数码迷彩 |
| rus-tank.jpg | [T-90M.jpg，Ministry of Defence of the Russian Federation，Mil.ru](https://commons.wikimedia.org/wiki/File:T-90M.jpg) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 低矮多面炮塔、车尾格栅、侧裙两层方板和折角下缘 |
| rus-ifv.jpg | [BMP-3 amphibious infantry fighting vehicle.jpg，Vitaliy Ragulin](https://commons.wikimedia.org/wiki/File:BMP-3_amphibious_infantry_fighting_vehicle.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 船形车首、护框灯具、圆台炮塔、外露大负重轮、车侧卷包 |

模型由新建网格与顶点色构成，未使用照片作为纹理。模型按俯视战场的辨识度统一到约四个游戏单位的车体长度，局部尺度、伪装色块和车身挂件按游戏画面调整。每个模型的负重轮、首尾轮、炮塔及炮管均有独立旋转轴。Blender 文件保留固定的履带底带与履板。游戏运行时会将固定履板替换为每侧 66 片可动履板，转弯时按左右两侧行程差计算转速。

## 车型、公开参数与使用国

| 国家及车型 | 公开数据 | 使用国佐证 |
| --- | --- | --- |
| 中国 ZTZ-99A | [Army Recognition 99A 型资料页](https://www.armyrecognition.com/military-products/army/main-battle-tanks/main-battle-tanks/type-99a-99-a2-ztz-99a-main-battle-tank-china-11408171) 记载车宽约 3.70 米，车顶高约 2.35 米，乘员 3 人，主炮口径 125 毫米。 | [中国军网 99A 实车记录](https://eng.chinamil.com.cn/MEDIA/PhotosChina/16300463.html) |
| 中国 ZBD-04A | [《装甲兵季刊》表 1 第三栏](https://www.mnd.gov.tw/en/File/33992#page=5) 列出车长约 7.52 米、宽约 3.30 米、乘员 3 人、载员 7 人。 | [中国军网 ZBD-04A 实车记录](https://eng.chinamil.com.cn/2025xb/M_251449/P_251468/16439999.html) |
| 俄罗斯 T-90M | [Army Recognition 2017 型资料页](https://www.armyrecognition.com/military-products/army/main-battle-tanks/main-battle-tanks/t-90m-model-2017-mbt-main-battle-tank-technical-data-sheet) 记载车宽约 3.78 米，车高约 2.23 米，乘员 3 人，主炮口径 125 毫米。 | [Rostec 交付公告](https://www.rostec.ru/media/news/rossiyskaya-armiya-poluchila-pervye-tanki-t-90m-proryv/) |
| 俄罗斯 BMP-3 | [Rosoboronexport 产品资料](https://roe.ru/pdfs/pdf_6378.pdf#page=1) 标称战斗全重约 18.7 吨，乘员 3 人、标准载员 7 人，主炮口径 100 毫米，另有 2 个附加座位。 | [Rostec 交付公告](https://rostec.ru/media/pressrelease/rostekh-postavil-rossiyskoy-armii-novuyu-partiyu-bmd-4m-i-bmp-3/) |

不同年份、生产批次和附加配置的尺寸及质量可能存在差异。参数表只作图鉴参考。战斗系统的生命值、伤害、射程、造价与生产规则均为游戏设定。
