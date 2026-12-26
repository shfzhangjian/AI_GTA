# 净时光 3D · 轮胎工坊

[轮胎工坊试玩](https://shfzhangjian.github.io/AI_GTA/soft-sweep/?tyre=road) · [清洁工作台](https://shfzhangjian.github.io/AI_GTA/soft-sweep/) · [胎压与拔钉实录](https://shfzhangjian.github.io/AI_GTA/soft-sweep/gameplay.mp4) · [详细玩法与技术说明](./src/README.md)

![湿润胎面上，拔钉钳正在夹起钉子](../hub/art/soft-sweep.webp)

### 跟着气泡找漏点

1. 按 **5** 拖动轮胎找钉子，或者按 **Q / E** 滚到下一处。按 **4** 喷肥皂水，看哪些地方会不断冒泡。
2. 按 **1** 夹住钉子，左右晃松，再向上拖出。先按 **V** 看胎侧，观察轮胎瘪下去时接地面积的变化。拖动胎面观察挤压和回弹，按 **P** 慢慢充气。再按 **V** 返回，按 **2** 对准漏气孔按住，塞入胶条。
3. 按 **3** 横向划刀切平，最后按 **4** 重新喷水，观察一秒。每个孔都通过复检才完成。点气压表或按 **P** 补气。

可选 [静音公路胎](https://shfzhangjian.github.io/AI_GTA/soft-sweep/?tyre=road)、[全地形越野胎](https://shfzhangjian.github.io/AI_GTA/soft-sweep/?tyre=offroad) 和 [冰雪防滑胎](https://shfzhangjian.github.io/AI_GTA/soft-sweep/?tyre=snow)，共 18 个待修补的位置。金色螺钉、六角螺栓、平头钢钉、滚花销钉和锈蚀铁钉有不同的长度、倾角、咬合深度和摩擦声音。实录展示五种钉子的拔出过程，漏气部分加速，重复补孔步骤经过剪辑。所有参数只用于游戏。

### 切回清洁

点左上角菜单切换 14 个清洁场景。用毛刷轻扫键盘，喷湿玻璃后甩落毛尖水珠，或给灶台打泡再冲净。**B** 切换刷毛特写，按住空格临时加压。滚轮缩放，右键环绕，中键平移。手机可以双指缩放，并用屏幕工具栏操作。

### 离线与开发

将本目录的 `index.html` 保存到本机，在支持 WebGL 2 的 Chrome 或 Edge 中双击打开。模型、材质和拟音都已内嵌。使用 Node.js 在本目录下构建和测试时，先进入源码目录。

```sh
cd src
npm install
npm run build
npm test
```

构建会生成 `src/净时光3D-轮胎工坊版.html`。发布时把这个文件复制为上一级的 `index.html`。可编辑的键盘和刷毛模型在 [source](./src/source) 中。
