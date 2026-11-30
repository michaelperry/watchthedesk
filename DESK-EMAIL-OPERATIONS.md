# The Desk email launch checklist

This adds signup confirmation and release alerts, not a sending service or a live campaign.
The switch is off by default. Neither applying the D1 migration nor publishing the Worker
sends any mail. A GET from a mailbox scanner, website view, or preview never sends or mutates
subscription state. The only public send-capable action is explicit signup POST, which can
request one confirmation per address per 24 hours once the system is enabled.

## Before enabling

1. Obtain explicit launch approval and an approved **brand business mailing address** to show
   in alert footers; do not use a personal address or a private email. Do not provision a
   paid account or accept a subscription without separate approval.
2. Verify an owned sending subdomain in Resend: `updates.watchthedesk.com`, From
   `The Desk <hello@updates.watchthedesk.com>`. Verify SPF/DKIM and the parent domain's DMARC
   posture. Use a sending-only Resend API key restricted to the verified domain.
3. Apply the additive D1 migration via Sites. Preserve the existing `DB` binding;
   `subscribers` and its old consent data are never changed or used as send recipients.
4. In the hosted Sites runtime secret store, set the following (never in source, a build
   artifact, a schedule prompt, a log, or a public handoff):
   - `DESK_RESEND_API_KEY`
   - `DESK_EMAIL_LINK_SECRET`, independently generated high-entropy secret, at least 32 bytes.
     Keep stable; rotating it invalidates all old signed links, including unsubscribe links.
   - `DESK_EMAIL_ADMIN_SECRET`, a different high-entropy secret, at least 32 bytes.
   - `DESK_EMAIL_POSTAL_ADDRESS`, approved public business postal address.
   - Only after authorized smoke testing, `DESK_EMAIL_ENABLED=true` in production. Stage with
     a controlled test environment/account and explicit owner-approved test recipients first.
5. Confirm the provider emits DKIM signatures that cover both unsubscribe headers per
   [RFC 8058](https://www.rfc-editor.org/rfc/rfc8058.html). Verify both manual and one-click
   unsubscribe in authorized smoke tests on the canonical domain. Check provider delivery,
   bounce and suppression reporting, with an accountable operator. The app records provider
   acceptance, not inbox delivery; no provider event webhook is installed. Use the provider's
   suppression controls and dashboard for bounced/complained addresses.
6. Limit access to D1 and provider logs; do not log email payloads, raw query strings or bearer
   headers in the app, proxy, monitoring or automation tools. Verify the provider's tracking
   settings do not rewrite signed links (disable open and click tracking), and the approved
   privacy/retention policy covers pending signups, confirmations and outbox data.

## Release and retry

- The public form submits urlencoded `email`, optional `website` honeypot, and either
  `preference=all` (default) or `preference=next&episode=YYYY-MM-DD` (today or tomorrow in
  Pacific time at submission). A pending one-episode opt-in never falls forward to the next show.
  `saved_no_email` means no confirmation attempted; after launch an explicit fresh POST is
  needed. A confirmed subscriber can manage preferences or unsubscribe from an episode alert.
- Only after verifying the live episode anonymously at its canonical URL, call
  `POST /api/email/publish` with server-held `Authorization: Bearer <admin secret>`
  and urlencoded `episode` (episode's Pacific calendar date), `title`, and `path` (same-site,
  e.g. `/dallas-denver.html`). Scope is one release per calendar date. This queues eligible
  confirmed subscriptions as of release without sending; repeat calls with the same date and
  metadata are a no-op and different metadata for an existing date returns 409.
- Use `POST /api/email/drain` with the same bearer after publishing and periodically for
  backlog/retries. It handles up to 12 due jobs per call with an HTTP timeout per send. Space
  calls to respect the configured provider account limits. Connect the release step and drain
  to the official publisher/scheduler via a secure server-held secret before promising
  automatic alerts. Do not put that secret in a schedule prompt. No automatic trigger is
  enabled by this patch. For a manual pilot, drain when releasing and check back for retries.
- Drain reports aggregate counts for `accepted`, `retry`, `failed`, and `canceled`. Review
  any failed/uncertain jobs in D1 and reconcile against the provider, never resending blind.
  Retries reuse the original payload and idempotency key with exponential backoff and stop
  before Resend's [24-hour guarantee](https://resend.com/changelog/idempotency-keys).
  Do not change templates, sender data, or signatures while there are pending retries.
- To pause sends immediately set `DESK_EMAIL_ENABLED=false` (unsubscribes and preferences
  remain available with the link secret still installed). Do not destroy or overwrite the
  legacy table. Operationally verify outbox age and failures before resuming.
- Test without mail or credentials via `node --test tests/subscriptions.test.mjs`.
