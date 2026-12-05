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
