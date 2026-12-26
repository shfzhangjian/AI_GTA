# 航空装备资料

五种机型均有对应国家使用记录。下表参数供图鉴对照，游戏中的生命值、伤害、行动距离和单位比例单独设定。公开资料未完全一致的机型注明为估值。三架战斗机都按收起起落架的飞行姿态建模，直升机保留机轮。Blender 工程内嵌全部五张照片，可在图像编辑器中按文件名查看。

## 型号与外形取舍

| 国家和机型 | 实际使用记录与公开参数 | 对照照片后的造型决定 |
|---|---|---|
| 中国歼-20 | [新华社空军展示报道](https://english.news.cn/20221108/dc8b6d4a07694a6c8097af7b727d4959/c.html) · [PlaneSizes 估值及估计说明](https://planesizes.com/aircraft/chengdu-j-20/) | 细长前机身、前翼、后掠三角翼、腹鳍、双圆喷口。单座型约长 21.2 米、翼展 13 米、高 4.7 米。 |
| 中国直-10 | [中国军网陆航训练照片](https://eng.chinamil.com.cn/2025xb/B/16415545.html) · [公开尺寸](https://armedforces.eu/air_forces/helicopter/CAIC_Z-10) · [旋翼外形资料](https://en.wikipedia.org/wiki/Changhe_Z-10) | 阶梯式双座舱、侧面突出短舱、窄尾梁、绿棕色块。约长 14.15 米、主桨直径 13 米、高 3.85 米。 |
| 美国 F-22A | [美国空军基地 F-22 资料单](https://www.jble.af.mil/Portals/46/F-22%20Fact%20Sheet.pdf#page=3) | 金色舱盖、浅色翼缘、后置尾平面和扁平喷口。单座，长 18.9 米、翼展 13.6 米、高 5.1 米。 |
| 俄罗斯苏-57 | [俄罗斯联合航空制造集团交付通报](https://www.rostec.ru/en/media/news/uac-has-delivered-a-batch-of-the-su-57-and-su-35s-to-the-aerospace-force/) · [百科尺寸汇编](https://en.wikipedia.org/wiki/Sukhoi_Su-57#Specifications_(Su-57)) | 参考航展原型机的宽翼身、直立面与较宽的发动机间距。蓝灰像素迷彩经过简化，未复刻特定机号。单座，长 20.1 米、翼展 14.1 米、高 4.6 米。 |
| 俄罗斯 Ka-52 | [垂直飞行学会资料库](https://vertipedia.vtol.org/aircraft/getAircraft/aircraftID/161) · [尺寸表](https://www.flugzeuginfo.net/acdata_php/acdata_ka52_en.php) | 并列双座、宽圆机头、上下两层三叶旋翼和无尾桨轮廓。全长 16 米，机身长 13.53 米，主桨直径 14.5 米，高 4.95 米。 |

## 实拍照片和许可

照片来自 Wikimedia Commons。除苏-57 使用原始文件外，其余均采用图片库直接提供的 960 像素预览版本，未裁剪或添加标注。照片沿用各自的许可，单独存放在 public/photos。模型使用独立几何与顶点色，不含实拍照片纹理。

| 文件 | 作者与原图页 | 许可 |
|---|---|---|
| Air_J20.jpg | [Alert5，2016 年珠海航展](https://commons.wikimedia.org/wiki/File:J-20_at_Airshow_China_2016.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| Air_Z10.jpg | [乘号同学，2018 年珠海航展](https://commons.wikimedia.org/wiki/File:Z-10_at_ZhuHai_Air_Show_2018.jpg) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Air_F22.jpg | [U.S. Air Force，2005 年飞行训练](https://commons.wikimedia.org/wiki/File:F22_Training.jpg) | 美国联邦政府作品，在美国为公共领域。公开影像不表示美国国防部认可本游戏。 |
| Air_Su57.jpg | [President of Russia，2019 年莫斯科航展](https://commons.wikimedia.org/wiki/File:Su-57_052_and_Su-57_051_in_MAKS_2019.jpg) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Air_Ka52.jpg | [Fedor Leukhin，2015 年飞行照片](https://commons.wikimedia.org/wiki/File:Russian_Air_Force_Kamov_Ka-52_%2819443796929%29.jpg) | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |

## 重新生成

在项目根目录运行以下命令。脚本将空场景中的五套模型单独导出后，再排布为摄影棚预览工程。

```powershell
& "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --factory-startup --python-exit-code 1 -P tools/air.py
```

每架战斗机使用一个网格。两架直升机各使用三个网格，直-10 的主旋翼与尾桨节点为 Rotor 和 TailRotor，Ka-52 的上下两副旋翼节点为 Rotor 和 Rotor2。所有 GLB 的机头均朝向 +Z，Y 轴向上。
