# 潮汐 · 美术制作单
目标是离线 PC WebGL 2 游戏。人物按 1.75 米比例制作，角色目标低于 35,000 三角面，脚底原点，骨骼驱动行走。海战模型按米建模、水线原点，主舰约 94.5 × 18 米，目标 30,000 三角面。陆战车辆、步枪、仓库单件目标 20,000 三角面内，原点分别为履带底部、机匣和建筑基底。顶点分色和材质为主，地表使用程序纹理。战场比例、移动和射速为小规模游戏调节。使用 Blender 后台 Python 生成可编辑源文件，输出 GLB 后检查朝向、动作、实机加载和双视角。由 Blender Director、历史环境与策略模拟工作流组织。

## 模型依据

[arsenal.blend](../assets/arsenal.blend) 内含以下六个独立集合，按水线、车轮底、枪机或建筑地面设定原点。船体和车辆以 Blender 的正 Y 为前方，导出后朝负 Z。数值为 GLB 的三角面数量。

| 资产 | 三角面 | 依据和取舍 |
| --- | ---: | --- |
| 定远级铁甲舰 | 10,957 | 参照[中国航海博物馆资料](https://www.shmmc.com.cn/mup/pdf/20210310124756_9146.pdf)和[香港教育局战例资料](https://www.edb.gov.hk/attachment/sc/curriculum-development/kla/pshe/references-and-resources/chinese-history/war8_sc.pdf#page=12)给出的舰长、舰宽、两座斜置双联主炮等特征。省略舱室及部分索具。海战共用舰型，未按原始战斗序列为每艘舰单独建模。 |
| 蒸汽巡洋舰 | 10,413 | 模拟日方巡洋舰队，使用通用舰体与三烟囱剪影。没有把模型认定为一艘特定历史舰。 |
| 九五式轻战车 | 3,536 | 参照[澳大利亚战争纪念馆的修复记录](https://www.awm.gov.au/about/our-work/projects/ha-gotype95lighttankconservation)，包含炮塔、主炮、每侧四个负重轮。可作为游戏增援，或在相应战役选用驾驶与炮位。 |
| 运输车 | 1,820 | 采用三轴底盘和帆布篷。用于后期部分关卡，不据此推断该场战斗实际车型。 |
| 木托步枪 | 492 | 参考[中正式步骑枪资料](https://m.krzzjn.com/show-1188-70984.html)的整体长度与木托外形。该枪用于旧式长枪的代用陈列，第一人称有单独的近景模型。 |
| 四行仓库 | 7,092 | 参照[上海建筑设计研究院修缮记录](https://www.siadr.com/projectdetails/5c3d7dd0e4d1cc0728c7c61d/)及[苏州河工业建筑资料](https://sh.people.com.cn/n2/2025/0127/c134768-41122930.html)。仓库安排在河北岸，建筑体量和门窗已简化。 |

人物详见[服装与动画](figures.md)。部队与图鉴共用部分 GLB。手臂、沙袋、展厅、远山、普通街屋和桥梁用 Three.js 生成。封面与阶段插图由图像模型绘制，不用作历史照片或识别军舰配置的依据。

## 地图及授权

底图取自 [Natural Earth 1:50m 自然地理矢量](https://www.naturalearthdata.com/downloads/50m-physical-vectors/)，原始 GeoJSON 来自 [Natural Earth Vector 仓库](https://github.com/nvkelso/natural-earth-vector/tree/master/geojson)。保留陆地、湖泊及河道，裁切经度 86° 到 145°、纬度 8° 到 56°。战史地图使用等距圆柱投影的近似形式，不展示政区、战线或部队调动。地点与战场脚本分开维护。

界面字体使用 Ma Shan Zheng，渲染引擎使用 Three.js。许可证随 [LICENSES.txt](../LICENSES.txt) 和离线 HTML 分发。

## 近景、图鉴和实际操作

[补充工程](../assets/collection.blend)内的双联主炮、汉阳造、三八式和 ZB 26 为独立展品，按上述顺序导出后的三角面数为 14648、4216、4496、6684。参照物与适用场景见[图鉴说明](archive.md)。在游戏目录执行 `blender -b --factory-startup -P blender/weapon_detail.py` 可从头生成这四件资产。会覆盖同名文件，修改过的工程应另存。

第一人称手臂与武器由 [weapon.js](../src/weapon.js) 生成。枪托、枪机、照门与表尺采用分层材质，机件运动和装填由开火时间及装填进度驱动。形制参考年代筛选，视野可见的手部和舰炮瞄具经过游戏化调整，未依据某件馆藏逐件测绘。第三人称受击和倾覆表现使用程序化位移与旋转。海面波浪、天空、山体和战地火光是氛围表现，不能据此判断战场的真实海况、天气及损失记录。

[射弹测试](../test/projectiles.cjs)验证飞行、下坠、散布、移动命中、掩体、水面、爆炸与过期清理。[实机联调](../test/field.cjs)通过浏览器操作离线页面，捕获展品、开火、瞄准和装填画面，并检查音乐与声效是否解码、触发。配乐及拟音由 Sound 为本项目生成，游戏引擎另外合成环境噪声与近景冲击声。音频混音见 [sound.js](../src/sound.js)。

## 0.3 实机与部署

图鉴按事件筛选。人物与装备经 [deploy.js](../src/deploy.js) 验证，联机输入也会检查型号和战场。第三人称武器与炮塔由 [mounts.js](../src/mounts.js) 挂接。驾驶舱及火炮用 [cockpit.js](../src/cockpit.js) 绘制。制服、五官与步态细节见 [portrait.js](../src/portrait.js) 和 [run.js](../src/run.js)。建筑破损、街道与植被由 [scenery.js](../src/scenery.js) 与 [details.js](../src/details.js) 组织。

[arms.js](../src/arms.js) 定义四支枪、战车炮和两种舰炮的游戏参数。射击使用独立音色与节奏，共用部分声音素材并合成瞬态。载具引擎及机械素材收录在第三个音色库 drive.mp3。画面中的远处炮击是战场氛围特效，命中和伤害由对局中的射弹判定。

行走和驾驶采用有朝向的矩形包围体及连续扫掠。场景遮挡物由 [obstacles.js](../src/obstacles.js) 统一设置。射弹可穿过桥栏缝隙，人员需从桥面通过。下车先检查两侧可用空间与离车路径。开火前检测近处掩体，跟随镜头被遮挡时收近或退回第一人称。房屋、人物、车辆、火炮和装饰物没有逐面碰撞，测试只覆盖已列场景。

[图鉴部署测试](../test/issued.cjs)、[武器和碰撞测试](../test/arms.cjs) 与 [集团冲锋测试](../test/charge.cjs) 可分别执行。查看[全套测试日志](../test/verification.log)或[实机录制说明](reel.md)。
