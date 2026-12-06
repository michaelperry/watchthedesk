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
    var catalog: EpisodeCatalog.Entry? = nil
    var pending = false
    static let names = ["Dot", "Grok", "Muse", "Claude", "Neon"]
    static let archive = [
        DeskGame(id: "celtics-pistons-dec05", title: "Celtics at Pistons", date: "2026-12-05",
                 summary: "Five forecasts backed Boston with four different margins.",
                 mp4Name: "celtics-pistons-dec05-full-24e88c34.mp4",
                 picks: ["109–104", "112–106", "115–108", "112–108", "116–110"]),
        DeskGame(id: "spurs-mavs-dec04", title: "Spurs at Mavericks", date: "2026-12-04",
                 summary: "Five forecasts backed San Antonio. The projected margin ranged from three to six points.",
                 mp4Name: "spurs-mavs-dec04-full-6d7ccd01.mp4",
                 picks: ["116–112", "113–108", "113–109", "115–110", "115–112"])
    ]

    static let base = URL(string: "https://watchthedesk.com")!
    var page: URL { catalog.flatMap { Self.resource($0.page, prefix: "/") } ?? Self.base.appending(path: id) }
    var poster: URL? {
        guard !pending else { return nil }
        return catalog.flatMap { Self.resource($0.poster, prefix: "/video/") }
            ?? Self.base.appending(path: "video/\(id)-cover.webp")
    }
    var stream: URL? {
        if let catalog { return catalog.stream.flatMap { Self.resource($0, prefix: "/video/") } }
        return Self.base.appending(path: "video/\(id)-hls/index.m3u8")
    }
    var mp4: URL { catalog.flatMap { Self.resource($0.mp4, prefix: "/video/") } ?? Self.base.appending(path: "video/\(mp4Name)") }

    static func resource(_ path: String, prefix: String) -> URL? {
        guard path.hasPrefix(prefix), !path.contains("//"), !path.contains(".."),
              path.range(of: #"^/[a-z0-9./-]+$"#, options: .regularExpression) != nil else { return nil }
        return base.appending(path: String(path.dropFirst()))
    }
}

struct EpisodeCatalog: Decodable {
    let schemaVersion: Int
    let episodes: [Entry]
    struct Entry: Decodable, Equatable {
        let day, title, page, poster, mp4, description: String
        let stream: String?
    }
    static func pacificDay(_ now: Date = .now) -> String {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.calendar = Calendar(identifier: .gregorian)
        f.timeZone = TimeZone(identifier: "America/Los_Angeles")
        f.dateFormat = "yyyy-MM-dd"
        return f.string(from: now)
    }
    static func games(_ entries: [Entry], day: String, online: Bool) -> [DeskGame] {
        let loaded = entries.compactMap { entry -> DeskGame? in
            guard entry.day <= day, entry.day.range(of: #"^\d{4}-\d{2}-\d{2}$"#, options: .regularExpression) != nil,
                  DeskGame.resource(entry.page, prefix: "/") != nil,
                  DeskGame.resource(entry.poster, prefix: "/video/") != nil,
                  DeskGame.resource(entry.mp4, prefix: "/video/") != nil else { return nil }
            let id = String(entry.page.dropFirst())
            return DeskGame(id: id, title: entry.title, date: entry.day, summary: entry.description,
                            mp4Name: "", picks: DeskGame.archive.first(where: { $0.id == id })?.picks ?? [],
                            catalog: entry)
        }
        var seen = Set<String>()
        var result = (loaded + DeskGame.archive.filter{ $0.date <= day })
            .filter { seen.insert($0.id).inserted }
            .sorted { $0.date > $1.date }
        if result.first?.date != day {
            result.insert(DeskGame(id: "today", title: "Today’s featured game", date: day,
                summary: online ? "No full episode published yet. Swipe for past shows."
                                : "Connecting to The Desk. Swipe for past shows.",
                mp4Name: "", picks: [], pending: true), at: 0)
        }
        return result
    }
}

struct TerminalView: View {
    @Environment(\.scenePhase) private var scenePhase
    @State private var gameIndex = 0
    @State private var inlineGameID: String?
    @State private var currentDay = EpisodeCatalog.pacificDay()
    @State private var entries: [EpisodeCatalog.Entry] = []
    @State private var online = false
    @State private var detail: DeskAction?
    @State private var playingGame: DeskGame?
    @State private var showBuyMenu = false
    @State private var showSimulator = false
    @State private var coinbaseUnavailable = false
    private var games: [DeskGame] { EpisodeCatalog.games(entries, day: currentDay, online: online) }

    var body: some View {
        VStack(spacing: 8) {
            HStack {
                Label("THE DESK", systemImage: "terminal")
                    .font(.system(.headline, design: .monospaced, weight: .bold))
                    .accessibilityAddTraits(.isHeader)
                Spacer()
                Text("TERMINAL / GAME OF THE DAY").font(.caption2.monospaced()).foregroundStyle(.secondary)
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
                        .disabled(action == .show && games[gameIndex].pending)
                        .keyboardShortcut(action.key, modifiers: [])
                        .accessibilityIdentifier("desk.\(action.rawValue.lowercased())")
                    }
                }
            }
        }
        .padding(.horizontal, 14).padding(.vertical, 6)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color.black.ignoresSafeArea())
        .task(id: scenePhase) {
            guard scenePhase == .active else { return }
            while !Task.isCancelled {
                await refresh()
                try? await Task.sleep(for: .seconds(60))
            }
        }
        .onChange(of: gameIndex) { _, _ in inlineGameID = nil }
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

    @MainActor
    private func refresh() async {
        let newDay = EpisodeCatalog.pacificDay()
        if newDay != currentDay {
            inlineGameID = nil
            gameIndex = 0
            currentDay = newDay
        }
        do {
            var request = URLRequest(url: DeskGame.base.appending(path: "desk-terminal-editions-v1.json"),
                                     cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 10)
            request.setValue("application/json", forHTTPHeaderField: "Accept")
            let (data, response) = try await URLSession.shared.data(for: request)
            guard !Task.isCancelled, let http = response as? HTTPURLResponse,
                  http.statusCode == 200, data.count < 128_000 else { return }
            let result = try JSONDecoder().decode(EpisodeCatalog.self, from: data)
            guard result.schemaVersion == 1 else { return }
            let selected = games[gameIndex]
            let newGames = EpisodeCatalog.games(result.episodes, day: currentDay, online: true)
            let idx = gameIndex == 0 ? 0 : newGames.firstIndex(where: { $0.id == selected.id }) ?? 0
            if idx != gameIndex && newGames.count < games.count { gameIndex = 0 }
            entries = result.episodes
            online = true
            gameIndex = idx
        } catch {
            // Keep already-published pages available; never promote an old episode to today.
        }
    }

    private func gameCard(_ game: DeskGame) -> some View {
        HStack(alignment: .top, spacing: 12) {
            GeometryReader { space in
                if game.pending {
                    RoundedRectangle(cornerRadius: 14).fill(.white.opacity(0.07))
                        .overlay {
                            VStack(spacing: 10) {
                                Image(systemName: "play.rectangle").font(.largeTitle)
                                Text("Episode not available").font(.headline)
                            }.foregroundStyle(.secondary)
                        }
                } else if inlineGameID == game.id {
                    EpisodeView(game: game, inlineClose: { inlineGameID = nil })
                        .frame(width: space.size.width, height: space.size.height)
                } else {
                    Button {
                        inlineGameID = game.id
                    } label: {
                        ZStack {
                            Color.white.opacity(0.08)
                            AsyncImage(url: game.poster) { phase in
                                if let cover = phase.image {
                                    cover.resizable().scaledToFill()
                                        .frame(width: space.size.width, height: space.size.height).clipped()
                                }
                            }
                            ZStack {
                                Circle().fill(.black.opacity(0.74)).frame(width: 64, height: 64)
                                Image(systemName: "play.fill").font(.title).offset(x: 2)
                            }.foregroundStyle(.white)
                        }
                        .frame(width: space.size.width, height: space.size.height)
                        .clipShape(RoundedRectangle(cornerRadius: 14))
                        .contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("Play full episode: \(game.title)")
                    .accessibilityIdentifier("desk.play.feature")
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            ScrollView {
                VStack(alignment: .leading, spacing: 7) {
                    Text(game.date == currentDay ? "TODAY'S FEATURE" : "ARCHIVE  /  \(game.date)")
                        .font(.caption2.monospaced()).foregroundStyle(.secondary)
                    Text(game.title).font(.title2.bold()).accessibilityAddTraits(.isHeader)
                    Text(game.summary).font(.caption).foregroundStyle(.secondary)
                    if !game.picks.isEmpty {
                        Divider()
                        ForEach(game.picks.indices, id: \.self) { index in
                            HStack { Text(DeskGame.names[index]); Spacer(); Text(game.picks[index]).monospacedDigit().bold() }
                                .font(.caption)
                        }
                    } else if !game.pending {
                        Link("Open episode page", destination: game.page).font(.caption)
                    }
                }
                .padding(12)
            }
            .frame(idealWidth: 230, maxWidth: 240, maxHeight: .infinity)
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
        inlineGameID = nil
        switch action {
        case .show:
            if !games[gameIndex].pending {
                inlineGameID = nil
                playingGame = games[gameIndex]
            }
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
    var inlineClose: (() -> Void)? = nil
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
                Button(inlineClose == nil ? "Back" : "Close", systemImage: "chevron.left") {
                    if let inlineClose { inlineClose() } else { dismiss() }
                }
                    .buttonStyle(.bordered)
                    .keyboardShortcut(.escape, modifiers: [])
                if inlineClose == nil { Text(game.title).font(.headline).lineLimit(1) }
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
        .padding(inlineClose == nil ? 12 : 4)
        .background(Color.black)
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
        if let activeURL, await tryToStart(activeURL) { ready = true; return }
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
