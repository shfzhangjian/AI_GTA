# Blender 机甲原件

用 Blender 5.2.1 打开任意一份 .blend。空格播放，拖动时间轴可逐帧查看变形。第 0 帧是人形，第 48 帧完成变形。动画每秒 30 帧，游戏正向与逆向共用同一套关键帧。按 F12 用内置的 Cycles 摄影棚渲染当前帧。摄影棚在编辑视口中隐藏，游戏模型不包含灯具和地面。

| 文件 | 机械动作 |
| --- | --- |
| [bastion.blend](bastion.blend) | 手臂和小腿翻平拼接两侧履带，肩甲导弹舱朝上，背部双炮前倾就位。 |
| [falcon.blend](falcon.blend) | 蹬地跃起，双腿向后收成引擎，机翼向两侧展开，座舱翻至机背。 |
| [lancer.blend](lancer.blend) | 四肢张开支撑，机身降低，肩炮移至背部中央并逐级伸长。 |
| [viper.blend](viper.blend) | 迅影的双肩轮沿相反方向落下并对齐，手臂锁成前叉，小腿折到后轮上方，组成突击摩托。 |
| [atlas.blend](atlas.blend) | 震岳的螺旋钻从背后越过头顶，四个滚轮翻出落地，钻头水平锁定后加速旋转。 |
| [mantis.blend](mantis.blend) | 螳刃前爪向外翻转，备用腿从背甲两侧展开，六个支点触地。 |

模型沿 Blender 的 −Y 轴朝前，导出后为 glTF 的 +Z，原点位于脚底。材质 TeamBlue、TeamDark、TeamLight 和 Glow 用于游戏内换色。Alloy 的装甲与金属色来自网格的 Color 属性。每个关节的刚性零件合并为一个可编辑网格。HipLink、Clavicle 等液压连杆的变换根据两端关节位置逐帧烘焙。

## 重新生成

generate.py 提供共用的装甲构件、动画导出和渲染设置，extra.py 定义迅影、震岳和螳刃的模型和动作。生成脚本会覆盖同名 .blend 和 ../public/models/*.glb。手工编辑后请先另存副本。在此目录运行以下命令。

```sh
# macOS，重建全部机型
./run.command

# 只重建战斗机，额外渲染站姿、过渡帧、完成姿态三张预览图
./run.command falcon --preview

# 其他平台，要求命令行可调用 Blender 5.2
blender -b --factory-startup --python-exit-code 1 -P generate.py -- bastion falcon lancer viper atlas mantis
```

在项目根目录安装依赖后，运行 `node blender/check.mjs`。该脚本用游戏的 Three.js 加载器检查导出的动画时长、关节轨道、配色材质、每一帧的离地间隙和两种姿态的尺寸。若修改了 GLB，还需在根目录重新构建游戏。
