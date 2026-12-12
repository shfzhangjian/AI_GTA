import Foundation
import WebKit

/// The game is bundled. Only room JSON crosses the network, never executable game code.
final class RoomBridge: NSObject, WKScriptMessageHandler, URLSessionWebSocketDelegate, @unchecked Sendable {
    weak var view: WKWebView?
    private var socket: URLSessionWebSocketTask?
    private var token = 0
    private var host = ""
    private lazy var session: URLSession = {
        let configuration = URLSessionConfiguration.ephemeral
        configuration.timeoutIntervalForRequest = 12
        configuration.httpShouldSetCookies = false
        return URLSession(configuration: configuration, delegate: self, delegateQueue: .main)
    }()

    private func post(_ event: String, data: String = "") {
        let args: [String: Any] = ["id": token, "kind": event, "data": data]
        view?.callAsyncJavaScript("window.BlockRushIOS.receive(id, kind, data)",
                                  arguments: args, in: nil, in: .page, completionHandler: nil)
    }

    func disconnect() {
        let task = socket
        socket = nil
        task?.cancel(with: .goingAway, reason: nil)
    }

    private func end(_ task: URLSessionTask) {
        guard task === socket else { return }
        disconnect()
        post("close")
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.webView === view,
              let body = message.body as? [String: Any], let action = body["op"] as? String,
              let id = body["id"] as? Int else { return }
        let value = body["value"] as? String ?? ""
        switch action {
        case "open":
            disconnect()
            token = id
            guard value.count < 512, var url = URLComponents(string: value),
                  let address = url.host, !address.isEmpty, url.user == nil, url.password == nil,
                  let scheme = url.scheme, ["http","https"].contains(scheme),
                  url.path.isEmpty, url.query == nil, url.fragment == nil else { post("close"); return }
            host = value
            url.scheme = scheme == "https" ? "wss" : "ws"
            url.path = "/ws"
            guard let target = url.url else { post("close"); return }
            var request = URLRequest(url: target)
            request.setValue(value, forHTTPHeaderField: "Origin")
            let task = session.webSocketTask(with: request)
            task.maximumMessageSize = 1024 * 1024
            socket = task
            task.resume()
        case "send" where id == token:
            guard let task = socket, value.utf8.count <= 2048 else { return }
            task.send(.string(value)) { [weak self] error in
                if error != nil { DispatchQueue.main.async { self?.end(task) } }
            }
        case "close" where id == token:
            disconnect()
        default: break
        }
    }

    private func read(_ task: URLSessionWebSocketTask) {
        task.receive { [weak self] result in
            DispatchQueue.main.async {
                guard let self, task === self.socket else { return }
                if case .success(.string(let text)) = result {
                    self.post("message", data: text)
                    self.read(task)
                } else { self.end(task) }
            }
        }
    }

    func urlSession(_ session: URLSession, webSocketTask task: URLSessionWebSocketTask,
                    didOpenWithProtocol protocol: String?) {
        guard task === socket else { return }
        UserDefaults.standard.set(host, forKey: "server")
        post("open")
        read(task)
    }

    func urlSession(_ session: URLSession, webSocketTask task: URLSessionWebSocketTask,
                    didCloseWith closeCode: URLSessionWebSocketTask.CloseCode, reason: Data?) { end(task) }

    func urlSession(_ session: URLSession, task: URLSessionTask, didCompleteWithError error: Error?) { end(task) }

    func urlSession(_ session: URLSession, task: URLSessionTask,
                    willPerformHTTPRedirection response: HTTPURLResponse, newRequest request: URLRequest,
                    completionHandler: @escaping (URLRequest?) -> Void) { completionHandler(nil) }
}
