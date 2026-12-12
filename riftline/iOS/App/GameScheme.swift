import Foundation
import WebKit

/// Read-only origin for the packaged single-player game. No local network listener.
@MainActor
final class GameScheme: NSObject, WKURLSchemeHandler {
    private let root = Bundle.main.resourceURL?
        .resolvingSymlinksInPath().standardizedFileURL

    private static let mime: [String: String] = [
        "html": "text/html; charset=utf-8", "css": "text/css; charset=utf-8",
        "js": "text/javascript; charset=utf-8", "mjs": "text/javascript; charset=utf-8",
        "json": "application/json", "wasm": "application/wasm",
        "woff": "font/woff", "woff2": "font/woff2", "ttf": "font/ttf", "otf": "font/otf",
        "png": "image/png", "jpeg": "image/jpeg", "jpg": "image/jpeg",
        "webp": "image/webp", "svg": "image/svg+xml", "avif": "image/avif",
        "glb": "model/gltf-binary", "gltf": "model/gltf+json", "bin": "application/octet-stream",
        "wav": "audio/wav", "ogg": "audio/ogg", "mp3": "audio/mpeg"
    ]

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url, url.scheme == "riftline", url.host == "game",
              url.user == nil, url.password == nil, url.port == nil,
              let parts = URLComponents(url: url, resolvingAgainstBaseURL: false),
              let path = parts.percentEncodedPath.removingPercentEncoding else {
            task.didFailWithError(URLError(.badURL))
            return
        }
        let method = task.request.httpMethod ?? "GET"
        func reply(_ status: Int, _ type: String = "text/plain", _ data: Data = Data()) {
            let headers = [
                "Content-Type": type, "Content-Length": String(data.count),
                "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type, Range", "Cache-Control": "no-store"
            ]
            guard let response = HTTPURLResponse(url: url, statusCode: status,
                                                httpVersion: "HTTP/1.1", headerFields: headers) else {
                task.didFailWithError(URLError(.badServerResponse))
                return
            }
            task.didReceive(response)
            if !data.isEmpty && method != "HEAD" { task.didReceive(data) }
            task.didFinish()
        }
        if method == "OPTIONS" { return reply(204) }
        guard method == "GET" || method == "HEAD" else { return reply(405) }
        if path == "/api/lan" { return reply(200, "application/json", Data(#"{"urls":[]}"#.utf8)) }

        let name = path.isEmpty || path == "/" ? "index.html" : String(path.dropFirst())
        guard let root = root,
              name == "index.html" || ["assets/", "src/", "vendor/"].contains(where: name.hasPrefix),
              !name.contains("\\"), !name.contains("\u{0}"),
              !name.split(separator: "/").contains(where: { $0.hasPrefix(".") }) else {
            return reply(404)
        }
        let file = root.appendingPathComponent(name).resolvingSymlinksInPath().standardizedFileURL
        guard file.path.hasPrefix(root.path + "/"),
              let type = Self.mime[file.pathExtension.lowercased()],
              let data = try? Data(contentsOf: file, options: .mappedIfSafe) else {
            return reply(404)
        }
        reply(200, type, data)
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {
        // All callbacks complete synchronously on the main actor. No pending operation to cancel.
    }
}
