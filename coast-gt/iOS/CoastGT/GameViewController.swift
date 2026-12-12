import UIKit
import WebKit

final class GameViewController: UIViewController, WKNavigationDelegate {
    private let controller = WKUserContentController()
    private let defaults = UserDefaults.standard
    private let prefsKey = "coastgt.web-prefs"
    private let hostKey = "coastgt.last-host"
    private let offlinePage = Bundle.main.url(forResource: "index", withExtension: "html")
    private var webView: WKWebView!
    private var host: LANAddress?
    private var probe: Task<Void, Never>?
    private var loading: WKNavigation?

    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .landscape }
    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.035, green: 0.051, blue: 0.078, alpha: 1)
        let config = WKWebViewConfiguration()
        config.userContentController = controller
        config.websiteDataStore = .default()
        config.allowsInlineMediaPlayback = true
        controller.add(MessageRelay(self), name: "coastGT")

        let webView = WKWebView(frame: .zero, configuration: config)
        self.webView = webView
        webView.accessibilityIdentifier = "coast-game"
        webView.navigationDelegate = self
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.isScrollEnabled = false
        webView.scrollView.bounces = false
        webView.isOpaque = false
        webView.backgroundColor = view.backgroundColor
        view.addSubview(webView)
        openOffline()
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        let size = view.bounds.size
        // iPadOS may keep the app in a portrait window even when the game requests landscape.
        let sideways = traitCollection.userInterfaceIdiom == .pad && size.height > size.width
        let viewport = sideways ? CGSize(width: size.height, height: size.width) : size
        webView.transform = sideways ? CGAffineTransform(rotationAngle: .pi / 2) : .identity
        webView.bounds = CGRect(origin: .zero, size: viewport)
        webView.center = CGPoint(x: view.bounds.midX, y: view.bounds.midY)
    }

    private func preparePage(online: Bool) {
        let prefs = defaults.string(forKey: prefsKey) ?? ""
        let data = try? JSONEncoder().encode(prefs)
        let literal = data.flatMap { String(data: $0, encoding: .utf8) } ?? "\"\""
        let mode = online ? "lan" : "local"
        let source = "window.CoastGTApp = Object.freeze({mode: '\(mode)', prefs: \(literal)});"
        controller.removeAllUserScripts()
        controller.addUserScript(WKUserScript(source: source, injectionTime: .atDocumentStart, forMainFrameOnly: true))
    }

    private func openOffline() {
        probe?.cancel()
        probe = nil
        host = nil
        guard let offlinePage else { showError("内置游戏资源缺失，请重新安装应用。"); return }
        preparePage(online: false)
        loading = webView.loadFileURL(offlinePage, allowingReadAccessTo: offlinePage.deletingLastPathComponent())
    }

    private func chooseHost(invalid: String? = nil) {
        guard presentedViewController == nil, probe == nil else { return }
        let prompt = UIAlertController(
            title: "连接局域网房主",
            message: invalid == nil ? "让房主运行游戏的局域网服务。输入同一 Wi‑Fi 下的房主地址，也可以粘贴带房间号的完整邀请链接。" : "请输入局域网地址或完整的游戏邀请链接。",
            preferredStyle: .alert
        )
        prompt.addTextField {
            $0.placeholder = "192.168.1.10:8080"
            $0.text = invalid ?? self.defaults.string(forKey: self.hostKey)
            $0.accessibilityIdentifier = "lan-address"
            $0.keyboardType = .URL
            $0.autocapitalizationType = .none
            $0.autocorrectionType = .no
            $0.clearButtonMode = .whileEditing
        }
        prompt.addAction(UIAlertAction(title: "取消", style: .cancel))
        prompt.addAction(UIAlertAction(title: "连接", style: .default) { [weak self, weak prompt] _ in
            let input = prompt?.textFields?.first?.text ?? ""
            guard let self else { return }
            if let address = LANAddress(input) {
                self.connect(address)
            } else {
                self.afterDismissingPrompt { self.chooseHost(invalid: input) }
            }
        })
        present(prompt, animated: true)
    }

    private func afterDismissingPrompt(_ run: @escaping () -> Void) {
        if let prompt = presentedViewController {
            prompt.dismiss(animated: true, completion: run)
        } else {
            run()
        }
    }

    private func connect(_ address: LANAddress) {
        probe?.cancel()
        probe = Task { [weak self] in
            guard let self else { return }
            let config = URLSessionConfiguration.ephemeral
            config.waitsForConnectivity = true
            config.timeoutIntervalForRequest = 8
            config.timeoutIntervalForResource = 12
            let session = URLSession(configuration: config, delegate: NoRedirect(), delegateQueue: nil)
            defer { session.finishTasksAndInvalidate() }
            do {
                let (data, response) = try await session.data(from: address.health)
                try Task.checkCancellation()
                guard let response = response as? HTTPURLResponse, response.statusCode == 200,
                      let health = try? JSONDecoder().decode(ServerHealth.self, from: data),
                      health.game == "coast-gt", health.version == 1 else {
                    throw URLError(.badServerResponse)
                }
                probe = nil
                defaults.set(address.page.absoluteString, forKey: hostKey)
                host = address
                preparePage(online: true)
                loading = webView.load(URLRequest(url: address.page, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 12))
            } catch {
                guard !Task.isCancelled else { return }
                probe = nil
                afterDismissingPrompt {
                    self.showError("暂时连不上房主。请检查房主服务与 Wi‑Fi，并在系统设置中允许极岸 GT 访问本地网络。", canRetry: true)
                }
            }
        }
    }

    private func showError(_ message: String, canRetry: Bool = false) {
        guard presentedViewController == nil else { return }
        let alert = UIAlertController(title: "极岸 GT", message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "返回游戏", style: .cancel))
        if canRetry {
            alert.addAction(UIAlertAction(title: "重试", style: .default) { [weak self] _ in
                self?.afterDismissingPrompt { self?.chooseHost() }
            })
        }
        present(alert, animated: true)
    }

    fileprivate func receive(_ message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let frameURL = message.frameInfo.request.url,
              frameURL == offlinePage || host?.contains(frameURL) == true,
              let payload = message.body as? [String: Any], let action = payload["action"] as? String else { return }
        switch action {
        case "lan": chooseHost()
        case "offline": openOffline()
        case "save":
            guard let prefs = payload["prefs"] as? String, prefs.utf8.count <= 16_384,
                  defaults.string(forKey: prefsKey) != prefs,
                  let parsed = try? JSONSerialization.jsonObject(with: Data(prefs.utf8)),
                  parsed is [String: Any] else { return }
            defaults.set(prefs, forKey: prefsKey)
        default: break
        }
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigation: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard navigation.targetFrame?.isMainFrame == true, let url = navigation.request.url else {
            decisionHandler(.cancel); return
        }
        decisionHandler(url == offlinePage || host?.contains(url) == true ? .allow : .cancel)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        pageFailed(navigation, error)
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        pageFailed(navigation, error)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        openOffline()
    }

    private func pageFailed(_ navigation: WKNavigation?, _ error: Error) {
        guard navigation === loading, (error as NSError).code != NSURLErrorCancelled else { return }
        if host != nil {
            openOffline()
            showError("房主游戏页面加载失败，可以返回本地游戏或重新连接。", canRetry: true)
        } else {
            showError("内置游戏页面加载失败，请重新打开应用。")
        }
    }

    private struct ServerHealth: Decodable { let game: String; let version: Int }

    private final class NoRedirect: NSObject, URLSessionTaskDelegate {
        func urlSession(_ session: URLSession, task: URLSessionTask,
                        willPerformHTTPRedirection response: HTTPURLResponse, newRequest request: URLRequest,
                        completionHandler: @escaping (URLRequest?) -> Void) {
            completionHandler(nil)
        }
    }

    private final class MessageRelay: NSObject, WKScriptMessageHandler {
        weak var owner: GameViewController?
        init(_ owner: GameViewController) { self.owner = owner }
        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            owner?.receive(message)
        }
    }
}
