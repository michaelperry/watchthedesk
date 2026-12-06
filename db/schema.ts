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
