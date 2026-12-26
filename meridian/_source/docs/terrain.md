# 区域战场数据与表现

三军版用游戏主城与重要城市的经纬度生成 1,345 份区域切片。地图尺寸为东西约 144 公里、南北约 96 公里，网格间隔 1.5 公里，共 97 × 65 个采样点。战斗在中央子区域进行。山脊方向、海陆分布、主河道、湖泊和大致城区来自公开数据。城市经营画面仍为独立的 Blender 示意场景。

## 来源

- NOAA National Geophysical Data Center，Amante, C. and B. W. Eakins (2009)，[ETOPO1 Global Relief Model](https://doi.org/10.7289/V5C8276M)，[Ice Surface 网格配准版 NetCDF](https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO1/data/ice_surface/grid_registered/netcdf/)。分辨率 1 弧分。按经纬度取最近高程，数据年代、海陆交界和原始网格会影响精度。
- Natural Earth [1:10m 地理数据](https://www.naturalearthdata.com/downloads/10m-physical-vectors/) 中的陆地区域、湖泊及河流与湖泊中心线，另用 [1:10m 城市范围](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-urban-area/)。遵循 [Natural Earth 公共领域条款](https://www.naturalearthdata.com/about/terms-of-use/)。
- 中心经纬度使用 [游戏城市表](geodata.md)。不访问在线地图或军事设施数据。

## 游戏处理

地理坐标经局部等距近似投影到网格，区域海拔上下限取中央区域的陆地采样值。面板水域率是海、湖、河网格占比，河道按网格加宽。面板的建成区为地图统计值。分辨率限制下，小岛、狭窄水道与近岸高度会有明显误差。海域占中央区域约 12% 以上时提供海空联战，高海域占比的岛城优先海战。海军在连通海面上移动，地面载具按地表坡度、路网及过水通道寻路。

为了适应即时战斗，游戏对相对高度做平滑、限幅和夸张，双方据点附近局部整平。建筑、道路、桥梁、树林、农田、据点、开局位置和战斗规则均由游戏生成。地貌分类属于游戏表现，不应据此推断真实环境。游戏内时间、射程、伤害和运动速度使用抽象数值，不能换算成现实性能。

## 重建与测试

在源码目录安装 Python 3、NumPy 和 Shapely 2，运行 `python tools/geodata/terrain.py`。首次执行会下载原始档案并释放约 0.94 GB 的 NetCDF 文件，原始缓存留在 cache/terrain。产物为 public/geo/terrain/index.json 与每国一份 gzip 压缩的 .bin。每座城市按原城市表序号存储小端有符号 16 位高程数组，随后是 8 位地类数组。取值 0 至 4 依次为陆地、海、湖、河和城区。运行 `node tools/terrain-test.mjs` 验证全部城市的数据长度、起点、终点及通路。
