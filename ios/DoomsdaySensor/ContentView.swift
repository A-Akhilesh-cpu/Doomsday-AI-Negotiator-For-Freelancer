import SwiftUI

struct ContentView: View {
    @ObservedObject var DoomsdayManager: DoomsdayManager

    var body: some View {
        ZStack {
            Color(red: 10/255, green: 10/255, blue: 10/255)
                .ignoresSafeArea()
            
            if DoomsdayManager.sessionId.isEmpty {
                SessionConnectView(DoomsdayManager: DoomsdayManager)
            } else {
                MeasurementView(DoomsdayManager: DoomsdayManager)
            }
        }
        .preferredColorScheme(.dark)
    }
}

