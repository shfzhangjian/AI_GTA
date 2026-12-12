import Foundation

struct LANAddress {
    let page: URL

    init?(_ raw: String) {
        let input = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !input.isEmpty, input.count <= 300 else { return nil }
        let address = input.contains("://") ? input : "http://" + input
        guard var components = URLComponents(string: address),
              let scheme = components.scheme?.lowercased(), ["http", "https"].contains(scheme),
              let host = components.host?.lowercased(), Self.isLocal(host),
              components.user == nil, components.password == nil,
              ["", "/", "/index.html"].contains(components.path) else { return nil }
        if let port = components.port, !(1...65535).contains(port) { return nil }
        components.scheme = scheme
        components.host = host
        if components.port == nil && !input.contains("://") { components.port = 8080 }
        components.path = "/"
        components.fragment = nil
        let room = components.queryItems?.first(where: { $0.name == "room" })?.value?.uppercased()
        components.queryItems = room.flatMap {
            $0.range(of: "^[A-Z0-9]{5}$", options: .regularExpression) == nil ? nil : [URLQueryItem(name: "room", value: $0)]
        }
        guard let page = components.url else { return nil }
        self.page = page
    }

    var health: URL {
        var components = URLComponents(url: page, resolvingAgainstBaseURL: false)!
        components.path = "/api/lan/health"
        components.query = nil
        return components.url!
    }

    func contains(_ url: URL) -> Bool {
        page.scheme == url.scheme && page.host == url.host && page.port == url.port
            && ["/", "/index.html"].contains(url.path)
    }

    private static func isLocal(_ host: String) -> Bool {
        if host == "localhost" || host.hasSuffix(".local") || host.hasSuffix(".local.") { return true }
        let octets = host.split(separator: ".", omittingEmptySubsequences: false).compactMap { UInt8($0) }
        guard host.split(separator: ".", omittingEmptySubsequences: false).count == 4, octets.count == 4 else { return false }
        let first = octets[0], second = octets[1]
        return first == 10 || first == 127 || (first == 192 && second == 168)
            || (first == 172 && (16...31).contains(second)) || (first == 169 && second == 254)
    }
}
