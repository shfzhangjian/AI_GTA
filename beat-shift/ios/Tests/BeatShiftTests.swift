import XCTest
import WebKit
import AVFAudio
@testable import BeatShift

@MainActor
final class BeatShiftTests: XCTestCase {
    private var game: GameViewController!
    private var web: WKWebView { game.view as! WKWebView }

    private func waitFor(_ expression: String, seconds: Double = 8) async throws {
        let end = Date().addingTimeInterval(seconds)
        while Date() < end {
            if (try? await web.evaluateJavaScript("Boolean(" + expression + ")") as? Bool) == true { return }
            try await Task.sleep(nanoseconds: 150_000_000)
        }
        let status = try? await web.evaluateJavaScript("document.body.innerText.substring(0,400)")
        XCTFail("Timed out waiting for \(expression). \(status ?? "")")
        throw NSError(domain: "GameTest", code: 1)
    }
    private func click(_ selector: String) async throws {
        _ = try await web.evaluateJavaScript("document.querySelector('\(selector)').click()")
    }
    // A two-chunk, 8-second mono WAV. There is no track metadata to infer tempo from.
    private func createClickTrack() throws -> URL {
        let rate = 32000, samples = rate * 8
        var wav = Data()
        func word<T: FixedWidthInteger>(_ value: T) {
            var number = value.littleEndian
            withUnsafeBytes(of: &number) { wav.append(contentsOf: $0) }
        }
        wav.append(contentsOf: "RIFF".utf8)
        word(UInt32(36 + samples * 2))
        wav.append(contentsOf: "WAVEfmt ".utf8)
        word(UInt32(16)); word(UInt16(1)); word(UInt16(1))
        word(UInt32(rate)); word(UInt32(rate * 2)); word(UInt16(2)); word(UInt16(16))
        wav.append(contentsOf: "data".utf8)
        word(UInt32(2 * samples))
        for index in 0..<samples {
            let ticks = index - rate / 8
            let phase = Double(ticks % (rate / 2)) / Double(rate)
            let sample = ticks < 0 ? 0 : 23000 * sin(phase * 2 * .pi * 110) * exp(-18 * phase)
            word(Int16(sample))
        }
        let url = FileManager.default.temporaryDirectory.appendingPathComponent("BeatShift-Fixture.wav")
        try wav.write(to: url)
        return url
    }

    private func checkPickerAndSplit() async throws {
        try await click("#heroButton")
        try await waitFor("document.querySelector('#crewDialog').open && document.querySelectorAll('.crewCards button').length===4")
        try await click(".crewCards [data-id=\"2\"]")
        try await waitFor("document.querySelector('#heroButton b').textContent==='磁带' && !document.querySelector('#crewDialog').open")
        print("PASS: selected BASS from four 3D characters")
        let url = try createClickTrack()
        defer { try? FileManager.default.removeItem(at: url) }
        try await click("#musicButton")
        try await click("#musicDialog .fileOpen")
        for _ in 0..<60 {
            if let picker = game.presentedViewController as? UIDocumentPickerViewController, !picker.isBeingPresented { break }
            try await Task.sleep(nanoseconds: 100_000_000)
        }
        // Trigger only the system picker's delegate. The file reader, native bridge,
        // Web Audio decoder and tempo detector are the same ones used in production.
        let picker = try XCTUnwrap(game.presentedViewController as? UIDocumentPickerViewController)
        let delegate = try XCTUnwrap(picker.delegate)
        delegate.documentPicker?(picker, didPickDocumentsAt: [url])
        picker.dismiss(animated: false)
        try await waitFor("!document.querySelector('#musicDialog .tuning').hidden")
        try await waitFor("Math.abs(+document.querySelector('#musicDialog .rate').value-120)<0.2 && Math.abs(+document.querySelector('#musicDialog .first').value-.125)<.018")
        try await click("#musicDialog .applyMusic")
        try await waitFor("document.body.classList.contains('imported') && document.querySelector('#trackName').textContent==='BEATSHIFT-FIXTURE'")
        print("PASS: native file picker, chunked WAV import, detected 120 BPM and first beat at 125 ms")
        try await click("#disciplines [data-kind=classic]")
        try await click("#multiButton")
        try await click("#playSplit")
        try await waitFor("document.body.dataset.party==='split' && document.querySelectorAll('#pads2 .pad').length===4 && document.querySelectorAll('#partyScores section').length===2")
        try await waitFor("parseFloat(document.querySelector('#progress b').style.transform.slice(7))>0.005 && level()>0.003")
        let signal = try await web.evaluateJavaScript("level()")
        let both = try await web.evaluateJavaScript("""
        (()=>{document.querySelector('#pads .pad').click();document.querySelector('#pads2 .pad').click();
              return document.querySelectorAll('#pads .active,#pads2 .active').length})()
        """)
        XCTAssertEqual(both as? Int, 2)
        game.pauseGame()
        try await waitFor("document.querySelector('#overlay').open")
        try await click("#modalBody button:last-child")
        try await waitFor("document.body.dataset.mode==='home' && !document.body.dataset.party")
        print("PASS: split controls, dual scoreboards and imported music rms=\(signal ?? 0)")
    }

    private func checkLoopbackRoomIfAvailable() async throws {
        let endpoint = "127.0.0.1:5196"
        var request = URLRequest(url: try XCTUnwrap(URL(string: "http://\(endpoint)/BeatShift.html")))
        request.httpMethod = "HEAD"
        request.timeoutInterval = 2
        let session = URLSession(configuration: .ephemeral)
        defer { session.invalidateAndCancel() }
        guard let (_, response) = try? await session.data(for: request),
              (response as? HTTPURLResponse)?.statusCode == 200 else {
            print("SKIP: optional local BeatShift relay is not running")
            return
        }
        try await click("#multiButton")
        _ = try await web.evaluateJavaScript("document.querySelector('#endpoint').value='\(endpoint)'")
        try await click("#partyDialog [data-party=net]")
        try await click("#createRoom")
        try await waitFor("!document.querySelector('#partyDialog .lobby').hidden && /^[0-9]{6}$/.test(document.querySelector('#partyDialog .codeLine b').textContent)", seconds: 12)
        try await waitFor("document.querySelector('#partyDialog .seats').textContent.includes('磁带') && document.querySelector('#partyDialog .lobbyHint').textContent.includes('120 BPM')")
        try await click("#partyDialog .lobbyActions button:first-child")
        try await waitFor("document.querySelector('#partyDialog .seats .ok')")
        try await click("#partyDialog .leaveRoom")
        try await waitFor("!document.querySelector('#partyDialog').open")
        print("PASS: native WebSocket room, BASS, shared beatmap and ready/leave")
    }

    func testLocalStageTransportAndExport() async throws {
        #if !targetEnvironment(simulator)
        throw XCTSkip("Only exercise automated game input on a simulator")
        #else
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.first as? UIWindowScene)
        game = try XCTUnwrap(scene.windows.compactMap { $0.rootViewController as? GameViewController }.first)
        try await waitFor("document.querySelector('#loading.done') && document.querySelector('html.ios-game')")
        XCTAssertEqual(web.url?.isFileURL, true)
        try await waitFor("document.querySelector('#stage').getContext('webgl2') && document.querySelectorAll('#pads button').length === 4")
        // Measure real samples at the final output, independently of the game clock.
        // A test-only zero gain downstream keeps the simulator quiet during automation.
        _ = try await web.evaluateJavaScript("""
        (() => {
          const connect = AudioNode.prototype.connect
          AudioNode.prototype.connect = function(dest, ...args) {
            const ctx = this.context
            if (ctx instanceof AudioContext && dest === ctx.destination) {
              window.testContext = ctx
              const meter = ctx.createAnalyser(), quiet = ctx.createGain()
              quiet.gain.value = 0
              connect.call(this, meter); connect.call(meter,quiet); connect.call(quiet,dest)
              const data = new Float32Array(meter.fftSize)
              window.level = () => {
                meter.getFloatTimeDomainData(data)
                return Math.sqrt(data.reduce((s,n) => s+n*n, 0)/data.length)
              }
              return dest
            }
            return connect.call(this,dest,...args)
          }
        })()
        """)
        let sound = try await web.evaluateJavaScript("document.querySelector('#volume').getAttribute('aria-label')")
        if sound as? String == "开启声音" { try await click("#volume") }
        try await click("#listen")
        try await waitFor("window.level && level() > 0.003")
        let session = try await web.evaluateJavaScript("navigator.audioSession?.type ?? 'unsupported'")
        XCTAssertTrue(["unsupported","playback"].contains(session as? String ?? "missing"))
        XCTAssertEqual(AVAudioSession.sharedInstance().category, .playback)
        XCTAssertFalse(AVAudioSession.sharedInstance().currentRoute.outputs.isEmpty)
        let rms = try await web.evaluateJavaScript("level()")
        print("PASS: preview rms=\(rms ?? 0), WebKit session=\(session ?? "unknown")")
        try await click("#volume")
        try await waitFor("level() < 0.00001")
        try await click("#volume")
        try await waitFor("level() > 0.003")
        try await click("#listen")
        try await waitFor("level() < 0.00001")
        print("PASS: native output route, mute and restore")
        // Simulate interruption of the Web Audio context and the native pause notification.
        try await click("#jam")
        try await waitFor("document.body.dataset.mode==='jam' && level()>0.003")
        game.pauseGame()
        try await waitFor("document.querySelector('#overlay').open")
        _ = try await web.evaluateJavaScript("void window.testContext.suspend()")
        try await waitFor("testContext.state==='suspended'")
        try await click("#modalBody button:first-of-type")
        try await waitFor("testContext.state==='running' && !document.querySelector('#overlay').open && level()>0.003")
        try await click("#jamExit")
        print("PASS: Web Audio suspended and resumed")
        for kind in ["classic", "run", "skate", "street"] {
            try await click("#disciplines [data-kind=\(kind)]")
            try await click("#start")
            try await waitFor("document.body.dataset.mode==='play' && document.body.dataset.kind==='\(kind)'")
            try await waitFor("parseFloat(document.querySelector('#progress b').style.transform.slice(7)) > 0")
            try await waitFor("level() > 0.003")
            let signal = try await web.evaluateJavaScript("level()")
            print("PASS: \(kind) output rms=\(signal ?? 0)")
            try await click("#pads button:nth-child(3)")
            try await waitFor("document.querySelector('#pause').getBoundingClientRect().width>0")
            game.pauseGame()
            try await waitFor("document.querySelector('#overlay').open")
            try await click("#modalBody button:last-child")
            try await waitFor("document.body.dataset.mode==='home'")
            print("PASS: \(kind) audio clock, input and pause")
        }
        try await checkPickerAndSplit()
        try await checkLoopbackRoomIfAvailable()
        try await click("#musicButton")
        try await click("#musicDialog .builtIns button:first-child")
        try await click("#disciplines [data-kind=street]")
        try await click("#heroButton")
        try await click(".crewCards [data-id=\"0\"]")
        try await click("#jam")
        try await waitFor("document.body.dataset.mode==='jam'")
        try await waitFor("level() > 0.003")
        try await click("#export")
        for _ in 0..<60 {
            if game.presentedViewController is UIActivityViewController { break }
            try await Task.sleep(nanoseconds: 200_000_000)
        }
        XCTAssertTrue(game.presentedViewController is UIActivityViewController)
        let fm = FileManager.default
        let exports = fm.enumerator(at: fm.temporaryDirectory, includingPropertiesForKeys: nil)?.allObjects as? [URL]
        let url = try XCTUnwrap(exports?.first(where: { $0.lastPathComponent=="BeatShift-Street-Overdrive.zip" }))
        let data = try Data(contentsOf: url)
        for file in ["Dancer.glb", "motion.json", "loop.wav"] {
            XCTAssertNotNil(data.range(of: Data(file.utf8)))
        }
        game.dismiss(animated: false)
        if sound as? String == "开启声音" { try await click("#volume") }
        #endif
    }
}
