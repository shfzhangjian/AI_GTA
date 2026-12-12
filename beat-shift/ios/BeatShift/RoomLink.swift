import Foundation
import WebKit

/// A single foreground multiplayer connection. Web and native use the same JSON
/// frames. No ambient credentials are sent to a user-selected game server.
@MainActor
final class RoomLink: NSObject, @preconcurrency NetServiceBrowserDelegate, @preconcurrency NetServiceDelegate {
    private weak var page: WKWebView?
    private var socket: URLSessionWebSocketTask?
    private var token = ""
    private var pending: ((Any?, String?) -> Void)?
    private var outgoing: [String] = []
    private var writing = false
    private var browser: NetServiceBrowser?
    private var resolving: [NetService] = []
    private var search: ((Any?, String?) -> Void)?
    private let session: URLSession = {
        let options = URLSessionConfiguration.ephemeral
        options.httpShouldSetCookies = false
        options.httpCookieStorage = nil
        options.urlCredentialStorage = nil
        options.urlCache = nil
        options.waitsForConnectivity = false
        return URLSession(configuration: options)
    }()

    func handle(_ args: [String:String], web: WKWebView, reply: @escaping (Any?, String?) -> Void) {
        if args["action"] == "findRoom" {
            discover(reply)
            return
        }
        guard let id = args["id"], !id.isEmpty, id.utf8.count <= 48 else {
            reply(nil, "连接编号不正确")
            return
        }
        switch args["action"] {
        case "connectRoom":
            guard let raw = args["url"], raw.utf8.count <= 2048,
                  let url = URL(string: raw), let scheme = url.scheme,
                  scheme == "ws" || scheme == "wss", url.host != nil,
                  url.user == nil, url.password == nil, url.path.hasSuffix("/room") else {
                reply(nil, "联机地址不正确")
                return
            }
            disconnect()
            token = id
            page = web
            pending = reply
            let connection = session.webSocketTask(with: url)
            socket = connection
            connection.maximumMessageSize = 16_384
            connection.resume()
            // Ack only after the WebSocket handshake, before the clock probes.
            connection.sendPing { [weak self, weak connection] error in
                Task { @MainActor in
                    guard let self, let connection, self.socket === connection else { return }
                    guard error == nil else { self.disconnect(); return }
                    let ready = self.pending
                    self.pending = nil
                    ready?(true, nil)
                    await self.readLoop(connection)
                }
            }
        case "leaveRoom":
            if id == token { disconnect() }
            reply(true, nil)
        case "sendRoom":
            guard id == token, let connection = socket, pending == nil,
                  let text = args["data"], text.utf8.count <= 8192, outgoing.count < 48 else {
                reply(nil, "联机发送失败")
                return
            }
            outgoing.append(text)
            reply(true, nil)
            if !writing {
                writing = true
                Task { [weak self] in await self?.flush(connection) }
            }
        default:
            reply(nil, "未知的联机操作")
        }
    }

    private func flush(_ connection: URLSessionWebSocketTask) async {
        while connection === socket, !outgoing.isEmpty {
            let message = outgoing.removeFirst()
            do { try await connection.send(.string(message)) }
            catch {
                if connection === socket { disconnect(remote: true) }
                return
            }
        }
        if connection === socket { writing = false }
    }

    private func readLoop(_ connection: URLSessionWebSocketTask) async {
        while connection === socket {
            do {
                let frame = try await connection.receive()
                guard connection === socket else { return }
                guard case .string(let data) = frame, let page else { break }
                // The callback overload defaults its completion to nil. Explicitly
                // await WebKit before receiving the next ordered frame.
                try await withCheckedThrowingContinuation { (finished: CheckedContinuation<Void, Error>) in
                    page.callAsyncJavaScript(
                        "window.beatShiftSocket?.(id, kind, data)",
                        arguments: ["id": token, "kind": "message", "data": data],
                        in: nil, in: .page
                    ) { result in
                        finished.resume(with: result.map { _ in () })
                    }
                }
            } catch { break }
        }
        if connection === socket { disconnect(remote: true) }
    }

    private func disconnect(remote: Bool = false) {
        let current = socket, id = token, callback = pending
        socket = nil
        token = ""
        pending = nil
        outgoing.removeAll()
        writing = false
        current?.cancel(with: .goingAway, reason: nil)
        callback?(nil, "无法连接到联机服务")
        if remote && callback == nil {
            page?.callAsyncJavaScript(
                "window.beatShiftSocket?.(id, kind, data)",
                arguments: ["id": id, "kind": "close", "data": ""],
                in: nil, in: .page, completionHandler: nil
            )
        }
        page = nil
    }

    func reset() {
        disconnect()
        finishSearch(nil)
    }

    private func discover(_ reply: @escaping (Any?, String?) -> Void) {
        finishSearch(nil)
        let scan = NetServiceBrowser()
        browser = scan
        search = reply
        scan.delegate = self
        scan.searchForServices(ofType: "_beatshift._tcp.", inDomain: "local.")
        DispatchQueue.main.asyncAfter(deadline: .now() + 6) { [weak self, weak scan] in
            guard let self, let scan, self.browser === scan else { return }
            self.finishSearch(nil)
        }
    }

    private func finishSearch(_ address: String?) {
        browser?.delegate = nil
        browser?.stop()
        browser = nil
        for service in resolving {
            service.delegate = nil
            service.stop()
        }
        resolving.removeAll()
        let callback = search
        search = nil
        callback?(address, address == nil ? "未找到局域网服务" : nil)
    }

    func netServiceBrowser(_ browser: NetServiceBrowser, didNotSearch errorDict: [String:NSNumber]) {
        if self.browser === browser { finishSearch(nil) }
    }

    func netServiceBrowser(_ browser: NetServiceBrowser, didFind service: NetService, moreComing: Bool) {
        guard browser === self.browser, resolving.count < 12 else { return }
        resolving.append(service)
        service.delegate = self
        service.resolve(withTimeout: 4)
    }

    func netServiceDidResolveAddress(_ sender: NetService) {
        guard resolving.contains(where: { $0 === sender }), (1...65535).contains(sender.port),
              let host = sender.hostName?.trimmingCharacters(in: CharacterSet(charactersIn: ".")),
              host.lowercased().hasSuffix(".local"),
              host.range(of: #"^[A-Za-z0-9_.-]+$"#, options: .regularExpression) != nil else { return }
        finishSearch("\(host):\(sender.port)")
    }
}
