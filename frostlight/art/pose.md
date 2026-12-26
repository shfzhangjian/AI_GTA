# 人物与姿势识别

游戏角色的静止姿势和运动动作均使用 `src/people.js` 中的 33 个三维关节点。游客和玩家共用同一套骨骼，角色正前方是本地坐标轴 −Z，+Y 为上，单位为米。行走和滑行时先分配脚落点，再计算髋部与膝盖的弯曲，座椅姿势以坐垫上表面为原点。游玩不需要摄像头。

可选体感模式由 `src/livepose.js` 提供。用户主动开启并允许摄像头权限后，Google MediaPipe Pose Landmarker Lite 在本地浏览器的工作线程识别一位玩家。游戏不请求麦克风，不保存或上传画面。人物识别不稳定时建议正对镜头，露出双肩和双手。下肢离开画面时角色恢复自然站姿，识别丢失时退回游戏动画。关闭体感会释放摄像头并停止模型线程。

## 行走和项目姿态

游园时按移动速度调整步幅与摆臂，转弯时交替抬脚，后退时反转踏步方向。支撑脚落地期间固定在世界坐标，腿部由髋、膝、踝逆向求解。跳跃落地时屈膝缓冲。滑冰时重心切换到支撑腿，另一条腿向外蹬出并收回。滑雪时身体前倾压低，随转向侧倾。联机时各端根据连续位置、速度和动作状态在本地重建姿态。

![行走、跑步、倒退、滑冰、跳跃与挥手的连续姿态](../qa/pose-sequence.jpg)

四个玩家位各自使用不同的起步相位、惯用手、步频、肩部朝向和屈臂幅度。同一视角下，其他角色由各自的运动状态独立驱动。行走、跑步与转身时，碰撞修正后的真实位移决定步速，避免撞上同伴后继续原地快速迈步。滑雪腾空、落地、制动和前倾时改变髋部高度与雪杖角度。脚部使用程序化逆向运动学，普通模式不采集真人动作。

![四人同步输入的姿态对照](../qa/pose-four.jpg)

## 复现与检查

从游戏源码目录执行以下命令。需已安装 npm 依赖和 Chrome。

- `node qa/pose-natural.mjs --render` 检查不同帧率的腿部长度、脚下滑移与髋部移动，渲染动作序列。
- `node qa/pose-four.mjs --inspect` 逐帧比较四名玩家的 33 点姿态，生成四人对照图。
- `node art/pose-check.mjs` 渲染多个服装与动作，保存至 `art/pose-preview.png`。
- `node art/pose-build.mjs` 将识别模块、浏览器 WASM 运行库和授权声明打包到 `public/pose`。已随项目提供模型文件。
- `node art/pose-live-check.mjs` 在临时本地服务器上运行模型。测试将前一项渲染的挥手角色用作模拟摄像头输入，检查识别结果、骨骼映射和关闭视频轨道，不调用设备摄像头。

## 来源

- [Google MediaPipe Pose Landmarker 开发文档和 33 个关键点定义](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker)
- [Google Pose Landmarker Lite 浮点 16 模型，第 1 版](https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task)
- [MediaPipe Tasks Vision 运行库](https://www.npmjs.com/package/@mediapipe/tasks-vision)，依赖版本由 package-lock.json 固定，授权声明见 `public/pose/LICENSE` 和 `public/pose/NOTICE`。

## 碰撞动作与面部

![四位玩家的表情](../qa/faces.png)

Z 开启人脸特写。四人按不同的脸颊、颌骨和五官尺寸建模。眼神、眨眼、眉毛和嘴形会随动作变化。蓝衣向后跌倒时抬高下巴让开围巾，粉衣侧身向前撑，橙衣单手接地，绿衣反向转肩，起身时机也不同。

![双板滑雪和滑冰时四位玩家的失衡与起身](../qa/pose-falls.jpg)

运动中的速度和碰撞方向决定轻微摇晃或摔倒滑行。滑雪时脚固定在双板上，膝盖弯曲后由髋部带动躯干逐步抬起。冰刀和雪杖随脚踝、手腕调整。程序用关节和器材轮廓检查相邻选手、护栏、障碍物及坡面，并在调整手腕后重新计算手肘位置。

`node qa/pose-falls.mjs --inspect` 逐帧检查左右两侧反应、根部高度、四肢长度和装备，生成上方姿势图。`node qa/sports-impact.mjs` 通过模拟转向输入检查碰撞距离、减速与恢复。
