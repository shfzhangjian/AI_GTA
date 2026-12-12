import UIKit
import XCTest

final class NavigationTests: XCTestCase {
    override func setUp() {
        continueAfterFailure = false
    }

    private func button(_ text: String, in app: XCUIApplication) -> XCUIElement {
        app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@", text)).firstMatch
    }

    @MainActor func testLaunchesInLandscape() {
        XCUIDevice.shared.orientation = .portrait
        let app = XCUIApplication()
        app.launch()
        let start = app.buttons["开始比赛"]
        XCTAssertTrue(start.waitForExistence(timeout: 15))
        let game = app.webViews.firstMatch.frame
        if UIDevice.current.userInterfaceIdiom == .pad && game.height > game.width {
            // The game surface rotates in place if iPadOS keeps its window upright.
            XCTAssertGreaterThan(start.frame.height, start.frame.width)
            start.tap()
            XCTAssertTrue(app.buttons["暂停"].waitForExistence(timeout: 35))
        } else {
            XCTAssertGreaterThan(game.width, game.height)
        }
    }

    @MainActor func testOfflineAndLAN() throws {
        let app = XCUIApplication()
        app.launch()
        let start = app.buttons["开始比赛"]
        XCTAssertTrue(start.waitForExistence(timeout: 15))
        app.buttons["比赛设置"].tap()
        XCTAssertTrue(app.webViews.staticTexts["比赛天气"].waitForExistence(timeout: 5))
        let settingsDone = app.buttons["完成"]
        if !settingsDone.isHittable { app.swipeUp() }
        settingsDone.tap()
        button("车库与改装", in: app).tap()
        let electricCar = app.webViews.switches.matching(NSPredicate(format: "label CONTAINS %@", "小米 SU7 Ultra")).firstMatch
        XCTAssertTrue(electricCar.waitForExistence(timeout: 5))
        if !electricCar.isHittable { app.swipeUp() }
        electricCar.tap()
        let garageDone = app.buttons["完成"]
        if !garageDone.isHittable { app.swipeUp() }
        garageDone.tap()
        button("选择赛道", in: app).tap()
        let bridge = button("马鞍山 · 长江双桥", in: app)
        XCTAssertTrue(bridge.waitForExistence(timeout: 5))
        for _ in 0..<3 where !bridge.isHittable { app.swipeUp() }
        bridge.tap()
        let tracksDone = app.buttons["完成"]
        if !tracksDone.isHittable { app.swipeUp() }
        tracksDone.tap()
        start.tap()
        XCTAssertTrue(app.buttons["暂停"].waitForExistence(timeout: 35))
        XCTAssertTrue(app.webViews.staticTexts["电驱增压"].exists)
        app.buttons["暂停"].tap()
        app.buttons["返回主菜单"].tap()

        app.webViews.otherElements["局域网"].tap()
        let hostPrompt = app.alerts["连接局域网房主"]
        XCTAssertTrue(hostPrompt.waitForExistence(timeout: 5))
        let field = hostPrompt.textFields["lan-address"]
        XCTAssertTrue(field.exists)
        if let existing = field.value as? String, !existing.isEmpty, existing != field.placeholderValue {
            field.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: existing.count))
        }
        let address = ProcessInfo.processInfo.environment["COAST_GT_TEST_HOST"] ?? "127.0.0.1:8080"
        field.typeText(address)
        hostPrompt.buttons["连接"].tap()
        let offline = app.buttons["返回本地游戏"]
        XCTAssertTrue(offline.waitForExistence(timeout: 20))
        app.webViews.otherElements["局域网"].tap()
        let create = app.buttons["创建房间"]
        XCTAssertTrue(create.waitForExistence(timeout: 12))
        create.tap()
        XCTAssertTrue(app.buttons["退出房间"].waitForExistence(timeout: 12))
        app.buttons["退出房间"].tap()
        offline.tap()
        XCTAssertTrue(start.waitForExistence(timeout: 12))
        XCTAssertFalse(offline.exists)
        XCTAssertTrue(button("马鞍山 · 长江双桥", in: app).exists)
    }
}
