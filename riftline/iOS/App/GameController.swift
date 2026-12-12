import CoreFoundation
import UIKit
import WebKit

private enum LoadoutPreferences {
    static let key = "weaponMods"

    // WKScriptMessage numbers and booleans both bridge to NSNumber. Re-encode
    // validated integers only, including when restoring an older native save.
    static func validated(_ value: Any?) -> Data? {
        guard let rows = value as? [[NSNumber]], rows.count == 7 else { return nil }
        var result: [[Int]] = []
        for row in rows {
            guard row.count == 3, row.allSatisfy({ number in
                let n = number.doubleValue
                return CFGetTypeID(number) != CFBooleanGetTypeID()
                    && (0.0...3.0).contains(n) && n.rounded() == n
            }) else { return nil }
            result.append(row.map(\.intValue))
        }
        return try? JSONEncoder().encode(result)
    }

    static var json: String? {
        guard let saved = UserDefaults.standard.data(forKey: key),
              let rows = try? JSONSerialization.jsonObject(with: saved),
              let clean = validated(rows) else { return nil }
        return String(data: clean, encoding: .utf8)
    }
}

private final class GameBridge: NSObject, WKScriptMessageHandler {
    weak var owner: GameController?
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame else { return }
        if message.body as? String == "connect" { owner?.chooseServer(); return }
        if let payload = message.body as? [String: Any], payload["type"] as? String == "role" {
            owner?.saveRole(payload["role"], from: message)
            return
        }
        if let payload = message.body as? [String: Any], payload["type"] as? String == "mods" {
            owner?.saveLoadouts(payload["mods"], from: message)
            return
        }
        guard let layout = message.body as? [String: [String: [String: NSNumber]]],
              layout.keys.allSatisfy({ ["landscape", "portrait"].contains($0) }) else { return }
        let buttons = ["stick", "fire", "ads", "jump", "weapon", "reload", "grenade", "skill", "slide"]
        for group in layout.values {
            guard group.keys.allSatisfy(buttons.contains) else { return }
            for p in group.values {
                guard p.count == 4, let x = p["x"], let y = p["y"], let size = p["scale"], let alpha = p["opacity"],
                      (0.0...1.0).contains(x.doubleValue), (0.0...1.0).contains(y.doubleValue),
                      (65...160).contains(size.intValue), (15...100).contains(alpha.intValue) else { return }
            }
        }
        if let data = try? JSONSerialization.data(withJSONObject: layout) {
            UserDefaults.standard.set(data, forKey: "touchLayout")
        }
    }
}

final class GameController: UIViewController, WKNavigationDelegate {
    private static let offline = URL(string: "riftline://game/index.html")!
    private let bridge = GameBridge()
    private var web: WKWebView!
    private var destination = offline
    private let spinner = UIActivityIndicatorView(style: .large)
    private var returning = false

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .landscape }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.039, green: 0.063, blue: 0.086, alpha: 1)
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(GameScheme(), forURLScheme: "riftline")
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.defaultWebpagePreferences.preferredContentMode = .mobile
        bridge.owner = self
        config.userContentController.add(bridge, name: "riftline")
        web = WKWebView(frame: view.bounds, configuration: config)
        web.navigationDelegate = self
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.isOpaque = false
        web.backgroundColor = view.backgroundColor
        web.isMultipleTouchEnabled = true
        web.scrollView.isMultipleTouchEnabled = true
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.scrollView.isScrollEnabled = false
        web.allowsBackForwardNavigationGestures = false
        view.addSubview(web)
        spinner.center = CGPoint(x: view.bounds.midX, y: view.bounds.midY)
        spinner.autoresizingMask = [.flexibleLeftMargin,.flexibleRightMargin,.flexibleTopMargin,.flexibleBottomMargin]
        spinner.color = .systemOrange
        view.addSubview(spinner)
        open(Self.offline)
    }

    func releaseInput() {
        web?.evaluateJavaScript("window.dispatchEvent(new Event('blur'))", completionHandler: nil)
    }

    // Restrict top-level loads to the bundled game or the chosen private LAN host.
    private static func serverURL(_ input: String, room: String) -> URL? {
        var address = input.trimmingCharacters(in: .whitespacesAndNewlines)
        if !address.contains("://") { address = "http://" + address }
        guard var parts = URLComponents(string: address), let host = parts.host,
              parts.scheme == "http", parts.user == nil, parts.password == nil,
              ["", "/", "/index.html"].contains(parts.path), parts.fragment == nil,
              (1...65535).contains(parts.port ?? 8790) else { return nil }
        let octets = host.split(separator: ".", omittingEmptySubsequences: false).compactMap { UInt8($0) }
        guard octets.count == 4, octets.map(String.init).joined(separator: ".") == host,
              octets[0] == 10 || (octets[0] == 192 && octets[1] == 168) ||
                (octets[0] == 172 && (16...31).contains(octets[1])) else { return nil }
        let code = (parts.queryItems?.first(where: { $0.name == "room" })?.value ?? room)
            .trimmingCharacters(in: .whitespacesAndNewlines).uppercased()
        guard code.isEmpty || code.range(of: "^[A-Z0-9]{5}$", options: .regularExpression) != nil else { return nil }
        parts.port = parts.port ?? 8790
        parts.path = "/"
        parts.queryItems = code.isEmpty ? nil : [URLQueryItem(name: "room", value: code)]
        return parts.url
    }

    fileprivate func chooseServer(_ error: String? = nil, address: String? = nil) {
        guard presentedViewController == nil else { return }
        let saved = UserDefaults.standard.string(forKey: "gameServer") ?? ""
        if destination != Self.offline && error == nil && address == nil {
            let menu = UIAlertController(title: "局域网设置", message: saved, preferredStyle: .alert)
            menu.addAction(UIAlertAction(title: "切换服务器", style: .default) { [weak self] _ in
                self?.afterDismissal { $0.chooseServer(address: saved) }
            })
            menu.addAction(UIAlertAction(title: "返回离线大厅", style: .default) { [weak self] _ in self?.open(Self.offline) })
            menu.addAction(UIAlertAction(title: "取消", style: .cancel))
            present(menu, animated: true)
            return
        }
        let alert = UIAlertController(title: "局域网联机", message: error ?? "与房主连接同一 Wi-Fi，输入服务器地址或粘贴邀请链接。房间码留空可创建房间。", preferredStyle: .alert)
        alert.addTextField { field in
            field.text = address ?? saved
            field.placeholder = "服务器地址"
            field.accessibilityLabel = "服务器地址或邀请链接"
            field.keyboardType = .URL
            field.autocorrectionType = .no
            field.clearButtonMode = .whileEditing
        }
        alert.addTextField { field in
            field.placeholder = "5 位房间码（选填）"
            field.accessibilityLabel = "房间码"
            field.autocapitalizationType = .allCharacters
            field.autocorrectionType = .no
            field.keyboardType = .asciiCapable
        }
        alert.addAction(UIAlertAction(title: "连接", style: .default) { [weak self,weak alert] _ in
            let raw = alert?.textFields?.first?.text ?? ""
            let code = alert?.textFields?.last?.text ?? ""
            guard let url = Self.serverURL(raw, room: code) else {
                self?.afterDismissal { $0.chooseServer("请输入局域网 IPv4 地址和端口。房间码由 5 位字母或数字组成。", address: raw) }
                return
            }
            self?.open(url)
        })
        alert.addAction(UIAlertAction(title: "取消", style: .cancel))
        present(alert, animated: true)
    }

    private func afterDismissal(_ action: @escaping (GameController) -> Void) {
        if let transition = presentedViewController?.transitionCoordinator {
            transition.animate(alongsideTransition: nil) { [weak self] _ in if let self { action(self) } }
        } else {
            DispatchQueue.main.async { [weak self] in if let self { action(self) } }
        }
    }
    private func isGamePage(_ url: URL) -> Bool {
        url.scheme == destination.scheme && url.host == destination.host && url.port == destination.port
            && (url.path == "/" || url.path == "/index.html")
    }

    fileprivate func saveRole(_ value: Any?, from message: WKScriptMessage) {
        guard message.webView === web, let url = message.frameInfo.request.url, isGamePage(url),
              let id = value as? NSNumber, CFGetTypeID(id) != CFBooleanGetTypeID(),
              (0...3).contains(id.intValue), Double(id.intValue) == id.doubleValue else { return }
        UserDefaults.standard.set(id.intValue, forKey: "selectedRole")
        installUserScripts()
    }

    fileprivate func saveLoadouts(_ value: Any?, from message: WKScriptMessage) {
        guard message.webView === web, let url = message.frameInfo.request.url, isGamePage(url),
              let data = LoadoutPreferences.validated(value) else { return }
        let defaults = UserDefaults.standard
        guard defaults.data(forKey: LoadoutPreferences.key) != data else { return }
        defaults.set(data, forKey: LoadoutPreferences.key)
        // A reload of this same origin must also receive the most recent loadout.
        installUserScripts()
    }

    private func installUserScripts() {
        let controller = web.configuration.userContentController
        controller.removeAllUserScripts()
        if let data = UserDefaults.standard.data(forKey: "touchLayout"), let json = String(data: data, encoding: .utf8) {
            controller.addUserScript(WKUserScript(source: "window.riftPad = " + json, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        // Only the selected game origin receives the validated attachment IDs.
        // With no native save, keep any existing web save and import it once.
        let role = UserDefaults.standard.object(forKey: "selectedRole") as? Int
        let source = """
        (() => {
          if (location.protocol !== '\(destination.scheme ?? ""):' ||
              location.hostname !== '\(destination.host ?? "")' ||
              (location.port || '80') !== '\(destination.port ?? 80)' ||
              !['/', '/index.html'].includes(location.pathname)) return
          window.riftRole = \(role.map { String($0) } ?? "null")
          try {
            const mods = \(LoadoutPreferences.json ?? "null")
            if (mods) {
              // Keep an in-memory fallback for WebKit configurations that block storage on custom schemes.
              window.riftMods = mods
              localStorage.setItem('rift.mods', JSON.stringify(mods))
            } else {
              const saved = localStorage.getItem('rift.mods')
              if (saved && saved.length < 1024) {
                const rows = JSON.parse(saved)
                if (Array.isArray(rows)) window.webkit.messageHandlers.riftline.postMessage({type:'mods', mods:rows})
              }
            }
          } catch {}
        })()
        """
        controller.addUserScript(WKUserScript(source: source, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        controller.addUserScript(WKUserScript(source: Self.integration, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
    }

    private func open(_ url: URL) {
        destination = url
        installUserScripts()
        spinner.startAnimating()
        web.load(URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 12))
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard action.targetFrame?.isMainFrame == true, let url = action.request.url, isGamePage(url)
        else { return decisionHandler(.cancel) }
        decisionHandler(.allow)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        spinner.stopAnimating()
        let offline = destination == Self.offline
        webView.evaluateJavaScript("Boolean(document.getElementById('multi') && document.getElementById('viewport'))") { [weak self] value,_ in
            guard let self else {return}
            guard value as? Bool == true else { return self.failed() }
            if !offline, let host = self.destination.host, let port = self.destination.port {
                UserDefaults.standard.set("\(host):\(port)", forKey: "gameServer")
            }
            self.returning = false
            #if DEBUG
            self.runVerificationIfRequested()
            #endif
        }
    }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled { failed() }
    }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled { failed() }
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { failed() }
    private func failed() {
        spinner.stopAnimating()
        guard !returning else { return }
        returning = true
        let online = destination != Self.offline
        open(Self.offline)
        if online {
            afterDismissal { $0.chooseServer("连接失败。请检查地址、Wi-Fi 和本地网络权限，或取消并继续单人游戏。") }
        }
    }

    // Use the existing header control. No native layer over the play area.
    private static let integration = #"""
    (()=>{
      const style=document.createElement('style')
      style.textContent='[data-fullscreen]{display:none!important} #riftServer{min-width:36px}'
      document.head.appendChild(style)
      const btn=document.getElementById('fullscreen')
      if(!btn)return
      btn.id='riftServer'
      btn.removeAttribute('data-fullscreen')
      btn.removeAttribute('aria-pressed')
      btn.title='局域网设置'
      btn.setAttribute('aria-label',btn.title)
      btn.innerHTML='<svg class="icon" aria-hidden="true"><use href="assets/icons.svg#signal"/></svg>'
      const local=location.protocol==='riftline:'
      document.addEventListener('click',e=>{
        if(!e.target.closest('#riftServer')&&!(local&&e.target.closest('#multi')))return
        e.preventDefault();e.stopImmediatePropagation()
        window.webkit.messageHandlers.riftline.postMessage('connect')
      },true)
    })()
    """#
}
