# 人物模型与服饰依据

五名军人和一名档案整理员均为原创游戏模型。面部和衣物采用简化造型，便于在战场上辨认阵营与时代。没有采用真实人物肖像、扫描数据或第三方角色网格。

## 沈秋禾与受降记录

[沈秋禾](../assets/archivist.glb)是虚构的成年女性档案整理员。她梳低发髻，穿青色立领布衫和深色长裤，斜挎文书袋，双手捧档案簿。身高约 1.63 米，全身 9,752 个三角面，绑定 20 根骨骼。她只包含站立和行走动画，没有武器或开火动作。

服装造型参考[台湾历史博物馆所藏蓝棉质立领大襟女衫](https://collections.nmth.gov.tw/CollectionContent.aspx?a=132&rno=2005.010.0023)和[岭南衣裳博物馆的民间女装资料](https://lingnancostume.gdut.edu.cn/jczs/jdtp/gdhqfs.htm)。服装、发式和皮包为剧情设计，无统一档案员着装的史料依据。

[沈秋禾的 Blender 源工程](../assets/archivist.blend)单独保存。重新生成该角色时，使用下方命令即可保留五名军人模型。

```powershell
& 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe' --background --factory-startup --python-exit-code 1 -P ./blender/figures.py -- --archivist
```

## 五套军人造型

![Blender 渲染的五套人物，从左至右依次为清军陆战兵、北洋水兵、明治步兵、抗战时期中国与日本步兵](../test/figures.png)

| 游戏资产 | 造型依据与取舍 | 含帽高度 | 三角面 |
| --- | --- | ---: | ---: |
| [qing.glb](../assets/qing.glb) | 甲午时期清军陆战兵。深蓝短褂、红色镶边、小布帽、辫发、圆形“勇”字标记 | 1.755 米 | 11,920 |
| [sailor.glb](../assets/sailor.glb) | 北洋水兵。蓝布短衣、宽檐草帽、飘带和方形胸补 | 1.748 米 | 9,028 |
| [meiji.glb](../assets/meiji.glb) | 明治陆军步兵。深蓝军服、黄帽墙、红领和裤缝饰条 | 1.743 米 | 11,160 |
| [chinese.glb](../assets/chinese.glb) | 抗战时期中国军队。灰蓝布军装、布帽、绑腿、弹盒与背囊 | 1.744 米 | 12,156 |
| [japanese.glb](../assets/japanese.glb) | 抗战时期日本陆军。土黄军装、钢盔、下颏带、背包和绑腿 | 1.756 米 | 11,380 |

## 史料与局限

- [台北市立文献馆所藏淮勇军衣](https://collections.culture.tw/tpechr_collectionsweb/collection.aspx?GID=M2MGMNMD)的馆方说明带有“疑为”的限定。模型参考圆形胸布，省略具体营哨，单个“勇”字用于远景辨识。服色参照[淡水古迹博物馆调查研究报告，第 147 页](https://www.tshs.ntpc.gov.tw/files/file_pool/1/0L293400885985149354/%E6%B8%85%E6%B3%95%E6%88%B0%E7%88%AD%E6%BB%AC%E5%B0%BE%E4%B9%8B%E5%BD%B9%E8%AA%BF%E6%9F%A5%E7%A0%94%E7%A9%B6%E8%A8%88%E7%95%AB%E7%AC%AC%E4%BA%8C%E6%9C%9F%EF%BC%8D%E5%9C%B0%E7%90%86%E8%B3%87%E8%A8%8A%E7%B3%BB%E7%B5%B1%28GIS%29%E5%85%88%E6%9C%9F%E8%AA%BF%E6%9F%A5%E7%A0%94%E7%A9%B6%20%E6%88%90%E6%9E%9C%E5%A0%B1%E5%91%8A%E6%9B%B8.pdf#page=147)所录早期淮军衣服。
- [《北洋海军军服考》](https://www.thecover.cn/news/101517)提到水兵胸补与舰名制度。[1891 年访日材料的转引](https://blog.skk.moe/post/research-on-drying-clothes-on-main-gun/)提及浅蓝衣和草帽。模型以色块示意胸补文字，没有指定舰名。水兵持枪造型用于登陆与警戒情境，舰上常规作业需替换姿态和手持物品。
- 明治步兵参照[1894 年日本陆军士兵照片](https://commons.wikimedia.org/wiki/File:JA_Soldier_in_1894.JPG)与[1895 年照片](https://commons.wikimedia.org/wiki/File:Japanese_soldiers_of_the_Sino_Japanese_War_1895.jpg)，服色采用[明治期军服资料](https://en.wikipedia.org/wiki/Uniforms_of_the_Imperial_Japanese_Army)所述深色版本。[麻省理工学院的历史图像研究](https://visualizingcultures.mit.edu/throwing_off_asia_01/pdf/toa2_essay_03.pdf)也展示了浅色夏装，当前只实现一套。
- [兰州八路军办事处纪念馆的单兵装备介绍](https://www.lzbljbscjng.com/html/2023/guanzhang_0915/1170.html)明确指出军服配色随时间和供应条件变化。[国民革命军陆军制服资料](https://www.junpin360.com/html/2015-12-01/4621.html)记述了不同单位的服色差异。游戏采用一种灰蓝色方案，未逐支部队制作军服、臂章与季节变化。
- 日本陆军钢盔轮廓及正面金属星参考[加拿大 CSS 军需博物馆实物说明](https://servicebattalion.ca/museum-artifact/helmet-type-92-japanese-second-world-war/)。军服和携行具为概括造型。
- 五套角色共用木托步枪的基础网格，枪身长度和色调有所区别。未按每场战斗的真实配发清单复刻具体枪型、弹具或射击动作。

## 编辑和验证

[Blender 源工程](../assets/soldiers.blend)内五套角色按表格顺序并排放置。每个角色包含一个可编辑的蒙皮网格、一套 21 骨骼的骨架和一份顶点色材质。工程保留 UV，导出时略去未参与着色的 UV 数据。每个顶点最多受两根骨骼影响。步枪与双手分别绑定，射击动画通过双段手臂的运动学约束烘焙。

| 片段 | 时长 | 用途 |
| --- | ---: | --- |
| Idle | 2 秒 | 持枪站立、呼吸和转头 |
| Walk | 1 秒 | 原地两步，躯干和双腿联动，由游戏控制实际位移 |
| Fire | 0.5 秒 | 已抵肩持枪、后坐和回正，建议与站立或行走淡入淡出 |

在 Blender 非线性动画编辑器中可以切换同名轨道，保持单条轨道启用。GLB 使用米制坐标、Y 轴向上、正 Z 为前方，原点在双脚间地面。Three.js 多实例应独立克隆骨架，各用自己的动画混合器。

从项目根目录重新生成全部角色会覆盖同名源工程及 GLB，请先保留手工编辑过的版本。导出脚本适用于 Blender 5.3。

```powershell
& 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe' --background --factory-startup --python-exit-code 1 -P ./blender/figures.py
```

已对导出文件回读检查骨骼、蒙皮权重、片段时长和关键帧首尾，并检查 Blender 中的多视角姿态。以 0.05 毫米的共面检测容差检查静止网格，未发现无权重顶点、退化面、反向网格或悬浮部件。衣物、袖口与配件保留相接的内部封盖，极近距离和动画过渡中仍可能出现局部穿插。模型未制作布料模拟、单独手指控制、面部表情或动作捕捉。
