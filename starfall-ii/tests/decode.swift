// Read an invitation directly from the rendered QR using macOS Core Image.
import CoreImage
import Foundation
let url = URL(fileURLWithPath: CommandLine.arguments[1])
guard let bitmap = CIImage(contentsOf: url),
      let scanner = CIDetector(ofType: CIDetectorTypeQRCode,context: nil,options: [CIDetectorAccuracy: CIDetectorAccuracyHigh]),
      let code = scanner.features(in: bitmap).first as? CIQRCodeFeature,
      let invite = code.messageString else { exit(1) }
print(invite)
