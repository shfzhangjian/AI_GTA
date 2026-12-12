# 钢城震场 · 马鞍山驾驶沙盒

[在线试玩](https://shfzhangjian.github.io/AI_GTA/steel-city/) · [下载离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/steel-city/index.html)

从湖南路开跑车到湖边，换快艇穿过雨山湖，再驾驶水上飞机从长江起飞。还可操控履带推土车拆除建筑。中文界面，城市布局为模拟场景。 地标和道路经过游戏化处理，普通建筑由程序生成，尚未按真实楼栋坐标还原。

## 第一次驾驶

按 G 打开载具库，选择「江鸥」。按住 W 滑水加速，速度足够后按空格爬升。用 A / D 转弯，C 下降，S 减速。按 V 切换视角，R 复位。自由模式下靠近载具按 E 上下车。

| 江鸥 · 水上飞机 | 逐浪 · 运动快艇 |
|---|---|
| ![江鸥](0.jpg) | ![逐浪](1.jpg) |
| 赤焰 · 双门跑车 | 铁甲 · 履带推土车 |
| ![赤焰](2.jpg) | ![铁甲](3.jpg) |

地面和水面驾驶使用 WASD。空格在跑车上是手刹，在快艇和推土车上用于制动。

## 本地运行与开发

下载本目录的 index.html 后用支持 WebGL 的浏览器打开。模块化源码位于 [src](src/)，可在该目录执行 `python -m http.server 8000` 后访问 http://localhost:8000/ 。修改源码后需要同步更新单文件版。附 [Three.js 许可](src/LICENSE-three.txt)。
