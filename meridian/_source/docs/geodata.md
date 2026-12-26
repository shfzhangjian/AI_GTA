# 地球数据

游戏直接读取 `public/geo/world.json`。文件包含 195 个可选国家和 1,345 个城市或行政中心。可选名单参照[联合国会员国](https://www.un.org/en/about-us/member-states)和[常驻观察员国](https://research.un.org/en/unmembers/observers)。海外地区等地理单元没有单独的开局席位。中国有 39 个城市，包括北京、上海、广州、深圳、成都、西安、武汉。

## 地图与地名

底图矢量取自 [Natural Earth 1:50m Admin 0 – Countries](https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries-2/)。城市点位及中文名主要取自 [Natural Earth 1:10m Populated Places](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/)。两份数据采用 [Natural Earth 公共领域条款](https://www.naturalearthdata.com/about/terms-of-use/)。构建脚本对原始压缩包执行 SHA-256 校验。

地图按源数据的 `ADM0_A3_CN` 和 `SOV_A3` 字段组织游戏区域，再统一简化相邻多边形。南极洲和部分没有对应开局席位的区域不参与选国。小岛经过筛选，保留了距入选城市最近的岛屿。区域只保留外环，飞地、内湖和部分近岸城市的显示会有偏差。边界与行政中心是游戏所用的近似地理参考，未表达对争议地区的政治主张，不能用作测绘或导航。

每国的第一座城市为游戏主城，优先选首都。多首都国家只设一个主城，如南非使用比勒陀利亚。玻利维亚取苏克雷，斯里兰卡取科特，巴勒斯坦取行政中心拉姆安拉。[瑙鲁没有法定首都](https://www.mfa.gov.cn/web/gjhdq_676201/gj_676203/dyz_681240/1206_681592/1206x0_681594/)，游戏使用亚伦区，坐标参考 [GeoNames](https://www.geonames.org/2110418/yaren.html) 并四舍五入。赤道几内亚依照[迁都公告](https://www.guineaecuatorialpress.com/index.php/noticias/decreto_ley_por_el_que_se_declara_la_ciudad_de_la_paz_djibloho_capital_de_la_republica_de_guinea_ecuatorial)采用[拉帕斯](https://www.mfa.gov.cn/web/gjhdq_676201/gj_676203/fz_677316/1206_677510/)。补录的[拉帕斯](https://www.wikidata.org/wiki/Q1140136)和[恩吉鲁穆德](https://www.wikidata.org/wiki/Q142840168)坐标来自 Wikidata。其余城市按人工选定的重要城市、源数据人口估算和地图等级排序，按国家限制数量，不提供实时人口或经济数据。

## 数据格式

- `countries[]` 包含 `id`、`name`、`region`、`cities`、`outline`。国家标识使用三字母代码，例如 CHN、JPN、FRA。
- `cities[]` 包含 `name`、`lat` 和 `lon`。坐标单位为度，北纬和东经为正。
- `outline[]` 中每个数组为一个闭合外环，顶点为 `[经度, 纬度]`。
- `lines[]` 为绘制国界和海岸的独立折线，去掉了公共边的重复线段和 180 度经线上的闭合辅助线。较长的直线已加密，方便在球面绘制。

## 重新构建

运行游戏无需 Python 或联网。仅更新地图时，在项目根目录执行以下命令。

```powershell
python -m pip install "shapely>=2.1" opencc-python-reimplemented
python tools/geodata/build.py
```

脚本默认在临时目录读写原始文件。也可传入缓存目录，放入 [ne_50m_admin_0_countries.zip](https://naturalearth.s3.amazonaws.com/50m_cultural/ne_50m_admin_0_countries.zip) 和 [ne_10m_populated_places.zip](https://naturalearth.s3.amazonaws.com/10m_cultural/ne_10m_populated_places.zip) 即可离线重建。如上游文件已更新，请先核对字段、数据和版本，再更新校验值。
