# 海岛地形数据

游戏包内置 8 份海岸与地势数据，海战和空袭共用其中一份。正常游戏和构建无需下载外部资源。图块为地貌素材，游戏使用独立的虚构地图比例、名称与阵营。

- [GSHHG 2.3.7](https://github.com/GenericMappingTools/gshhg-gmt/releases/tag/2.3.7) 的全分辨率陆地多边形用于生成海陆掩模。原始数据与修改后的海岸层按 LGPL 3.0 或更新版本提供。
- [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 的 Terrarium 高程瓦片用于生成陆地起伏。来源及许可证见 [TERRAIN-CREDITS.txt](../../TERRAIN-CREDITS.txt)。

## 重新生成

在本目录执行。需要 Python 3、curl、unzip。下方示例适用于 macOS 与 Linux。地形数据按图编号转换，地图脚本省略真实地名。高程服务更新后生成的数据可能略有变化。

```sh
python3 -m venv .venv
.venv/bin/python -m pip install numpy scipy 'shapely>=2.1' 'pyshp>=3' pillow
curl -fL https://github.com/GenericMappingTools/gshhg-gmt/releases/download/2.3.7/gshhg-shp-2.3.7.zip -o gshhg.zip
echo "8dbbe7e071e77e9e75f2d639239099ebca8d5c16d6a07df8169729d49f15cf41  gshhg.zip" | shasum -a 256 -c -
unzip -o gshhg.zip 'GSHHS_shp/f/GSHHS_f_L1.*'
.venv/bin/python dem.py
.venv/bin/python coast.py
.venv/bin/python pack.py
cd ../..
npm run build
node tests/missions.mjs
```

`dem.py` 将瓦片解码为高程，`coast.py` 将岸线投影到 768 × 576 网格，`pack.py` 缩放小岛、压缩高差，写入 `src/island-data.js`。选择出生区域时使用的是掩模连通分量编号，若切换岸线版本，需要重查编号。地形缓坡、港区地基、建筑和单位由游戏在加载时生成。
