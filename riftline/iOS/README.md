# 裂境行动 iOS 版

使用 Xcode 打开当前文件夹中的 [Riftline.xcodeproj](Riftline.xcodeproj)。保留上一级目录里的 index.html、src、assets 和 vendor。工程直接将这四项复制进应用包，无需在 iPhone 上安装 Node.js 或 Blender。

## 游玩

- 单人模式由 WKWebView 从 App 内的只读资源加载。点「作战地图」选择六张离线地图之一。无需在手机浏览器中手动切换全屏。
- 联机时启动电脑端的局域网服务，手机连接同一 Wi-Fi。在「多人联机」填入电脑上的私网 IPv4 地址与端口，或直接粘贴 HTTP 房间邀请链接。地址会记住上次成功连接的服务器。可在大厅点击右上角信号图标切换服务器或返回离线大厅。流量局限于所选局域网服务，请选择可信房主。
- iOS App 使用原生偏好设置同步离线和联机的角色选择、七套武器附件配装、自定义摇杆与八个动作键布局。账号代号、其他设置和本机战绩分别存储在对应站点。
- 默认支持横屏。摇杆和开火可同时按住，直接在开火键拖动也能转动视角。

## 构建和签名

1. 选择 Riftline 工程中的 Riftline 应用目标。在 Signing & Capabilities 选择自己的开发团队，使用自动签名。将示例标识 org.example.riftline 换成团队下唯一可用的 Bundle Identifier。测试目标也需选择团队并修改标识。
2. 选择 iPhone 模拟器即可测试离线启动。真机测试需选择已配对的手机，使用有效开发证书以及覆盖该设备的开发描述文件。
3. 运行 Riftline 方案。开发版的使用期限由签名描述文件决定，过期后用同一团队和标识重新签名、覆盖安装。工程中不包含私钥或个人签名文件。
4. 工程已生成。如需调整 XcodeGen 目标配置，可修改 project.yml 后在本目录运行 `xcodegen generate`。只修改已有的脚本或资源文件时直接重新构建即可。

## 验证

在 Xcode 使用 Product → Test 运行五项 UI 测试。两项联网测试需要先在电脑运行 npm start，然后在 Edit Scheme → Test → Arguments 的环境变量中将 RIFT_TEST_SERVER 设为终端显示的局域网地址与端口。未配置时这两项会跳过。testOperatorAndMovement 在模拟器中选角并点按特技和滑铲。离线测试覆盖进入、暂停、返回大厅，以及按键编辑和保存。testAttachmentSync 在模拟器上连接 1.5 版局域网服务，验证离线装配和联机还原。testLocalServer 需要模拟器能访问当前设置的局域网服务器，测试会建立临时房间，确认可离开并切回离线模式。

Debug 方案可加启动参数 `-verifyGame`，用于临时选取三件附件、核对进局数值并还原配装，同时检查武器库、六张地图预览、WebGL 2 和四个角色依次进入单人对局、触发技能和滑铲、退出及还原原始角色与地图。结果写入应用沙盒的 Library/Caches/RiftlineVerification.txt。正常启动无需该参数。1.5.0 已在 iPhone 17e 模拟器和 iPhone 17 Pro Max 真机上通过此检查。
