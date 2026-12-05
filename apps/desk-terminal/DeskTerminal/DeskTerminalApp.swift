import AVFoundation
import AVKit
import Combine
import SwiftUI

@main
struct DeskTerminalApp: App {
    var body: some Scene {
        WindowGroup { TerminalView().preferredColorScheme(.dark) }
    }
}

enum DeskAction: String, Identifiable, CaseIterable {
    case buy = "Buy", sell = "Sell", analyze = "Analyze", show = "Show"
    var id: Self { self }
    var key: KeyEquivalent {
        switch self {
        case .buy: "b"
        case .sell: "s"
        case .analyze: "a"
        case .show: "v"
        }
    }
    var icon: String {
        switch self {
        case .buy: "arrow.down.left"
        case .sell: "arrow.up.right"
        case .analyze: "chart.bar.xaxis"
        case .show: "play.fill"
        }
    }
}

struct TerminalView: View {
    @Environment(\.scenePhase) private var scenePhase
    @State private var selection: DeskAction?
    @State private var player = AVPlayer()
    @State private var playbackError = false
    @State private var playbackAttempt = 0
    private let episode = URL(string: "https://watchthedesk.com/video/celtics-pistons-dec05-full-24e88c34.mp4")!
    private let episodePage = URL(string: "https://watchthedesk.com/celtics-pistons-dec05")!
    private let picks = [("Dot", "109–104"), ("Grok", "112–106"), ("Muse", "115–108"),
                         ("Claude", "112–108"), ("Neon", "116–110")]

    var body: some View {
        VStack(spacing: 8) {
            HStack {
                Label("THE DESK", systemImage: "terminal")
                    .font(.system(.headline, design: .monospaced, weight: .bold))
                    .accessibilityAddTraits(.isHeader)
                Spacer()
                Text("TERMINAL / PREVIEW")
                    .font(.system(.caption2, design: .monospaced, weight: .semibold))
                    .foregroundStyle(.secondary)
            }
            HStack(spacing: 12) {
                ScrollView {
                    VStack(alignment: .leading, spacing: 10) {
                        Text("FEATURED GAME  /  DEC 5, 2026")
                            .font(.system(.caption, design: .monospaced, weight: .semibold))
                            .foregroundStyle(.secondary)
                        Text("Celtics at Pistons")
                            .font(.system(.largeTitle, design: .default, weight: .heavy))
                            .accessibilityAddTraits(.isHeader)
                        Text("Five Anchors. One winner pick. Four different margins.")
                            .font(.subheadline).foregroundStyle(.secondary)
                        Text("Archived pregame edition · not live")
                            .font(.caption).foregroundStyle(.secondary)
                        Button("Watch full episode", systemImage: "play.fill") { activate(.show) }
                            .buttonStyle(.borderedProminent).tint(.white).foregroundStyle(.black)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
                .padding(16)
                .background(.white.opacity(0.07), in: RoundedRectangle(cornerRadius: 16))

                ScrollView {
                    VStack(alignment: .leading, spacing: 6) {
                        Text("ANCHOR PICKS · ALL BOS")
                            .font(.system(.caption2, design: .monospaced, weight: .bold))
                            .foregroundStyle(.secondary)
                            .accessibilityAddTraits(.isHeader)
                        ForEach(picks, id: \.0) { pick in
                            HStack {
                                Text(pick.0)
                                Spacer()
                                Text(pick.1).monospacedDigit().bold()
                            }.font(.subheadline)
                        }
                    }
                }
                .padding(14)
                .frame(idealWidth: 198, maxWidth: 205)
                .background(.white.opacity(0.07), in: RoundedRectangle(cornerRadius: 16))
            }
            HStack(spacing: 8) {
                ForEach(DeskAction.allCases) { action in
                    Button { activate(action) } label: {
                        Label(action.rawValue, systemImage: action.icon)
                            .font(.system(.subheadline, design: .monospaced, weight: .semibold))
                            .frame(maxWidth: .infinity, minHeight: 38)
                    }
                    .buttonStyle(.bordered)
                    .tint(.white)
                    .keyboardShortcut(action.key, modifiers: [])
                    .accessibilityIdentifier("desk.\(action.id.rawValue.lowercased())")
                }
            }
        }
        .padding(.horizontal, 12).padding(.vertical, 8)
        .background(Color.black.ignoresSafeArea())
        .fullScreenCover(item: $selection, onDismiss: { player.pause() }) { action in
            VStack(spacing: 8) {
                HStack {
                    Text(action == .show ? "THE DESK / FULL EPISODE" : "THE DESK / \(action.rawValue.uppercased())")
                        .font(.system(.caption, design: .monospaced, weight: .bold))
                    Spacer()
                    Button("Back to terminal", systemImage: "xmark") { selection = nil }
                        .buttonStyle(.bordered)
                        .keyboardShortcut(.escape, modifiers: [])
                }
                if action == .show {
                    if playbackError {
                        ContentUnavailableView("Episode couldn’t load", systemImage: "wifi.exclamationmark",
                                               description: Text("Try again when the connection is back."))
                        HStack {
                            Button("Retry") { startEpisode() }.buttonStyle(.borderedProminent)
                            Link("Open episode on The Desk", destination: episodePage)
                        }
                    } else {
                        VideoPlayer(player: player)
                            .background(.black)
                            .task(id: playbackAttempt) {
                                guard let item = player.currentItem else { return }
                                for _ in 0..<30 {
                                    if Task.isCancelled || item !== player.currentItem { return }
                                    if item.status == .readyToPlay { return }
                                    if item.status == .failed { break }
                                    try? await Task.sleep(for: .milliseconds(500))
                                }
                                guard !Task.isCancelled, item === player.currentItem else { return }
                                player.pause()
                                playbackError = true
                            }
                    }
                } else {
                    ScrollView {
                        VStack(alignment: .leading, spacing: 12) {
                            if action == .analyze {
                                Text("Same winner. Different games.").font(.title.bold())
                                Text("All five Anchors backed Boston. Dot called it by five, Claude by four, Grok and Neon by six, and Muse by seven.")
                                Text("This is the archived pregame analysis, not a live market or score.")
                                    .foregroundStyle(.secondary)
                                Link("View the original episode", destination: episodePage)
                            } else {
                                Label("SIMULATOR ONLY", systemImage: "flask")
                                    .font(.system(.caption, design: .monospaced, weight: .bold))
                                Text(action == .buy ? "Paper buy preview" : "Paper sell preview").font(.title.bold())
                                Text(action == .buy
                                     ? "There’s no live quote in this archived edition. This button previews the paper-buy flow only."
                                     : "There’s no open paper position in this archived edition. This button previews the paper-sell flow only.")
                                Text("No orders, deposits, or real money.").foregroundStyle(.secondary)
                            }
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(12)
                    }
                }
                Spacer(minLength: 0)
            }
            .padding(12)
            .background(Color.black.ignoresSafeArea())
            .onReceive(player.publisher(for: \.status)) { status in
                if status == .failed { playbackError = true }
            }
            .onReceive(NotificationCenter.default.publisher(for: .AVPlayerItemFailedToPlayToEndTime)) { notice in
                if (notice.object as? AVPlayerItem) === player.currentItem { playbackError = true }
            }
        }
        .onChange(of: scenePhase) { _, phase in
            if phase == .background { player.pause() }
        }
    }

    private func activate(_ action: DeskAction) {
        guard selection == nil else { return }
        selection = action
        if action == .show { startEpisode() }
    }

    private func startEpisode() {
        playbackError = false
        do {
            try AVAudioSession.sharedInstance().setCategory(.playback)
            try AVAudioSession.sharedInstance().setActive(true)
        } catch {
            // Playback can still use the current audio configuration.
        }
        player.isMuted = false
        let item = AVPlayerItem(url: episode)
        player.replaceCurrentItem(with: item)
        player.play()
        playbackAttempt += 1
    }
}
