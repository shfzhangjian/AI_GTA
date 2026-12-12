import UIKit
import UniformTypeIdentifiers

// A single, short-lived read owned by the music sheet. No file URL, network
// credentials, or arbitrary filesystem operations are exposed to WebKit.
@MainActor
final class MusicImport: NSObject, UIDocumentPickerDelegate, UIAdaptivePresentationControllerDelegate, @preconcurrency URLSessionDataDelegate {
    private nonisolated static let limit = 32 * 1024 * 1024
    private nonisolated static let chunk = 384 * 1024
    private nonisolated static let tooLarge = "请选择不超过 32 MB 的音频"
    private var requestID: String?
    private var pending: ((Any?, String?) -> Void)?
    private var data = Data()
    private var name = ""
    private weak var picker: UIDocumentPickerViewController?
    private var reader: Task<Void, Never>?
    private var session: URLSession?
    private var redirects = 0

    func handle(_ args: [String: String], host: UIViewController, reply: @escaping (Any?, String?) -> Void) {
        guard let id = args["id"], !id.isEmpty, id.count <= 64 else {
            reply(nil, "音乐请求无效")
            return
        }
        switch args["action"] {
        case "getMusic":
            reset()
            requestID = id
            pending = reply
            if let link = args["url"], !link.isEmpty {
                guard let url = URL(string: link), Self.accepted(url) else {
                    finish(error: "仅支持不含登录信息的 HTTPS 音频直链")
                    return
                }
                download(url)
            } else {
                guard host.presentedViewController == nil else {
                    finish(error: "请先关闭其他窗口，再选音乐")
                    return
                }
                let controller = UIDocumentPickerViewController(forOpeningContentTypes: [.audio], asCopy: false)
                controller.allowsMultipleSelection = false
                controller.delegate = self
                controller.presentationController?.delegate = self
                picker = controller
                host.present(controller, animated: true)
            }
        case "musicChunk":
            guard requestID == id, pending == nil,
                  let offset = Int(args["offset"] ?? ""), offset >= 0, offset < data.count else {
                reply(nil, "音乐数据已过期，请重新选择")
                return
            }
            let end = min(data.count, offset + Self.chunk)
            reply(data[offset..<end].base64EncodedString(), nil)
        case "discardMusic":
            if id == requestID { reset() }
            reply(true, nil)
        default:
            reply(nil, "音乐请求无效")
        }
    }

    private func reset() {
        requestID = nil
        reader?.cancel()
        reader = nil
        session?.invalidateAndCancel()
        session = nil
        picker?.dismiss(animated: true)
        picker = nil
        let callback = pending
        pending = nil
        data = Data()
        name = ""
        callback?(NSNull(), nil)
    }

    private func finish(error: String? = nil) {
        guard let callback = pending else { return }
        pending = nil
        session?.invalidateAndCancel()
        session = nil
        reader = nil
        picker = nil
        if let error {
            data = Data()
            callback(["error": error], nil)
        } else if data.isEmpty {
            callback(["error": "文件为空，请换一首歌"], nil)
        } else {
            callback(["size": data.count, "name": name], nil)
        }
    }

    func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
        if picker === controller { picker = nil; reset() }
    }

    func presentationControllerDidDismiss(_ presentationController: UIPresentationController) {
        if picker === presentationController.presentedViewController { picker = nil; reset() }
    }

    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        guard picker === controller, let id = requestID else { return }
        picker = nil
        guard let url = urls.first, url.isFileURL else { reset(); return }
        name = url.lastPathComponent
        reader = Task.detached(priority: .userInitiated) { [weak self] in
            let result = Self.readFile(url)
            if Task.isCancelled { return }
            await self?.fileRead(id: id, result: result)
        }
    }

    private func fileRead(id: String, result: (Data, String?)) {
        guard id == requestID, pending != nil else { return }
        data = result.0
        finish(error: result.1)
    }

    // File providers such as iCloud can block during coordinated reads.
    // This runs away from UIKit; checking a bounded stream also covers files
    // whose provider reports an unknown or stale size.
    private nonisolated static func readFile(_ url: URL) -> (Data, String?) {
        let scoped = url.startAccessingSecurityScopedResource()
        defer { if scoped { url.stopAccessingSecurityScopedResource() } }
        let failed = "无法读取文件，请先将音乐下载到本机"
        var problem: NSError?
        var result: (Data, String?) = (Data(), failed)
        NSFileCoordinator().coordinate(readingItemAt: url, options: [], error: &problem) { target in
            do {
                let meta = try target.resourceValues(forKeys: [.fileSizeKey, .isRegularFileKey])
                guard meta.isRegularFile == true else { return }
                if let size = meta.fileSize, size > limit { result = (Data(), tooLarge); return }
                let file = try FileHandle(forReadingFrom: target)
                defer { try? file.close() }
                var bytes = Data()
                while !Task.isCancelled {
                    guard let block = try file.read(upToCount: chunk), !block.isEmpty else {
                        result = (bytes, nil)
                        return
                    }
                    guard bytes.count + block.count <= limit else { result = (Data(), tooLarge); return }
                    bytes.append(block)
                }
            } catch { result = (Data(), failed) }
        }
        return problem == nil ? result : (Data(), failed)
    }

    private static func accepted(_ url: URL) -> Bool {
        url.scheme?.lowercased() == "https" && url.host?.isEmpty == false &&
        url.user == nil && url.password == nil
    }

    private func download(_ url: URL) {
        let config = URLSessionConfiguration.ephemeral
        config.httpShouldSetCookies = false
        config.httpCookieStorage = nil
        config.urlCredentialStorage = nil
        config.urlCache = nil
        config.timeoutIntervalForRequest = 20
        config.timeoutIntervalForResource = 55
        redirects = 0
        name = url.lastPathComponent
        // All delegate callbacks are serialized on the main actor. Data is
        // limited as it arrives, including when Content-Length is absent.
        let fetch = URLSession(configuration: config, delegate: self, delegateQueue: .main)
        session = fetch
        fetch.dataTask(with: url).resume()
    }

    func urlSession(_ session: URLSession, task: URLSessionTask, willPerformHTTPRedirection response: HTTPURLResponse,
                    newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) {
        guard self.session === session else { completionHandler(nil); return }
        redirects += 1
        guard redirects <= 6, let url = request.url, Self.accepted(url) else {
            completionHandler(nil)
            finish(error: "网络音乐需要有效的 HTTPS 直链")
            return
        }
        completionHandler(request)
    }

    func urlSession(_ session: URLSession, dataTask: URLSessionDataTask, didReceive response: URLResponse,
                    completionHandler: @escaping (URLSession.ResponseDisposition) -> Void) {
        guard self.session === session else { completionHandler(.cancel); return }
        guard let http = response as? HTTPURLResponse,
              (200..<300).contains(http.statusCode), let url = http.url, Self.accepted(url),
              http.mimeType != "text/html", http.mimeType != "application/xhtml+xml" else {
            completionHandler(.cancel)
            finish(error: "无法载入，请使用可直接播放的公开音频链接")
            return
        }
        guard response.expectedContentLength <= Self.limit else {
            completionHandler(.cancel)
            finish(error: Self.tooLarge)
            return
        }
        name = response.suggestedFilename ?? url.lastPathComponent
        completionHandler(.allow)
    }

    func urlSession(_ session: URLSession, dataTask: URLSessionDataTask, didReceive bytes: Data) {
        guard self.session === session else { return }
        guard data.count + bytes.count <= Self.limit else {
            finish(error: Self.tooLarge)
            return
        }
        data.append(bytes)
    }

    func urlSession(_ session: URLSession, task: URLSessionTask, didCompleteWithError error: Error?) {
        guard self.session === session else { return }
        finish(error: error == nil ? nil : "网络音乐下载失败，请检查网络与音频链接")
    }
}
