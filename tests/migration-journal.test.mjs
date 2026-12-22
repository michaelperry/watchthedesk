import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {readMigrationFiles} from 'drizzle-orm/migrator';
import {drizzle} from 'drizzle-orm/sqlite-proxy';
import {migrate} from 'drizzle-orm/sqlite-proxy/migrator';

const folder = new URL('../drizzle/', import.meta.url);
const config = {migrationsFolder: fileURLToPath(folder)};
const meta = name => JSON.parse(readFileSync(new URL('meta/' + name, folder), 'utf8'));
const {entries} = meta('_journal.json');

test('the migration journal covers the SQL files once, in order', () => {
  const files = readdirSync(folder).filter(name => name.endsWith('.sql')).sort();
  assert.deepEqual(entries.map(e => e.tag + '.sql'), files);
  for (const [index, entry] of entries.entries()) {
    assert.equal(entry.idx, index);
    if (index) assert.ok(entry.when > entries[index - 1].when);
  }
});

test('Drizzle can upgrade a 0010 database and repeat safely without replaying 0015', async t => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  const proxy = drizzle(async (sql, params, method) => {
    const stmt = db.prepare(sql);
    if (method === 'run') {
      stmt.run(...params);
      return {rows: []};
    }
    stmt.setReturnArrays(true);
    return {rows: stmt.all(...params)};
  });
  const apply = async statements => {
    for (const sql of statements) db.exec(sql);
  };

  // Seed the original journal prefix without touching a configured database.
  const first = readMigrationFiles(config).slice(0, 11);
  db.exec('CREATE TABLE __drizzle_migrations (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at numeric)');
  const mark = db.prepare('INSERT INTO __drizzle_migrations (hash, created_at) VALUES (?, ?)');
  for (const migration of first) {
    await apply(migration.sql);
    mark.run(migration.hash, migration.folderMillis);
  }
  await migrate(proxy, apply, config);
  await migrate(proxy, apply, config);
  assert.equal(db.prepare('SELECT count(*) n FROM __drizzle_migrations').get().n, entries.length);
  const tables = meta(entries.at(-1).tag.slice(0, 4) + '_snapshot.json').tables;
  const actual = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name != '__drizzle_migrations'").all();
  assert.deepEqual(actual.map(row => row.name).sort(), Object.keys(tables).sort());
  for (const [name, table] of Object.entries(tables)) {
    const cols = db.prepare('SELECT name FROM pragma_table_info(?)').all(name);
    assert.deepEqual(cols.map(col => col.name).sort(), Object.keys(table.columns).sort(), name);
  }
  assert.ok(tables.desk_growth_events.columns.new_contact);
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), []);
});
