import UIKit
import WebKit
import AVFAudio

// Only the main document from our signed app may request playback, haptics or a share sheet.
@MainActor
final class GameBridge: NSObject, WKScriptMessageHandlerWithReply {
    weak var host: UIViewController?
    private let music = MusicImport()
    let rooms = RoomLink()
    private let tap = UIImpactFeedbackGenerator(style: .light)
    private let bump = UIImpactFeedbackGenerator(style: .rigid)
    private var sharing = false
    private let playbackQueue = DispatchQueue(label: "BeatShift.AudioSession", qos: .userInitiated)

    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame,
              message.frameInfo.request.url?.isFileURL == true,
              let host = host, let args = message.body as? [String: String] else {
            replyHandler(nil, "Invalid document")
            return
        }
        switch args["action"] {
        case "getMusic", "discardMusic", "musicChunk":
            music.handle(args, host: host, reply: replyHandler)
        case "connectRoom", "sendRoom", "leaveRoom", "findRoom":
            guard let web = message.webView else { replyHandler(nil,"页面不可用"); return }
            rooms.handle(args, web: web, reply: replyHandler)
        case "copyCode":
            guard let code = args["code"], code.range(of: #"^[0-9]{6}$"#, options:.regularExpression) != nil
                else { replyHandler(nil,"房间号无效"); return }
            UIPasteboard.general.string = code
            replyHandler(true,nil)
        case "playback":
            // Activate on the same interaction that starts or resumes Web Audio.
            // WebKit also requests its own playback session in the web process.
            playbackQueue.async {
                let session = AVAudioSession.sharedInstance()
                do {
                    if session.category != .playback || !session.categoryOptions.contains(.mixWithOthers) {
                        try session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
                    }
                    try session.setActive(true)
                    let outputs = session.currentRoute.outputs
                    let state: String
                    if outputs.isEmpty { state = "no-output" }
                    else if session.outputVolume == 0 { state = "zero" }
                    else if outputs.contains(where: { $0.portType == .builtInSpeaker }) { state = "ready" }
                    else { state = "external" }
                    DispatchQueue.main.async { replyHandler(state, nil) }
                } catch {
                    let code = (error as NSError).code
                    DispatchQueue.main.async { replyHandler(nil, "Audio session activation failed (\(code))") }
                }
            }
        case "hit": tap.impactOccurred(intensity: 0.55); replyHandler(true, nil)
        case "crash": bump.impactOccurred(intensity: 0.85); replyHandler(true, nil)
        case "share":
            guard !sharing, host.presentedViewController == nil,
                  let name = args["name"],
                  name.range(of: #"^BeatShift-(Street-)?[A-Za-z0-9-]{1,36}\.zip$"#, options: .regularExpression) != nil,
                  let base64 = args["content"], base64.utf8.count < 8_388_608,
                  let data = Data(base64Encoded: base64), data.starts(with: [0x50, 0x4b, 0x03, 0x04]) else {
                replyHandler(nil, "Invalid export")
                return
            }
            let fm = FileManager.default
            let dir = fm.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
            let archive = dir.appendingPathComponent(name)
            do {
                try fm.createDirectory(at: dir, withIntermediateDirectories: true)
                try data.write(to: archive, options: .atomic)
            } catch {
                try? fm.removeItem(at: dir)
                replyHandler(nil, "Export unavailable")
                return
            }
            sharing = true
            let sheet = UIActivityViewController(activityItems: [archive], applicationActivities: nil)
            sheet.popoverPresentationController?.sourceView = host.view
            let bounds = host.view.bounds
            sheet.popoverPresentationController?.sourceRect = CGRect(x: bounds.midX, y: bounds.height * 0.86, width: 1, height: 1)
            sheet.completionWithItemsHandler = { [weak self] _, completed, _, error in
                self?.sharing = false
                try? fm.removeItem(at: dir)
                replyHandler(completed, error?.localizedDescription)
            }
            host.present(sheet, animated: true)
        default: replyHandler(nil, "Unknown action")
        }
    }
}
