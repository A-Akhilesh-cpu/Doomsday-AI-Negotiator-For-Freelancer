import SwiftUI

@main
struct DoomsdaySensorApp: App {
    @StateObject private var DoomsdayManager = DoomsdayManager()

    var body: some Scene {
        WindowGroup {
            ContentView(DoomsdayManager: DoomsdayManager)
                .onOpenURL { url in
                    // Enables Camera-app QR linking: Doomsday://<sessionId> (or Doomsday://session/<id>)
                    DoomsdayManager.handleIncomingURL(url)
                }
        }
    }
}

