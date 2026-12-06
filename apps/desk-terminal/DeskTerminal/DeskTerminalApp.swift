import AVFoundation
import AVKit
import SwiftUI
import UIKit
import Security
import Combine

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

struct DeskPickFeed: Decodable, Sendable {
    let schemaVersion: Int
    let days: [Day]
    struct Day: Decodable, Sendable {
        let day: String
        let episode: String?
        let games: [Row]
    }
    struct Row: Decodable, Equatable, Sendable {
        let id, away, home: String
        let picks: [Pick]
    }
    struct Pick: Decodable, Equatable, Sendable, Identifiable {
        var id: String { anchor }
        let anchor: String
        let forecast: Forecast?
        let market: Market?
        let spread: Spread?
        struct Forecast: Decodable, Equatable, Sendable {
            let team, reason, counterpoint: String?
            let awayScore, homeScore: Int?
        }
        struct Market: Decodable, Equatable, Sendable {
            let kind: String
            let team: String?
            let points: Double?
            let reason: String?
        }
        struct Spread: Decodable, Equatable, Sendable {
            let team: String?
            let points: Double?
            let reason: String?
        }
        var primary: String {
            forecast?.team ?? market?.team ?? spread?.team ?? (market?.kind == "pass" ? "Pass" : "Not filed")
        }
        var call: String? {
            if let market {
                switch market.kind {
                case "straight_up": return "Straight up · \(market.team ?? "")"
                case "spread": return "Spread · \(market.team ?? "") \(Self.signed(market.points))"
                case "pass": return "Market call: Pass"
                default: break
                }
            }
            if let spread { return "Spread · \(spread.team ?? "") \(Self.signed(spread.points))" }
            return nil
        }
        static func signed(_ points: Double?) -> String {
            guard let points else { return "" }
            return points.formatted(.number.sign(strategy: .always()).precision(.fractionLength(0...1)))
        }
    }
    static let roster = [("dot","Dot"), ("grok","Grok"), ("muse","Muse"), ("claude","Claude"), ("neon","Neon")]
}

struct DeskGame: Identifiable, Equatable, Sendable {
    let id: String
    let title: String
    let date: String
    let summary: String
    let mp4Name: String
    let picks: [String]
    var catalog: EpisodeCatalog.Entry? = nil
    var pending = false
    var featured = false
    var league: String? = nil
    var published: DeskPickFeed.Row? = nil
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

struct DeskFixture: Decodable, Sendable {
    let id, league, startsAt, away, home: String
    let order: String?
    var title: String { "\(away) \(order == "vs" ? "vs." : "at") \(home)" }

    // The first-party public schedule embeds a JSON array. No script execution.
    static func parse(_ data: Data) throws -> [DeskFixture] {
        guard data.count < 1_000_000, let source = String(data: data, encoding: .utf8),
              let start = source.range(of: "const publishedFixtures = Object.freeze(["),
              let end = source.range(of: "\n]);", range: start.upperBound..<source.endIndex) else {
            throw URLError(.cannotParseResponse)
        }
        let body = source[start.upperBound..<end.lowerBound].trimmingCharacters(in: .whitespacesAndNewlines)
        let array = "[" + (body.hasSuffix(",") ? String(body.dropLast()) : body) + "]"
        return try JSONDecoder().decode([DeskFixture].self, from: Data(array.utf8))
    }
}

struct EpisodeCatalog: Decodable, Sendable {
    let schemaVersion: Int
    let episodes: [Entry]
    struct Entry: Decodable, Equatable, Sendable {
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
    static func games(_ entries: [Entry], fixtures: [DeskFixture], day: String, online: Bool,
                      pickFeed: DeskPickFeed? = nil) -> [DeskGame] {
        let loaded = entries.first { entry in
            entry.day == day && DeskGame.resource(entry.page, prefix: "/") != nil &&
            DeskGame.resource(entry.poster, prefix: "/video/") != nil &&
            DeskGame.resource(entry.mp4, prefix: "/video/") != nil
        }.map { entry in
            let id = String(entry.page.dropFirst())
            return DeskGame(id: id, title: entry.title, date: day, summary: entry.description,
                           mp4Name: "", picks: DeskGame.archive.first(where: { $0.id == id && $0.date == day })?.picks ?? [],
                           catalog: entry, featured: true)
        }
        let known = DeskGame.archive.first { $0.date == day }.map { item in
            var item = item
            item.featured = true
            return item
        }
        var feature = loaded ?? known ?? DeskGame(id: "today", title: "Today’s featured game", date: day,
            summary: online ? "No full episode has been published today." : "Checking for today’s episode…",
            mp4Name: "", picks: [], pending: true, featured: true)
        let sides = feature.title.lowercased().components(separatedBy: " at ")
        let iso = ISO8601DateFormatter()
        let localDay = DateFormatter()
        localDay.locale = Locale(identifier: "en_US_POSIX")
        localDay.calendar = Calendar(identifier: .gregorian)
        localDay.timeZone = TimeZone(identifier: "America/Los_Angeles")
        localDay.dateFormat = "yyyy-MM-dd"
        let time = DateFormatter()
        time.locale = localDay.locale
        time.timeZone = localDay.timeZone
        time.dateFormat = "h:mm a 'PT'"
        let picks = pickFeed?.days.first(where: { $0.day == day })
        if picks?.episode == feature.id && sides.count == 2 {
            let matches = picks?.games.filter {
                $0.away.lowercased().hasSuffix(" " + sides[0]) &&
                $0.home.lowercased().hasSuffix(" " + sides[1])
            } ?? []
            if matches.count == 1 { feature.published = matches.first }
        }
        let picksByID = Dictionary(picks?.games.map { ($0.id, $0) } ?? [], uniquingKeysWith: { a, _ in a })
        var seen = Set<String>()
        let slate = fixtures.compactMap { fixture -> (DeskFixture, Date)? in
            guard let date = iso.date(from: fixture.startsAt), localDay.string(from: date) == day,
                  seen.insert(fixture.id).inserted else { return nil }
            if sides.count == 2 && fixture.away.lowercased().hasSuffix(" " + sides[0]) &&
                fixture.home.lowercased().hasSuffix(" " + sides[1]) { return nil }
            return (fixture, date)
        }.sorted { $0.1 == $1.1 ? $0.0.id < $1.0.id : $0.1 < $1.1 }
        return [feature] + slate.map {
            DeskGame(id: $0.0.id, title: $0.0.title, date: day, summary: time.string(from: $0.1),
                     mp4Name: "", picks: [], pending: true, league: $0.0.league, published: picksByID[$0.0.id])
        }
    }
}

struct TerminalView: View {
    @Environment(\.scenePhase) private var scenePhase
    @State private var selectionID: String?
    @State private var games = EpisodeCatalog.games([], fixtures: [], day: EpisodeCatalog.pacificDay(), online: false)
    private var currentGame: DeskGame? { games.first(where: { $0.id == selectionID }) ?? games.first }
    private var gameIndex: Int { games.firstIndex(where: { $0.id == selectionID }) ?? 0 }
    @State private var inlineGameID: String?
    @State private var currentDay = EpisodeCatalog.pacificDay()
    @State private var entries: [EpisodeCatalog.Entry] = []
    @State private var fixtures: [DeskFixture] = []
    @State private var pickFeed: DeskPickFeed?
    @State private var pickDetail: DeskPickFeed.Pick?
    @State private var online = false
    @State private var detail: DeskAction?
    @State private var showBuyMenu = false
    @State private var showSimulator = false
    @State private var coinbaseUnavailable = false

    var body: some View {
        VStack(spacing: 8) {
            HStack {
                Label("THE DESK", systemImage: "terminal")
                    .font(.system(.headline, design: .monospaced, weight: .bold))
                    .accessibilityAddTraits(.isHeader)
                Spacer()
                Text("TERMINAL / GAME OF THE DAY").font(.caption2.monospaced()).foregroundStyle(.secondary)
            }
            if showSimulator {
                NativeSimulatorView(close: { showSimulator = false })
            } else if detail != nil {
                detailView(game: currentGame)
            } else {
                TabView(selection: $selectionID) {
                    ForEach(games) { game in
                        gameCard(game).tag(Optional(game.id))
                    }
                }
                .tabViewStyle(.page(indexDisplayMode: .never))
                HStack {
                    pager("Previous game", "chevron.left", offset: -1)
                    Spacer()
                    Text("\(gameIndex + 1) / \(games.count) · TODAY")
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
                        .disabled(action == .show && currentGame?.pending != false)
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
            UIApplication.shared.isIdleTimerDisabled = scenePhase == .active
            guard scenePhase == .active else { return }
            while !Task.isCancelled {
                await refresh()
                try? await Task.sleep(for: .seconds(60))
            }
        }
        .task(id: scenePhase) {
            guard scenePhase == .active else { return }
            while !Task.isCancelled {
                updateDay()
                var calendar = Calendar(identifier: .gregorian)
                calendar.timeZone = TimeZone(identifier: "America/Los_Angeles")!
                let now = Date.now
                guard let midnight = calendar.dateInterval(of: .day, for: now)?.end else { return }
                try? await Task.sleep(for: .seconds(max(0.1, midnight.timeIntervalSince(now) + 0.05)))
            }
        }
        .onDisappear { UIApplication.shared.isIdleTimerDisabled = false }
        .onChange(of: selectionID) { _, _ in inlineGameID = nil }
        .sheet(item: $pickDetail) { item in
            NavigationStack {
                ScrollView {
                    VStack(alignment: .leading, spacing: 12) {
                        Text(item.primary).font(.title2.bold())
                        if let forecast = item.forecast,
                           let a = forecast.awayScore, let h = forecast.homeScore {
                            Text("Score forecast (away–home): \(a)–\(h)").monospacedDigit()
                        }
                        if let reason = item.forecast?.reason { Text(reason) }
                        if let counterpoint = item.forecast?.counterpoint {
                            Text(counterpoint).foregroundStyle(.secondary)
                        }
                        if let market = item.call {
                            Divider()
                            Text(market).font(.headline)
                            if let why = item.market?.reason ?? item.spread?.reason { Text(why) }
                        } else {
                            Text("No separate market call filed.").foregroundStyle(.secondary)
                        }
                        if item.forecast?.reason == nil && item.market?.reason == nil && item.spread?.reason == nil {
                            Text("No analysis note was published for this pick.").foregroundStyle(.secondary)
                        }
                    }.frame(maxWidth: .infinity, alignment: .leading).padding()
                }
                .navigationTitle(DeskPickFeed.roster.first(where: { $0.0 == item.anchor })?.1 ?? "Pick details")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Done") { pickDetail = nil } } }
            }
        }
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
    }

    private static func get(_ path: String, limit: Int) async throws -> Data {
        let request = URLRequest(url: DeskGame.base.appending(path: path),
                                 cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 12)
        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse, http.statusCode == 200,
              data.count < limit else { throw URLError(.badServerResponse) }
        return data
    }

    @MainActor
    private func updateDay() {
        let day = EpisodeCatalog.pacificDay()
        guard day != currentDay else { return }
        inlineGameID = nil
        currentDay = day
        games = EpisodeCatalog.games([], fixtures: [], day: day, online: online)
        selectionID = games.first?.id
    }

    @MainActor
    private func refresh() async {
        updateDay()
        async let episodeData = try? Self.get("desk-terminal-editions-v1.json", limit: 128_000)
        async let scheduleData = try? Self.get("desk-schedule.js", limit: 1_000_000)
        async let pickData = try? Self.get("desk-terminal-picks-v1.json", limit: 2_000_000)
        let (ed, sd, pd) = await (episodeData, scheduleData, pickData)
        guard !Task.isCancelled else { return }
        let cachedEntries = entries, cachedFixtures = fixtures, cachedOnline = online, cachedPicks = pickFeed, day = currentDay
        let (nextEntries, nextFixtures, nextOnline, nextPicks, nextGames) = await Task.detached(priority: .userInitiated) {
            let catalog = ed.flatMap { try? JSONDecoder().decode(EpisodeCatalog.self, from: $0) }
                .flatMap { $0.schemaVersion == 1 ? $0 : nil }
            let rows = sd.flatMap { try? DeskFixture.parse($0) } ?? cachedFixtures
            let episodeRows = catalog?.episodes ?? cachedEntries
            let connected = catalog != nil || cachedOnline
            let loadedPicks = pd.flatMap { try? JSONDecoder().decode(DeskPickFeed.self, from: $0) }
                .flatMap { $0.schemaVersion == 1 && $0.days.contains(where: { $0.day == day }) ? $0 : nil }
            let nativePicks = loadedPicks ?? cachedPicks
            return (episodeRows, rows, connected, nativePicks,
                    EpisodeCatalog.games(episodeRows, fixtures: rows, day: day, online: connected, pickFeed: nativePicks))
        }.value
        guard !Task.isCancelled, currentDay == day else { return }
        let selected = gameIndex == 0 ? nextGames.first?.id : selectionID
        entries = nextEntries
        fixtures = nextFixtures
        online = nextOnline
        pickFeed = nextPicks
        if nextGames != games { games = nextGames }
        if let selected, nextGames.contains(where: { $0.id == selected }) {
            selectionID = selected
        } else {
            selectionID = nextGames.first?.id
        }
    }

    private func gameCard(_ game: DeskGame) -> some View {
        HStack(alignment: .top, spacing: 12) {
            GeometryReader { space in
                if !game.featured {
                    ScrollView {
                        VStack(alignment: .leading, spacing: 10) {
                            Text(game.title).font(.title2.bold())
                            picksPanel(game)
                        }.frame(maxWidth: .infinity, alignment: .leading).padding(12)
                    }.background(.white.opacity(0.07), in: RoundedRectangle(cornerRadius: 14))
                    .frame(width: space.size.width, height: space.size.height)
                } else if game.pending {
                    RoundedRectangle(cornerRadius: 14).fill(.white.opacity(0.07))
                        .overlay {
                            VStack(spacing: 10) {
                                Image(systemName: game.featured ? "play.rectangle" : "calendar").font(.largeTitle)
                                Text(game.featured ? "Episode not available" : game.title).font(.headline).multilineTextAlignment(.center)
                                if !game.featured { Text(game.summary).font(.subheadline) }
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
                    Text(game.featured ? "TODAY'S FEATURE" : (game.league ?? "TODAY"))
                        .font(.caption2.monospaced()).foregroundStyle(.secondary)
                    Text(game.title).font(.title2.bold()).accessibilityAddTraits(.isHeader)
                    Text(game.summary).font(.caption).foregroundStyle(.secondary)
                    if game.featured { picksPanel(game) }
                }
                .padding(12)
            }
            .frame(idealWidth: 230, maxWidth: 240, maxHeight: .infinity)
            .background(.white.opacity(0.07), in: RoundedRectangle(cornerRadius: 14))
        }
    }

    @ViewBuilder private func picksPanel(_ game: DeskGame) -> some View {
        if let published = game.published {
            let byID = Dictionary(published.picks.map { ($0.anchor, $0) }, uniquingKeysWith: { a, _ in a })
            Text("PUBLISHED PICKS").font(.caption2.monospaced()).foregroundStyle(.secondary)
            ForEach(DeskPickFeed.roster, id: \.0) { anchor, name in
                if let p = byID[anchor] {
                    Button { pickDetail = p } label: {
                        HStack(alignment: .top) {
                            Text(name).font(.caption.bold())
                            Spacer()
                            VStack(alignment: .trailing, spacing: 2) {
                                Text(p.primary).font(.caption).multilineTextAlignment(.trailing)
                                if let f = p.forecast, let a = f.awayScore, let h = f.homeScore {
                                    Text("\(a)–\(h) · away/home").font(.caption2.monospacedDigit())
                                }
                                if let call = p.call {
                                    Text(call).font(.caption2).multilineTextAlignment(.trailing)
                                }
                            }
                            Image(systemName: "chevron.right").font(.caption2)
                        }.contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                } else {
                    HStack { Text(name); Spacer(); Text("Not filed").foregroundStyle(.secondary) }
                        .font(.caption)
                }
            }
        } else {
            Text("Published picks not loaded here yet.").font(.caption).foregroundStyle(.secondary)
        }
    }

    private func pager(_ name: String, _ icon: String, offset: Int) -> some View {
        let next = gameIndex + offset
        return Button {
            guard games.indices.contains(next) else { return }
            withAnimation(.easeInOut(duration: 0.22)) { selectionID = games[next].id }
        } label: {
            Image(systemName: icon).font(.headline)
                .frame(minWidth: 44, minHeight: 44).contentShape(Rectangle())
        }
        .buttonStyle(.bordered)
        .tint(.white)
        .accessibilityLabel(name)
        .disabled(!games.indices.contains(next))
    }

    private func detailView(game: DeskGame?) -> some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                Button("Back to games", systemImage: "chevron.left") { detail = nil }
                    .buttonStyle(.bordered)
                    .keyboardShortcut(.escape, modifiers: [])
                Text(game?.title ?? "Today’s games").font(.headline).foregroundStyle(.secondary)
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
        if action != .show { inlineGameID = nil }
        switch action {
        case .show:
            if let currentGame, !currentGame.pending { inlineGameID = currentGame.id }
        case .buy: showBuyMenu = true
        case .analyze: showSimulator = true
        case .sell: detail = action
        }
    }
}

struct DeskVideoSurface: UIViewRepresentable {
    let player: AVPlayer
    final class Surface: UIView {
        override class var layerClass: AnyClass { AVPlayerLayer.self }
        var videoLayer: AVPlayerLayer { layer as! AVPlayerLayer }
    }
    func makeUIView(context: Context) -> Surface {
        let view = Surface()
        view.backgroundColor = .black
        view.videoLayer.videoGravity = .resizeAspect
        view.videoLayer.player = player
        return view
    }
    func updateUIView(_ view: Surface, context: Context) { view.videoLayer.player = player }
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
    @State private var playing = false

    var body: some View {
        VStack(spacing: 8) {
            HStack(spacing: 16) {
                Button(inlineClose == nil ? "Back" : "Close", systemImage: "chevron.left") {
                    if let inlineClose { inlineClose() } else { dismiss() }
                }
                    .buttonStyle(.bordered)
                    .keyboardShortcut(.escape, modifiers: [])
                if inlineClose == nil { Text(game.title).font(.headline).lineLimit(1) }
                Button(playing ? "Pause" : "Play", systemImage: playing ? "pause.fill" : "play.fill") {
                    if playing { player.pause() } else { player.play() }
                }.buttonStyle(.bordered).disabled(!ready)
                Spacer()
                Link("Website", destination: game.page)
                    .buttonStyle(.bordered)
            }
            ZStack {
                DeskVideoSurface(player: player).background(.black)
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
        .onReceive(player.publisher(for: \.timeControlStatus)) { playing = $0 == .playing }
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

struct NativeConfig: Decodable, Sendable {
    struct Limit: Decodable, Sendable { let retryAt: String? }
    let connected: Bool
    let availability: Limit?
    let activeRun: String?
}
struct NativeRun: Decodable, Sendable {
    struct Progress: Decodable, Sendable {
        struct Capture: Decodable, Sendable { let total, done: Int? }
        let phase: String?
        let capture: Capture?
    }
    struct Result: Decodable, Sendable, Identifiable {
        struct Ballot: Decodable, Sendable {
            struct Pick: Decodable, Sendable {
                struct Quote: Decodable, Sendable { let outcome, question: String? }
                struct Fill: Decodable, Sendable { let payout, winProfit, loss: Double? }
                let quote: Quote?, fill: Fill?, stake: Double?, reason: String?
            }
            let decision, reason: String?
            let staked, cash: Double?
            let plays: [Pick]?
            let bestPick: Pick?
        }
        let id, status: String
        let message: String?
        let ballot: Ballot?
    }
    let id, status: String
    let results: [Result]
    let pipeline: String?
    let progress: Progress?
    let ready: Bool?
    var finished: Bool { ["completed", "dispatch_failed", "failed"].contains(status) }
}
struct NativeRunRequest: Encodable, Sendable {
    let stake: Double
    let league, kind: String
    let hours: Int
    let requestId: String
}
struct NativeStep: Encodable, Sendable {
    let id: String
    var anchor: String? = nil
}
struct NativeErrorBody: Decodable { let error: String? }
struct NativeError: LocalizedError {
    let status: Int
    let message: String
    var errorDescription: String? { message }
}
actor NativeSimulatorAPI {
    static let shared = NativeSimulatorAPI()
    static let anchorIDs = ["dot", "grok", "muse", "claude", "neon"]
    private let base = URL(string: "https://watchthedesk.com/api/desk-scenario/native")!
    private let http: URLSession
    private let persist: Bool
    private var bearer: String?
    private let keychain: [String: Any] = [
        kSecClass as String: kSecClassGenericPassword,
        kSecAttrService as String: "com.watchthedesk.terminal.simulator",
        kSecAttrAccount as String: "session-v1"
    ]

    init(session: URLSession = .shared, persist: Bool = true) {
        self.http = session
        self.persist = persist
    }

    func config() async throws -> NativeConfig {
        try await ensureToken()
        do { return try await send() }
        catch let failure as NativeError where failure.status == 401 {
            bearer = nil
            if persist { SecItemDelete(keychain as CFDictionary) }
            try await ensureToken()
            return try await send()
        }
    }
    func start(_ payload: NativeRunRequest) async throws -> NativeRun {
        try await send(body: JSONEncoder().encode(payload))
    }
    func status(_ id: String) async throws -> NativeRun {
        try await send(query: [URLQueryItem(name: "id", value: id)])
    }
    func step(_ path: String, _ payload: NativeStep) async throws {
        struct Reply: Decodable { let status: String? }
        let _: Reply = try await send(path, body: JSONEncoder().encode(payload))
    }

    private func ensureToken() async throws {
        if bearer != nil { return }
        if persist {
            var query = keychain
            query[kSecReturnData as String] = true
            var result: CFTypeRef?
            if SecItemCopyMatching(query as CFDictionary, &result) == errSecSuccess,
               let data = result as? Data, let token = String(data: data, encoding: .utf8), !token.isEmpty {
                bearer = token
                return
            }
        }
        struct Session: Decodable { let token: String }
        let issued: Session = try await send("session", authorize: false)
        guard issued.token.range(of: #"^[a-f0-9]{64}\.[0-9]{13}\.[a-f0-9]{64}$"#,
                                  options: .regularExpression) != nil else {
            throw NativeError(status: 0, message: "The Desk did not return a valid native session.")
        }
        if persist {
            var query = keychain
            query[kSecValueData as String] = Data(issued.token.utf8)
            query[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
            let saved = SecItemAdd(query as CFDictionary, nil)
            if saved == errSecDuplicateItem {
                let status = SecItemUpdate(keychain as CFDictionary,
                    [kSecValueData as String: Data(issued.token.utf8)] as CFDictionary)
                guard status == errSecSuccess else {
                    throw NativeError(status: 0, message: "Couldn’t save this app’s Simulator session.")
                }
            } else if saved != errSecSuccess {
                throw NativeError(status: 0, message: "Couldn’t save this app’s Simulator session.")
            }
        }
        bearer = issued.token
    }

    private func send<T: Decodable>(_ path: String = "", query: [URLQueryItem] = [],
                                     body: Data? = nil, authorize: Bool = true) async throws -> T {
        let url = path.isEmpty ? base : base.appending(path: path)
        var components = URLComponents(url: url, resolvingAgainstBaseURL: false)!
        if !query.isEmpty { components.queryItems = query }
        var request = URLRequest(url: components.url!, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 110)
        request.httpShouldHandleCookies = false
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        if authorize {
            guard let bearer else { throw NativeError(status: 401, message: "Open Analyze again to connect to The Desk.") }
            request.setValue("Bearer \(bearer)", forHTTPHeaderField: "Authorization")
        }
        if let body {
            request.httpMethod = "POST"
            request.httpBody = body
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        }
        let (data, response) = try await http.data(for: request)
        guard let http = response as? HTTPURLResponse, http.url?.host == base.host, data.count < 2_000_000 else {
            throw NativeError(status: 0, message: "Unexpected response from The Desk.")
        }
        guard (200...299).contains(http.statusCode) else {
            let info = try? JSONDecoder().decode(NativeErrorBody.self, from: data)
            throw NativeError(status: http.statusCode, message: info?.error ?? "The Simulator is temporarily unavailable.")
        }
        return try JSONDecoder().decode(T.self, from: data)
    }
}

private struct TerminalThinkingIndicator: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.scenePhase) private var scenePhase
    @State private var started = Date.now

    var body: some View {
        Group {
            if reduceMotion || scenePhase != .active {
                prompt(visibleDots: 3)
            } else {
                TimelineView(.periodic(from: started, by: 0.3)) { context in
                    let step = Int(max(0, context.date.timeIntervalSince(started)) / 0.3) % 5
                    prompt(visibleDots: min(step, 3))
                }
            }
        }
        .accessibilityHidden(true)
    }

    private func prompt(visibleDots: Int) -> some View {
        HStack(spacing: 3) {
            Image(systemName: "chevron.right")
                .font(.system(size: 8, weight: .bold))
            ForEach(0..<3) { index in
                Circle()
                    .frame(width: 2.5, height: 2.5)
                    .opacity(index < visibleDots ? 1 : 0.26)
            }
        }
        .frame(width: 31, height: 20)
        .foregroundStyle(.primary)
        .background(.primary.opacity(0.08), in: RoundedRectangle(cornerRadius: 4))
        .overlay { RoundedRectangle(cornerRadius: 4).strokeBorder(.primary.opacity(0.25)) }
    }
}

struct NativeSimulatorView: View {
    let close: () -> Void
    @State private var amount = "100"
    @State private var league = "all"
    @State private var kind = "All markets"
    @State private var config: NativeConfig?
    @State private var run: NativeRun?
    @State private var phase = "Connecting to The Desk…"
    @State private var operation: Task<Void, Never>?
    @State private var working = false
    @AppStorage("desk.native.lastRun") private var lastRunID = ""
    @FocusState private var editing: Bool
    private let api = NativeSimulatorAPI.shared
    private var stake: Double? {
        let number = Double(amount.trimmingCharacters(in: .whitespacesAndNewlines))
        guard let number, number.isFinite, (1...10_000).contains(number),
              abs(number*100 - (number*100).rounded()) < 0.00001 else { return nil }
        return number
    }
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    Button("Back", systemImage: "chevron.left", action: close)
                        .buttonStyle(.bordered).keyboardShortcut(.escape, modifiers: [])
                    Spacer()
                    Label("PAPER SIMULATOR", systemImage: "flask").font(.caption.monospaced())
                }
                ViewThatFits(in: .horizontal) {
                    HStack(spacing: 12) { controls }
                    VStack(alignment: .leading, spacing: 8) { controls }
                }
                HStack {
                    if working { TerminalThinkingIndicator() }
                    Text(phase).font(.footnote).foregroundStyle(.secondary)
                }
                .accessibilityIdentifier("desk.analyze.status")
                if !working, let id = config?.activeRun ?? (lastRunID.isEmpty ? nil : lastRunID),
                   run?.id != id || run?.finished == false {
                    Button("Resume comparison") { launch(id: id, options: nil) }.buttonStyle(.bordered)
                }
                if let run {
                    ScrollView(.horizontal) {
                        HStack(alignment: .top, spacing: 10) {
                            ForEach(NativeSimulatorAPI.anchorIDs, id: \.self) { id in
                                resultCard(id: id, result: run.results.first { $0.id == id })
                            }
                        }
                    }
                }
            }.padding(8)
        }
        .task { await refresh() }
        .onDisappear { operation?.cancel(); operation = nil }
    }

    @ViewBuilder private var controls: some View {
        HStack(spacing: 4) {
            Text("$")
            TextField("Paper budget", text: $amount)
                .keyboardType(.decimalPad).frame(width: 75)
                .focused($editing).accessibilityLabel("Paper budget")
        }.padding(8).background(.white.opacity(0.1), in: RoundedRectangle(cornerRadius: 8))
        Picker("Sport", selection: $league) {
            Text("NBA / NFL / NHL").tag("all")
            ForEach(["nba","nfl","nhl"], id: \.self) { Text($0.uppercased()).tag($0) }
        }.pickerStyle(.menu)
        Picker("Market", selection: $kind) {
            ForEach(["All markets","Teams","Spreads","Totals","Player props"], id: \.self) { Text($0).tag($0) }
        }.pickerStyle(.menu)
        Button(working ? "Running…" : "Run", systemImage: "play.fill") {
            guard let stake else { return }
            let id = UUID().uuidString.lowercased()
            launch(id: id, options: NativeRunRequest(stake: stake, league: league, kind: kind, hours: 24, requestId: id))
        }
        .buttonStyle(.borderedProminent)
        .disabled(working || stake == nil || config?.connected != true ||
                  config?.activeRun != nil || config?.availability?.retryAt != nil)
    }
    private func resultCard(id: String, result: NativeRun.Result?) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(id.capitalized).font(.headline)
            if let ballot = result?.ballot, result?.status == "complete" {
                Text(ballot.decision == "pass" ? "PASS · HOLDS CASH" : "PAPER ALLOCATION")
                    .font(.caption2.monospaced()).foregroundStyle(.green)
                if let staked = ballot.staked, let cash = ballot.cash {
                    Text("Staked \(money(staked)) · Cash \(money(cash))").font(.caption)
                }
                if ballot.decision == "pass", let pick = ballot.bestPick {
                    Text("Watchlist: \(pick.quote?.outcome ?? "Market")").font(.caption)
                }
                ForEach(Array((ballot.plays ?? []).enumerated()), id: \.offset) { _, pick in
                    if let stake = pick.stake {
                        Text("\(pick.quote?.outcome ?? "Market") · \(money(stake))").font(.caption.bold())
                    }
                    if let payout = pick.fill?.payout, let profit = pick.fill?.winProfit, let loss = pick.fill?.loss {
                        Text("If win: \(money(payout)) back, \(money(profit)) net. If lose: \(money(loss)) net.")
                            .font(.caption2)
                    }
                    if let reason = pick.reason { Text(reason).font(.caption2).foregroundStyle(.secondary) }
                }
                if let why = ballot.reason { Text(why).font(.caption2).foregroundStyle(.secondary) }
            } else {
                Text(result?.message ?? (run?.finished == true ? "No verified result" : "Waiting for response"))
                    .font(.caption).foregroundStyle(.secondary)
            }
        }
        .frame(width: 190, alignment: .leading)
        .padding(10).background(.white.opacity(0.07), in: RoundedRectangle(cornerRadius: 10))
    }
    private func money(_ value: Double) -> String { value.formatted(.currency(code: "USD")) }
    @MainActor private func refresh() async {
        do {
            config = try await api.config()
            if let retry = config?.availability?.retryAt {
                let time = ISO8601DateFormatter().date(from: retry)?.formatted(date: .abbreviated, time: .shortened)
                phase = "Simulator at capacity. \(time.map { "Check again after \($0)." } ?? "Try again later.")"
            } else {
                phase = config?.connected == true ? "24-hour window · Paper money only." : "Simulator not connected."
            }
        } catch {
            phase = error.localizedDescription
        }
    }
    @MainActor private func launch(id: String, options: NativeRunRequest?) {
        guard !working else { return }
        editing = false
        working = true
        operation = Task { await execute(id: id, options: options) }
    }
    @MainActor private func execute(id: String, options: NativeRunRequest?) async {
        defer { working = false; operation = nil }
        lastRunID = id
        phase = options == nil ? "Checking the existing run…" : "Opening a fresh market snapshot…"
        do {
            if let options { run = try await api.start(options) }
            let deadline = Date.now.addingTimeInterval(540)
            while !Task.isCancelled && Date.now < deadline {
                let state = try await api.status(id)
                run = state
                if state.progress?.phase == "capture", let done = state.progress?.capture?.done,
                   let total = state.progress?.capture?.total, total > 0 {
                    phase = "Checking markets · \(done) of \(total) batches"
                } else if !state.finished {
                    phase = "Anchors reviewing · \(state.results.count) of 5 responses"
                } else {
                    phase = "\(state.results.filter { $0.status == "complete" }.count) / 5 verified decisions · Paper only"
                }
                if state.finished {
                    if state.status != "completed" { phase = "This run did not finish. No new run was sent." }
                    lastRunID = ""
                    config = try? await api.config()
                    return
                }
                if state.ready == true {
                    if state.pipeline != nil && (state.progress?.phase == nil || state.progress?.phase == "capture") {
                        try await api.step("capture", NativeStep(id: id))
                    } else {
                        let missing = NativeSimulatorAPI.anchorIDs.filter { a in !state.results.contains { $0.id == a } }
                        try await withThrowingTaskGroup(of: Void.self) { group in
                            for anchor in missing {
                                group.addTask { try await api.step("analyze", NativeStep(id: id, anchor: anchor)) }
                            }
                            try await group.waitForAll()
                        }
                    }
                }
                try await Task.sleep(for: .seconds(2))
            }
            if !Task.isCancelled { phase = "Run paused on this screen. Resume the existing comparison to continue." }
        } catch let e as NativeError {
            if options != nil && [400, 409, 429].contains(e.status) {
                lastRunID = ""
                config = try? await api.config()
            }
            if options == nil && e.status == 404 { lastRunID = "" }
            phase = e.message
        } catch {
            if !Task.isCancelled { phase = "Connection interrupted. Resume to check the same run; no duplicate was sent." }
        }
    }
}
