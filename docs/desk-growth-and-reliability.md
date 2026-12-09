# Watch The Desk daily operations

Timezone: **America/Los_Angeles**. The 6:00 a.m. verification checks
outputs, not whether a scheduler delivered a green check. Keep one owner
for the combined report and one named recovery path per failure.

| Output | Delivery target | Verify from | On failure |
| --- | --- | --- | --- |
| Games picks | Publish tomorrow's slate the prior evening; leave both dates visible through rollover | Live site and Terminal feed; eligible verified fixtures × five exactly attributed Anchors; original pre-start receipts | Recover only gaps before official start and within a reserved budget; flag eligibility holds and never manufacture or backdate. |
| Daily Simulator | 6 a.m., one stored 72-hour edition | Anonymous exact-date readback plus five verified ballots, including honest cash holds | No legacy fallback, visitor inference or retry after a paid reservation; inspect receipt/save/publish independently. |
| Morning newsletter | 7 a.m., opt-in only | Exact-date playable approved episode, verifiable featured picks, private delivery ledger; distinguish accepted from delivered | Show no stale episode or false picks; withhold incomplete edition and record the concrete missing input. Treat a confirmation send as opt-in, not a daily newsletter delivery. |
| Scores and Polymarket | During games | Verify exact-match fixture, score clock, quote venue and actual source freshness on the custom domain | Clear or label stale data, keep archived pregame prices dated, and grade only verified finals. |
| Growth | Daily counts; weekly comparison | Visits, signup intent, confirmed opt-ins, share-attributed referred visits and referred confirmed opt-ins | Record unavailable metrics as unverified, not zero. Exclude owner and test records, use only approved aggregate reporting. |

Public smoke check (no credentials and no paid actions):
`node scripts/desk-daily-health.mjs`. It checks published cutoffs and
forecast timestamps on both date tabs, independent models and the Simulator
window, the current dated episode inventory and its media headers, and
freshness of the public pregame quote response. It does not certify official
league schedule accuracy, video playback, in-play pricing, newsletter
delivery, model billing or growth. Verify those independently.

Measure three conversion steps before claiming growth: eligible visits to
opt-in requests, requests to confirmed subscribers, and shared link visits
to confirmed subscribers. Keep attribution tags coarse (channel, campaign,
asset/date). Do not attach an email address, device fingerprint or raw
subscriber list to public links, Git, alerts or this report. Baseline the
measurements before committing to lift targets. Put newsletter economics and
on-demand billing outside this release; daily free Simulator reads remain
zero-inference.
