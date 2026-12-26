# 战场环境

场景代码位于 `src/landscape.js`。使用米制的局部坐标，北向为负 Z。村庄、路网、林带、掩体、壕沟、山脊均为原创的游戏布局，未复原真实战役地形。平原、积雪、沙漠共用路网和目标区，植被、建筑和材质各有变化。地表与建筑通过几何和着色器结合绘制，树冠使用程序生成的透明枝叶片，远景使用交叉树冠片。

## 游戏接口

- `buildLandscape(scene, biome)` 支持 `green`、`winter`、`desert` 和 `chosin`。长津湖单独加入冻结的湖湾、覆雪山脊、低矮农舍与院墙。
- `height(x,z)` 取样当前地表。可玩范围为 X −100 至 100、Z −90 至 90。
- `destroy(x,z,r)` 生成局部凹陷和焦痕，倒伏树木、折损建筑，返回本次新毁坏的建筑数量。炮位平台保留平整高度。建筑破坏使用可重复的部件变换，未计算真实的结构承载力。
- `reset()` 恢复本局初始地表、建筑和植被，以便按事件时间线重演。
- `dispose()` 释放本场景实例、几何、材质与纹理。

## 本地材质来源

`public/terrain/` 下列六张 1K JPG 均来自 [Poly Haven](https://polyhaven.com/license)，依照 [CC0](https://creativecommons.org/publicdomain/zero/1.0/) 使用，可以随游戏再次分发。

- [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock)
- [Forest Ground 01](https://polyhaven.com/a/forrest_ground_01)
- [Gravelly Sand](https://polyhaven.com/a/gravelly_sand)
- [Red Brick 03](https://polyhaven.com/a/red_brick_03)
- [Roof Tiles 14](https://polyhaven.com/a/roof_tiles_14)
- [Rough Plaster Broken](https://polyhaven.com/a/rough_plaster_broken)

游戏运行时从本地资源加载，不需要连接上述网站。
