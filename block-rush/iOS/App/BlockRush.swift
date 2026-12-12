import UIKit
import WebKit

@main
final class BlockRush: UIResponder, UIApplicationDelegate {}

final class GameScene: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession,
               options connectionOptions: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: scene)
        window.rootViewController = GameViewController()
        self.window = window
        window.makeKeyAndVisible()
    }

    func sceneDidBecomeActive(_ scene: UIScene) {
        UIApplication.shared.isIdleTimerDisabled = true
    }

    func sceneWillResignActive(_ scene: UIScene) {
        UIApplication.shared.isIdleTimerDisabled = false
        (window?.rootViewController as? GameViewController)?.resignActive()
    }
}

final class GameViewController: UIViewController, WKNavigationDelegate {
    private let network = RoomBridge()
    private var web: WKWebView!
    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.03, green: 0.43, blue: 0.98, alpha: 1)
        let config = WKWebViewConfiguration()
        let controller = config.userContentController
        controller.add(network, name: "rooms")
        let injected = Bundle.main.url(forResource: "Bridge", withExtension: "js")!
        let script = try! String(contentsOf: injected, encoding: .utf8)
        var endpoint = UserDefaults.standard.string(forKey: "server") ?? ""
        #if targetEnvironment(simulator)
        if ProcessInfo.processInfo.arguments.contains("--test-local") { endpoint = "http://127.0.0.1:8796" }
        #endif
        let json = try! JSONEncoder().encode(endpoint)
        let code = "window.initialServer=" + String(decoding: json, as: UTF8.self) + ";\n" + script
        controller.addUserScript(WKUserScript(source: code, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        let web = WKWebView(frame: view.bounds, configuration: config)
        self.web = web
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.isOpaque = false
        web.backgroundColor = .clear
        web.scrollView.bounces = false
        web.scrollView.isScrollEnabled = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.allowsLinkPreview = false
        web.navigationDelegate = self
        network.view = web
        view.addSubview(web)
        loadGame()
    }

    private func loadGame() {
        let url = Bundle.main.url(forResource: "index", withExtension: "html")!
        let game = try! String(contentsOf: url, encoding: .utf8)
        // Always render the bundled document. A fixed origin keeps local scores across upgrades.
        web.loadHTMLString(game, baseURL: URL(string: "https://blockrush.invalid/")!)
    }

    func resignActive() {
        web?.evaluateJavaScript("window.dispatchEvent(new Event('rush-background'))")
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        network.disconnect()
        loadGame()
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let url = navigationAction.request.url
        let safe = url?.absoluteString == "about:blank" || url?.absoluteString == "https://blockrush.invalid/"
        decisionHandler(safe && navigationAction.targetFrame?.isMainFrame == true ? .allow : .cancel)
    }
}
