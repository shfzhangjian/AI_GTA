# 森林发条救援 · FOREST RESCUE

[**在线试玩**](https://shfzhangjian.github.io/AI_GTA/forest-rescue/) · [12 秒实机预览](https://shfzhangjian.github.io/AI_GTA/hub/previews/forest-rescue.mp4) · [下载离线版](https://shfzhangjian.github.io/AI_GTA/forest-rescue/ForestRescue.zip) · [首关 Blender 工程](./art/ForestRescue.blend) · [游戏大厅](https://shfzhangjian.github.io/AI_GTA/)

驾驶一辆只有蘑菇那么高的发条救护车，在林间接送小动物。车顶的金钥匙会随着路程转动，载着不同的乘客时，车子的加速、转弯和爬坡表现也会变化。

[![第一关，发条救护车停在木桥边，小兔等在树桩旁](./media/gameplay.jpg)](https://shfzhangjian.github.io/AI_GTA/forest-rescue/)

**直接选关**　[苔藓小径 · 小兔](https://shfzhangjian.github.io/AI_GTA/forest-rescue/) ／ [雨滴溪湾 · 小狐狸](https://shfzhangjian.github.io/AI_GTA/forest-rescue/?level=2) ／ [琥珀山坡 · 小熊](https://shfzhangjian.github.io/AI_GTA/forest-rescue/?level=3)

**离线游玩**　解压下载包，用浏览器打开 **森林发条救援.html**。文件自带三张地图、模型、林间环境声和机械音效，推荐使用支持 WebGL 2 的桌面 Chrome。第一次按键或点按后会响起林间鸟鸣。

## 第一趟出车

往左上方开，靠近爱心下的小兔。等小兔从车顶探出头，沿小路向右开过木桥，停在红顶医院门前。路边的木牌也会给你指路。救护车会自己靠边，小兔会跳下车。

| 操作 | 键盘 | 鼠标和触屏 |
| --- | --- | --- |
| 驾驶 | WASD 或方向键，方向与屏幕一致 | 按住并拖动，拖得越远开得越快 |
| 沿路前往 | — | 点小路、爱心或医院标记，再手动转向可以接管 |
| 上发条 | 按住空格，松开继续开 | 按住左下角金钥匙 |
| 慢行 | 按住 Shift | 缩短拖动距离 |
| 暂停、选关、重来 | Esc 或 P | 点右上角暂停 |
| 声音 | M | 点右上角喇叭 |
| 镜头远近 | C | — |

草地更费发条。发条用完可以原地上紧，途中没有倒计时。接到动物后，撞上障碍或在水洼里高速猛转会造成颠簸。每次颠簸会影响送达时的爱心评价，最少保留一颗。

* **苔藓小径**　先接小兔，熟悉草地阻力和窄桥。
* **雨滴溪湾**　小狐狸在积水弯道的另一头。进水洼之前先减速，湿路上转向和停车都需要更长的距离。
* **琥珀山坡**　小熊最重。过桥后可以走北边的陡坡，也可以沿南边缓坡绕行。上坡前记得补足发条。

## 项目内容

游戏采用固定角度的正交跟随镜头。Blender Cycles 输出林地彩色图与深度数据，Three.js 实时绘制救护车和动物。渲染时用深度判断桥栏和植物的遮挡。车辆模拟和林地建模共用道路控制点、坡面、河道与目标坐标。

- `src/levels.json` 包含三关布局。`src/drive.js` 处理驾驶、寻路、路面和碰撞。
- `src/models.js` 定义车辆与动物的 3D 模型。`src/view.js` 处理镜头、灯光与深度合成。
- `src/main.js` 控制关卡、输入和声音。`src/effects.js` 绘制雨滴、尘土、落叶和庆祝效果。
- `assets/` 保存已渲染地图、高度图及从 Sound 生成的三段游戏音频。
- `art/actors.glb` 可直接导入支持 glTF 的软件。[`art/ForestRescue.blend`](./art/ForestRescue.blend) 是可编辑的第一关场景，默认显示救护车和小兔。大纲视图中也有隐藏的小狐狸和小熊集合。按数字键盘 0 可切换相机视角，F12 可渲染。
- `checks/` 保存驾驶模拟、键鼠与触屏、通关和离线验证脚本。

## 重新构建

使用 Node.js 22，在项目根目录运行以下命令。仅修改游戏逻辑或界面时无需重新渲染地图。

```sh
npm ci
npm run build
python3 -m http.server 8080 --bind 127.0.0.1
```

在本目录启动后访问 <http://127.0.0.1:8080/>。构建会生成按关卡加载资源的 `index.html` 和可以直接打开的 `森林发条救援.html`。运行 `npm run pack:offline` 可更新离线下载包。

`npm run check` 验证路径、载重和抓地力。`npm test` 使用本机 Chrome 进行交互与通关验证。`npm run release` 重新打包，并在断网浏览器环境下检查最终 HTML。

若要验证整个游戏大厅，在仓库根目录启动静态服务器，再回到 `forest-rescue/` 执行 `node checks/pages.mjs http://127.0.0.1:8080/`。脚本会检查首页预览、下载包、搜索、首关送达和另外两关的直达链接。

### 重建 Blender 场景与地图

以下命令适用于安装了 Blender 5.2、Python 3、cwebp 和 Node.js 的 macOS。其他平台可将 Blender 的路径替换为本机安装路径。首关使用 save 选项保存场景，其他两关可按需加上相同的选项。重渲染会更新项目中相应的生成文件。

```sh
mkdir -p work
python3 -m venv .venv
.venv/bin/python -m pip install numpy Pillow OpenEXR
BLENDER=/Applications/Blender.app/Contents/MacOS/Blender
"$BLENDER" -b --factory-startup --python-exit-code 1 --python art/grove.py -- 0 final save
"$BLENDER" -b --factory-startup --python-exit-code 1 --python art/grove.py -- 1 final
"$BLENDER" -b --factory-startup --python-exit-code 1 --python art/grove.py -- 2 final
.venv/bin/python art/package.py 0final 1final 2final
npm run models
"$BLENDER" -b --factory-startup --python-exit-code 1 --python art/tableau.py
npm run build
python3 -m http.server 8080 --bind 127.0.0.1
```

在本目录启动后访问 <http://127.0.0.1:8080/>。构建会生成按关卡加载资源的 `index.html` 和可以直接打开的 `森林发条救援.html`。运行 `npm run pack:offline` 可更新离线下载包。

`art/tableau.py` 将游戏中的模型放进第一关，生成可编辑的 Blender 场景和一张无界面渲染图。若要改动关卡，优先编辑 `src/levels.json` 与建模脚本。直接在成品 .blend 中移动对象只会影响那份场景。

Three.js 的许可见 `THREE-LICENSE.txt`，浏览器版同时内嵌该许可。
