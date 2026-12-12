import UIKit
import AVFAudio
import WebKit

@main
final class BeatShiftApp: UIResponder, UIApplicationDelegate {}

final class GameScene: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: scene)
        window.rootViewController = GameViewController()
        self.window = window
        window.makeKeyAndVisible()
    }
    func sceneWillResignActive(_ scene: UIScene) {
        (window?.rootViewController as? GameViewController)?.pauseGame()
        UIApplication.shared.isIdleTimerDisabled = false
    }
    func sceneDidBecomeActive(_ scene: UIScene) {
        UIApplication.shared.isIdleTimerDisabled = true
    }
}

final class GameViewController: UIViewController, WKNavigationDelegate {
    private var web: WKWebView!
    private let bridge = GameBridge()
    private let page = Bundle.main.url(forResource: "BeatShift", withExtension: "html")!
    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { [.bottom] }

    override func loadView() {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.suppressesIncrementalRendering = true
        bridge.host = self
        config.userContentController.addScriptMessageHandler(bridge, contentWorld: .page, name: "beatShift")
        let web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = self
        web.allowsLinkPreview = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.isOpaque = false
        web.backgroundColor = UIColor(named: "Midnight")
        web.underPageBackgroundColor = web.backgroundColor
        self.web = web
        self.view = web
    }
    override func viewDidLoad() {
        super.viewDidLoad()
        let audio = AVAudioSession.sharedInstance()
        NotificationCenter.default.addObserver(self, selector: #selector(interruption),
            name: AVAudioSession.interruptionNotification, object: audio)
        loadGame()
    }
    private func loadGame() {
        bridge.rooms.reset()
        web.loadFileURL(page, allowingReadAccessTo: page)
    }
    @objc private func interruption(_ notification: Notification) {
        if (notification.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt) == AVAudioSession.InterruptionType.began.rawValue {
            DispatchQueue.main.async { [weak self] in self?.pauseGame() }
        }
    }
    func pauseGame() {
        web.evaluateJavaScript("window.dispatchEvent(new Event('beatshift-pause'))")
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        loadGame()
    }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let local = action.request.url?.standardizedFileURL.path == page.standardizedFileURL.path
        decisionHandler(local && action.request.url?.isFileURL == true && action.targetFrame?.isMainFrame == true ? .allow : .cancel)
    }
}
