# The Desk Terminal

An iPhone-only, landscape-only SwiftUI prototype for the physical Desk dock. This is an archived Dec. 5, 2026 edition, not a live data integration. No credentials, market-data feed, wallet, account linking, checkout, or order execution.

## Run

Open `DeskTerminal.xcodeproj` with Xcode, select the shared **DeskTerminal** scheme and an iPhone simulator, then Run. Minimum iOS: 17. Simulator compile without provisioning:

```sh
xcodebuild -project DeskTerminal.xcodeproj -scheme DeskTerminal \
  -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build
```

In the foreground, test with a paired hardware keyboard: B = Buy, S = Sell, A = Analyze, V = Show, Escape = Back. Touch controls work without the dock. The app does not claim dock detection, launch on insertion, or background key control.

## First device test

1. Open on the iPhone 17 Pro Max. Rotate into both landscape orientations; verify the Dynamic Island, home gesture area, and all four buttons remain unobstructed.
2. Press V once from the dashboard. Check picture and sound without tapping Play, then Esc or Back. Verify backgrounding stops playback.
3. Try B and S; both should show explicit paper-only previews, never a live price or order. Try A for the archived matchup analysis.
4. Unpair/re-pair the keyboard and repeat. Map the programmed dock keys to the same letters only once these checks pass.
5. Disconnect the network before launching Show and verify there is no claim of successful playback; repeat with service restored.

## Internal TestFlight gate

This branch does not register a bundle ID, archive, sign, or upload a build. Verify the bundle ID (`com.watchthedesk.terminal`) is available to the selected team, run the physical checklist, then select the proper signing team in Xcode, create the matching App Store Connect app record, archive, and distribute to the internal group. Keep the historical label and paper-only boundaries in the beta notes. Before replacing the archived edition, wire a versioned first-party read endpoint; expose no provider keys or unlicensed quotes to the app.

### Build 2 verification
- Swipe the archive card in either direction or use the previous/next arrows. The two archived episodes and pregame picks should change together. This is not a complete live slate.
- On each game, tap Watch full episode and then Show; confirm moving video and audible playback, use Back or Escape, then reopen. HLS is primary, with a local-download MP4 fallback and a visible Desk link.
- Analyze opens the live first-party Simulator in an in-app Safari view; close it to return to the same game. Verify the site opens to Simulator without automatically running a simulation. Check the Sell paper preview from both games. Buy opens a separate app chooser. On a phone with Coinbase installed, choose Open Coinbase and verify it opens the app home screen, with no order or market prefilled. If app opening fails, the user can explicitly visit the App Store instead. No provider accounts or credentials are connected.

### Build 3 featured-game home
- Source: Desk’s versioned, public /desk-terminal-editions-v1.json, generated from the same released episode inventory used by the home page. No media is manufactured or bundled.
- Today follows America/Los_Angeles and always occupies the first slot. Published shows have the official cover and a large Play target. Play stays on the card; Show opens the full-screen player. Before publication the first slot shows an unavailable state, and previous episodes remain separately labeled.
- The catalog refreshes once a minute in the foreground. An older episode never takes today’s slot, including after midnight or a fetch error. Unrecognized schemas are ignored.

### Build 4: today-only dock mode
- The first card is today's featured episode. The rest are only games on the current Pacific day from the website's public schedule. The app parses the schedule's JSON without executing script. The independent midnight timer clears old cards even if a refresh is still in flight.
- The cover Play button and Show shortcut both play inside the terminal's window. Game arrows and all four actions remain on screen; the player has Play/Pause and Close instead of a full-screen takeover.
- Auto-lock is suspended only while the app is active. The system idle timer is restored when the app resigns active.
- Analyze continues to open the public Simulator page for now. The planned native client must use the same server-side session, data gates, consent and budget controls without sending any model calls before Run.

### Build 5 native Analyze
- Analyze opens an in-app Simulator view. Initial connection uses read-only session/config requests. Only explicit Run or Resume drives the authorized capture/review steps.
- The app stores an expiring native session in Keychain and never holds model or vendor credentials. The site retains the existing market checks, shared funded caps, duplicate suppression, and run receipts. If a request is interrupted, check the same run instead of silently recreating it.
- Reports show available decisions and clearly separate paper stake, cash, total payout, net result and loss. Pending/failed statuses are not transformed into picks. All results remain paper-only.
- Push notifications are not enabled in this build. Reliable background completion and the app’s signed APNs configuration are separate prerequisites.

### Build 6 reliability
- Build 5’s on-device watchdog report traces its main-thread stall to per-card recalculation of the full day’s fixture list and date formatting. Build 6 prepares cached cards off the UI thread once per refresh. Cards use stable identifiers across refresh and rollover.
- Analyze now distinguishes market capture from Anchor review and shows how many responses have arrived. This does not shorten or change the server’s coverage checks.

### Build 7 native picks
- Each day’s valid published picks are read natively from the Desk release’s derived, versioned snapshot, independently of Simulator capacity. Cards show winner/score forecast, separately filed spread or market choice, and details when tapped. Missing picks are shown only after a matching authoritative snapshot loads; a network miss is not a missing ballot.
- The app keeps the current Pacific day only, links the cover to its exact day and matchup, and keeps parsing off the UI thread. No paid calls are needed to browse picks.
