import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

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
