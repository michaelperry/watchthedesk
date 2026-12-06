import AVFoundation
import AVKit
import SwiftUI
import UIKit
import SafariServices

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

struct DeskGame: Identifiable, Equatable {
    let id: String
    let title: String
    let date: String
    let summary: String
    let mp4Name: String
    let picks: [String]
    static let names = ["Dot", "Grok", "Muse", "Claude", "Neon"]
    static let archive = [
        DeskGame(id: "celtics-pistons-dec05", title: "Celtics at Pistons", date: "DEC 5, 2026",
                 summary: "Five forecasts backed Boston with four different margins.",
                 mp4Name: "celtics-pistons-dec05-full-24e88c34.mp4",
                 picks: ["109–104", "112–106", "115–108", "112–108", "116–110"]),
        DeskGame(id: "spurs-mavs-dec04", title: "Spurs at Mavericks", date: "DEC 4, 2026",
                 summary: "Five forecasts backed San Antonio. The projected margin ranged from three to six points.",
                 mp4Name: "spurs-mavs-dec04-full-6d7ccd01.mp4",
                 picks: ["116–112", "113–108", "113–109", "115–110", "115–112"])
    ]

    private var base: URL { URL(string: "https://watchthedesk.com")! }
    var page: URL { base.appending(path: id) }
    var stream: URL { base.appending(path: "video/\(id)-hls/index.m3u8") }
    var mp4: URL { base.appending(path: "video/\(mp4Name)") }
}

struct TerminalView: View {
    @State private var gameIndex = 0
    @State private var detail: DeskAction?
    @State private var playingGame: DeskGame?
    @State private var showBuyMenu = false
    @State private var showSimulator = false
    @State private var coinbaseUnavailable = false
    private let games = DeskGame.archive

    var body: some View {
        VStack(spacing: 8) {
            HStack {
                Label("THE DESK", systemImage: "terminal")
                    .font(.system(.headline, design: .monospaced, weight: .bold))
                    .accessibilityAddTraits(.isHeader)
                Spacer()
                Text("TERMINAL / ARCHIVE").font(.caption2.monospaced()).foregroundStyle(.secondary)
            }
            if detail != nil {
                detailView(game: games[gameIndex])
            } else {
                TabView(selection: $gameIndex) {
                    ForEach(games.indices, id: \.self) { index in
                        gameCard(games[index]).tag(index)
                    }
                }
                .tabViewStyle(.page(indexDisplayMode: .never))
                HStack {
                    pager("Previous game", "chevron.left", offset: -1)
                    Spacer()
                    Text("\(gameIndex + 1) / \(games.count) · SWIPE FOR GAMES")
                        .font(.caption2.monospaced()).foregroundStyle(.secondary)
                        .accessibilityLabel("Game \(gameIndex + 1) of \(games.count)")
                    Spacer()
                    pager("Next game", "chevron.right", offset: 1)
                }
                HStack(spacing: 8) {
                    ForEach(DeskAction.allCases) { action in
                        Button { activate(action) } label: {
                            Label(action.rawValue, systemImage: action.icon)
                                .font(.subheadline.monospaced().weight(.semibold))
                                .frame(maxWidth: .infinity, minHeight: 44)
                                .contentShape(Rectangle())
                        }
                        .buttonStyle(.bordered)
                        .tint(.white)
                        .keyboardShortcut(action.key, modifiers: [])
                        .accessibilityIdentifier("desk.\(action.rawValue.lowercased())")
                    }
                }
            }
        }
        .padding(.horizontal, 14).padding(.vertical, 6)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color.black.ignoresSafeArea())
        .confirmationDialog("Open a trading app", isPresented: $showBuyMenu, titleVisibility: .visible) {
            Button("Open Coinbase") {
                // Coinbase associates its HTTPS home URL with its own iOS app.
                // Hand off to the app only; do not pass an order, stake or market.
                UIApplication.shared.open(URL(string: "https://www.coinbase.com/")!,
                                          options: [.universalLinksOnly: true]) { opened in
                    if !opened { coinbaseUnavailable = true }
                }
            }
            Button("Cancel", role: .cancel) {}
        } message: {
            Text("The Desk won’t place or prefill an order.")
        }
        .alert("Couldn’t open the Coinbase app", isPresented: $coinbaseUnavailable) {
            Button("View in App Store") {
                UIApplication.shared.open(URL(string: "https://apps.apple.com/us/app/id886427730")!)
            }
            Button("Cancel", role: .cancel) {}
        } message: {
            Text("Make sure Coinbase is installed on this iPhone.")
        }
        .fullScreenCover(isPresented: $showSimulator) {
            DeskSimulatorView()
        }
        .fullScreenCover(item: $playingGame) { game in
            EpisodeView(game: game)
        }
    }

    private func gameCard(_ game: DeskGame) -> some View {
        HStack(alignment: .top, spacing: 10) {
            ScrollView {
                VStack(alignment: .leading, spacing: 8) {
                    Text(game.date + "  /  ARCHIVE").font(.caption.monospaced()).foregroundStyle(.secondary)
                    Text(game.title).font(.largeTitle.bold()).accessibilityAddTraits(.isHeader)
                    Text(game.summary).font(.subheadline).foregroundStyle(.secondary)
                    Button { playingGame = game } label: {
                        Label("Watch full episode", systemImage: "play.fill")
                            .frame(minHeight: 40).contentShape(Rectangle())
                    }
                    .buttonStyle(.borderedProminent)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(14)
            }
            .background(.white.opacity(0.07), in: RoundedRectangle(cornerRadius: 14))
            ScrollView {
                VStack(alignment: .leading, spacing: 6) {
                    Text("PREGAME PICKS").font(.caption2.monospaced()).foregroundStyle(.secondary)
                    ForEach(DeskGame.names.indices, id: \.self) { index in
                        HStack {
                            Text(DeskGame.names[index])
                            Spacer()
                            Text(game.picks[index]).monospacedDigit().bold()
                        }.font(.subheadline)
                    }
                }.padding(12)
            }
            .frame(idealWidth: 180, maxWidth: 205)
            .background(.white.opacity(0.07), in: RoundedRectangle(cornerRadius: 14))
        }
    }

    private func pager(_ name: String, _ icon: String, offset: Int) -> some View {
        let next = gameIndex + offset
        return Button {
            guard games.indices.contains(next) else { return }
            withAnimation(.easeInOut(duration: 0.22)) { gameIndex = next }
        } label: {
            Image(systemName: icon).font(.headline)
                .frame(minWidth: 44, minHeight: 44).contentShape(Rectangle())
        }
        .buttonStyle(.bordered)
        .tint(.white)
        .accessibilityLabel(name)
        .disabled(!games.indices.contains(next))
    }

    private func detailView(game: DeskGame) -> some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                Button("Back to games", systemImage: "chevron.left") { detail = nil }
                    .buttonStyle(.bordered)
                    .keyboardShortcut(.escape, modifiers: [])
                Text(game.title).font(.headline).foregroundStyle(.secondary)
                Label("PAPER ONLY", systemImage: "flask").font(.caption.monospaced())
                Text("Paper sell preview").font(.title.bold())
                Text("There’s no open paper position for this archived game.")
                Text("No orders, deposits, or real money.").foregroundStyle(.secondary)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(12)
        }
    }

    private func activate(_ action: DeskAction) {
        switch action {
        case .show: playingGame = games[gameIndex]
        case .buy: showBuyMenu = true
        case .analyze: showSimulator = true
        case .sell: detail = action
        }
    }
}

struct DeskSimulatorView: UIViewControllerRepresentable {
    @Environment(\.dismiss) private var dismiss

    final class Coordinator: NSObject, SFSafariViewControllerDelegate {
        let close: () -> Void
        init(close: @escaping () -> Void) { self.close = close }
        func safariViewControllerDidFinish(_ controller: SFSafariViewController) { close() }
    }

    func makeCoordinator() -> Coordinator { Coordinator { dismiss() } }

    func makeUIViewController(context: Context) -> SFSafariViewController {
        let controller = SFSafariViewController(url: URL(string: "https://watchthedesk.com/#simulator")!)
        controller.delegate = context.coordinator
        controller.dismissButtonStyle = .close
        return controller
    }

    func updateUIViewController(_ controller: SFSafariViewController, context: Context) {}
}

struct EpisodeView: View {
    let game: DeskGame
    @Environment(\.dismiss) private var dismiss
    @Environment(\.scenePhase) private var scenePhase
    @State private var player = AVPlayer()
    @State private var attempt = 0
    @State private var ready = false
    @State private var error = false
    @State private var localFile: URL?

    var body: some View {
        VStack(spacing: 8) {
            HStack(spacing: 16) {
                Button("Back", systemImage: "chevron.left") { dismiss() }
                    .buttonStyle(.bordered)
                    .keyboardShortcut(.escape, modifiers: [])
                Text(game.title).font(.headline).lineLimit(1)
                Spacer()
                Link("Open on The Desk", destination: game.page)
                    .buttonStyle(.bordered)
            }
            ZStack {
                VideoPlayer(player: player).background(.black)
                if error {
                    VStack(spacing: 10) {
                        Text("Episode couldn’t load here.").font(.headline)
                        Button("Retry") { attempt += 1 }.buttonStyle(.borderedProminent)
                    }.padding().background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 12))
                } else if !ready {
                    ProgressView("Loading episode…").padding()
                        .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 12))
                        .allowsHitTesting(false)
                }
            }
        }
        .padding(12).background(Color.black.ignoresSafeArea())
        .task(id: attempt) { await playEpisode() }
        .onChange(of: scenePhase) { _, phase in if phase == .background { player.pause() } }
        .onDisappear {
            player.pause()
            player.replaceCurrentItem(with: nil)
            if let localFile { try? FileManager.default.removeItem(at: localFile) }
        }
    }

    @MainActor
    private func playEpisode() async {
        ready = false
        error = false
        player.pause()
        player.replaceCurrentItem(with: nil)
        try? AVAudioSession.sharedInstance().setCategory(.playback)
        try? AVAudioSession.sharedInstance().setActive(true)
        player.isMuted = false
        var activeURL = game.stream
        if attempt > 0, let localFile { activeURL = localFile }
        if await tryToStart(activeURL) { ready = true; return }
        guard !Task.isCancelled else { return }
        do {
            if let localFile { try? FileManager.default.removeItem(at: localFile) }
            var request = URLRequest(url: game.mp4, timeoutInterval: 22)
            request.cachePolicy = .reloadIgnoringLocalCacheData
            let (download, response) = try await URLSession.shared.download(for: request)
            try Task.checkCancellation()
            guard let http = response as? HTTPURLResponse, http.statusCode == 200,
                  http.mimeType == "video/mp4" else { throw URLError(.badServerResponse) }
            let target = FileManager.default.temporaryDirectory
                .appending(path: "desk-episode-\(UUID().uuidString).mp4")
            try FileManager.default.moveItem(at: download, to: target)
            localFile = target
            if await tryToStart(target) { ready = true; return }
        } catch {
            // Keep the verified Safari link available even if both in-app routes fail.
        }
        if !Task.isCancelled { error = true }
    }

    @MainActor
    private func tryToStart(_ url: URL) async -> Bool {
        let item = AVPlayerItem(url: url)
        player.replaceCurrentItem(with: item)
        player.play()
        for _ in 0..<28 {
            if Task.isCancelled || item !== player.currentItem || item.status == .failed { break }
            if item.status == .readyToPlay && player.currentTime().seconds > 0.05 { return true }
            try? await Task.sleep(for: .milliseconds(500))
        }
        if item === player.currentItem { player.pause() }
        return false
    }
}
