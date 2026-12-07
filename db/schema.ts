import { sql } from 'drizzle-orm';
import { index, integer, sqliteTable, text, uniqueIndex, primaryKey } from 'drizzle-orm/sqlite-core';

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
