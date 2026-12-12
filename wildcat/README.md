# 野猫 · 太平洋空战

[立即试玩](https://shfzhangjian.github.io/AI_GTA/wildcat/) · [实机短片](https://shfzhangjian.github.io/AI_GTA/wildcat/preview/flight.mp4) · [下载离线版](https://github.com/shfzhangjian/AI_GTA/raw/refs/heads/main/wildcat/index.html) · [全部作品](https://shfzhangjian.github.io/AI_GTA/)

驾驶一架以 F4F 野猫为原型的舰载战斗机，从甲板滑跑升空，在群岛上空拦截三架来袭的敌机。第一批敌机被击退后，你可以带着机体损伤继续迎战，也可以掉头寻找航母，挑战返舰着陆。

[![野猫战斗机在航母甲板上待命，点击开始游戏](preview/menu.jpg)](https://shfzhangjian.github.io/AI_GTA/wildcat/)

## 第一次出击

1. 保持默认的「辅助」模式，点击「开始出击」。按住 **W** 约两秒，油门加满后即可松开。飞机会自动抬头离舰并收起起落架。
2. 按 **C** 在追尾、座舱和远景之间切换。在座舱按 **H** 隐藏界面，可以观察机内仪表的变化。
3. 长按 **F** 跟随金色标记的目标，按 **Tab** 切换目标。准星出现「开火」时按空格。连续开火会过热，需要等待冷却。
4. 选择「挑战返舰」后，沿蓝色引导圈返回航母。也可以一直按住 **F** 辅助返舰，直到飞机在甲板上停稳。

手动模式需要根据游戏提示抬头离舰、收放起落架和修正机翼倾斜。两种模式都会模拟失速、低空碰撞和机体受损。

| 甲板滑跑 | 座舱与仪表 |
| --- | --- |
| [![飞行甲板与护航舰](preview/deck.jpg)](preview/deck.jpg) | [![座舱内的仪表与前方跑道](preview/cockpit.jpg)](preview/cockpit.jpg) |
| **空中拦截** | **转弯追击** |
| [![海面上空拦截来袭编队](preview/intercept.jpg)](preview/intercept.jpg) | [![群岛上空转弯追击](preview/bank.jpg)](preview/bank.jpg) |

## 操作

| 按键 | 游戏动作 |
| --- | --- |
| W / S 或滚轮 | 调节油门 |
| ↑ / ↓ | 抬头 / 俯冲 |
| A / D 或 ← / → | 左右倾侧 |
| Q / E | 微调方向 |
| 鼠标右键拖动 | 控制俯仰与倾侧 |
| 空格或鼠标左键 | 开火 |
| Tab | 切换目标 |
| 长按 F | 跟随目标或辅助返舰 |
| G | 收放起落架 |
| C | 切换视角 |
| 长按 V / B | 放大视野 / 外部视角向后看 |
| H / M | 隐藏飞行界面 / 静音 |
| Esc | 暂停或继续 |
| R | 暂停或结算时重新出击 |

手机建议横屏游玩。左侧摇杆控制方向，油门键控制速度，右侧按钮可以跟随和开火。设置中可调画面精度、音量、镜头震动与受击闪光。偏好与最佳成绩保存在当前浏览器本地。

## 运行与开发

用支持 WebGL 2 的新版 Edge 或 Chrome 打开。下载后双击 `index.html` 即可离线游玩，游戏所需的代码、字体、模型生成程序和音效都在同一文件里。若帧率偏低，可在设置里把画面精度调为「均衡」或「流畅」。

修改源码时，在本目录用 Node.js 22 和 npm 执行以下命令。

```sh
npm ci
npm run build
npm test
```

`npm run build` 生成可直接发布的 `index.html`。装有 Microsoft Edge 的环境还可以运行 `npm run test:browser` 检查起飞、交战、返舰和重开，用 `npm run test:realtime` 体验离线成品的实时流程。

场景和模型用 Three.js 生成，飞行界面使用 Canvas，声音由 Web Audio 合成。飞行模型考虑惯性、重力、阻力和失速。机型、仪表、交战和返舰过程均为游戏化模拟，故事与任务为虚构设定。第三方库和字体的许可信息随单文件一并提供。
