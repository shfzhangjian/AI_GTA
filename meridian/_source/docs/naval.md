# 舰艇建模与图片来源

六个展厅模型使用独立网格。原始参考来自下表中的实拍页面，游戏目录 `public/photos`（发行版 `dist/photos`）保存了对应照片。模型与贴色由 Blender 脚本生成，照片只用于外形比对和图鉴展示。

| 型号 | 实拍来源 | 摄影与授权标注 | 公开资料与参数出处 |
| --- | --- | --- | --- |
| 055 型 南昌舰 | [chn-ship.jpg](https://commons.wikimedia.org/wiki/File:PLANS_Nanchang_(DDG-101)_20211021.jpg) | 日本防衛省・統合幕僚監部 / CC BY 4.0 | [全长 近 180 米，最大宽度 超 20 米，最大高度 44 米，入列 2020 年](https://finance.sina.com.cn/jjxw/2025-01-12/doc-ineetnct3011783.shtml) |
| 094 型 晋级 | [chn-sub.jpg](https://commons.wikimedia.org/wiki/File:Jin_(Type_094)_Class_Ballistic_Missile_Submarine.JPG) | 美国海军立法事务办公室 / CRS RL33153，公有领域标注 | [艇长估计 约 137 米，艇宽估计 约 13 米，动力 核动力，首艇服役 2007 年](https://en.wikipedia.org/wiki/Type_094_submarine) |
| DDG-1000 朱姆沃尔特级 | [usa-ship.jpg](https://commons.wikimedia.org/wiki/File:USS_Zumwalt_(DDG_1000).jpg) | National Museum of the U.S. Navy / Public Domain | [全长 约 185.9 米，舰宽 约 24.6 米，排水量 15,995 吨，编制 197 人](https://www.navy.mil/Resources/Fact-Files/Display-FactFiles/Article/2391800/destroyers-ddg-1000/) |
| SSN-774 弗吉尼亚级 | [usa-sub.jpg](https://commons.wikimedia.org/wiki/File:USS_Virginia_(SSN-774)_bravo_sea_trials.jpg) | Christina M. Shaw / U.S. Navy，公有领域 | [艇长 114.8 米，艇宽 10.36 米，水下排水量 约 7,925 吨，编制 145 人](https://www.navy.mil/Resources/Fact-Files/Display-FactFiles/Article/2169558/attack-submarines-ssn/) |
| 1164 型 瓦良格号 | [rus-ship.jpg](https://commons.wikimedia.org/wiki/File:US_Navy_100625-G-7265M-396_Russian_Sailors_man_the_rails_as_Russian_navy_missile-cruiser_Varyag_departs_San_Francisco_Bay.jpg) | Pamela J. Manns / U.S. Coast Guard，公有领域 | [全长 186.4 米，舰宽 20.8 米，吃水 8.4 米，入列 1989 年](https://en.wikipedia.org/wiki/Russian_cruiser_Varyag_(1983)) |
| 877 型 基洛级 | [rus-sub.jpg](https://commons.wikimedia.org/wiki/File:Kilo-Class_Russian_Submarine_MOD_45165129.jpg) | Photo: LA(Phot) Guy Pool/MOD / © Crown copyright 2018，OGL 1.0 | [艇长 约 72.6 米，艇宽 约 9.9 米，水面排水量 2,325 吨，水下排水量 3,076 吨](https://www.nti.org/wp-content/uploads/2021/09/project_877K_varshavyanka_kilo.pdf#page=1) |

## 资料说明

- 南昌舰使用日本防卫省统合幕僚监部 2021 年发布的 [影像资料](https://www.mod.go.jp/js/Press/press2021/press_pdf/p20211021_03.pdf)。实拍页注明日本政府公共数据条款与 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 兼容。收录共享资源页面的整图，未做裁切或涂改。[公开报道](https://www.xinhuanet.com/milpro/20260113/44f028c146664775bf8bede277211f1f/c.html)亦给出了舰长、宽与高。
- 094 型艇的数字属于公开资料估计。照片按维基共享资源当前文件页的美国政府公有领域标注收录，该文件上传后曾替换版本。游戏提取高背轮廓和成排舷孔，将甲板盖简化为关闭状态。
- 朱姆沃尔特级按海军公开英尺数据乘以 0.3048，保留一位小数。外观取自 2016 年海试实拍，两座楔形炮罩处于收纳状态。模型未表现此后改装。弗吉尼亚级取普通艇体的公开参数，未使用加长版尺寸。
- 瓦良格号取 2010 年近景中的双管炮塔、斜向圆筒、后桅格栅轮廓。照片页面署名为美国海岸警卫队 Pamela J. Manns。
- 基洛级参数按 NTI 表中的早期 877 型尺寸换算，单位为公吨和米；照片来源只确认是同级俄罗斯潜艇，未标明具体艇号。Photo: LA(Phot) Guy Pool/MOD. © Crown copyright 2018. Contains public sector information licensed under the [Open Government Licence v1.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/1/).
- 美国公务影像的公有领域标注以各实拍页为准。南昌舰与朱姆沃尔特号收录原尺寸照片，其余四图使用共享资源预览尺寸。照片不代表作者或所属机构认可本游戏。

## 模型复现与范围

运行 `blender -b --factory-startup -P tools/naval.py` 可重建 `art/naval.blend` 和 `public/models` 中六个模型。Blender 文件按国家分列，含预览摄影机、灯光与独立炮塔。导出前逐个检查网格是否存在非流形边和零面积面。所有 GLB 都以 +Z 指向舰艏，+Y 朝上，水线在 Y=0，纵向长度统一为 4 个游戏单位。水面舰上的 `Turret`，以及朱姆沃尔特号上的 `Turret2`，可绕局部 Y 轴转动。船底、舵、轴系、甲板零件和照片看不到的部位采用示意造型，不对应实物内部结构。
