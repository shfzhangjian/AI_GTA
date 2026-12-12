import XCTest

final class RiftlineUITests: XCTestCase {
    override func setUp() { continueAfterFailure = false }

    @MainActor func testOfflineLobby() {
        let app = XCUIApplication()
        app.launch()
        _ = app.webViews.firstMatch.waitForExistence(timeout: 5)
        XCTAssertTrue(app.webViews.buttons["开始作战"].waitForExistence(timeout: 20))
        app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "多人联机")).firstMatch.tap()
        let dialog = app.alerts.firstMatch
        XCTAssertTrue(dialog.waitForExistence(timeout: 5))
        XCTAssertTrue(dialog.textFields.count == 2)
        dialog.buttons["取消"].tap()
        app.webViews.buttons["开始作战"].tap()
        let pause = app.webViews.buttons["暂停"]
        XCTAssertTrue(pause.waitForExistence(timeout: 20))
        XCTAssertTrue(app.webViews.buttons["开火"].waitForExistence(timeout: 8))
        pause.tap()
        XCTAssertTrue(app.webViews.buttons["继续作战"].waitForExistence(timeout: 4))
        app.webViews.buttons["返回大厅"].tap()
    }

    @MainActor func testOperatorAndMovement() throws {
        #if targetEnvironment(simulator)
        let app = XCUIApplication()
        app.launch()
        let page = app.webViews
        let menu = page.buttons["选择角色"].firstMatch
        XCTAssertTrue(menu.waitForExistence(timeout: 20))
        menu.tap()
        let role = page.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "青禾 愈合")).firstMatch
        XCTAssertTrue(role.waitForExistence(timeout: 6))
        role.tap()
        page.buttons["选择青禾"].firstMatch.tap()
        page.buttons["开始作战"].firstMatch.tap()
        let skill = page.buttons["特技"].firstMatch
        XCTAssertTrue(skill.waitForExistence(timeout: 22))
        XCTAssertTrue(page.staticTexts["青禾"].firstMatch.waitForExistence(timeout: 5))
        skill.tap()
        let slide = page.buttons["滑铲"].firstMatch
        XCTAssertTrue(slide.isHittable)
        slide.tap()
        page.buttons["暂停"].firstMatch.tap()
        page.buttons["返回大厅"].firstMatch.tap()
        menu.tap()
        page.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "堡垒 铁壁")).firstMatch.tap()
        page.buttons["选择堡垒"].firstMatch.tap()
        #else
        throw XCTSkip("This test uses a fresh simulator.")
        #endif
    }

    @MainActor func testEditLayout() {
        let app = XCUIApplication()
        app.launch()
        let page = app.webViews
        XCTAssertTrue(page.buttons["设置"].waitForExistence(timeout: 18))
        page.buttons["设置"].tap()
        XCTAssertTrue(page.buttons["自定义按键"].waitForExistence(timeout: 5))
        page.buttons["自定义按键"].tap()
        let fire = page.buttons["开火"]
        XCTAssertTrue(fire.waitForExistence(timeout: 5))
        let origin = fire.frame
        let start = fire.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
        start.press(forDuration: 0.25, thenDragTo: start.withOffset(CGVector(dx: -165, dy: -48)))
        XCTAssertLessThan(fire.frame.midX, origin.midX - 70)
        page.buttons["保存"].tap()
        XCTAssertTrue(page.buttons["自定义按键"].waitForExistence(timeout: 5))
        page.buttons["自定义按键"].tap()
        XCTAssertTrue(fire.waitForExistence(timeout: 5))
        XCTAssertLessThan(fire.frame.midX, origin.midX - 70)
        page.buttons["重置"].tap()
        page.buttons["保存"].tap()
    }

    // Run only on the simulator with a trusted host serving the current build.
    @MainActor func testAttachmentSync() throws {
        #if targetEnvironment(simulator)
        guard let server = ProcessInfo.processInfo.environment["RIFT_TEST_SERVER"], !server.isEmpty else {
            throw XCTSkip("Set RIFT_TEST_SERVER to a running LAN host and port.")
        }
        let app = XCUIApplication()
        app.launchArguments += ["-gameServer", server]
        app.launch()
        let page = app.webViews
        let armory = page.buttons["武器库"].firstMatch
        func openBench() {
            XCTAssertTrue(armory.waitForExistence(timeout: 20))
            armory.tap()
            let item = page.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH %@", "AR-27 霜刃")).firstMatch
            XCTAssertTrue(item.waitForExistence(timeout: 20))
            item.tap()
        }
        func first(_ prefix: String) -> XCUIElement {
            page.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH %@", prefix)).firstMatch
        }
        openBench()
        let original = first("卸下").exists ? String(first("卸下").label.dropFirst(2).prefix(2)) : ""
        let choice = original == "脉冲" ? "超载" : "脉冲"
        first("装配" + choice).tap()
        XCTAssertTrue(first("卸下" + choice).waitForExistence(timeout: 5))
        page.buttons["关闭"].firstMatch.tap()
        app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "多人联机")).firstMatch.tap()
        let dialog = app.alerts.firstMatch
        XCTAssertTrue(dialog.waitForExistence(timeout: 5))
        dialog.buttons["连接"].tap()
        XCTAssertTrue(page.buttons["创建房间"].waitForExistence(timeout: 20))
        openBench()
        XCTAssertTrue(first("卸下" + choice).waitForExistence(timeout: 5))
        if original.isEmpty { first("卸下" + choice).tap() }
        else { first("装配" + original).tap() }
        page.buttons["关闭"].firstMatch.tap()
        app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "局域网设置")).firstMatch.tap()
        XCTAssertTrue(dialog.buttons["返回离线大厅"].waitForExistence(timeout: 5))
        dialog.buttons["返回离线大厅"].tap()
        XCTAssertTrue(page.buttons["开始作战"].waitForExistence(timeout: 15))
        openBench()
        XCTAssertTrue(first(original.isEmpty ? "装配" + choice : "卸下" + original).waitForExistence(timeout: 5))
        page.buttons["关闭"].firstMatch.tap()
        #else
        throw XCTSkip("This test uses the simulator.")
        #endif
    }

    // Optional live LAN test. The game host must already be running.
    @MainActor func testLocalServer() throws {
        guard let server = ProcessInfo.processInfo.environment["RIFT_TEST_SERVER"], !server.isEmpty else {
            throw XCTSkip("Set RIFT_TEST_SERVER to a running LAN host and port.")
        }
        let app = XCUIApplication()
        app.launchArguments += ["-gameServer", server]
        app.launch()
        _ = app.webViews.firstMatch.waitForExistence(timeout: 5)
        XCTAssertTrue(app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "多人联机")).firstMatch.waitForExistence(timeout: 20))
        app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "多人联机")).firstMatch.tap()
        let dialog = app.alerts.firstMatch
        XCTAssertTrue(dialog.waitForExistence(timeout: 5))
        dialog.buttons["连接"].tap()
        XCTAssertTrue(app.webViews.buttons["创建房间"].waitForExistence(timeout: 19))
        app.webViews.buttons["创建房间"].tap()
        XCTAssertTrue(app.webViews.buttons["离开房间"].waitForExistence(timeout: 15))
        app.webViews.buttons["离开房间"].tap()
        app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "局域网设置")).firstMatch.tap()
        XCTAssertTrue(dialog.buttons["返回离线大厅"].waitForExistence(timeout: 4))
        dialog.buttons["返回离线大厅"].tap()
        XCTAssertTrue(app.webViews.buttons["开始作战"].waitForExistence(timeout: 10))
    }
}
