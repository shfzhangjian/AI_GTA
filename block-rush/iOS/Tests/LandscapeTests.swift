import XCTest

final class LandscapeTests: XCTestCase {
    let app = XCUIApplication()
    override func setUp() {
        super.setUp()
        continueAfterFailure = false
        app.launchArguments = ["--test-local"]
        app.launch()
        XCUIDevice.shared.orientation = .landscapeLeft
        Thread.sleep(forTimeInterval: 1.0)
    }
    override func tearDown() {
        app.terminate()
        XCUIDevice.shared.orientation = .portrait
        super.tearDown()
    }
    private func button(_ title: String) -> XCUIElement {
        let el = app.webViews.buttons[title].firstMatch
        XCTAssertTrue(el.waitForExistence(timeout: 6), title + " missing")
        return el
    }
    private func shot(_ title: String) {
        let attachment = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        attachment.name = title
        attachment.lifetime = .keepAlways
        add(attachment)
    }
    func testNetwork() {
        let online = button("联机对战")
        online.tap()
        Thread.sleep(forTimeInterval: 0.65)
        shot("联机入口")
        let create = button("创建房间")
        shot("联机设置")
        if !create.isHittable { app.webViews.firstMatch.swipeUp() }
        create.tap()
        let leave = button("退出房间")
        shot("已创建房间")
        if !leave.isHittable { app.webViews.firstMatch.swipeUp() }
        leave.tap()
        XCTAssertTrue(button("单人挑战").isHittable)
    }
    private func checkDropLayout() {
        // Allow the system rotation animation and WebKit safe area updates to finish.
        Thread.sleep(forTimeInterval: 0.85)
        let drop = app.webViews.buttons["直落"].firstMatch.frame
        let left = app.webViews.buttons["左移"].firstMatch.frame
        let right = app.webViews.buttons["右移"].firstMatch.frame
        XCTAssertLessThan(drop.maxY, min(left.minY, right.minY))
        XCTAssertEqual(left.minY, right.minY, accuracy: 2)
        XCTAssertLessThan(left.maxX, right.minX)
        XCTAssertEqual(drop.minX, left.minX, accuracy: 2)
        XCTAssertEqual(drop.maxX, right.maxX, accuracy: 2)
    }
    func testRotations() {
        let start = button("单人挑战")
        shot("横屏大厅")
        start.tap()
        Thread.sleep(forTimeInterval: 0.65)
        shot("选择人数")
        button("开始挑战").tap()
        let drop = button("直落")
        let left = button("左移")
        XCTAssertTrue(app.frame.width > app.frame.height)
        XCTAssertGreaterThanOrEqual(drop.frame.size.height, 44)
        XCTAssertGreaterThanOrEqual(left.frame.size.width, 44)
        checkDropLayout()
        XCTAssertLessThan(drop.frame.maxX, app.frame.midX)
        XCTAssertGreaterThan(button("软降").frame.minX, app.frame.midX)
        Thread.sleep(forTimeInterval: 1.6)
        left.tap()
        drop.tap()
        shot("横屏对局")
        XCUIDevice.shared.orientation = .landscapeRight
        checkDropLayout()
        button("右旋").tap()
        drop.tap()
        shot("反向横屏")
        XCUIDevice.shared.orientation = .portrait
        checkDropLayout()
        drop.tap()
        shot("竖屏对局")
        button("暂停").tap()
        button("返回大厅").tap()
        XCTAssertTrue(button("联机对战").isHittable)
    }
}
