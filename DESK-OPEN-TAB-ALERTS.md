# Open-tab episode and recap alerts
The Game of the Day and The Lock alerts only work while the visitor keeps the site tab open. They are not email or system push. The email waitlist remains separate; joining does not send anything while the sender is disabled. No Simulator alerts are enabled.

When releasing an approved Game of the Day or The Lock, include the canonical playable episode page and media. After anonymous playback verification, file its publication signal with:
`node scripts/file-desk-episode-release.mjs <game-of-the-day|the-lock> <Pacific-day> <actual-publication-UTC-ISO-timestamp> </canonical-episode-path> --approved-and-playback-verified`.
Deploy the exact updated release file, then verify it loads from /desk-episode-releases.json on the custom domain. A deliberate re-run is idempotent; a different replacement must be reconciled manually. The `daily-dog` series key remains for historical releases only. Recap still uses /desk-recaps.json and official results/owner-approved media.
