import { sql } from 'drizzle-orm';
import { check, index, integer, primaryKey, sqliteTable, text, unique, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const subscribers = sqliteTable('subscribers', {
  id: integer().primaryKey({ autoIncrement: true }),
  email: text().notNull().unique(),
  subscribedAt: text('subscribed_at').notNull(),
  consentVersion: text('consent_version').notNull(),
});

export const signupLimit = sqliteTable('signup_limit', {
  id: integer().primaryKey(),
  hour: integer().notNull(),
  attempts: integer().notNull(),
});

// Version 2 double opt-in. Legacy signup records stay untouched and never enter the send audience.
export const emailSubscribers = sqliteTable('email_subscribers', {
  id: integer().primaryKey({ autoIncrement: true }),
  email: text().notNull().unique(),
  cycle: text().notNull().unique(),
  preference: text().notNull(),
  episode: text(),
  status: text().notNull(),
  requestedAt: integer('requested_at').notNull(),
  confirmedAt: integer('confirmed_at'),
  unsubscribedAt: integer('unsubscribed_at'),
  updatedAt: integer('updated_at').notNull(),
  consentVersion: text('consent_version').notNull(),
});

export const emailEpisodes = sqliteTable('email_episodes', {
  episode: text().primaryKey(),
  title: text().notNull(),
  path: text().notNull(),
  publishedAt: integer('published_at').notNull(),
  publishKey: text('publish_key').notNull(),
});

export const emailOutbox = sqliteTable('email_outbox', {
  id: text().primaryKey(),
  subscriberId: integer('subscriber_id').notNull().references(() => emailSubscribers.id),
  cycle: text().notNull(),
  kind: text().notNull(),
  episode: text().references(() => emailEpisodes.episode),
  createdAt: integer('created_at').notNull(),
  state: text().notNull(),
  attempts: integer().notNull(),
  nextAt: integer('next_at').notNull(),
  lease: text(),
  providerId: text('provider_id'),
  lastError: text('last_error'),
}, (t) => [index('email_outbox_due').on(t.state, t.nextAt)]);

// One allowlisted NBA fixture; display-only lease and last provider snapshot.
export const scorePilot = sqliteTable('desk_score_pilot', {
  id: text().primaryKey().notNull(),
  dueAt: integer('due_at').notNull().default(0),
  payload: text().notNull().default('{}'),
});


// Morning email requires its own opt-in and a frozen daily edition.
export const emailMorningContacts = sqliteTable('email_morning_contacts', {
  id: integer().primaryKey({ autoIncrement: true }),
  email: text().notNull().unique(),
  cycle: text().notNull().unique(),
  status: text().notNull(),
  requestedAt: integer('requested_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
  confirmedAt: integer('confirmed_at'),
  withdrawnAt: integer('withdrawn_at'),
  consentVersion: text('consent_version').notNull(),
}, (t) => [
  check('email_morning_contacts_status', sql`${t.status} IN ('pending', 'active', 'unsubscribed')`),
]);

export const emailMorningEditions = sqliteTable('email_morning_editions', {
  day: text().primaryKey(),
  payload: text().notNull(),
  frozenAt: integer('frozen_at').notNull(),
  publishKey: text('publish_key').notNull().unique(),
});

export const emailMorningOutbox = sqliteTable('email_morning_outbox', {
  id: text().primaryKey(),
  contactId: integer('contact_id').notNull().references(() => emailMorningContacts.id),
  cycle: text().notNull(),
  kind: text().notNull(),
  day: text().references(() => emailMorningEditions.day),
  createdAt: integer('created_at').notNull(),
  nextAt: integer('next_at').notNull(),
  attempts: integer().notNull().default(0),
  state: text().notNull(),
  lease: text(),
  error: text(),
  providerId: text('provider_id'),
}, (t) => [
  check('email_morning_outbox_kind', sql`${t.kind} IN ('confirm', 'edition')`),
  index('email_morning_due').on(t.state, t.nextAt),
  index('email_morning_contact_jobs').on(t.contactId, t.kind, t.createdAt),
]);

// Public paper simulations: browser-owned runs, one model request per Anchor, explicit sharing.
export const scenarioConfig = sqliteTable('desk_public_config', {
 id:text().primaryKey(), encrypted:text().notNull(), created:integer().notNull(),
});
export const scenarioRuns = sqliteTable('desk_public_runs', {
 id:text().primaryKey(), owner:text().notNull(), created:integer().notNull(), active:integer().notNull().default(1), options:text().notNull(), packet:text(), shareId:text('share_id').unique(),
},t=>[index('desk_public_owner').on(t.owner,t.created),uniqueIndex('desk_public_one_active').on(t.active).where(sql`${t.active}=1`)]);
export const scenarioBallots = sqliteTable('desk_public_ballots', {
 runId:text('run_id').notNull(), anchor:text().notNull(), state:text().notNull(), started:integer().notNull(), result:text(), receipt:text(),
},t=>[primaryKey({columns:[t.runId,t.anchor]})]);

// Time-limited demand test. No contact details, IP, amounts, or selections.
export const scenarioDemand = sqliteTable('desk_sim_demand', {
 id:text().primaryKey(), day:text().notNull(), event:text().notNull(), browser:text().notNull(),
});

// One requested transactional report per run. Recipient and private access token
// are encrypted with the Site key; only a token digest is used for link lookup.
export const scenarioReportRequests = sqliteTable('desk_report_requests', {
 id:text().primaryKey(),runId:text('run_id').notNull().unique().references(()=>scenarioRuns.id),owner:text().notNull(),recipient:text().notNull(),accessHash:text('access_hash').notNull().unique(),
 created:integer().notNull(),expires:integer().notNull(),consentVersion:text('consent_version').notNull(),state:text().notNull(),attempts:integer().notNull().default(0),nextAt:integer('next_at').notNull(),readyAt:integer('ready_at'),lease:text(),providerId:text('provider_id'),lastError:text('last_error'),
},t=>[index('desk_report_due').on(t.state,t.nextAt)]);
export const scenarioRunner = sqliteTable('desk_scenario_runner', {
 id:text().primaryKey(),seenAt:integer('seen_at').notNull(),
});

// Immutable public morning reports; one reserved run for each Pacific date.
export const dailyEditions = sqliteTable('desk_daily_editions', {
 id:text().primaryKey().notNull(),date:text().notNull().unique(),runId:text('run_id').notNull().unique(),state:text().notNull().default('reserved'),created:integer().notNull(),leaseUntil:integer('lease_until').notNull().default(0),capturedAt:text('captured_at'),publishedAt:text('published_at'),expiresAt:text('expires_at').notNull(),snapshot:text(),snapshotHash:text('snapshot_hash'),failureCode:text('failure_code'),
});

// Paid daily-edition delivery. Independent consent and verified membership;
// episode alerts and anonymous scenario ownership do not grant paid access.
export const dailyDeliveryMembers = sqliteTable('desk_delivery_members', {
 id:text().primaryKey().notNull(),createdAt:integer('created_at').notNull(),updatedAt:integer('updated_at').notNull(),
 stripeCustomer:text('stripe_customer').unique(),stripeSubscription:text('stripe_subscription').unique(),billingStatus:text('billing_status').notNull().default('none'),
 paidThrough:integer('paid_through'),reconciledAt:integer('reconciled_at'),priceId:text('price_id'),checkoutKey:text('checkout_key'),checkoutId:text('checkout_id'),checkoutUrl:text('checkout_url'),checkoutExpires:integer('checkout_expires'),billingLease:text('billing_lease'),billingLeaseUntil:integer('billing_lease_until'),
});
export const dailyDeliveryContacts = sqliteTable('desk_delivery_contacts', {
 id:text().primaryKey().notNull(),memberId:text('member_id').references(()=>dailyDeliveryMembers.id),channel:text().notNull(),addressHash:text('address_hash').notNull().unique(),address:text().notNull(),consentVersion:text('consent_version').notNull(),
 createdAt:integer('created_at').notNull(),optedAt:integer('opted_at').notNull(),verifiedAt:integer('verified_at'),enabled:integer().notNull().default(0),optedOutAt:integer('opted_out_at'),suppressedAt:integer('suppressed_at'),confirmationHash:text('confirmation_hash').unique(),confirmationExpires:integer('confirmation_expires'),lastConfirmation:integer('last_confirmation'),unsubscribeHash:text('unsubscribe_hash').notNull().unique(),
},t=>[index('desk_delivery_member_contacts').on(t.memberId,t.channel)]);
export const dailyDeliverySessions = sqliteTable('desk_delivery_sessions', {
 tokenHash:text('token_hash').primaryKey().notNull(),memberId:text('member_id').notNull().references(()=>dailyDeliveryMembers.id),createdAt:integer('created_at').notNull(),expiresAt:integer('expires_at').notNull(),
});
export const dailyDeliveryWebhooks = sqliteTable('desk_delivery_webhooks', {
 id:text().primaryKey().notNull(),type:text().notNull(),objectId:text('object_id').notNull(),subscriptionHint:text('subscription_hint'),receivedAt:integer('received_at').notNull(),state:text().notNull(),attempts:integer().notNull().default(0),nextAt:integer('next_at').notNull(),lease:text(),leaseUntil:integer('lease_until'),lastError:text('last_error'),
},t=>[index('desk_delivery_webhook_due').on(t.state,t.nextAt)]);
export const dailyDeliveryOutbox = sqliteTable('desk_daily_delivery_outbox', {
 id:text().primaryKey().notNull(),kind:text().notNull(),memberId:text('member_id').references(()=>dailyDeliveryMembers.id),contactId:text('contact_id').notNull().references(()=>dailyDeliveryContacts.id),contactVersion:integer('contact_version').notNull(),editionId:text('edition_id'),snapshotHash:text('snapshot_hash'),payload:text().notNull(),payloadHash:text('payload_hash').notNull(),createdAt:integer('created_at').notNull(),expiresAt:integer('expires_at').notNull(),state:text().notNull(),attempts:integer().notNull().default(0),nextAt:integer('next_at').notNull(),lease:text(),providerId:text('provider_id'),lastError:text('last_error'),
},t=>[index('desk_daily_delivery_due').on(t.state,t.nextAt),uniqueIndex('desk_daily_delivery_unique').on(t.kind,t.editionId,t.contactId)]);
export const dailyDeliveryRate = sqliteTable('desk_delivery_rate', {
 id:text().primaryKey().notNull(),hour:integer().notNull(),attempts:integer().notNull(),
});
export const dailyDeliveryMailEvents = sqliteTable('desk_delivery_mail_events', {
 id:text().primaryKey().notNull(),type:text().notNull(),providerId:text('provider_id').notNull(),receivedAt:integer('received_at').notNull(),processedAt:integer('processed_at'),
},t=>[index('desk_delivery_mail_events_pending').on(t.processedAt,t.receivedAt)]);

// Existing budget and paper-simulator tables from migrations 0009 and 0010.
export const modelBudgetReservations = sqliteTable('desk_model_budget_reservations', {
  id: text().primaryKey(),
  day: text().notNull(),
  kind: text().notNull(),
  maxCents: integer('max_cents').notNull(),
  createdMs: integer('created_ms').notNull(),
}, (t) => [
  check('desk_model_max_cents', sql`${t.maxCents} BETWEEN 1 AND 1000`),
  index('desk_model_budget_day').on(t.day),
  uniqueIndex('desk_lean_once_per_day').on(t.day).where(sql`${t.kind} = 'lean-daily'`),
]);

export const modelAttemptEvents = sqliteTable('desk_model_attempt_events', {
  reservationId: text('reservation_id').notNull().references(() => modelBudgetReservations.id),
  anchor: text().notNull(),
  stage: text().notNull(),
  atMs: integer('at_ms').notNull(),
  model: text().notNull(),
  httpStatus: integer('http_status'),
  requestId: text('request_id'),
  usageJson: text('usage_json'),
}, (t) => [primaryKey({columns: [t.reservationId, t.anchor, t.stage]})]);

export const leanDailyEditions = sqliteTable('desk_lean_daily_editions', {
  day: text().primaryKey(),
  id: text().notNull().unique(),
  capturedMs: integer('captured_ms').notNull(),
  publishedMs: integer('published_ms').notNull(),
  snapshot: text().notNull(),
  snapshotHash: text('snapshot_hash').notNull(),
});

export const leanDailyReadiness = sqliteTable('desk_lean_daily_readiness', {
  day: text().primaryKey(),
  checkedMs: integer('checked_ms').notNull(),
  expiresMs: integer('expires_ms').notNull(),
  sourcePolicyId: text('source_policy_id').notNull(),
  ratesSha256: text('rates_sha256').notNull(),
  budgetScope: text('budget_scope').notNull(),
  verifiedCanaryId: text('verified_canary_id').notNull(),
}, (t) => [
  check('desk_lean_readiness_expiry', sql`${t.expiresMs} > ${t.checkedMs}`),
  check('desk_lean_readiness_scope', sql`${t.budgetScope} = 'all-desk-metered'`),
]);

export const budgetCutover = sqliteTable('desk_budget_cutover', {
  day: text().primaryKey(),
  verifiedMs: integer('verified_ms').notNull(),
  expiresMs: integer('expires_ms').notNull(),
  evidenceSha256: text('evidence_sha256').notNull(),
  historicalMaxCents: integer('historical_max_cents').notNull(),
  sourcesIsolated: integer('sources_isolated').notNull(),
}, (t) => [
  check('desk_budget_historical_max_cents', sql`${t.historicalMaxCents} >= 0`),
  check('desk_budget_sources_isolated', sql`${t.sourcesIsolated} = 1`),
]);

export const sportsbookPaperPending = sqliteTable('desk_sportsbook_paper_pending', {
  id: text().primaryKey(),
  day: text().notNull().unique(),
  expiresMs: integer('expires_ms').notNull(),
  packet: text().notNull(),
  frozenSha: text('frozen_sha').notNull(),
});

export const sportsbookPaperEditions = sqliteTable('desk_sportsbook_paper_editions', {
  day: text().primaryKey(),
  id: text().notNull().unique(),
  publishedMs: integer('published_ms').notNull(),
  payload: text().notNull(),
  sha256: text().notNull(),
});

// Recurring Picks staging shares reservations with the paper simulator.
export const picksWaves = sqliteTable('desk_picks_waves', {
  targetDay: text('target_day').notNull(),
  wave: text().notNull(),
  claimedMs: integer('claimed_ms').notNull(),
  manifestSha: text('manifest_sha').notNull(),
}, (t) => [primaryKey({columns: [t.targetDay, t.wave]})]);

export const picksBatches = sqliteTable('desk_picks_batches', {
  id: text().primaryKey().references(() => modelBudgetReservations.id),
  targetDay: text('target_day').notNull(),
  wave: text().notNull(),
  anchor: text().notNull(),
  state: text().notNull(),
  requestIds: text('request_ids').notNull(),
  providerRequest: text('provider_request'),
  terminalMs: integer('terminal_ms'),
});

export const picksSlotHolds = sqliteTable('desk_picks_slot_holds', {
  targetDay: text('target_day').notNull(),
  fixtureId: text('fixture_id').notNull(),
  anchor: text().notNull(),
  batchId: text('batch_id').notNull().references(() => picksBatches.id),
}, (t) => [primaryKey({columns: [t.targetDay, t.fixtureId, t.anchor]})]);

export const picksInbox = sqliteTable('desk_picks_inbox', {
  fixtureId: text('fixture_id').notNull(),
  day: text().notNull(),
  anchor: text().notNull(),
  startsMs: integer('starts_ms').notNull(),
  receiptMs: integer('receipt_ms').notNull(),
  batchId: text('batch_id').notNull().references(() => picksBatches.id),
  manifestSha: text('manifest_sha').notNull(),
  pickJson: text('pick_json').notNull(),
}, (t) => [
  primaryKey({columns: [t.fixtureId, t.day, t.anchor]}),
  index('desk_picks_inbox_by_day').on(t.day, t.fixtureId),
]);

// Autopilot jobs can run on a different Pacific date from the slate they cover.
export const autoDays = sqliteTable('desk_auto_days', {
  day: text().primaryKey(),
  fixtures: text().notNull().default('[]'),
  finals: text().notNull().default('[]'),
  reports: text().notNull().default('[]'),
  holdCode: text('hold_code'),
  updated: integer().notNull(),
});

export const autoJobs = sqliteTable('desk_auto_jobs', {
  jobKey: text('job_key').primaryKey(),
  day: text().notNull(),
  spendDay: text('spend_day').notNull(),
  kind: text().notNull(),
  provider: text().notNull(),
  slots: text().notNull(),
  requestHash: text('request_hash').notNull(),
  maxCents: integer('max_cents').notNull(),
  created: integer().notNull(),
  state: text().notNull(),
  code: text(),
  accepted: text().notNull().default('[]'),
  rejected: text().notNull().default('[]'),
  receipt: text(),
  sealed: text(),
  result: text(),
  results: text().notNull().default('[]'),
  completed: integer(),
}, (t) => [
  check('desk_auto_jobs_kind', sql`${t.kind} IN ('picks', 'astra')`),
  check('desk_auto_jobs_max_cents', sql`${t.maxCents} BETWEEN 1 AND 900`),
  check('desk_auto_jobs_state', sql`${t.state} IN ('claimed', 'failed', 'published')`),
  index('desk_auto_jobs_daily').on(t.day, t.kind, t.provider),
  index('desk_auto_jobs_spending').on(t.spendDay, t.kind),
]);

export const growthEvents = sqliteTable('desk_growth_events', {
  visit: text().notNull(),
  event: text().notNull(),
  page: text().notNull(),
  landing: text().notNull(),
  source: text().notNull(),
  medium: text().notNull(),
  campaign: text().notNull(),
  content: text().notNull(),
  scope: text().notNull().default(''),
  occurredMs: integer('occurred_ms').notNull(),
  confirmationKey: text('confirmation_key'),
  // Historical events predate this classification and retain NULL.
  newContact: integer('new_contact'),
}, (t) => [
  primaryKey({ columns: [t.visit, t.event, t.page, t.scope] }),
  check('desk_growth_events_event', sql`${t.event} IN (
    'page_view', 'video_start', 'video_half', 'cta_view', 'share_intent',
    'signup_attempt', 'saved_no_email', 'check_email', 'confirmed'
  )`),
  check('desk_growth_events_scope', sql`${t.scope} IN ('', 'all', 'next')`),
  check('desk_growth_events_new_contact', sql`${t.newContact} IN (0, 1)`),
  index('desk_growth_expiry').on(t.occurredMs),
  index('desk_growth_confirmation').on(t.confirmationKey).where(sql`${t.confirmationKey} IS NOT NULL`),
]);

export const tradeBooks = sqliteTable('desk_trade_books', {
  day: text().primaryKey(),
  snapshot: text(),
  revision: integer().notNull().default(0),
  nextCheck: integer('next_check').notNull().default(0),
  lease: text(),
  updated: integer().notNull().default(0),
  triggerSource: text('trigger_source'),
});

export const quoteSamples = sqliteTable('desk_quote_samples', {
  day: text().primaryKey(),
  samples: text().notNull(),
  observed: integer().notNull(),
});

export const tradeReviews = sqliteTable('desk_trade_reviews', {
  id: text().primaryKey(),
  day: text().notNull(),
  slot: integer().notNull(),
  state: text().notNull(),
  micros: integer().notNull(),
  created: integer().notNull(),
  completed: integer(),
  code: text(),
  inputTokens: integer('input_tokens'),
  outputTokens: integer('output_tokens'),
  decision: text(),
}, (t) => [
  check('desk_trade_reviews_state', sql`${t.state} IN ('claimed', 'ready', 'failed', 'applied', 'expired')`),
  check('desk_trade_reviews_micros', sql`${t.micros} BETWEEN 1 AND 10000000`),
  unique().on(t.day, t.slot),
  index('desk_trade_reviews_by_day').on(t.day, t.state, t.slot),
]);

export const tradeRecaps = sqliteTable('desk_trade_recaps', {
  day: text().primaryKey(),
  created: integer().notNull(),
  recap: text().notNull(),
});

export const pushSubscriptions = sqliteTable('desk_push_subscriptions', {
  id: text().primaryKey(),
  endpoint: text().notNull().unique(),
  p256dh: text().notNull(),
  auth: text().notNull(),
  created: integer().notNull(),
  cadence: text().notNull(),
  tested: integer(),
}, (t) => [
  check('desk_push_subscriptions_cadence', sql`${t.cadence} IN ('all', 'recap')`),
  index('desk_push_by_created').on(t.created),
]);

export const pushDeliveries = sqliteTable('desk_push_deliveries', {
  subscriber: text().notNull().references(() => pushSubscriptions.id, { onDelete: 'cascade' }),
  eventId: text('event_id').notNull(),
  attempted: integer().notNull(),
  state: text().notNull(),
}, (t) => [
  primaryKey({ columns: [t.subscriber, t.eventId] }),
  index('desk_push_attempted').on(t.attempted),
]);

export const pushLimits = sqliteTable('desk_push_limits', {
  bucket: text().primaryKey(),
  hour: integer().notNull(),
  attempts: integer().notNull(),
}, (t) => [index('desk_push_limits_hour').on(t.hour)]);
