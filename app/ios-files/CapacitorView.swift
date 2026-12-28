import SwiftUI
import Capacitor

/// The site links to folders ("../english/?g=2"). Capacitor's own router answers every
/// path without an extension with the root index.html, so folder links need this one.
struct SiteRouter: Router {
    var basePath: String = ""
    func route(for path: String) -> String {
        if !URL(fileURLWithPath: path).pathExtension.isEmpty { return basePath + path }
        return basePath + (path.hasSuffix("/") ? path : path + "/") + "index.html"
    }
}

class SiteViewController: CAPBridgeViewController {
    override func router() -> Router { SiteRouter() }
}

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        SiteViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}
